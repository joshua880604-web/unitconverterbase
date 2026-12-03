import { dimensionUnits } from "../data/geometry-units";
import {
  fraction,
  decimal,
  multiply,
  subtract,
  add,
  divide,
  compare,
  fractionNumber,
  type Fraction,
} from "./decimal-fraction";
export interface PostHoleInput {
  diameter?: number;
  unit?: string;
  depth: number;
  depthUnit: string;
  postShape?: "none" | "round" | "rectangle";
  postDiameter?: number;
  postWidth?: number;
  postThickness?: number;
  postUnit?: string;
  postDepth?: number;
  postDepthUnit?: string;
}
function measure(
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
const square = (value: Fraction) => multiply(value, value);
/** Per hole in m³: rational + circular × π. Post dimensions describe its outside profile. */
export function postHoleParts(input: PostHoleInput) {
  const diameter = measure(input.diameter, input.unit);
  const height = measure(input.depth, input.depthUnit);
  const holeCircle = multiply(divide(square(diameter), decimal(4)), height);
  if (input.postShape === "none")
    return { rational: fraction(0n), circular: holeCircle };
  if (input.postShape !== "round" && input.postShape !== "rectangle")
    throw new Error("Choose a round post, a rectangular post, or no post.");
  const overlap = measure(input.postDepth, input.postDepthUnit);
  if (compare(overlap, height) > 0)
    throw new Error(
      "Post depth in concrete cannot exceed concrete fill depth.",
    );
  if (input.postShape === "round") {
    const postDiameter = measure(input.postDiameter, input.postUnit);
    if (
      overlap.n > 0n &&
      postDiameter.n > 0n &&
      compare(postDiameter, diameter) >= 0
    )
      throw new Error(
        "Round post diameter must be smaller than the hole diameter.",
      );
    return {
      rational: fraction(0n),
      circular: subtract(
        holeCircle,
        multiply(divide(square(postDiameter), decimal(4)), overlap),
      ),
    };
  }
  const width = measure(input.postWidth, input.postUnit);
  const thickness = measure(input.postThickness, input.postUnit);
  if (
    overlap.n > 0n &&
    width.n > 0n &&
    thickness.n > 0n &&
    compare(add(square(width), square(thickness)), square(diameter)) >= 0
  )
    throw new Error(
      "The rectangular post diagonal must be smaller than the hole diameter.",
    );
  return {
    rational: multiply(
      fraction(-1n),
      multiply(multiply(width, thickness), overlap),
    ),
    circular: holeCircle,
  };
}
/** Display volume in ft³. Bag ceilings retain full fractions and bounded π separately. */
export function postHoleVolume(input: PostHoleInput, quantity: number) {
  const parts = postHoleParts(input);
  const foot = decimal(0.3048);
  const cubicFoot = multiply(square(foot), foot);
  const total = multiply(
    divide(
      add(parts.rational, multiply(parts.circular, decimal(Math.PI))),
      cubicFoot,
    ),
    decimal(quantity),
  );
  const result = fractionNumber(total);
  if (!Number.isFinite(result) || result < 0 || (total.n > 0n && result === 0))
    throw new Error(
      "These measurements are outside the calculator's numeric range.",
    );
  return result;
}
