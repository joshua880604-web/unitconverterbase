import { lengthFraction, volumeFeet } from "./geometry-fractions";
import {
  fraction,
  multiply,
  subtract,
  compare,
  decimal,
  add,
} from "./decimal-fraction";
export interface WallOpening {
  width: number;
  height: number;
  unit: string;
  quantity: number;
}
export interface WallFace {
  length?: number;
  /** Height in the wall face, sharing its length unit. */
  width?: number;
  unit?: string;
  openings?: WallOpening[];
}
/** Exact gross, opening and net face areas for one wall in m². Positions and overlap are supplied by the user. */
export function wallFacePartsM2(wall: WallFace) {
  const length = lengthFraction(wall.length, wall.unit);
  const height = lengthFraction(wall.width, wall.unit);
  const face = multiply(length, height);
  let removed = fraction(0n);
  for (const opening of wall.openings ?? []) {
    if (!Number.isSafeInteger(opening.quantity) || opening.quantity < 1)
      throw new Error("Opening quantity must be a positive whole number.");
    const width = lengthFraction(opening.width, opening.unit);
    const openingHeight = lengthFraction(opening.height, opening.unit);
    if (compare(width, length) > 0 || compare(openingHeight, height) > 0)
      throw new Error(
        "Each opening must fit within the wall length and height.",
      );
    removed = add(
      removed,
      multiply(multiply(width, openingHeight), decimal(opening.quantity)),
    );
  }
  if (compare(removed, face) > 0)
    throw new Error("Combined opening area cannot exceed the wall face area.");
  return { gross: face, openings: removed, net: subtract(face, removed) };
}
export function wallFaceAreaM2(wall: WallFace) {
  return wallFacePartsM2(wall).net;
}
export interface WallDimensions extends WallFace {
  depth: number;
  depthUnit: string;
}
export function wallVolumeM3(wall: WallDimensions) {
  return multiply(
    wallFaceAreaM2(wall),
    lengthFraction(wall.depth, wall.depthUnit),
  );
}
export function wallVolumeFeet(wall: WallDimensions, quantity: number) {
  return volumeFeet(wallVolumeM3(wall), quantity);
}
