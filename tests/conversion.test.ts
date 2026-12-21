import { test } from "node:test";
import assert from "node:assert/strict";
import { categories } from "../src/data/units";
import { tools } from "../src/data/tools";
import { heightRelation } from "../src/lib/height";
import { convert, displayRelation, formatResult } from "../src/lib/conversion";

function close(actual: number, expected: number) {
  assert.ok(
    Math.abs(actual - expected) <= Math.max(1, Math.abs(expected)) * 1e-12,
    `${actual} differs from ${expected}`,
  );
}
const cases: [string, string, string, number, number][] = [
  ["length", "cm", "inch", 2.54, 1],
  ["length", "inch", "cm", 1, 2.54],
  ["length", "mm", "inch", 25.4, 1],
  ["length", "ft", "m", 6, 1.8288],
  ["weight", "kg", "lb", 0.45359237, 1],
  ["weight", "lb", "kg", 150, 68.0388555],
  ["weight", "g", "oz", 28.349523125, 1],
  ["weight", "g", "lb", 453.59237, 1],
  ["weight", "g", "lb", 500, 1.1023113109243878],
  ["weight", "lb", "g", 0.5, 226.796185],
  ["weight", "lb", "g", 1.5, 680.388555],
  ["temperature", "c", "f", 0, 32],
  ["temperature", "f", "c", 212, 100],
  ["volume", "l", "usgal", 3.785411784, 1],
  ["volume", "usgal", "l", 10, 37.85411784],
  ["volume", "ft3", "yd3", 27, 1],
  ["volume", "impgal", "l", 1, 4.54609],
  ["volume", "ml", "floz", 29.5735295625, 1],
  ["volume", "floz", "ml", 12, 354.88235475],
  ["volume", "impfloz", "ml", 20, 568.26125],
  ["area", "ft2", "m2", 1, 0.09290304],
  ["area", "ft2", "m2", 100, 9.290304],
  ["area", "m2", "ft2", 1, 10.763910416709722],
  ["area", "acre", "ft2", 1, 43560],
  ["area", "ft2", "acre", 10890, 0.25],
  ["pressure", "psi", "bar", 1, 0.06894757293168361],
  ["pressure", "atm", "pa", 1, 101325],
  ["temperature", "c", "f", -40, -40],
  ["temperature", "k", "c", 0, -273.15],
  ["temperature", "c", "k", 25, 298.15],
  ["temperature", "c", "k", -40, 233.15],
  ["temperature", "k", "c", 300, 26.85],
  ["temperature", "k", "c", 77, -196.15],
  ["temperature", "f", "k", -459.67, 0],
  ["temperature", "k", "f", 273.15, 32],
  ["length", "m", "ft", 1, 3.280839895013123],
  ["length", "km", "mi", 1, 0.621371192237334],
  ["length", "mi", "km", 3, 4.828032],
  ["volume", "yd3", "ft3", 0.5, 13.5],
  ["pressure", "bar", "psi", 2.5, 36.2594344325523],
  ["weight", "oz", "g", 8, 226.796185],
  ["length", "inch", "mm", 0.125, 3.175],
  ["pressure", "psi", "bar", 35, 2.413165052608926],
  ["pressure", "kpa", "psi", 200, 29.00754754604185],
  ["pressure", "psi", "kpa", 32, 220.63223338138755],
];
for (const [category, from, to, value, expected] of cases) {
  test(`${value} ${from} → ${to}`, () =>
    close(convert(value, category, from, to), expected));
}
test("all supported unit pairs round trip, including negative temperatures", () => {
  for (const category of categories)
    for (const from of category.units)
      for (const to of category.units) {
        const value = category.id === "temperature" ? 20 : 123.456789;
        close(
          convert(
            convert(value, category.id, from.id, to.id),
            category.id,
            to.id,
            from.id,
          ),
          value,
        );
        close(convert(value, category.id, from.id, from.id), value);
      }
});
test("all thirty-four dedicated tools have a valid conversion pair", () => {
  assert.equal(tools.length, 34);
  for (const tool of tools)
    assert.ok(Number.isFinite(convert(1, tool.category, tool.from, tool.to)));
});
test("zero, negative values and small values preserve their meaning", () => {
  assert.equal(convert(0, "length", "cm", "inch"), 0);
  close(convert(-10, "length", "cm", "m"), -0.1);
  close(convert(1e-8, "length", "m", "mm"), 1e-5);
  assert.notEqual(
    convert(1, "volume", "usgal", "l"),
    convert(1, "volume", "impgal", "l"),
  );
});
test("reject invalid values, unit pairs, overflow and impossible temperatures", () => {
  for (const value of [NaN, Infinity, -Infinity])
    assert.throws(() => convert(value, "length", "cm", "m"));
  assert.throws(() => convert(1, "length", "kg", "cm"));
  assert.throws(() => convert(1, "unknown", "cm", "m"));
  assert.throws(() => convert(Number.MAX_VALUE, "length", "mi", "mm"));
  for (const [unit, value] of [
    ["c", -274],
    ["f", -460],
    ["k", -1],
  ] as const)
    assert.throws(() => convert(value, "temperature", unit, "c"));
});
test("format precision, thousands, scientific notation and negative zero", () => {
  assert.equal(formatResult(1.234567, 4), "1.2346");
  assert.equal(formatResult(12345.5, 2), "12,345.5");
  assert.equal(formatResult(1e-9, 4), "1.0000e-9");
  assert.equal(formatResult(1e20, 2), "1.00e+20");
  assert.equal(formatResult(-0, 4), "0");
  assert.throws(() => formatResult(Infinity));
  assert.throws(() => formatResult(1, 11));
});
test("decimal display ties round away from zero without nudging nearby readings", () => {
  assert.equal(formatResult(convert(0.75, "weight", "lb", "g"), 6), "340.194278");
  assert.equal(formatResult(convert(-0.75, "weight", "lb", "g"), 6), "-340.194278");
  assert.equal(formatResult(1.005, 2), "1.01");
  assert.equal(formatResult(-1.005, 2), "-1.01");
  assert.equal(formatResult(2.675, 2), "2.68");
  assert.equal(formatResult(1.00499999999999, 2), "1");
  assert.equal(formatResult(340.1942774999999, 6), "340.194277");
  assert.equal(formatResult(340.1942775000001, 6), "340.194278");
});

