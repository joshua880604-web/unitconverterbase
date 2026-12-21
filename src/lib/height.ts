import { convert, displayRelation, formatResult } from "./conversion";

const centimetersPerInch = convert(1, "length", "inch", "cm");
const centimetersPerFoot = convert(1, "length", "ft", "cm");

export function feetAndInchesToCm(feet: number, inches: number): number {
  if (!Number.isFinite(feet) || !Number.isInteger(feet) || feet < 0) {
    throw new Error("Enter a nonnegative whole number of feet.");
  }
  if (!Number.isFinite(inches) || inches < 0) {
    throw new Error("Enter a nonnegative number of inches.");
  }
  const centimeters = feet * centimetersPerFoot + inches * centimetersPerInch;
  if (!Number.isFinite(centimeters))
    throw new Error("This height is too large to convert.");
  return centimeters;
}

export function cmToFeetAndInches(centimeters: number): {
  feet: number;
  inches: number;
} {
  if (!Number.isFinite(centimeters) || centimeters < 0) {
    throw new Error("Enter a nonnegative height in centimeters.");
  }
  const rawInches = centimeters / centimetersPerInch;
  // Snap only floating-point residue near a whole inch. A relative tolerance
  // preserves genuinely tiny positive heights.
  const tolerance = Number.EPSILON * rawInches * 2;
  const nearestInch = Math.round(rawInches);
  const totalInches =
    Math.abs(rawInches - nearestInch) <= tolerance ? nearestInch : rawInches;
  const feet = Math.floor(totalInches / 12);
  return { feet, inches: totalInches - feet * 12 };
}

export function formatHeight(centimeters: number, precision = 4): string {
  const { feet, inches } = cmToFeetAndInches(centimeters);
  const inchText = formatResult(inches, precision);
  if (Number(inchText) >= 12)
    return `${(feet + 1).toLocaleString("en-US", { maximumFractionDigits: 0 })} ft 0 in`;
  return `${feet.toLocaleString("en-US", { maximumFractionDigits: 0 })} ft ${inchText} in`;
}

export function heightRelation(cm: number, fromCentimeters: boolean, precision = 4) {
  const shown = fromCentimeters ? cmToFeetAndInches(cm).inches : cm;
  return displayRelation(shown, formatResult(shown, precision));
}
