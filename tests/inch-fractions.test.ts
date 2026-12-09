import assert from "node:assert/strict";
import { test } from "node:test";
import { convertInchMeasurement, fractionalInches, parseInchInput } from "../src/lib/inch-fractions";
import { fraction } from "../src/lib/decimal-fraction";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { calculationFragment, readCalculationFragment, describeCalculation, validateCalculation, type CalculationState } from "../src/lib/calculation-share";

test("inch grammar accepts decimal, proper/improper/mixed and common Unicode measurements exactly", () => {
  for (const [input, numerator, denominator] of [["1/8", 1n, 8n], ["5/4", 5n, 4n], ["1 1/4", 5n, 4n], ["1¼", 5n, 4n], ["½", 1n, 2n], ["−1 1/4", -5n, 4n], ["-⅛", -1n, 8n], [" 1 ⁄ 8 ", 1n, 8n], ["1 5/4", 9n, 4n], ["2.54e1", 127n, 5n], ["-0", 0n, 1n]] as const) assert.deepEqual(parseInchInput(input), fraction(numerator, denominator), input);
  assert.equal(convertInchMeasurement("1/8", "inch", "mm").result, 3.175);
  assert.equal(convertInchMeasurement("1 1/4", "inch", "mm").result, 31.75);
  assert.equal(convertInchMeasurement("1/3", "inch", "mm").result, 8.466666666666667);
});

test("inch input rejects expressions, incomplete fractions, unit labels, zero denominators and erased numbers", () => {
  for (const input of ["", "1/0", "0/0", "1/", "/8", "1+1/4", "1-1/4", "1/2/3", "1 -1/4", "1/2 inch", "NaN", "Infinity", "0x10", "1,000", "1e309", "1e-400", "1".repeat(97), "alert(1)", "<img src=x>"]) assert.throws(() => parseInchInput(input), { name: "Error" }, input);
  assert.throws(() => convertInchMeasurement("1/8", "mm", "inch"), /Fractions/);
  assert.throws(() => convertInchMeasurement("1", "kg", "inch"), /length unit/);
  assert.throws(() => convertInchMeasurement("1e308", "inch", "mm"), /range/);
  assert.throws(() => convertInchMeasurement("5e-324", "mm", "inch"), /range/);
});

test("ruler output reduces fractions and reports the signed error against the original millimeters", () => {
  assert.deepEqual(fractionalInches("6", "mm", 64), { label: "15/64", denominator: 64, exact: false, representedMillimeters: 5.953125, differenceMillimeters: -0.046875 });
  assert.deepEqual(fractionalInches("6", "mm", 16), { label: "1/4", denominator: 16, exact: false, representedMillimeters: 6.35, differenceMillimeters: 0.35 });
  assert.deepEqual(fractionalInches("25.4", "mm", 64), { label: "1", denominator: 64, exact: true, representedMillimeters: 25.4, differenceMillimeters: 0 });
  assert.equal(fractionalInches("31.75", "mm", 64).label, "1 1/4");
  assert.equal(fractionalInches("-6", "mm", 64).label, "-15/64");
  assert.equal(fractionalInches("-6", "mm", 64).differenceMillimeters, 0.046875);
});

test("exact half-step ties round away from zero, including whole-inch carries and near-zero values", () => {
  assert.equal(fractionalInches("1/128", "inch", 64).label, "1/64");
  assert.equal(fractionalInches("-1/128", "inch", 64).label, "-1/64");
  assert.equal(fractionalInches("0.0078124999999999999", "inch", 64).label, "0");
  assert.equal(fractionalInches("0.0078125000000000001", "inch", 64).label, "1/64");
  assert.equal(fractionalInches("-0.0078124999999999999", "inch", 64).label, "0");
  assert.deepEqual(parseInchInput("0e9999999999999999999"), fraction(0n));
  assert.equal(fractionalInches("127/128", "inch", 64).label, "1");
  assert.equal(fractionalInches("-127/128", "inch", 64).label, "-1");
  assert.equal(fractionalInches("0.01", "mm", 64).label, "0");
  assert.equal(fractionalInches("0.01", "mm", 64).differenceMillimeters, -0.01);
  assert.equal(fractionalInches("0.01", "mm", 64).exact, false);
  assert.equal(fractionalInches("1e-300", "mm", 64).differenceMillimeters, -1e-300);
});

test("ruler rounding error is within half a selected step and display bounds cannot corrupt the decimal path", () => {
  for (const d of [16, 32, 64]) for (const mm of [-1000.123, -31.75, -6, -0.01, 0, 0.01, 1, 6, 8, 12, 25.4, 31.75, 1000.123]) {
    const result = fractionalInches(String(mm), "mm", d);
    assert.ok(Math.abs(result.differenceMillimeters) <= 25.4 / d / 2 + 1e-12);
    assert.ok(Math.abs(result.representedMillimeters - mm - result.differenceMillimeters) < 1e-10);
  }
  for (const d of [0, -16, 3, 128, 16.5, NaN]) assert.throws(() => fractionalInches("6", "mm", d));
  assert.throws(() => fractionalInches("1e20", "mm", 64), /Decimal inches/);
  assert.ok(Number.isFinite(convertInchMeasurement("1e20", "mm", "inch").result));
});

test("share states preserve slash input and ruler step while legacy decimal links remain valid", () => {
  const config = (slug: string) => shareConfig(tools.find(tool => tool.slug === slug)!, toolContent[slug]);
  const raw: CalculationState = { v: 1, tool: "inches-to-mm", from: "inch", to: "mm", mode: "inch-fraction", value: "1 1/4", p: 4, out: "decimal" };
  assert.deepEqual(readCalculationFragment(calculationFragment(raw, config(raw.tool)), config(raw.tool)), raw);
  assert.equal(describeCalculation(raw, config(raw.tool)).resultLabel, "31.75 mm");
  const ruler: CalculationState = { v: 1, tool: "mm-to-inches", from: "mm", to: "inch", mode: "decimal", value: "6", p: 0, out: "inch-fraction", d: 64 };
  assert.deepEqual(readCalculationFragment(calculationFragment(ruler, config(ruler.tool)), config(ruler.tool)), ruler);
  assert.equal(describeCalculation(ruler, config(ruler.tool)).resultLabel, "15/64 in (nearest 1/64 in)");
  assert.doesNotMatch(decodeURIComponent(calculationFragment(ruler, config(ruler.tool))), /5\.953125|15\/64/);
  const old = { ...raw, mode: "decimal" as const, value: "1.25" };
  assert.deepEqual(validateCalculation(old, config(old.tool)), old);
  for (const patch of [{ d: 128 }, { d: "64" }, { to: "mm" }, { from: "kg" }, { tool: "cm-to-inches" }]) assert.throws(() => validateCalculation({ ...ruler, ...patch }, config(ruler.tool)));
  assert.throws(() => validateCalculation({ ...raw, d: 64 }, config(raw.tool)));
  assert.throws(() => validateCalculation({ ...raw, value: "1/0" }, config(raw.tool)));
  assert.throws(() => validateCalculation({ ...raw, tool: "cm-to-inches" }, config("cm-to-inches")));
});
