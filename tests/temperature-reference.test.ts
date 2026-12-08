import assert from "node:assert/strict";
import { test } from "node:test";
import { temperatureReference, kelvinReferenceRecords, celsiusOffsetRecords, type TemperatureWorkflow } from "../src/data/temperature-reference";
import { convert, formatResult } from "../src/lib/conversion";
import { convertList, conversionListCSV } from "../src/lib/conversion-list";
import { swapConversion } from "../src/lib/conversion-swap";
import { toolContent } from "../src/data/tool-content";

test("temperature endpoint differences use converted readings instead of treating the change as a reading", () => {
  const examples: [TemperatureWorkflow, number[], number[], number, number, string][] = [
    ["fahrenheit-to-celsius", [50, 68], [10, 20], 18, 10, "-7.777778"],
    ["kelvin-to-celsius", [293.15, 303.15], [20, 30], 10, 10, "-263.15"],
    ["celsius-to-kelvin", [20, 30], [293.15, 303.15], 10, 10, "283.15"],
  ];
  for (const [slug, source, targets, change, convertedChange, reading] of examples) {
    const record = temperatureReference(slug);
    assert.deepEqual(record.endpoints.map(row => row.value), source);
    assert.deepEqual(record.endpoints.map(row => formatResult(row.result, 6)), targets.map(String));
    assert.equal(record.sourceChange, change);
    assert.ok(Math.abs(record.targetChange - convertedChange) < 1e-12);
    assert.equal(formatResult(record.changeEnteredAsReading, 6), reading);
    assert.equal(toolContent[slug].temperatureGuide, slug);
  }
});

test("273 K and a rounded 298 K label describe distinct source records", () => {
  assert.deepEqual(kelvinReferenceRecords.map(row => [row.value, formatResult(row.result, 6)]), [[273, "-0.15"], [273.15, "0"]]);
  assert.deepEqual(celsiusOffsetRecords.map(row => [row.value, formatResult(row.result, 6)]), [[25, "298.15"], [24.85, "298"]]);
  assert.equal(formatResult(convert(25, "temperature", "c", "k"), 0), "298");
  const swapped = swapConversion(25, "temperature", "c", "k");
  assert.equal(swapped.value, 298.15);
  assert.equal(swapConversion(swapped.value, "temperature", "k", "c", swapped.memory).value, 25);
  assert.equal(formatResult(convert(298, "temperature", "k", "c"), 6), "24.85");
});

test("new temperature lists retain exact boundaries and reject lower source readings before rounding", () => {
  for (const [slug, minimum, below, targetMinimum] of [
    ["fahrenheit-to-celsius", -459.67, -459.6700001, -273.15],
    ["kelvin-to-celsius", 0, -0.0000001, -273.15],
    ["celsius-to-kelvin", -273.15, -273.1500001, 0],
  ] as const) {
    const record = temperatureReference(slug);
    assert.deepEqual(record.boundary, { value: minimum, result: targetMinimum });
    const settings = { category: "temperature", from: record.from.id, to: record.to.id, precision: 0 };
    assert.equal(convertList(String(minimum), settings)[0].result, targetMinimum);
    assert.throws(() => convertList(`0\n\n${below}`, settings), /Line 3.*absolute zero/);
  }
});

test("temperature CSV uses selected unit headers and independent full reading results", () => {
  const settings = { category: "temperature", from: "k", to: "c", precision: 6 };
  const rows = convertList("0\n77\n273\n273.15\n300", settings);
  assert.deepEqual(rows.map(row => row.formatted), ["-273.15", "-196.15", "-0.15", "0", "26.85"]);
  assert.equal(conversionListCSV(rows, "Kelvin (K)", "Celsius (°C)"), '"Kelvin (K)","Celsius (°C)"\r\n"0","-273.15"\r\n"77","-196.15"\r\n"273","-0.15"\r\n"273.15","0"\r\n"300","26.85"');
  assert.deepEqual(convertList("0\n77\n273\n273.15\n300", { ...settings, precision: 0 }).map(row => row.result), rows.map(row => row.result));
  assert.deepEqual(convertList("32\n77\n98.6\n350", { ...settings, from: "f", precision: 6 }).map(row => row.formatted), ["0", "25", "37", "176.666667"]);
  assert.deepEqual(convertList("0\n20\n25\n100", { ...settings, from: "c", to: "k" }).map(row => row.formatted), ["273.15", "293.15", "298.15", "373.15"]);
  for (const invalid of ["273\n-1 K", "273\n10 ΔK", "273\n1,000", "273\nInfinity"])
    assert.throws(() => convertList(invalid, settings), /Line 2/);
});
