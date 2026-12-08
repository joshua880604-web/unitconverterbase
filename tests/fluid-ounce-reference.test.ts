import assert from "node:assert/strict";
import { test } from "node:test";
import { fluidOunceDefinitions, fluidOunceSameVolumes, fluidOunceSameCounts, fluidOunceLabels } from "../src/data/fluid-ounce-reference";
import { convert, formatResult } from "../src/lib/conversion";
import { convertList, conversionListCSV } from "../src/lib/conversion-list";
import { swapConversion } from "../src/lib/conversion-swap";

test("US and Imperial fluid ounces retain separate definitions and gallon relationships", () => {
  assert.equal(fluidOunceDefinitions.usMilliliters, 29.5735295625);
  assert.equal(fluidOunceDefinitions.imperialMilliliters, 28.4130625);
  assert.equal(formatResult(convert(128, "volume", "floz", "usgal"), 10), "1");
  assert.equal(formatResult(convert(160, "volume", "impfloz", "impgal"), 10), "1");
  assert.deepEqual(fluidOunceSameVolumes.map(row => [row.milliliters, formatResult(row.us, 6), formatResult(row.imperial, 6)]), [
    [30, "1.014421", "1.055852"], [250, "8.453506", "8.79877"], [500, "16.907011", "17.59754"],
  ]);
});

test("the same numeric fluid-ounce count does not imply the same volume", () => {
  assert.deepEqual(fluidOunceSameCounts.map(row => [row.ounces, formatResult(row.us, 6), formatResult(row.imperial, 6)]), [
    [1, "29.57353", "28.413063"], [8, "236.588237", "227.3045"], [12, "354.882355", "340.95675"], [16, "473.176473", "454.609"], [20, "591.470591", "568.26125"],
  ]);
});

test("rounded metric labels remain distinct from original US ounce records and raw swaps", () => {
  const record = fluidOunceLabels;
  assert.equal(record.originalMilliliters, 354.88235475);
  assert.equal(record.labelDifferenceMilliliters, 0.11764525);
  assert.equal(record.ounceDifferenceMilliliters, 0.4264704375);
  assert.equal(formatResult(record.ouncesFromRounded, 6), "12.003978");
  assert.ok(Math.abs(convert(record.ouncesFromRounded, "volume", "floz", "ml") - 355) < 1e-12);
  assert.equal(formatResult(convert(12, "volume", "floz", "ml"), 0), "355");
  const forward = swapConversion(12, "volume", "floz", "ml");
  assert.ok(Math.abs(forward.value - 354.88235475) < 1e-12);
  assert.equal(swapConversion(forward.value, "volume", "ml", "floz", forward.memory).value, 12);
  assert.ok(Math.abs(swapConversion(30, "volume", "ml", "floz").value - 1.01442068105529) < 1e-12);
});

test("volume lists keep original numeric inputs and explicit fluid-ounce CSV units", () => {
  const settings = { category: "volume", from: "floz", to: "ml", precision: 10 };
  const rows = convertList("0\n1.5\n12", settings);
  assert.deepEqual(rows.map(row => row.formatted), ["0", "44.3602943438", "354.88235475"]);
  assert.deepEqual(convertList("0\n1.5\n12", { ...settings, precision: 0 }).map(row => row.result), rows.map(row => row.result));
  assert.equal(conversionListCSV(rows, "US fluid ounces (US fl oz)", "Milliliters (mL)"), '"US fluid ounces (US fl oz)","Milliliters (mL)"\r\n"0","0"\r\n"1.5","44.3602943438"\r\n"12","354.88235475"');
  assert.equal(convertList("12", { ...settings, from: "impfloz" })[0].formatted, "340.95675");
  assert.equal(convertList("-1.5", settings)[0].formatted, "-44.3602943438");
  assert.equal(convertList("1.49999999999999", settings)[0].formatted, "44.3602943437");
  assert.equal(convertList("1.50000000000001", settings)[0].formatted, "44.3602943438");
  assert.throws(() => convert(Number.MAX_VALUE, "volume", "usgal", "ml"), /too large/);
  assert.ok(Number.isFinite(convert(Number.MAX_VALUE, "volume", "ml", "usgal")));
  for (const invalid of ["1\n8 fl oz", "1\n1,000", "1\n1½", "1\nInfinity"])
    assert.throws(() => convertList(invalid, settings), /Line 2/);
});
