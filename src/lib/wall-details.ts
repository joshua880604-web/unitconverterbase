import { wallFacePartsM2, type WallFace } from "./concrete-wall";
import {
  decimal,
  divide,
  multiply,
  fractionNumber,
  type Fraction,
} from "./decimal-fraction";
import { lengthFraction } from "./geometry-fractions";
const foot = decimal(0.3048);
const squareFoot = multiply(foot, foot);
const cubicFoot = multiply(squareFoot, foot);
const display = (value: Fraction) => {
  const result = fractionNumber(value);
  return Number.isFinite(result) && (value.n === 0n || result > 0)
    ? result
    : null;
};
/** One wall only: repetition and allowance belong to the existing main engines. */
export function wallMeasurementDetails(
  wall: WallFace & { depth?: number; depthUnit?: string },
) {
  const parts = wallFacePartsM2(wall);
  return {
    grossSquareFeet: display(divide(parts.gross, squareFoot)),
    openingSquareFeet: display(divide(parts.openings, squareFoot)),
    netSquareFeet: display(divide(parts.net, squareFoot)),
    netCubicFeet:
      wall.depth === undefined
        ? null
        : display(
            divide(
              multiply(parts.net, lengthFraction(wall.depth, wall.depthUnit)),
              cubicFoot,
            ),
          ),
  };
}
