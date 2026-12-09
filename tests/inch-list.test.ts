import { test } from "node:test";
import assert from "node:assert/strict";
import { convertList, conversionListCSV } from "../src/lib/conversion-list";
import { swapConversionList, type ListSwapMemory } from "../src/lib/conversion-swap";
const settings = { category: "length", from: "inch", to: "mm", precision: 10, inchFormats: true };

test("opted-in inch lists convert mixed grammar through the exact inch definition", () => {
  const rows = convertList(" 1/8 \r\n\r\n1 1/4\r½\n-1¼\n0.125\n1/3", settings);
  assert.deepEqual(rows.map(row => row.input), ["1/8", "1 1/4", "½", "-1¼", "0.125", "1/3"]);
  assert.deepEqual(rows.map(row => row.formatted), ["3.175", "31.75", "12.7", "-31.75", "3.175", "8.4666666667"]);
  assert.equal(rows[5].result, 8.466666666666667);
});
test("fractional grammar is gated by opt-in, length category and Inches source", () => {
  assert.throws(() => convertList("1/4", { ...settings, inchFormats: false }), /Line 1.*plain number/);
  assert.throws(() => convertList("1/4", { ...settings, from: "mm", to: "inch" }), /Line 1.*Fractions.*Inches/);
  assert.throws(() => convertList("1/4", { ...settings, category: "weight", from: "lb", to: "kg" }), /require length/);
  assert.equal(convertList("25.4", { ...settings, from: "mm", to: "inch" })[0].result, 1);
});
test("a malformed fraction rejects all rows with the original line number", () => {
  for (const bad of ["1/0", "1/", "1+1/4", "1-1/4", "1/8 in", "1 ± .1", "0x10", "<img src=x>"]) {
    assert.throws(() => convertList(`1/8\n\n${bad}\n½`, settings), /Line 3/);
  }
});
test("fraction lists retain list limits and reject source/target range erasure", () => {
  assert.equal(convertList(Array(50).fill("1/8").join("\n"), settings).length, 50);
  assert.throws(() => convertList(Array(51).fill("1/8").join("\n"), settings), /50 values/);
  assert.throws(() => convertList(" ".repeat(5001), settings), /5,000 characters/);
  assert.throws(() => convertList("1".repeat(97), settings), /Line 1.*96 characters/);
  assert.throws(() => convertList("1e-400", settings), /Line 1.*numeric range/);
  assert.throws(() => convertList("3e-323", { ...settings, from: "mm", to: "inch" }), /Line 1.*numeric range/);
  assert.throws(() => convertList("1e308", settings), /Line 1.*numeric range/);
});
test("fraction list swaps use full converted results and restore raw notation and spacing", () => {
  const original = " 1/3 \r\n\r\n½\n-1 1/4\n1/3";
  let text = original; let from = "inch", to = "mm"; let memory: ListSwapMemory | null = null;
  for (let index = 0; index < 12; index++) {
    const next = swapConversionList(text, { ...settings, from, to, precision: 0 }, memory);
    text = next.text; memory = next.memory; [from, to] = [to, from];
    if (index === 0) assert.equal(text, " 8.466666666666667 \n\n12.7\n-31.75\n8.466666666666667");
    if (index % 2) assert.equal(text, original);
  }
});
test("changing list grammar cannot restore a raw fraction from incompatible swap memory", () => {
  const next = swapConversionList("1/3", settings);
  const back = swapConversionList(next.text, { ...settings, from: "mm", to: "inch", inchFormats: false }, next.memory);
  assert.notEqual(back.text, "1/3");
});
test("CSV preserves fraction notation and rounds only displayed results", () => {
  const precise = convertList("1/3\n1 1/4\n½", settings);
  const rounded = convertList("1/3\n1 1/4\n½", { ...settings, precision: 0 });
  assert.deepEqual(precise.map(row => row.result), rounded.map(row => row.result));
  assert.equal(conversionListCSV(rounded, "Inches (in)", "Millimeters (mm)"), '"Inches (in)","Millimeters (mm)"\r\n"1/3","8"\r\n"1 1/4","32"\r\n"½","13"');
});
