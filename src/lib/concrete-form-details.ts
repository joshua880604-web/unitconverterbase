import { calculateGeometry, type VolumeSection } from "./geometry";
import { lengthFraction } from "./geometry-fractions";
import {
  decimal,
  fraction,
  divide,
  multiply,
  fractionNumber,
  type Fraction,
} from "./decimal-fraction";
const foot = decimal(0.3048);
const feet = (value: number | undefined, unit: string | undefined) =>
  divide(lengthFraction(value, unit), foot);
const display = (value: Fraction) => {
  const result = fractionNumber(value);
  return Number.isFinite(result) && (value.n === 0n || result > 0)
    ? result
    : null;
};
/** Display-only geometry for a single cylinder, before quantity and allowance. */
export function tubeDetails(section: VolumeSection) {
  if (section.mode !== "cylinder")
    throw new Error("Choose a solid cylindrical form.");
  calculateGeometry("volume", [section]);
  const diameter = feet(section.diameter, section.unit);
  const radius = divide(diameter, decimal(2));
  const height = feet(section.depth, section.depthUnit);
  const area = multiply(multiply(radius, radius), decimal(Math.PI));
  return {
    radiusFeet: display(radius),
    crossSectionSquareFeet: display(area),
    heightFeet: display(height),
    cubicFeet: display(multiply(area, height)),
  };
}
/** A staircase is a sum of solid rectangles, with its uppermost tread included. */
export function stepDetails(section: VolumeSection) {
  if (section.mode !== "steps")
    throw new Error("Choose filled treads on a flat base.");
  calculateGeometry("volume", [section]);
  const width = feet(section.width, section.unit);
  const tread = feet(section.treadDepth, section.treadUnit);
  const rise = feet(section.depth, section.depthUnit);
  const count = BigInt(section.treadCount!);
  const factor = fraction(count * (count + 1n), 2n);
  return {
    runFeet: display(multiply(tread, decimal(section.treadCount!))),
    heightFeet: display(multiply(rise, decimal(section.treadCount!))),
    widthFeet: display(width),
    treadFeet: display(tread),
    riseFeet: display(rise),
    layerFactor: display(factor),
    cubicFeet: display(
      multiply(multiply(multiply(width, tread), rise), factor),
    ),
  };
}
