import {
  add,
  decimal,
  divide,
  fraction,
  fractionNumber,
  multiply,
  type Fraction,
} from "./decimal-fraction";
import { lengthFraction } from "./geometry-fractions";

export interface BoardFootRow {
  thickness: number;
  thicknessUnit: string;
  width: number;
  widthUnit: string;
  length: number;
  lengthUnit: string;
  quantity: number;
  price?: number;
}
const inch = decimal(0.0254);
const foot = decimal(0.3048);
const cubicFoot = multiply(multiply(foot, foot), foot);
const boardFoot = divide(cubicFoot, decimal(12));
const maximumCents = 999_999_999_999n;
function measurement(value: number, unit: string) {
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(
      "Enter a positive measurement for thickness, width and length.",
    );
  return lengthFraction(value, unit);
}
function number(value: Fraction) {
  const result = fractionNumber(value);
  if (
    !Number.isFinite(result) ||
    result > Number.MAX_SAFE_INTEGER ||
    (value.n > 0n && result === 0)
  )
    throw new Error(
      "These measurements are outside the calculator’s numeric range.",
    );
  return result;
}
function cents(value: Fraction) {
  const scaled = multiply(value, decimal(100));
  const result =
    scaled.n / scaled.d + ((scaled.n % scaled.d) * 2n >= scaled.d ? 1n : 0n);
  if (result > maximumCents)
    throw new Error(
      "The entered prices produce a cost outside the supported range.",
    );
  return result;
}
/** Each row is priced from its unrounded volume and rounded half up to cents.
 * Totals add the displayed line costs; a missing price is never treated as zero.
 */
export function calculateBoardFeet(rows: BoardFootRow[]) {
  if (rows.length < 1 || rows.length > 20)
    throw new Error("Use between 1 and 20 board sizes.");
  let total = fraction(0n);
  let totalCents = 0n;
  let pieces = 0;
  let pricedRows = 0;
  const lines = rows.map((row) => {
    if (!Number.isSafeInteger(row.quantity) || row.quantity < 1)
      throw new Error("Quantity must be a positive whole number.");
    pieces += row.quantity;
    if (!Number.isSafeInteger(pieces))
      throw new Error("The combined piece quantity is too large.");
    const thickness = measurement(row.thickness, row.thicknessUnit);
    const width = measurement(row.width, row.widthUnit);
    const length = measurement(row.length, row.lengthUnit);
    const volume = multiply(multiply(thickness, width), length);
    const each = divide(volume, boardFoot);
    const amount = multiply(each, decimal(row.quantity));
    total = add(total, amount);
    let costCents: number | null = null;
    if (row.price !== undefined) {
      if (!Number.isFinite(row.price) || row.price < 0)
        throw new Error("Enter a finite, nonnegative price or leave it blank.");
      const cost = cents(multiply(amount, decimal(row.price)));
      totalCents += cost;
      if (totalCents > maximumCents)
        throw new Error(
          "The entered prices produce a cost outside the supported range.",
        );
      costCents = Number(cost);
      pricedRows++;
    }
    return {
      eachBoardFeet: number(each),
      boardFeet: number(amount),
      costCents,
      thicknessInches: number(divide(thickness, inch)),
      widthInches: number(divide(width, inch)),
      lengthFeet: number(divide(length, foot)),
    };
  });
  return {
    lines,
    boardFeet: number(total),
    cubicFeet: number(divide(total, decimal(12))),
    cubicMeters: number(multiply(total, boardFoot)),
    pieces,
    pricedRows,
    pricedCostCents: Number(totalCents),
    totalCostCents: pricedRows === rows.length ? Number(totalCents) : null,
  };
}
export const formatBoardFootCost = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