test("absolute zero converts exactly and values below it are rejected", () => {
  assert.equal(convert(-459.67, "temperature", "f", "k"), 0);
  assert.equal(convert(-273.15, "temperature", "c", "k"), 0);
  assert.throws(() => convert(-1e-12, "temperature", "k", "c"));
});

test("US and Imperial fluid ounces preserve their distinct gallon relationships", () => {
  close(convert(128, "volume", "floz", "usgal"), 1);
  close(convert(160, "volume", "impfloz", "impgal"), 1);
  close(convert(1, "volume", "impfloz", "ml"), 28.4130625);
  assert.notEqual(
    convert(1, "volume", "floz", "ml"),
    convert(1, "volume", "impfloz", "ml"),
  );
  assert.throws(() => convert(1, "volume", "oz", "ml"));
  assert.throws(() => convert(1, "weight", "floz", "g"));
});

test("Kelvin and Celsius preserve absolute zero and readings near it", () => {
  assert.equal(convert(-273.15, "temperature", "c", "k"), 0);
  assert.equal(convert(0, "temperature", "k", "c"), -273.15);
  close(convert(-273.149, "temperature", "c", "k"), 0.001);
  close(convert(0.001, "temperature", "k", "c"), -273.149);
  assert.throws(() => convert(-273.150001, "temperature", "c", "k"));
  assert.throws(() => convert(-0.000001, "temperature", "k", "c"));
  const deltaKelvin =
    convert(30, "temperature", "c", "k") - convert(20, "temperature", "c", "k");
  close(deltaKelvin, 10);
});

test("standard pound, ounce and gram definitions agree", () => {
  close(convert(16, "weight", "oz", "g"), convert(1, "weight", "lb", "g"));
  close(convert(1, "weight", "lb", "g"), 453.59237);
  close(convert(1000, "weight", "g", "lb"), convert(1, "weight", "kg", "lb"));
});

test("default answers distinguish rounding from exact unit relationships", () => {
  assert.equal(displayRelation(0.45359237, "0.4536"), "≈");
  assert.equal(displayRelation(1000, "1,000"), "=");
  assert.equal(heightRelation(180, true), "≈");
  assert.equal(heightRelation(190.5, true), "=");
});
