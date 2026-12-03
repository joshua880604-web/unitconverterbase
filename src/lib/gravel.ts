import { convert } from "./conversion";
import { calculateGeometry, type GeometrySection } from "./geometry";
import {
  gravelReference,
  type DensityUnit,
  type GravelPriceBasis,
} from "../data/gravel";
const kgPerPound = convert(1, "weight", "lb", "kg");
const m3PerCubicFoot = convert(1, "volume", "ft3", "m3");
const m3PerCubicYard = convert(1, "volume", "yd3", "m3");
export const kgPerShortTon = 2000 * kgPerPound;
export interface GravelOptions {
  density: number;
  densityUnit: DensityUnit;
  allowancePercent: number;
  unitPrice?: number;
  priceBasis?: GravelPriceBasis;
}
export const defaultGravelOptions: GravelOptions = {
  density: gravelReference.densityKgM3,
  densityUnit: "kg-m3",
  allowancePercent: 0,
  priceBasis: "yd3",
};
function checked(value: number): number {
  if (!Number.isFinite(value))
    throw new Error("This estimate is too large to calculate.");
  return value;
}
export function densityToKgM3(value: number, unit: DensityUnit): number {
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(
      "Enter a positive bulk density from your supplier or choose the reference example.",
    );
  let factor: number;
  switch (unit) {
    case "kg-m3":
      factor = 1;
      break;
    case "lb-ft3":
      factor = kgPerPound / m3PerCubicFoot;
      break;
    case "short-ton-yd3":
      factor = kgPerShortTon / m3PerCubicYard;
      break;
    default:
      throw new Error("Choose a supported bulk-density unit.");
  }
  const result = checked(value * factor);
  if (result <= 0)
    throw new Error("The bulk density is too small to represent.");
  return result;
}
export function densityFromKgM3(value: number, unit: DensityUnit): number {
  return checked(densityToKgM3(value, "kg-m3") / densityToKgM3(1, unit));
}
export function calculateGravel(
  sections: GeometrySection[],
  options: GravelOptions = defaultGravelOptions,
) {
  const geometry = calculateGeometry("volume", sections);
  const densityKgM3 = densityToKgM3(options.density, options.densityUnit);
  if (
    !Number.isFinite(options.allowancePercent) ||
    options.allowancePercent < 0 ||
    options.allowancePercent > 100
  )
    throw new Error("Volume allowance must be between 0% and 100%.");
  const measuredYards = geometry.primary;
  const volumeYards = checked(
    measuredYards * (1 + options.allowancePercent / 100),
  );
  const volumeM3 = convert(volumeYards, "volume", "yd3", "m3");
  const kilograms = checked(volumeM3 * densityKgM3);
  const pounds = convert(kilograms, "weight", "kg", "lb");
  const shortTons = checked(kilograms / kgPerShortTon);
  const tonnes = checked(kilograms / 1000);
  const priceBasis = options.priceBasis ?? "yd3";
  if (!["yd3", "short-ton", "tonne"].includes(priceBasis))
    throw new Error("Choose a supported price basis.");
  let cost: number | null = null;
  if (options.unitPrice !== undefined) {
    if (!Number.isFinite(options.unitPrice) || options.unitPrice < 0)
      throw new Error("Enter a nonnegative material price, or leave it blank.");
    const amount =
      priceBasis === "yd3"
        ? volumeYards
        : priceBasis === "short-ton"
          ? shortTons
          : tonnes;
    cost = checked(amount * options.unitPrice);
  }
  return {
    measuredYards,
    volumeYards,
    volumeM3,
    cubicFeet: convert(volumeYards, "volume", "yd3", "ft3"),
    kilograms,
    pounds,
    shortTons,
    tonnes,
    cost,
    densityKgM3,
    allowancePercent: options.allowancePercent,
  };
}
