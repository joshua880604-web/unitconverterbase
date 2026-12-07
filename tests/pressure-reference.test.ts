import { test } from "node:test";
import assert from "node:assert/strict";
import { pressureReferenceExample } from "../src/data/pressure-reference";
import { convert, formatResult } from "../src/lib/conversion";
import { convertList } from "../src/lib/conversion-list";

test("kPa gauge and absolute examples differ by the explicitly assumed standard atmosphere", () => {
  const example = pressureReferenceExample(220, "kpa", "psi");
  assert.equal(example.ambientSource, 101.325);
  assert.equal(example.absoluteValue, 321.325);
  assert.equal(formatResult(example.rows[0].converted, 6), "31.908302");
  assert.equal(formatResult(example.absoluteTarget, 6), "46.604251");
  assert.ok(Math.abs(example.absoluteTarget - example.rows[0].converted - 14.695948775513447) < 1e-12);
  assert.ok(Math.abs(example.ambientPercent - (101.325 / 321.325 * 100)) < 1e-12);
});

test("psi examples and the existing bar examples retain the same physical pressure after conversion", () => {
  const psi = pressureReferenceExample(32, "psi", "kpa");
  assert.equal(psi.ambientTarget, 101.325);
  assert.equal(formatResult(psi.rows[0].converted, 6), "220.632233");
  assert.equal(formatResult(psi.absoluteTarget, 6), "321.957233");
  const bar = pressureReferenceExample(2.5, "bar", "psi");
  assert.equal(bar.ambientSource, 1.01325);
  assert.equal(bar.absoluteValue, 3.51325);
  assert.equal(formatResult(bar.absoluteTarget, 6), "50.955383");
  const zero = pressureReferenceExample(0, "kpa", "psi");
  assert.equal(zero.absoluteValue, 101.325);
  assert.equal(zero.ambientPercent, 100);
  assert.equal(zero.rows[0].converted, 0);
  for (const value of [-1, NaN, Infinity]) assert.throws(() => pressureReferenceExample(value, "kpa", "psi"));
});

test("pressure lists preserve signed and zero readings without applying the diagram's atmospheric assumption", () => {
  const rows = convertList("-10\n0\n220", { category: "pressure", from: "kpa", to: "psi", precision: 6 });
  assert.deepEqual(rows.map(row => row.formatted), ["-1.450377", "0", "31.908302"]);
  const reversed = convertList("-5\n0\n32", { category: "pressure", from: "psi", to: "kpa", precision: 6 });
  assert.deepEqual(reversed.map(row => row.formatted), ["-34.473786", "0", "220.632233"]);
  const delta = convert(35, "pressure", "psi", "kpa") - convert(25, "pressure", "psi", "kpa");
  assert.ok(Math.abs(delta - convert(10, "pressure", "psi", "kpa")) < 1e-12);
  assert.equal(convert(1, "pressure", "kpa", "pa"), 1000);
  assert.notEqual(convert(100, "pressure", "kpa", "psi"), convert(1, "pressure", "atm", "psi"));
});
