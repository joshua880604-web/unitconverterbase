import { getCategory } from "../data/units";
import {
  concreteYieldUnits,
  type ConcreteYieldUnit,
} from "../data/concrete-slab";
import {
  calculateGeometry,
  type GeometrySection,
  type VolumeSection,
} from "./geometry";
import { convert } from "./conversion";
export interface ConcreteSlabOptions {
  allowancePercent: number;
  bagYield?: number;
  bagYieldUnit?: ConcreteYieldUnit;
}
export const defaultConcreteSlabOptions: ConcreteSlabOptions = {
  allowancePercent: 0,
  bagYield: 0.6,
  bagYieldUnit: "ft3",
};

// Exact decimal fractions prevent binary residue at whole-bag boundaries.
type Fraction = { n: bigint; d: bigint };
function fraction(n: bigint, d = 1n): Fraction {
  let a = n < 0n ? -n : n;
  let b = d;
  while (b) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }
  return { n: n / a, d: d / a };
}
function decimal(value: number): Fraction {
  const [coefficient, power = "0"] = String(value).toLowerCase().split("e");
  const [whole, places = ""] = coefficient.split(".");
  const digits = BigInt(whole + places);
  const exponent = Number(power) - places.length;
  return exponent >= 0
    ? fraction(digits * 10n ** BigInt(exponent))
    : fraction(digits, 10n ** BigInt(-exponent));
}
function multiply(a: Fraction, b: Fraction) {
  return fraction(a.n * b.n, a.d * b.d);
}
function add(a: Fraction, b: Fraction) {
  return fraction(a.n * b.d + b.n * a.d, a.d * b.d);
}
function divide(a: Fraction, b: Fraction) {
  return fraction(a.n * b.d, a.d * b.n);
}
function unitFactor(category: string, id: string) {
  return decimal(
    getCategory(category).units.find((unit) => unit.id === id)!.factor,
  );
}
function exactSectionM3(section: VolumeSection): Fraction {
  const area =
    section.mode === "area-depth"
      ? multiply(decimal(section.area!), unitFactor("area", section.areaUnit!))
      : multiply(
          multiply(
            decimal(section.length!),
            unitFactor("length", section.unit!),
          ),
          multiply(
            decimal(section.width!),
            unitFactor("length", section.unit!),
          ),
        );
  return multiply(
    multiply(
      area,
      multiply(decimal(section.depth), unitFactor("length", section.depthUnit)),
    ),
    decimal(section.quantity),
  );
}
function bagsFromInputs(
  sections: VolumeSection[],
  options: ConcreteSlabOptions,
): number {
  const net = sections.reduce(
    (total, section) => add(total, exactSectionM3(section)),
    fraction(0n),
  );
  const adjusted = multiply(
    net,
    divide(add(decimal(100), decimal(options.allowancePercent)), decimal(100)),
  );
  // The shared volume registry stores liters per unit.
  const yieldM3 = divide(
    multiply(
      decimal(options.bagYield!),
      unitFactor("volume", options.bagYieldUnit!),
    ),
    decimal(1000),
  );
  const ratio = divide(adjusted, yieldM3);
  const count = ratio.n / ratio.d + (ratio.n % ratio.d === 0n ? 0n : 1n);
  if (count > BigInt(Number.MAX_SAFE_INTEGER))
    throw new Error("The required bag count is too large to represent safely.");
  return Number(count);
}
export function calculateConcreteSlab(
  sections: GeometrySection[],
  options: ConcreteSlabOptions = defaultConcreteSlabOptions,
) {
  const geometry = calculateGeometry("volume", sections);
  if (
    !Number.isFinite(options.allowancePercent) ||
    options.allowancePercent < 0 ||
    options.allowancePercent > 100
  )
    throw new Error("Concrete volume allowance must be between 0% and 100%.");
  const estimatedYards =
    geometry.primary * (1 + options.allowancePercent / 100);
  if (!Number.isFinite(estimatedYards))
    throw new Error("This concrete volume is too large to calculate.");
  let bags: number | null = null;
  if (options.bagYield !== undefined) {
    if (!Number.isFinite(options.bagYield) || options.bagYield <= 0)
      throw new Error("Enter a positive mixed-concrete yield per bag.");
    if (!concreteYieldUnits.some((unit) => unit.id === options.bagYieldUnit))
      throw new Error(
        "Choose cubic feet, liters, or cubic meters for bag yield.",
      );
    bags = bagsFromInputs(sections as VolumeSection[], options);
  }
  return {
    measuredYards: geometry.primary,
    estimatedYards,
    cubicFeet: convert(estimatedYards, "volume", "yd3", "ft3"),
    cubicMeters: convert(estimatedYards, "volume", "yd3", "m3"),
    bags,
    allowancePercent: options.allowancePercent,
  };
}
