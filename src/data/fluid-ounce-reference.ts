import { convert } from "../lib/conversion";
import { decimal, multiply, subtract, fractionNumber } from "../lib/decimal-fraction";

export const fluidOunceDefinitions = {
  usMilliliters: convert(1, "volume", "floz", "ml"),
  imperialMilliliters: convert(1, "volume", "impfloz", "ml"),
};

export const fluidOunceSameVolumes = [30, 250, 500].map(milliliters => ({
  milliliters,
  us: convert(milliliters, "volume", "ml", "floz"),
  imperial: convert(milliliters, "volume", "ml", "impfloz"),
}));

export const fluidOunceSameCounts = [1, 8, 12, 16, 20].map(ounces => ({
  ounces,
  us: convert(ounces, "volume", "floz", "ml"),
  imperial: convert(ounces, "volume", "impfloz", "ml"),
}));

const roundedMilliliters = 355;
const originalUsOunces = 12;
const originalMilliliters = fractionNumber(multiply(decimal(originalUsOunces), decimal(fluidOunceDefinitions.usMilliliters)));
export const fluidOunceLabels = {
  thirtyMilliliters: 30,
  thirtyUsOunces: convert(30, "volume", "ml", "floz"),
  ounceDifferenceMilliliters: fractionNumber(subtract(decimal(30), decimal(fluidOunceDefinitions.usMilliliters))),
  originalUsOunces,
  originalMilliliters,
  roundedMilliliters,
  ouncesFromRounded: convert(roundedMilliliters, "volume", "ml", "floz"),
  labelDifferenceMilliliters: fractionNumber(subtract(decimal(roundedMilliliters), decimal(originalMilliliters))),
};
