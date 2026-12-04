import { test } from "node:test";
import assert from "node:assert/strict";
import { poundsOuncesToPounds, splitDecimalPounds, PoundsOuncesError } from "../src/lib/pounds-ounces";
import { convert, formatResult } from "../src/lib/conversion";
import { convertList } from "../src/lib/conversion-list";
import { toolContent } from "../src/data/tool-content";
import { pageIntents } from "../src/data/search-intents";

test("pounds and ounces use the avoirdupois base of 16 before kilogram conversion", () => {
  assert.equal(poundsOuncesToPounds(10, 8), 10.5);
  assert.equal(convert(poundsOuncesToPounds(10, 8), "weight", "lb", "kg"), 4.762719885);
  assert.equal(poundsOuncesToPounds(0, 16), 1);
  assert.equal(poundsOuncesToPounds(1, 24), 2.5);
  assert.equal(poundsOuncesToPounds(0, 0.5), 0.03125);
  assert.equal(poundsOuncesToPounds(0, 0), 0);
  assert.equal(Object.is(poundsOuncesToPounds(-0, -0), -0), false);
});
test("mixed input rejects invalid whole pounds and ounce amounts with field-specific errors", () => {
  for (const pounds of [-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => poundsOuncesToPounds(pounds, 0), error => error instanceof PoundsOuncesError && error.field === "pounds");
  for (const ounces of [-0.1, NaN, Infinity])
    assert.throws(() => poundsOuncesToPounds(1, ounces), error => error instanceof PoundsOuncesError && error.field === "ounces");
});
test("mixed input rejects underflow, absorbed ounce contributions and oversized totals", () => {
  assert.throws(() => poundsOuncesToPounds(0, Number.MIN_VALUE), /too small/);
  assert.throws(() => poundsOuncesToPounds(Number.MAX_SAFE_INTEGER, 1), /too small/);
  assert.throws(() => poundsOuncesToPounds(1, 1e308), /too large/);
  assert.throws(() => poundsOuncesToPounds(Number.MAX_SAFE_INTEGER, 32), /too large/);
});
test("switching pound formats preserves numeric values, not display-rounded strings", () => {
  for (const value of [0, 0.03125, 1.1, 10.5, 10.8, 150.125, 1.0000000000001, 1e-100, Number.MAX_SAFE_INTEGER]) {
    const parts = splitDecimalPounds(value);
    assert.equal(poundsOuncesToPounds(parts.pounds, parts.ounces), value);
    assert.ok(parts.ounces >= 0 && parts.ounces < 16);
  }
  assert.deepEqual(splitDecimalPounds(1.1), { pounds: 1, ounces: 1.6 });
  assert.deepEqual(splitDecimalPounds(10.5), { pounds: 10, ounces: 8 });
  for (const value of [-1, Infinity, NaN, 1e20]) assert.throws(() => splitDecimalPounds(value), /nonnegative amount/);
});
test("decimal-pound lists remain decimal and follow final display precision", () => {
  const settings = { category: "weight", from: "lb", to: "kg", precision: 8 };
  const rows = convertList("10\n12\n10.5\n150", settings);
  assert.deepEqual(rows.map(row => row.formatted), ["4.5359237", "5.44310844", "4.76271989", "68.0388555"]);
  assert.notEqual(convertList("10.8", settings)[0].result, rows[2].result);
  const rounded = convertList("10\n12\n10.5\n150", { ...settings, precision: 0 });
  assert.deepEqual(rows.map(row => row.result), rounded.map(row => row.result));
  assert.equal(formatResult(rows[2].result, 4), "4.7627");
});
test("pound modes, numeric examples and method aliases stay on one directional URL", () => {
  assert.deepEqual(Object.entries(toolContent).filter(([, content]) => content.allowPoundsOunces).map(([slug]) => slug), ["lbs-to-kg"]);
  for (const keyword of ["lbs to kg", "lb to kg", "pounds to kilograms", "lbs to kgs", "pounds and ounces to kg", "lbs to kg formula", "10 lbs to kg", "12 lbs to kg", "165 lbs to kg", "185 lbs to kg"])
    assert.deepEqual(pageIntents.filter(page => [page.primaryKeyword, ...page.supportingKeywords].includes(keyword)).map(page => page.url), ["/weight/lbs-to-kg/"]);
  assert.deepEqual(pageIntents.filter(page => page.primaryKeyword === "kg to lbs").map(page => page.url), ["/weight/kg-to-lbs/"]);
});
