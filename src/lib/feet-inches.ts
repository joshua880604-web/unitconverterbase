import { formatResult } from "./conversion";

export class FeetInchesError extends Error {
  constructor(public field: "feet" | "inches" | "amount", message: string) {
    super(message);
    this.name = "FeetInchesError";
  }
}

/** Nonnegative whole feet and decimal inches, including extra inches above twelve. */
export function feetInchesToFeet(feet: number, inches: number): number {
  if (!Number.isSafeInteger(feet) || feet < 0)
    throw new FeetInchesError("feet", "Enter nonnegative whole feet within the supported range.");
  if (!Number.isFinite(inches) || inches < 0)
    throw new FeetInchesError("inches", "Enter nonnegative decimal inches.");
  const part = inches / 12;
  const total = feet + part;
  if (!Number.isFinite(total) || total > Number.MAX_SAFE_INTEGER)
    throw new FeetInchesError("amount", "This amount is too large for feet + inches. Use decimal feet instead.");
  if (inches > 0 && (part === 0 || total === feet))
    throw new FeetInchesError("inches", "The inch amount is too small to retain at this foot value. Use a representable measurement.");
  return Object.is(total, -0) ? 0 : total;
}

/** Tidy floating residue only when the parts reproduce the exact decimal-foot value. */
export function splitDecimalFeet(value: number): { feet: number; inches: number } {
  if (!Number.isFinite(value) || value < 0 || value > Number.MAX_SAFE_INTEGER)
    throw new FeetInchesError("amount", "Feet + inches requires a nonnegative amount within the supported range. Use decimal feet for this value.");
  const feet = Math.floor(value);
  const raw = (value - feet) * 12;
  const tidy = Number(raw.toPrecision(12));
  const inches = feet + tidy / 12 === value ? tidy : raw;
  return { feet: Object.is(feet, -0) ? 0 : feet, inches };
}

export function formatFeetInches(value: number, precision = 4): string {
  const parts = splitDecimalFeet(value);
  let feet = parts.feet;
  let inches = formatResult(parts.inches, precision);
  if (Number(inches.replaceAll(",", "")) >= 12) {
    feet++;
    if (!Number.isSafeInteger(feet))
      throw new FeetInchesError("amount", "This rounded result is outside the feet + inches range. Use decimal feet.");
    inches = "0";
  }
  return `${feet.toLocaleString("en-US", { maximumFractionDigits: 0 })} ft ${inches} in`;
}
