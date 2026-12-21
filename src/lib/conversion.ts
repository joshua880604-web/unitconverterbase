import { getCategory } from "../data/units";
import { decimal, multiply, divide, fractionNumber } from "./decimal-fraction";

/** Convert through the category's base unit. Temperature offsets apply to absolute readings. */
export function convert(
  value: number,
  categoryId: string,
  fromId: string,
  toId: string,
): number {
  if (!Number.isFinite(value)) throw new Error("Enter a finite number.");
  const category = getCategory(categoryId);
  const from = category.units.find((unit) => unit.id === fromId);
  const to = category.units.find((unit) => unit.id === toId);
  if (!from || !to) throw new Error("Choose units in the same category.");
  if (from.minimum !== undefined && value < from.minimum) {
    throw new Error("Temperature cannot be below absolute zero.");
  }
  // Exact physical boundary avoids floating-point residue at zero kelvin.
  if (from.minimum !== undefined && value === from.minimum) return to.minimum!;
  const result =
    fromId === toId
      ? value
      : categoryId === "volume"
      // Preserve decimal volume definitions through the base-unit calculation;
      // an intermediate binary product can move a decimal display tie down.
      ? fractionNumber(divide(multiply(decimal(value), decimal(from.factor)), decimal(to.factor)))
      : (value * from.factor + (from.offset ?? 0) - (to.offset ?? 0)) /
        to.factor;
  if (!Number.isFinite(result))
    throw new Error("This value is too large to convert.");
  return Object.is(result, -0) ? 0 : result;
}

export function formatResult(value: number, precision = 4): string {
  if (!Number.isFinite(value)) throw new Error("Result must be finite.");
  if (!Number.isInteger(precision) || precision < 0 || precision > 10)
    throw new Error("Invalid precision.");
  if (value !== 0 && Math.abs(value) >= 1e15) {
    return value.toExponential(precision);
  }
  // Format once using Intl's default half-expand rounding. Pre-rounding with
  // toFixed can round decimal ties such as 340.1942775 down at six places.
  const formatted = (Object.is(value, -0) ? 0 : value).toLocaleString("en-US", {
    maximumFractionDigits: precision,
  });
  if (value !== 0 && Number(formatted.replaceAll(",", "")) === 0)
    return value.toExponential(precision);
  return formatted;
}

/** Mark a rounded display value without changing the underlying measurement. */
export function displayRelation(value: number, formatted: string) {
  const displayed = Number(formatted.replaceAll(",", ""));
  return Math.abs(displayed - value) <= Math.abs(value) * Number.EPSILON * 4 ? "=" : "≈";
}
