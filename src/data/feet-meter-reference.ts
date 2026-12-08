import { convert } from "../lib/conversion";
import { feetInchesToFeet, formatFeetInches, splitDecimalFeet } from "../lib/feet-inches";
import { decimal, multiply, fractionNumber } from "../lib/decimal-fraction";

export const feetMeterInputs = [
  { feet: 5, inches: 6 },
  { feet: 5, inches: 5 },
  { feet: 5, inches: 10 },
  { feet: 6, inches: 2 },
].map(parts => {
  const decimalFeet = feetInchesToFeet(parts.feet, parts.inches);
  return { ...parts, decimalFeet, meters: convert(decimalFeet, "length", "ft", "m") };
});

export const meterFeetResults = [1.75, 1.8, 2].map(meters => {
  const feet = convert(meters, "length", "m", "ft");
  return { meters, feet, compound: formatFeetInches(feet, 6) };
});

const meters = 1.8;
const decimalFeet = convert(meters, "length", "m", "ft");
const parts = splitDecimalFeet(decimalFeet);
const roundedTotalInches = parts.feet * 12 + Math.round(parts.inches);
const wholeFeet = Math.round(decimalFeet);
export const meterFeetRounding = {
  meters,
  wholeFeet,
  wholeFeetMeters: fractionNumber(multiply(decimal(wholeFeet), decimal(0.3048))),
  wholeInchLabel: formatFeetInches(decimalFeet, 0),
  wholeInchMeters: fractionNumber(multiply(decimal(roundedTotalInches), decimal(0.0254))),
};
