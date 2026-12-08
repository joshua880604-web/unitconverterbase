import assert from "node:assert/strict";
import { test } from "node:test";
import { inchFractionReferences, inchToleranceReference } from "../src/data/inch-ounce-reference";
import { gramOunceRecords, gramOunceRounding } from "../src/data/gram-ounce-reference";
import { convert, formatResult } from "../src/lib/conversion";
import { convertList } from "../src/lib/conversion-list";

test("the shared inch references express the same dimensions in centimeters and millimeters", () => {
  assert.deepEqual(inchFractionReferences.map(item => formatResult(item.centimeters, 6)), ["0.3175", "0.635", "0.9525", "3.175"]);
  for (const item of inchFractionReferences) assert.ok(Math.abs(item.centimeters * 10 - item.millimeters) < 1e-12);
  const tolerance = inchToleranceReference;
  assert.equal(formatResult(tolerance.centimeters, 6), "1.27");
  assert.equal(formatResult(tolerance.toleranceCentimeters, 6), "0.0127");
  assert.equal(formatResult(tolerance.minimumCentimeters, 6), "1.2573");
  assert.equal(formatResult(tolerance.maximumCentimeters, 6), "1.2827");
  assert.equal(formatResult(convert(5.5, "length", "inch", "cm"), 6), "13.97");
  assert.ok(Math.abs(convert(24, "length", "inch", "cm") - 60.96) < 1e-12);
});

test("gram ounce records identify one ounce, one pound and a compound package mass", () => {
  assert.deepEqual(gramOunceRecords.map(record => formatResult(record.ounces, 6)), ["1", "16", "24"]);
  assert.deepEqual(gramOunceRecords.map(record => record.grams), [28.349523125, 453.59237, 680.388555]);
  assert.equal(formatResult(convert(500, "weight", "g", "oz"), 6), "17.636981");
});

test("whole-ounce rounding is a new mass while raw reverse conversion preserves the original", () => {
  const reference = gramOunceRounding;
  assert.equal(reference.grams, 250);
  assert.equal(formatResult(reference.ounces, 6), "8.81849");
  assert.equal(reference.roundedOunces, 9);
  assert.equal(reference.gramsFromRounded, 255.145708125);
  assert.equal(reference.difference, 5.145708125);
  assert.ok(Math.abs(convert(reference.ounces, "weight", "oz", "g") - 250) < 1e-12);
});

test("centimeter and total-ounce lists keep numeric records and unrounded calculation values", () => {
  const inch = { category: "length", from: "inch", to: "cm", precision: 6 };
  assert.deepEqual(convertList("1\n5.5\n12\n24", inch).map(row => row.formatted), ["2.54", "13.97", "30.48", "60.96"]);
  assert.throws(() => convertList("5 1/2", inch));
  const mass = { category: "weight", from: "g", to: "oz", precision: 10 };
  assert.deepEqual(convertList("28.349523125\n100\n250\n500", mass).map(row => row.formatted), ["1", "3.527396195", "8.8184904874", "17.6369809748"]);
  const rounded = convertList("250", { ...mass, precision: 0 });
  assert.equal(rounded[0].formatted, "9");
  assert.equal(rounded[0].result, convertList("250", mass)[0].result);
});
