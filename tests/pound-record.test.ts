import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePoundRecord, maximumPoundRecordLength } from "../src/lib/pound-record";
import { convert } from "../src/lib/conversion";
import { poundRecordExamples } from "../src/data/pound-records";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { pageIntents } from "../src/data/search-intents";
import { shareConfig } from "../src/data/sharing";
import { calculationFragment, readCalculationFragment, type CalculationState } from "../src/lib/calculation-share";

test("one explicitly labelled pound record retains both parts and supports ordinary label spellings", () => {
  for (const text of ["7 lb 13 oz", "7lbs13oz", "7 pounds 13 ounces", "  7 LB 13 OZ  ", "7lb\t13oz"])
    assert.deepEqual(parsePoundRecord(text), { pounds: "7", ounces: "13", value: 7.8125 });
  assert.deepEqual(parsePoundRecord("7 lb"), { pounds: "7", ounces: "0", value: 7 });
  assert.deepEqual(parsePoundRecord("8.5 ounces"), { pounds: "0", ounces: "8.5", value: 0.53125 });
  assert.deepEqual(parsePoundRecord("0 lb .5 oz"), { pounds: "0", ounces: ".5", value: 0.03125 });
  assert.deepEqual(parsePoundRecord("1 lb 24 oz"), { pounds: "1", ounces: "24", value: 2.5 });
  assert.equal(parsePoundRecord("0 oz").value, 0);
});
test("record parser rejects inferred units, expressions, decimal pounds, reversed/repeated labels and unsupported ranges", () => {
  for (const text of ["", "7.13", "7 13", "7.5 lb", "7.5 lb 13 oz", "-7 lb 13 oz", "7 lb -1 oz", "13 oz 7 lb", "7 kg", "8. oz", "7 lb 13 oz to kg", "7 lb + 13 oz", "7 lb;alert(1)", "7 lb 13 oz\n8 lb 1 oz", "1e2 oz", "0x10 lb", "NaN oz", "Infinity oz", "<img src=x>", "1".repeat(maximumPoundRecordLength + 1)]) assert.throws(() => parsePoundRecord(text), { name: "Error" }, text);
  assert.throws(() => parsePoundRecord("9007199254740992 lb"), /whole number/);
  assert.throws(() => parsePoundRecord("9007199254740991 lb 1 oz"), /too small/);
  assert.throws(() => parsePoundRecord("1 lb 0.00000000000000001 oz"), /too small/);
  assert.throws(() => parsePoundRecord("0".repeat(97) + " oz"), /96 characters/);
});
test("mixed record examples convert the original amount instead of treating ounce digits as decimal pounds", () => {
  assert.deepEqual(poundRecordExamples, [{ pounds: 7, ounces: 13 }, { pounds: 0, ounces: 8.5 }, { pounds: 1, ounces: 24 }]);
  assert.equal(convert(parsePoundRecord("7 lb 13 oz").value, "weight", "lb", "kg"), 3.543690390625);
  assert.notEqual(convert(7.13, "weight", "lb", "kg"), 3.543690390625);
  assert.equal(convert(parsePoundRecord("0 lb 8.5 oz").value, "weight", "lb", "kg"), 0.2409709465625);
  assert.ok(Math.abs(convert(parsePoundRecord("1 lb 24 oz").value, "weight", "lb", "kg") - 1.133980925) < 1e-15);
});
test("loaded records use the existing share format and have one existing keyword owner", () => {
  const record = parsePoundRecord("7 lb 13 oz");
  const config = shareConfig(tools.find(tool => tool.slug === "lbs-to-kg")!, toolContent["lbs-to-kg"]);
  const state: CalculationState = { v: 1, tool: "lbs-to-kg", from: "lb", to: "kg", p: 10, mode: "pounds", whole: record.pounds, part: record.ounces, out: "decimal" };
  assert.deepEqual(readCalculationFragment(calculationFragment(state, config), config), state);
  assert.deepEqual(Object.entries(toolContent).filter(([, content]) => content.poundRecordInput).map(([slug]) => slug), ["lbs-to-kg"]);
  for (const keyword of ["7 lbs 13 oz to kg", "7 lb 13 oz to kg"])
    assert.deepEqual(pageIntents.filter(page => [page.primaryKeyword, ...page.supportingKeywords].includes(keyword)).map(page => page.url), ["/weight/lbs-to-kg/"]);
});
