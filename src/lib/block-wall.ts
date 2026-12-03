import { wallFaceAreaM2, type WallFace } from "./concrete-wall";
import { areaFeet, lengthFraction } from "./geometry-fractions";
import {
  decimal,
  fraction,
  add,
  divide,
  multiply,
  fractionNumber,
  type Fraction,
} from "./decimal-fraction";
export interface BlockWallSection extends WallFace {
  quantity: number;
}
export interface BlockWallOptions {
  basis: "module" | "actual";
  blockLength: number;
  blockHeight: number;
  unit: string;
  joint?: number;
  wastePercent: number;
  unitPrice?: number;
}
export const defaultBlockWallOptions: BlockWallOptions = {
  basis: "module",
  blockLength: 16,
  blockHeight: 8,
  unit: "inch",
  wastePercent: 0,
};
function wholeBlocks(value: Fraction) {
  const whole = value.n / value.d + (value.n % value.d === 0n ? 0n : 1n);
  if (whole > BigInt(Number.MAX_SAFE_INTEGER))
    throw new Error(
      "The estimated block count is too large to represent safely.",
    );
  return Number(whole);
}
export function calculateBlockWall(
  walls: BlockWallSection[],
  options: BlockWallOptions = defaultBlockWallOptions,
) {
  if (!walls.length) throw new Error("Add at least one wall.");
  if (options.basis !== "module" && options.basis !== "actual")
    throw new Error("Choose nominal module or actual block dimensions.");
  let length = lengthFraction(options.blockLength, options.unit);
  let height = lengthFraction(options.blockHeight, options.unit);
  if (length.n <= 0n || height.n <= 0n)
    throw new Error("Block length and height must be positive.");
  if (options.basis === "actual") {
    const joint = lengthFraction(options.joint, options.unit);
    length = add(length, joint);
    height = add(height, joint);
  }
  if (
    !Number.isFinite(options.wastePercent) ||
    options.wastePercent < 0 ||
    options.wastePercent > 100
  )
    throw new Error("Block allowance must be between 0% and 100%.");
  let total = fraction(0n);
  for (const wall of walls) {
    if (!Number.isSafeInteger(wall.quantity) || wall.quantity < 1)
      throw new Error("Wall quantity must be a positive whole number.");
    total = add(total, multiply(wallFaceAreaM2(wall), decimal(wall.quantity)));
  }
  const coverage = multiply(length, height);
  const equivalents = divide(total, coverage);
  const adjusted = multiply(
    equivalents,
    divide(add(decimal(100), decimal(options.wastePercent)), decimal(100)),
  );
  const baseBlocks = wholeBlocks(equivalents);
  const estimatedBlocks = wholeBlocks(adjusted);
  let cost: number | null = null;
  if (options.unitPrice !== undefined) {
    if (!Number.isFinite(options.unitPrice) || options.unitPrice < 0)
      throw new Error("Enter a finite, nonnegative price per block.");
    cost = fractionNumber(
      multiply(decimal(estimatedBlocks), decimal(options.unitPrice)),
    );
    if (!Number.isFinite(cost))
      throw new Error("This material cost is too large to calculate.");
  }
  // Explanatory components can exceed Number's range even when the block count is valid.
  const display = (value: Fraction) => {
    const result = fractionNumber(value);
    return Number.isFinite(result) && (value.n === 0n || result > 0)
      ? result
      : null;
  };
  const inch = decimal(0.0254);
  const foot = decimal(0.3048);
  return {
    moduleLengthInches: display(divide(length, inch)),
    moduleHeightInches: display(divide(height, inch)),
    coverageSquareFeet: display(divide(coverage, multiply(foot, foot))),
    unroundedBlocks: display(equivalents),
    adjustedBlocks: display(adjusted),
    baseBlocks,
    estimatedBlocks,
    netSquareFeet: areaFeet(total, 1),
    netSquareMeters: fractionNumber(total),
    cost,
  };
}
