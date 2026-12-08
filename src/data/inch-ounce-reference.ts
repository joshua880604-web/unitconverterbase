import { convert } from "../lib/conversion";
import { add, subtract, decimal, fractionNumber } from "../lib/decimal-fraction";

export const inchFractionReferences = [
  { label: "⅛ inch", notation: "1/8", value: 0.125 },
  { label: "¼ inch", notation: "1/4", value: 0.25 },
  { label: "⅜ inch", notation: "3/8", value: 0.375 },
  { label: "1¼ inches", notation: "1 + 1/4", value: 1.25 },
].map(reference => ({ ...reference, millimeters: convert(reference.value, "length", "inch", "mm"), centimeters: convert(reference.value, "length", "inch", "cm") }));

const nominal = 0.5;
const tolerance = 0.005;
const minimum = fractionNumber(subtract(decimal(nominal), decimal(tolerance)));
const maximum = fractionNumber(add(decimal(nominal), decimal(tolerance)));
export const inchToleranceReference = {
  nominal, tolerance, minimum, maximum,
  millimeters: convert(nominal, "length", "inch", "mm"),
  toleranceMillimeters: convert(tolerance, "length", "inch", "mm"),
  minimumMillimeters: convert(minimum, "length", "inch", "mm"),
  maximumMillimeters: convert(maximum, "length", "inch", "mm"),
  centimeters: convert(nominal, "length", "inch", "cm"),
  toleranceCentimeters: convert(tolerance, "length", "inch", "cm"),
  minimumCentimeters: convert(minimum, "length", "inch", "cm"),
  maximumCentimeters: convert(maximum, "length", "inch", "cm"),
};

export const ounceDefinitions = {
  avoirdupoisGrams: convert(1, "weight", "oz", "g"),
  // NIST SP 811, ounce (troy or apothecary), exact definition.
  troyGrams: 31.1034768,
  usFluidMilliliters: convert(1, "volume", "floz", "ml"),
  imperialFluidMilliliters: convert(1, "volume", "impfloz", "ml"),
};

const pounds = 1;
const ounces = 8;
const totalOunces = pounds * 16 + ounces;
export const ouncePackageReference = { pounds, ounces, totalOunces, grams: convert(totalOunces, "weight", "oz", "g") };
