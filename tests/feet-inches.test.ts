import assert from "node:assert/strict";
import { test } from "node:test";
import { feetInchesToFeet, splitDecimalFeet, formatFeetInches, FeetInchesError } from "../src/lib/feet-inches";
import { convert, formatResult } from "../src/lib/conversion";
import { feetMeterInputs, meterFeetResults, meterFeetRounding } from "../src/data/feet-meter-reference";
import { convertList } from "../src/lib/conversion-list";
import { swapConversion } from "../src/lib/conversion-swap";
import { pageIntents } from "../src/data/search-intents";

test("feet and inches retain their base of twelve and normalize extra inches", () => {
  assert.equal(feetInchesToFeet(5, 6), 5.5);
  assert.equal(feetInchesToFeet(5, 15), 6.25);
  assert.equal(feetInchesToFeet(0, 12), 1);
  assert.equal(feetInchesToFeet(0, 0.5), 1 / 24);
  assert.equal(Object.is(feetInchesToFeet(-0, -0), -0), false);
  assert.equal(formatResult(convert(feetInchesToFeet(5, 10), "length", "ft", "m"), 6), "1.778");
  assert.equal(formatResult(convert(feetInchesToFeet(6, 2), "length", "ft", "m"), 6), "1.8796");
  assert.equal(formatResult(convert(feetInchesToFeet(5, 6.5), "length", "ft", "m"), 6), "1.6891");
});

test("compound input rejects invalid feet, invalid inches, overflowing or lost parts", () => {
  for (const feet of [5.5, -1, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1]) assert.throws(() => feetInchesToFeet(feet, 0), FeetInchesError);
  for (const inches of [-1, Infinity, NaN]) assert.throws(() => feetInchesToFeet(0, inches), FeetInchesError);
  assert.throws(() => feetInchesToFeet(Number.MAX_SAFE_INTEGER, 12));
  assert.throws(() => feetInchesToFeet(1, Number.MIN_VALUE));
  assert.throws(() => feetInchesToFeet(0, Number.MIN_VALUE));
  assert.throws(() => feetInchesToFeet(1e15, 0.01));
});

test("compound results preserve split values and carry rounded twelve-inch remainders", () => {
  assert.deepEqual(splitDecimalFeet(5.5), { feet: 5, inches: 6 });
  assert.deepEqual(splitDecimalFeet(6.25), { feet: 6, inches: 3 });
  assert.equal(formatFeetInches(0), "0 ft 0 in");
  assert.equal(formatFeetInches(convert(1.75, "length", "m", "ft"), 6), "5 ft 8.897638 in");
  assert.equal(formatFeetInches(convert(1.8, "length", "m", "ft"), 0), "5 ft 11 in");
  assert.equal(formatFeetInches(convert(1.828799, "length", "m", "ft"), 2), "6 ft 0 in");
  assert.equal(formatFeetInches(5.999999, 2), "6 ft 0 in");
  assert.equal(formatFeetInches(1e-20, 4), "0 ft 1.2000e-19 in");
  assert.match(formatFeetInches(Number.MAX_SAFE_INTEGER), /^9,007,199,254,740,991 ft 0 in$/);
  for (const value of [-1, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1]) assert.throws(() => formatFeetInches(value));
  assert.throws(() => formatFeetInches(5.5, 11));
});

test("splitting decimal feet and rejoining preserves original lengths at normal scales", () => {
  for (const value of [0, 1e-9, 0.25, 5.5, 5 + 5/12, 5 + 10/12, 6.25, 1000.5]) {
    const parts = splitDecimalFeet(value);
    assert.ok(parts.inches >= 0 && parts.inches < 12);
    assert.equal(feetInchesToFeet(parts.feet, parts.inches), value);
  }
});

test("directional reference facts use full feet and inch values", () => {
  assert.deepEqual(feetMeterInputs.map(record => formatResult(record.meters, 6)), ["1.6764", "1.651", "1.778", "1.8796"]);
  assert.deepEqual(meterFeetResults.map(record => record.compound), ["5 ft 8.897638 in", "5 ft 10.866142 in", "6 ft 6.740157 in"]);
  assert.equal(meterFeetRounding.wholeFeet, 6);
  assert.equal(meterFeetRounding.wholeFeetMeters, 1.8288);
  assert.equal(meterFeetRounding.wholeInchLabel, "5 ft 11 in");
  assert.equal(meterFeetRounding.wholeInchMeters, 1.8034);
});

test("raw swaps and independent lists keep meter lengths separate from compound display rounding", () => {
  const next = swapConversion(1.8, "length", "m", "ft");
  assert.equal(formatFeetInches(next.value, 0), "5 ft 11 in");
  assert.equal(swapConversion(next.value, "length", "ft", "m", next.memory).value, 1.8);
  assert.deepEqual(convertList("1\n5.5\n6\n10", { category: "length", from: "ft", to: "m", precision: 6 }).map(row => row.formatted), ["0.3048", "1.6764", "1.8288", "3.048"]);
  assert.deepEqual(convertList("1\n1.75\n1.8\n2", { category: "length", from: "m", to: "ft", precision: 6 }).map(row => row.formatted), ["3.28084", "5.74147", "5.905512", "6.56168"]);
  assert.throws(() => convertList("5 ft 10 in", { category: "length", from: "ft", to: "m", precision: 6 }));
});

test("research-backed format and question aliases have one existing directional owner", () => {
  for (const [keyword, url] of [["feet and inches to meters", "/length/feet-to-meters/"], ["how many meters in a foot", "/length/feet-to-meters/"], ["meters to feet and inches", "/length/meters-to-feet/"], ["how many feet in a meter", "/length/meters-to-feet/"], ["1.75 m in feet", "/length/meters-to-feet/"]]) {
    const owners = pageIntents.filter(page => [page.primaryKeyword, ...page.supportingKeywords].includes(keyword));
    assert.deepEqual(owners.map(page => page.url), [url]);
  }
});
