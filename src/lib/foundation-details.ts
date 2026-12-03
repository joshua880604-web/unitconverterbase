import { calculateGeometry, type VolumeSection } from "./geometry";
import { postHoleParts } from "./post-hole";
import { lengthFraction } from "./geometry-fractions";
import {
  add,
  decimal,
  divide,
  fractionNumber,
  multiply,
  subtract,
  type Fraction,
} from "./decimal-fraction";
const foot = decimal(0.3048);
const squareFoot = multiply(foot, foot);
const cubicFoot = multiply(squareFoot, foot);
// These are explanatory display values. A valid net result may have a gross
// component outside Number's range; omit that breakdown rather than reject it.
const display = (value: Fraction) => {
  const result = fractionNumber(value);
  return Number.isFinite(result) && result >= 0 ? result : null;
};
export function footingDetails(section: VolumeSection) {
  if (section.mode !== "strip" && section.mode !== "perimeter")
    throw new Error("Choose a strip or perimeter footing.");
  calculateGeometry("volume", [section]);
  const length = lengthFraction(section.length, section.unit);
  const band = lengthFraction(section.footingWidth, section.footingWidthUnit);
  if (section.mode === "strip")
    return {
      footprintSquareFeet: display(divide(multiply(length, band), squareFoot)),
      innerLengthFeet: null,
      innerWidthFeet: null,
    };
  const width = lengthFraction(section.width, section.unit);
  const twiceBand = multiply(band, decimal(2));
  const innerLength = subtract(length, twiceBand);
  const innerWidth = subtract(width, twiceBand);
  const face = subtract(
    multiply(length, width),
    multiply(innerLength, innerWidth),
  );
  return {
    footprintSquareFeet: display(divide(face, squareFoot)),
    innerLengthFeet: display(divide(innerLength, foot)),
    innerWidthFeet: display(divide(innerWidth, foot)),
  };
}
export function postHoleDetails(section: VolumeSection) {
  if (section.mode !== "post-hole") throw new Error("Choose a post-hole fill.");
  calculateGeometry("volume", [section]);
  const hole = postHoleParts({ ...section, postShape: "none" });
  const net = postHoleParts(section);
  const volume = (parts: { rational: Fraction; circular: Fraction }) =>
    add(parts.rational, multiply(parts.circular, decimal(Math.PI)));
  const displaced = {
    rational: subtract(hole.rational, net.rational),
    circular: subtract(hole.circular, net.circular),
  };
  return {
    holeCubicFeet: display(divide(volume(hole), cubicFoot)),
    displacedCubicFeet: display(divide(volume(displaced), cubicFoot)),
    concreteCubicFeet: display(divide(volume(net), cubicFoot)),
  };
}
