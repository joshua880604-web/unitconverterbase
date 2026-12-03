import { dimensionUnits } from "../data/geometry-units";
import {
  decimal,
  multiply,
  divide,
  fractionNumber,
  type Fraction,
} from "./decimal-fraction";
/** Exact meters from a finite nonnegative measurement in a supported unit. */
export function lengthFraction(
  value: number | undefined,
  unit: string | undefined,
): Fraction {
  const definition = dimensionUnits.find((item) => item.id === unit);
  if (!definition) throw new Error("Choose a supported length unit.");
  if (value === undefined || !Number.isFinite(value) || value < 0)
    throw new Error(
      "Enter a finite, nonnegative measurement in every active field.",
    );
  return multiply(decimal(value), decimal(definition.factor));
}
const foot = decimal(0.3048);
const cubicFoot = multiply(multiply(foot, foot), foot);
/** Convert only after exact volume arithmetic; the quantity is validated by geometry. */
export function volumeFeet(cubicMeters: Fraction, quantity: number) {
  const total = multiply(divide(cubicMeters, cubicFoot), decimal(quantity));
  const result = fractionNumber(total);
  if (!Number.isFinite(result) || result < 0 || (total.n > 0n && result === 0))
    throw new Error(
      "These measurements are outside the calculator's numeric range.",
    );
  return result;
}

/** Display net face areas in ft² after exact deductions. */
export function areaFeet(squareMeters: Fraction, quantity: number) {
  const total = multiply(
    divide(squareMeters, multiply(foot, foot)),
    decimal(quantity),
  );
  const result = fractionNumber(total);
  if (!Number.isFinite(result) || result < 0 || (total.n > 0n && result === 0))
    throw new Error(
      "These measurements are outside the calculator's numeric range.",
    );
  return result;
}
