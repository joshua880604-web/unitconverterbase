import assert from "node:assert/strict";
import { test } from "node:test";
import { convert } from "../src/lib/conversion";
import { formatPoundsOunces } from "../src/lib/pounds-ounces";
import { convertList } from "../src/lib/conversion-list";
import { swapConversion } from "../src/lib/conversion-swap";
import { decimal, subtract, multiply, fractionNumber } from "../src/lib/decimal-fraction";
import { kilogramCompoundExamples, kilogramCarryExample } from "../src/data/compound-mass";
import { pageIntents } from "../src/data/search-intents";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { validateCalculation, calculationFragment, readCalculationFragment, describeCalculation, type CalculationState } from "../src/lib/calculation-share";

const tool = tools.find(tool => tool.slug === "kg-to-lbs")!;
const config = shareConfig(tool, toolContent[tool.slug]);
test("kilogram records produce known compound mass results including exact reference pounds", () => {
  for (const [kg, answer] of [[1, "2 lb 3.273962 oz"], [3.5, "7 lb 11.458867 oz"], [0.45359237, "1 lb 0 oz"], [0.680388555, "1 lb 8 oz"], [4.762719885, "10 lb 8 oz"], [0, "0 lb 0 oz"]] as const)
    assert.equal(formatPoundsOunces(convert(kg, "weight", "kg", "lb"), 6), answer);
  assert.deepEqual(kilogramCompoundExamples.map(example => example.kilograms), [1, 3.5, 4.762719885]);
});
test("kilogram carry example distinguishes the rounded label from the original measurement", () => {
  const example = kilogramCarryExample;
  const rawPounds = convert(example.kilograms, "weight", "kg", "lb");
  assert.equal(formatPoundsOunces(rawPounds, 6), "1 lb 15.997011 oz");
  assert.equal(formatPoundsOunces(rawPounds, example.precision), "2 lb 0 oz");
  assert.ok(rawPounds < 2);
  const fromLabel = convert(example.roundedPounds, "weight", "lb", "kg");
  assert.equal(fromLabel, 0.90718474);
  assert.equal(fractionNumber(multiply(subtract(decimal(fromLabel), decimal(example.kilograms)), decimal(1000))), 0.08474);
  const swapped = swapConversion(example.kilograms, "weight", "kg", "lb");
  assert.equal(swapped.value, rawPounds);
  assert.equal(swapConversion(swapped.value, "weight", "lb", "kg", swapped.memory).value, example.kilograms);
});
test("kg compound shares retain original scalar input and selected precision, not displayed parts", () => {
  const state: CalculationState = { v: 1, tool: tool.slug, from: "kg", to: "lb", mode: "decimal", value: "0.9071", p: 2, out: "pounds" };
  assert.equal(config.poundOutput, true);
  assert.deepEqual(readCalculationFragment(calculationFragment(state, config), config), state);
  assert.equal(describeCalculation(state, config).resultLabel, "2 lb 0 oz");
  const payload = JSON.parse(decodeURIComponent(calculationFragment(state, config).slice(5)));
  assert.equal(payload.value, "0.9071"); assert.equal(Object.hasOwn(payload, "result"), false); assert.equal(Object.hasOwn(payload, "whole"), false);
  for (const value of ["-1", "1e20"]) {
    assert.throws(() => validateCalculation({ ...state, value }, config), /nonnegative amount/);
    assert.equal(validateCalculation({ ...state, value, out: "decimal" }, config).value, value);
  }
  assert.throws(() => validateCalculation({ ...state, to: "oz" }, config), /pound result/);
});
test("compound kilogram aliases have one directional owner and decimal lists keep independent results", () => {
  for (const keyword of ["kg to lbs and oz", "kg to pounds and ounces", "kilograms to pounds and ounces", "kg to lbs oz"])
    assert.deepEqual(pageIntents.filter(page => [page.primaryKeyword, ...page.supportingKeywords].includes(keyword)).map(page => page.url), ["/weight/kg-to-lbs/"]);
  assert.deepEqual(pageIntents.filter(page => [page.primaryKeyword, ...page.supportingKeywords].includes("pounds and ounces to kg")).map(page => page.url), ["/weight/lbs-to-kg/"]);
  assert.deepEqual(convertList("0.9071\n1", { category: "weight", from: "kg", to: "lb", precision: 2 }).map(row => row.formatted), ["2", "2.2"]);
  assert.deepEqual(convertList("0.9071\n1", { category: "weight", from: "kg", to: "lb", precision: 6 }).map(row => row.formatted), ["1.999813", "2.204623"]);
});
