import { feetAndInchesToCm, cmToFeetAndInches, formatHeight } from "../lib/height";
import { decimal, subtract, fractionNumber } from "../lib/decimal-fraction";

/** Two different records that share the same whole-foot part. */
export const heightNotationExamples = [
  { id: "decimal-feet", label: "5.5 decimal feet", feet: 5, inches: 6, centimeters: feetAndInchesToCm(5, 6) },
  { id: "feet-and-inches", label: "5 ft 5 in", feet: 5, inches: 5, centimeters: feetAndInchesToCm(5, 5) },
];

const centimeters = 180;
const parts = cmToFeetAndInches(centimeters);
const roundedTotalInches = parts.feet * 12 + Math.round(parts.inches);
const roundedFeet = Math.floor(roundedTotalInches / 12);
const roundedInches = roundedTotalInches % 12;
const fromRoundedLabel = feetAndInchesToCm(roundedFeet, roundedInches);
export const heightRoundingReference = {
  centimeters,
  preciseLabel: formatHeight(centimeters, 6),
  roundedLabel: formatHeight(centimeters, 0),
  fromRoundedLabel,
  difference: fractionNumber(subtract(decimal(fromRoundedLabel), decimal(centimeters))),
};
