import { test } from "node:test";
import assert from "node:assert/strict";
import { poundsOuncesToPounds, splitDecimalPounds, formatPoundsOunces, PoundsOuncesError } from "../src/lib/pounds-ounces";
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
test("mixed pound input also converts gram records using the same mass", () => {
  assert.equal(convert(poundsOuncesToPounds(1, 8), "weight", "lb", "g"), 680.388555);
  assert.equal(formatResult(convert(poundsOuncesToPounds(0, 0.5), "weight", "lb", "g"), 10), "14.1747615625");
  assert.equal(formatResult(convert(poundsOuncesToPounds(1, 24), "weight", "lb", "g"), 8), "1,133.980925");
});
test("compound results label whole pounds and remaining avoirdupois ounces", () => {
  assert.equal(formatPoundsOunces(convert(100, "weight", "g", "lb"), 6), "0 lb 3.527396 oz");
  assert.equal(formatPoundsOunces(convert(500, "weight", "g", "lb"), 6), "1 lb 1.636981 oz");
  assert.equal(formatPoundsOunces(convert(680.388555, "weight", "g", "lb"), 6), "1 lb 8 oz");
  assert.equal(formatPoundsOunces(0), "0 lb 0 oz");
  assert.equal(formatPoundsOunces(-0), "0 lb 0 oz");
  assert.equal(formatPoundsOunces(1), "1 lb 0 oz");
});
test("compound display rounds the ounce field and carries sixteen ounces", () => {
  assert.equal(formatPoundsOunces(1 + 15.994 / 16, 2), "1 lb 15.99 oz");
  assert.equal(formatPoundsOunces(1 + 15.995 / 16, 2), "2 lb 0 oz");
  assert.equal(formatPoundsOunces(0.9999999, 4), "1 lb 0 oz");
  assert.equal(formatPoundsOunces(1 + 0.5 / 16, 0), "1 lb 1 oz");
  assert.equal(formatPoundsOunces(1 + 0.1 / 16, 0), "1 lb 0 oz");
  assert.equal(formatPoundsOunces(0.1 / 16, 0), "0 lb 1e-1 oz");
});
test("compound formatting leaves full mass values available for a reverse conversion", () => {
  const pounds = convert(500, "weight", "g", "lb");
  assert.equal(formatPoundsOunces(pounds, 0), "1 lb 2 oz");
  assert.equal(formatPoundsOunces(pounds, 6), "1 lb 1.636981 oz");
  assert.ok(Math.abs(convert(pounds, "weight", "lb", "g") - 500) < 1e-12);
  assert.match(formatPoundsOunces(1e-100, 4), /^0 lb 1\.6000e-99 oz$/);
});
test("compound results reject unsupported values without clamping the mass", () => {
  for (const value of [-1, Infinity, NaN, 1e20]) assert.throws(() => formatPoundsOunces(value), /nonnegative amount/);
  for (const precision of [-1, 11, 1.5, NaN]) assert.throws(() => formatPoundsOunces(1, precision), /Invalid precision/);
  assert.equal(formatPoundsOunces(Number.MAX_SAFE_INTEGER, 0), "9,007,199,254,740,991 lb 0 oz");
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
  assert.deepEqual(Object.entries(toolContent).filter(([, content]) => content.allowPoundsOunces).map(([slug]) => slug), ["lbs-to-kg", "pounds-to-grams"]);
  assert.deepEqual(Object.entries(toolContent).filter(([, content]) => content.allowPoundsOuncesResult).map(([slug]) => slug), ["kg-to-lbs", "grams-to-pounds"]);
  for (const [keyword, url] of [["grams to pounds and ounces", "/weight/grams-to-pounds/"], ["pounds and ounces to grams", "/weight/pounds-to-grams/"]])
    assert.deepEqual(pageIntents.filter(page => [page.primaryKeyword, ...page.supportingKeywords].includes(keyword)).map(page => page.url), [url]);
  for (const keyword of ["lbs to kg", "lb to kg", "pounds to kilograms", "lbs to kgs", "pounds and ounces to kg", "lbs to kg formula", "0.8 lbs to kg", "6 lbs to kg", "8 lbs to kg", "10 lbs to kg", "12 lbs to kg", "165 lbs to kg", "185 lbs to kg"])
    assert.deepEqual(pageIntents.filter(page => [page.primaryKeyword, ...page.supportingKeywords].includes(keyword)).map(page => page.url), ["/weight/lbs-to-kg/"]);
  assert.deepEqual(pageIntents.filter(page => page.primaryKeyword === "kg to lbs").map(page => page.url), ["/weight/kg-to-lbs/"]);
});
