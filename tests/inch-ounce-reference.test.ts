import assert from "node:assert/strict";
import { test } from "node:test";
import { inchFractionReferences, inchToleranceReference, ounceDefinitions, ouncePackageReference } from "../src/data/inch-ounce-reference";
import { convert, formatResult } from "../src/lib/conversion";
import { convertList } from "../src/lib/conversion-list";

test("fractional and mixed inch references preserve their full decimal values", () => {
  assert.deepEqual(inchFractionReferences.map(item => item.value), [0.125, 0.25, 0.375, 1.25]);
  assert.deepEqual(inchFractionReferences.map(item => formatResult(item.millimeters, 6)), ["3.175", "6.35", "9.525", "31.75"]);
  assert.equal(inchFractionReferences[3].value, 1 + 1 / 4);
});

test("nominal dimensions, tolerances and permitted endpoints use the same length factor", () => {
  const reference = inchToleranceReference;
  assert.equal(reference.minimum, 0.495);
  assert.equal(reference.maximum, 0.505);
  assert.equal(formatResult(reference.millimeters, 6), "12.7");
  assert.equal(formatResult(reference.toleranceMillimeters, 6), "0.127");
  assert.equal(formatResult(reference.minimumMillimeters, 6), "12.573");
  assert.equal(formatResult(reference.maximumMillimeters, 6), "12.827");
  assert.ok(Math.abs(reference.minimumMillimeters + reference.toleranceMillimeters - reference.millimeters) < 1e-12);
  assert.ok(Math.abs(reference.maximumMillimeters - reference.toleranceMillimeters - reference.millimeters) < 1e-12);
});

test("ounce definitions keep the two mass units and two volume units distinct", () => {
  assert.equal(formatResult(ounceDefinitions.avoirdupoisGrams, 9), "28.349523125");
  assert.equal(ounceDefinitions.troyGrams, 31.1034768);
  assert.equal(formatResult(ounceDefinitions.usFluidMilliliters, 10), "29.5735295625");
  assert.equal(formatResult(ounceDefinitions.imperialFluidMilliliters, 10), "28.4130625");
  assert.notEqual(ounceDefinitions.avoirdupoisGrams, ounceDefinitions.troyGrams);
  assert.notEqual(ounceDefinitions.usFluidMilliliters, ounceDefinitions.imperialFluidMilliliters);
  assert.equal(ouncePackageReference.totalOunces, 24);
  assert.equal(formatResult(ouncePackageReference.grams, 9), "680.388555");
  assert.ok(Math.abs(ouncePackageReference.grams - convert(1.5, "weight", "lb", "g")) < 1e-12);
});

test("new landing-page list records stay numeric and preserve all source precision", () => {
  const inch = { category: "length", from: "inch", to: "mm", precision: 6 };
  assert.deepEqual(convertList("0.125\n0.25\n0.375\n1.25", inch).map(row => row.formatted), ["3.175", "6.35", "9.525", "31.75"]);
  assert.throws(() => convertList("0.125\n1/4", inch));
  const mass = { category: "weight", from: "oz", to: "g", precision: 9 };
  assert.deepEqual(convertList("1\n8\n16", mass).map(row => row.formatted), ["28.349523125", "226.796185", "453.59237"]);
  assert.throws(() => convertList("8 fl oz", mass));
  assert.throws(() => convertList("1 lb 8 oz", mass));
  const rounded = convertList("1", { ...mass, precision: 0 });
  assert.equal(rounded[0].formatted, "28");
  assert.equal(rounded[0].result, convertList("1", mass)[0].result);
});
