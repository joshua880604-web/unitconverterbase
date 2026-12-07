import assert from "node:assert/strict";
import { test } from "node:test";
import { raceDistances, roundedRaceLabels } from "../src/data/race-distances";
import { convert, formatResult } from "../src/lib/conversion";

test("standard running references use the full international mile factor", () => {
  assert.deepEqual(raceDistances.map(race => [race.name, race.kilometers]), [["5K", 5], ["10K", 10], ["Half marathon", 21.0975], ["Marathon", 42.195]]);
  assert.deepEqual(raceDistances.map(race => formatResult(race.miles, 6)), ["3.106856", "6.213712", "13.109379", "26.218757"]);
  assert.equal(raceDistances[2].kilometers * 2, raceDistances[3].kilometers);
});
test("rounded mile labels retain their distinct distances and exact meter differences", () => {
  assert.deepEqual(roundedRaceLabels.map(label => [label.miles, label.kilometers, label.shortfallMeters]), [[13.1, 21.0824064, 15.0936], [26.2, 42.1648128, 30.1872]]);
  for (const label of roundedRaceLabels) {
    assert.ok(label.kilometers < label.standardKilometers);
    assert.notEqual(label.miles, label.standardMiles);
  }
});
test("standard-distance buttons can load full mile inputs rather than rounded table text", () => {
  for (const label of roundedRaceLabels) {
    assert.ok(Math.abs(convert(label.standardMiles, "length", "mi", "km") - label.standardKilometers) < 1e-12);
    assert.equal(formatResult(convert(label.standardMiles, "length", "mi", "km"), 10), String(label.standardKilometers));
    assert.notEqual(Number(formatResult(label.standardMiles, 6)), label.standardMiles);
  }
});
