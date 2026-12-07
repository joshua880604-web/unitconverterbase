import { test } from "node:test";
import assert from "node:assert/strict";
import { heightNotationExamples, heightRoundingReference } from "../src/data/height-reference";
import {
  cmToFeetAndInches,
  feetAndInchesToCm,
  formatHeight,
} from "../src/lib/height";

function close(actual: number, expected: number) {
  assert.ok(
    Math.abs(actual - expected) <= Math.max(1, Math.abs(expected)) * 1e-12,
    `${actual} differs from ${expected}`,
  );
}

test("whole feet and fractional inches use exact unit definitions", () => {
  close(feetAndInchesToCm(5, 6), 167.64);
  close(feetAndInchesToCm(5, 6.5), 168.91);
  close(feetAndInchesToCm(0, 12), 30.48);
  close(feetAndInchesToCm(5, 15), 190.5);
});
test("centimeters split into whole feet and inches below twelve", () => {
  assert.deepEqual(cmToFeetAndInches(0), { feet: 0, inches: 0 });
  assert.deepEqual(cmToFeetAndInches(30.48), { feet: 1, inches: 0 });
  assert.deepEqual(cmToFeetAndInches(182.88), { feet: 6, inches: 0 });
  assert.deepEqual(cmToFeetAndInches(feetAndInchesToCm(5, 6)), {
    feet: 5,
    inches: 6,
  });
  const result = cmToFeetAndInches(180);
  assert.equal(result.feet, 5);
  close(result.inches, 10.866141732283467);
});
test("height display rounds inches and carries twelve into a whole foot", () => {
  assert.equal(formatHeight(180, 4), "5 ft 10.8661 in");
  assert.equal(formatHeight(180, 0), "5 ft 11 in");
  assert.equal(formatHeight(182.8799, 2), "6 ft 0 in");
  assert.equal(formatHeight(30.48, 10), "1 ft 0 in");
});
test("tiny positive heights retain a nonzero inch result", () => {
  assert.equal(formatHeight(1e-9, 4), "0 ft 3.9370e-10 in");
  assert.ok(cmToFeetAndInches(1e-20).inches > 0);
});
test("compound inputs reject fractions of a foot, negatives, nonfinite values, and overflow", () => {
  for (const feet of [5.5, -1, NaN, Infinity])
    assert.throws(() => feetAndInchesToCm(feet, 0));
  for (const inches of [-1, NaN, Infinity])
    assert.throws(() => feetAndInchesToCm(0, inches));
  for (const cm of [-1, NaN, Infinity])
    assert.throws(() => cmToFeetAndInches(cm));
  assert.throws(() => feetAndInchesToCm(Number.MAX_VALUE, 0));
  assert.throws(() => formatHeight(180, 11));
});
test("raw compound parts preserve height through a conversion round trip", () => {
  for (const cm of [
    0, 1e-6, 1, 2.54, 30.48, 167.64, 180, 182.8799, 190.5, 1000,
  ]) {
    const { feet, inches } = cmToFeetAndInches(cm);
    assert.ok(inches >= 0 && inches < 12);
    close(feetAndInchesToCm(feet, inches), cm);
  }
});

test("large whole-foot counts retain their displayed digits", () => {
  assert.match(formatHeight(1e20), /^3,280,839,895,013,123,600 ft /);
});

test("height notation references distinguish decimal feet from remaining inches", () => {
  assert.deepEqual(heightNotationExamples.map(({ feet, inches }) => ({ feet, inches })), [
    { feet: 5, inches: 6 },
    { feet: 5, inches: 5 },
  ]);
  close(heightNotationExamples[0].centimeters, 167.64);
  close(heightNotationExamples[1].centimeters, 165.1);
  close(heightNotationExamples[0].centimeters - heightNotationExamples[1].centimeters, 2.54);
});

test("the original centimeter height differs from entering its rounded label", () => {
  assert.equal(heightRoundingReference.centimeters, 180);
  assert.equal(heightRoundingReference.preciseLabel, "5 ft 10.866142 in");
  assert.equal(heightRoundingReference.roundedLabel, "5 ft 11 in");
  assert.equal(heightRoundingReference.fromRoundedLabel, 180.34);
  assert.equal(heightRoundingReference.difference, 0.34);
  const raw = cmToFeetAndInches(heightRoundingReference.centimeters);
  close(feetAndInchesToCm(raw.feet, raw.inches), 180);
});
