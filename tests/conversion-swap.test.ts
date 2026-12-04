import { test } from "node:test";
import assert from "node:assert/strict";
import { swapConversion, swapConversionList, type SwapMemory, type ListSwapMemory } from "../src/lib/conversion-swap";
import { convert } from "../src/lib/conversion";
import { categories } from "../src/data/units";

test("swap uses the full result instead of a display-rounded number", () => {
  const first = swapConversion(150, "weight", "lb", "kg");
  assert.equal(first.value, 68.0388555);
  assert.equal(swapConversion(first.value, "weight", "kg", "lb", first.memory).value, 150);
  assert.equal(swapConversion(2.54, "length", "cm", "inch").value, 1);
});
test("repeated swaps retain the original pair without accumulating numeric drift", () => {
  let value = 150, from = "lb", to = "kg", memory: SwapMemory | null = null;
  for (let index = 0; index < 100; index++) {
    const next = swapConversion(value, "weight", from, to, memory);
    value = next.value; memory = next.memory; [from, to] = [to, from];
    assert.equal(value, index % 2 ? 150 : 68.0388555);
  }
  assert.equal(swapConversion(70, "weight", "kg", "lb", memory).value, convert(70, "weight", "kg", "lb"));
});
test("all unit categories swap to the same physical value and reverse exactly with memory", () => {
  for (const category of categories) for (const from of category.units) for (const to of category.units) {
    const source = category.id === "temperature" ? 20 : 123.456789;
    const first = swapConversion(source, category.id, from.id, to.id);
    const expected = convert(source, category.id, from.id, to.id);
    assert.ok(Math.abs(first.value - expected) <= Math.max(1, Math.abs(expected)) * 1e-14);
    assert.equal(swapConversion(first.value, category.id, to.id, from.id, first.memory).value, source);
  }
});
test("temperature swaps preserve offsets and exact absolute-zero boundaries", () => {
  assert.equal(swapConversion(0, "temperature", "c", "f").value, 32);
  assert.equal(swapConversion(-273.15, "temperature", "c", "k").value, 0);
  assert.equal(swapConversion(0, "temperature", "k", "f").value, -459.67);
  assert.throws(() => swapConversion(-273.16, "temperature", "c", "f"), /absolute zero/);
});
test("invalid values, overflow and erased nonzero measurements cannot be swapped", () => {
  for (const value of [NaN, Infinity]) assert.throws(() => swapConversion(value, "weight", "lb", "kg"));
  assert.throws(() => swapConversion(1e308, "length", "mi", "mm"), /too large/);
  assert.throws(() => swapConversion(5e-324, "weight", "lb", "kg"), /numeric range/);
});
test("list swaps preserve blanks, record order and unrounded values", () => {
  const settings = { category: "weight", from: "lb", to: "kg", precision: 0 };
  const text = " 150 \n\n10.5\n150";
  const next = swapConversionList(text, settings);
  assert.equal(next.text, " 68.0388555 \n\n4.762719885\n68.0388555");
  assert.equal(swapConversionList(next.text, { ...settings, from: "kg", to: "lb", precision: 8 }, next.memory).text, text);
});
test("list reverse memory restores original scientific notation over repeated swaps", () => {
  let text = "1.5e2\n+10.5", from = "lb", to = "kg", memory: ListSwapMemory | null = null;
  for (let index = 0; index < 20; index++) {
    const next = swapConversionList(text, { category: "weight", from, to, precision: index % 2 ? 0 : 10 }, memory);
    text = next.text; memory = next.memory; [from, to] = [to, from];
    if (index % 2) assert.equal(text, "1.5e2\n+10.5");
  }
});
test("invalid lists reject the entire swap with original line numbers", () => {
  assert.throws(() => swapConversionList("150\n\n10 lb", { category: "weight", from: "lb", to: "kg", precision: 4 }), /Line 3/);
  assert.throws(() => swapConversionList("0\n-273.16", { category: "temperature", from: "c", to: "f", precision: 0 }), /Line 2.*absolute zero/);
});
