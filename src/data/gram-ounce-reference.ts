import { convert } from "../lib/conversion";
import { decimal, multiply, subtract, fractionNumber } from "../lib/decimal-fraction";
import { ounceDefinitions } from "./inch-ounce-reference";

export const gramOunceRecords = [
  { label: "One weight ounce", grams: ounceDefinitions.avoirdupoisGrams },
  { label: "One avoirdupois pound", grams: 453.59237 },
  { label: "A 1 lb 8 oz mass", grams: 680.388555 },
].map(record => ({ ...record, ounces: convert(record.grams, "weight", "g", "oz") }));

const grams = 250;
const ounces = convert(grams, "weight", "g", "oz");
const roundedOunces = Math.round(ounces);
const gramsFromRounded = fractionNumber(multiply(decimal(roundedOunces), decimal(ounceDefinitions.avoirdupoisGrams)));
export const gramOunceRounding = {
  grams, ounces, roundedOunces, gramsFromRounded,
  difference: fractionNumber(subtract(decimal(gramsFromRounded), decimal(grams))),
};
