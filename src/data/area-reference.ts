import { convert, formatResult } from "../lib/conversion";
import { add, decimal, fractionNumber } from "../lib/decimal-fraction";

export type AreaReferenceSource = "ft2" | "m2";

function createReference(from: AreaReferenceSource, dimensions: readonly (readonly [number, number])[]) {
  const to = from === "ft2" ? "m2" : "ft2";
  const lengthFrom = from === "ft2" ? "ft" : "m";
  const lengthTo = from === "ft2" ? "m" : "ft";
  const shapes = dimensions.map(([width, height]) => ({
    width, height,
    area: width * height,
    convertedWidth: convert(width, "length", lengthFrom, lengthTo),
    convertedHeight: convert(height, "length", lengthFrom, lengthTo),
    convertedArea: convert(width * height, "area", from, to),
  }));
  const oneConverted = convert(1, "area", from, to);
  const oneRounded = Number(formatResult(oneConverted, 2));
  return {
    from, to, lengthFrom, lengthTo,
    sourceSymbol: from === "ft2" ? "ft²" : "m²",
    targetSymbol: from === "ft2" ? "m²" : "ft²",
    shapes,
    // Each pair is drawn with the same side scale, not individually resized.
    pixelsPerUnit: 280 / Math.max(...shapes.flatMap(shape => [shape.width, shape.height])),
    rounding: {
      sourceTotal: 2,
      oneConverted,
      oneRounded,
      totalConverted: convert(2, "area", from, to),
      sumAfterRounding: fractionNumber(add(decimal(oneRounded), decimal(oneRounded))),
    },
  };
}

export const areaReferences = {
  ft2: createReference("ft2", [[12, 10], [20, 6]]),
  m2: createReference("m2", [[5, 4], [10, 2]]),
};
