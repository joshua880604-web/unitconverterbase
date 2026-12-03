import {
  calculateGeometry,
  type GeometrySection,
  type VolumeSection,
} from "./geometry";
import { calculateConcrete } from "./concrete";
import { getCategory } from "../data/units";
import type { ConcreteYieldUnit } from "../data/concrete-slab";
import { lengthFraction, areaFeet } from "./geometry-fractions";
import {
  fraction,
  decimal,
  multiply,
  divide,
  add,
  fractionNumber,
  type Fraction,
} from "./decimal-fraction";
export interface SlabCostOptions {
  mode: "installed" | "itemized";
  installedRate?: number;
  installedUnit?: "ft2" | "m2";
  supply?: "ready-mix" | "bags";
  materialRate?: number;
  materialVolumeUnit?: "yd3" | "m3";
  laborRate?: number;
  laborAreaUnit?: "ft2" | "m2";
  allowancePercent?: number;
  bagYield?: number;
  bagYieldUnit?: ConcreteYieldUnit;
  extras: number;
  taxPercent: number;
}
export const defaultSlabCostOptions: SlabCostOptions = {
  mode: "installed",
  installedUnit: "ft2",
  extras: 0,
  taxPercent: 0,
};
// Leave enough floating-point precision for every exposed dollar value to retain cents.
const maximumCostCents = BigInt(Number.MAX_SAFE_INTEGER) / 10n;
const foot = decimal(0.3048);
const squareFoot = multiply(foot, foot);
const yard = decimal(0.9144);
const cubicYard = multiply(multiply(yard, yard), yard);
function nonnegative(value: number | undefined, label: string) {
  if (value === undefined || !Number.isFinite(value) || value < 0)
    throw new Error(`Enter a finite, nonnegative ${label}.`);
  return decimal(value);
}
function areaIn(area: Fraction, unit: string | undefined) {
  if (unit !== "ft2" && unit !== "m2")
    throw new Error("Choose square feet or square meters for the area rate.");
  return unit === "ft2" ? divide(area, squareFoot) : area;
}
function volumeIn(volume: Fraction, unit: string | undefined) {
  if (unit !== "yd3" && unit !== "m3")
    throw new Error(
      "Choose cubic yards or cubic meters for the concrete rate.",
    );
  return unit === "yd3" ? divide(volume, cubicYard) : volume;
}
/** Positive currency lines round half up to cents, then tax is applied to their sum. */
function cents(dollars: Fraction): bigint {
  const scaled = multiply(dollars, decimal(100));
  const rounded =
    scaled.n / scaled.d + ((scaled.n % scaled.d) * 2n >= scaled.d ? 1n : 0n);
  if (rounded > maximumCostCents)
    throw new Error("This cost is too large to represent safely.");
  return rounded;
}
function amounts(sections: GeometrySection[]) {
  if (
    sections.some(
      (section) =>
        !("mode" in section) ||
        (section.mode !== "dimensions" && section.mode !== "area-depth"),
    )
  )
    throw new Error(
      "Use rectangular slab dimensions or slab area and thickness.",
    );
  calculateGeometry("volume", sections);
  let area = fraction(0n);
  let volume = fraction(0n);
  for (const section of sections as VolumeSection[]) {
    const face =
      section.mode === "dimensions"
        ? multiply(
            lengthFraction(section.length, section.unit),
            lengthFraction(section.width, section.unit),
          )
        : multiply(
            decimal(section.area!),
            decimal(
              getCategory("area").units.find(
                (unit) => unit.id === section.areaUnit,
              )!.factor,
            ),
          );
    const count = decimal(section.quantity);
    area = add(area, multiply(face, count));
    volume = add(
      volume,
      multiply(
        multiply(face, lengthFraction(section.depth, section.depthUnit)),
        count,
      ),
    );
  }
  return { area, volume };
}
function displayAmounts(area: Fraction, volume: Fraction) {
  return {
    areaSquareFeet: areaFeet(area, 1),
    areaSquareMeters: fractionNumber(area),
    measuredYards: fractionNumber(divide(volume, cubicYard)),
    measuredMeters: fractionNumber(volume),
  };
}
export function slabCostQuantities(sections: GeometrySection[]) {
  const { area, volume } = amounts(sections);
  return displayAmounts(area, volume);
}
export function calculateSlabCost(
  sections: GeometrySection[],
  options: SlabCostOptions,
) {
  const { area, volume } = amounts(sections);
  const extras = cents(nonnegative(options.extras, "other quoted cost"));
  const taxRate = nonnegative(options.taxPercent, "additional tax rate");
  if (options.taxPercent > 100)
    throw new Error("Additional tax rate must be between 0% and 100%.");
  let quote = 0n,
    material = 0n,
    labor = 0n,
    bags: number | null = null;
  let adjustedVolume = volume;
  if (options.mode === "installed") {
    quote = cents(
      multiply(
        areaIn(area, options.installedUnit),
        nonnegative(options.installedRate, "installed area rate"),
      ),
    );
  } else if (options.mode === "itemized") {
    const allowance = nonnegative(options.allowancePercent, "volume allowance");
    if (options.allowancePercent! > 100)
      throw new Error("Volume allowance must be between 0% and 100%.");
    adjustedVolume = multiply(
      volume,
      divide(add(decimal(100), allowance), decimal(100)),
    );
    const rate = nonnegative(options.materialRate, "concrete material rate");
    if (options.supply === "ready-mix")
      material = cents(
        multiply(volumeIn(adjustedVolume, options.materialVolumeUnit), rate),
      );
    else if (options.supply === "bags") {
      if (options.bagYield === undefined)
        throw new Error("Enter a positive mixed-concrete yield per bag.");
      bags = calculateConcrete(sections, {
        allowancePercent: options.allowancePercent!,
        bagYield: options.bagYield,
        bagYieldUnit: options.bagYieldUnit,
      }).bags!;
      material = cents(multiply(decimal(bags), rate));
    } else
      throw new Error(
        "Choose ready-mix or bagged concrete for itemized pricing.",
      );
    labor = cents(
      multiply(
        areaIn(area, options.laborAreaUnit),
        nonnegative(options.laborRate ?? 0, "labor and finish area rate"),
      ),
    );
  } else throw new Error("Choose installed area pricing or itemized pricing.");
  const subtotal = quote + material + labor + extras;
  const tax = cents(
    divide(multiply(fraction(subtotal, 100n), taxRate), decimal(100)),
  );
  const total = subtotal + tax;
  if (total > maximumCostCents)
    throw new Error("This total cost is too large to represent safely.");
  const money = (value: bigint) => Number(value) / 100;
  const perArea = (unit: "ft2" | "m2") =>
    area.n === 0n
      ? null
      : money(cents(divide(fraction(total, 100n), areaIn(area, unit))));
  return {
    ...displayAmounts(area, volume),
    adjustedYards: fractionNumber(divide(adjustedVolume, cubicYard)),
    adjustedMeters: fractionNumber(adjustedVolume),
    bags,
    quoteCost: money(quote),
    materialCost: money(material),
    laborCost: money(labor),
    extrasCost: money(extras),
    subtotal: money(subtotal),
    tax: money(tax),
    total: money(total),
    perSquareFoot: perArea("ft2"),
    perSquareMeter: perArea("m2"),
  };
}
