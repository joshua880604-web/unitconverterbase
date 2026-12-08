import assert from "node:assert/strict";
import { test } from "node:test";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { calculationFragment, calculationURL, readCalculationFragment, validateCalculation, describeCalculation, socialLinks, embedCode, maximumShareLength, type CalculationState } from "../src/lib/calculation-share";

const config = (slug: string) => shareConfig(tools.find(tool => tool.slug === slug)!, toolContent[slug]);
const base = (slug = "cm-to-inches"): CalculationState => { const tool = tools.find(tool => tool.slug === slug)!; return { v: 1, tool: slug, from: tool.from, to: tool.to, p: 6, mode: tool.presentation === "height" ? (tool.from === "cm" ? "cm" : "height-feet") : "decimal", ...(tool.presentation === "height" && tool.from === "ft" ? { whole: "5", part: "6" } : { value: tool.presentation === "height" ? "180" : "1" }), out: "decimal" }; };

test("all 34 unit tools have valid versioned share states without serializing a result", () => {
  for (const tool of tools) {
    const settings = config(tool.slug); const state = base(tool.slug);
    assert.deepEqual(readCalculationFragment(calculationFragment(state, settings), settings), state);
    const url = new URL(calculationURL(state, settings));
    assert.equal(url.origin, "https://unitconverterbase.com"); assert.equal(url.pathname, settings.path); assert.equal(url.search, "");
    assert.ok(Number.isFinite(describeCalculation(state, settings).result));
    assert.equal(Object.hasOwn(readCalculationFragment(url.hash, settings)!, "result"), false);
  }
});

test("input strings and selected units survive rounded-display share round trips", () => {
  const settings = config("fahrenheit-to-celsius");
  const state = { ...base(settings.slug), value: "350", p: 0 };
  assert.equal(describeCalculation(state, settings).resultLabel, "177 °C");
  assert.equal(readCalculationFragment(calculationFragment(state, settings), settings)!.value, "350");
  const scientific = { ...base(), value: "2.54e2", from: "cm", to: "mm", p: 10 };
  assert.deepEqual(readCalculationFragment(calculationFragment(scientific, config(scientific.tool)), config(scientific.tool)), scientific);
  assert.equal(describeCalculation(scientific, config(scientific.tool)).resultLabel, "2,540 mm");
});

test("compound mass and foot input preserve both original parts and result formats", () => {
  const pounds = { ...base("lbs-to-kg"), mode: "pounds", whole: "7", part: "8", p: 10 } as CalculationState; delete pounds.value;
  assert.equal(describeCalculation(validateCalculation(pounds, config(pounds.tool)), config(pounds.tool)).resultLabel, "3.401942775 kg");
  assert.deepEqual(readCalculationFragment(calculationFragment(pounds, config(pounds.tool)), config(pounds.tool)), pounds);
  const feet = { ...base("feet-to-meters"), mode: "feet", whole: "5", part: "6.5" } as CalculationState; delete feet.value;
  assert.equal(describeCalculation(feet, config(feet.tool)).resultLabel, "1.6891 m");
  const massResult = { ...base("grams-to-pounds"), value: "500", p: 0, out: "pounds" } as CalculationState;
  assert.equal(describeCalculation(massResult, config(massResult.tool)).resultLabel, "1 lb 2 oz");
  assert.equal(readCalculationFragment(calculationFragment(massResult, config(massResult.tool)), config(massResult.tool))!.value, "500");
  const lengthResult = { ...base("meters-to-feet"), value: "1.8", p: 0, out: "feet" } as CalculationState;
  assert.equal(describeCalculation(lengthResult, config(lengthResult.tool)).resultLabel, "5 ft 11 in");
});

test("height shares preserve original centimeters or whole feet and extra inches", () => {
  const metric = { ...base("cm-to-feet-and-inches"), value: "180", p: 0 };
  assert.equal(describeCalculation(validateCalculation(metric, config(metric.tool)), config(metric.tool)).resultLabel, "5 ft 11 in");
  const imperial = { ...base("feet-and-inches-to-cm"), whole: "5", part: "6.5", p: 4 };
  assert.equal(describeCalculation(validateCalculation(imperial, config(imperial.tool)), config(imperial.tool)).resultLabel, "168.91 cm");
  assert.deepEqual(readCalculationFragment(calculationFragment(imperial, config(imperial.tool)), config(imperial.tool)), imperial);
});

test("foreign tool state, unknown settings, unsupported modes and malformed fragments are rejected", () => {
  const settings = config("cm-to-inches"); const state = base();
  for (const overrides of [{ v: 2 }, { tool: "lbs-to-kg" }, { p: 3 }, { p: "4" }, { from: "kg" }, { to: "k" }, { mode: "pounds" }, { out: "feet" }, { result: "999" }, { list: ["1", "2"] }, { whole: "0" }])
    assert.throws(() => validateCalculation({ ...state, ...overrides }, settings));
  for (const hash of ["#ucb=%", "#ucb=%7B", "#ucb=null", "#ucb=[]", "#ucb=" + "1".repeat(maximumShareLength)]) assert.throws(() => readCalculationFragment(hash, settings));
  for (const hash of ["", "#faq", "#main", "#temperature-records", "#private-plan"]) assert.equal(readCalculationFragment(hash, settings), null);
  assert.throws(() => readCalculationFragment('#ucb=' + encodeURIComponent('{"__proto__":{}}'), settings));
});

test("share validation rejects erased inputs, impossible temperatures and conversion overflow", () => {
  for (const value of ["", "1,000", "0x10", "Infinity", "NaN", "1e309", "1e-400", "1;alert(1)", "1".repeat(97)]) assert.throws(() => validateCalculation({ ...base(), value }, config("cm-to-inches")));
  const temperature = config("kelvin-to-celsius");
  assert.throws(() => validateCalculation({ ...base(temperature.slug), value: "-0.00001" }, temperature), /absolute zero/);
  assert.equal(describeCalculation(validateCalculation({ ...base(temperature.slug), value: "0" }, temperature), temperature).resultLabel, "-273.15 °C");
  assert.throws(() => validateCalculation({ ...base(), value: "1e308", to: "mm" }, config("cm-to-inches")), /large/);
  const invalidPounds = { ...base("lbs-to-kg"), mode: "pounds", whole: "1.5", part: "8" }; delete (invalidPounds as Partial<CalculationState>).value;
  assert.throws(() => validateCalculation(invalidPounds, config("lbs-to-kg")), /whole/);
});

test("social URLs encode result text and the complete fragment without loading a provider SDK", () => {
  const settings = config("fahrenheit-to-celsius");const state = { ...base(settings.slug), value: "80", p: 2 };
  const url = calculationURL(state, settings); const text = "80 °F ≈ 26.67 °C\nCalculated with Unit Converter Base";
  const links = socialLinks(url, text);
  assert.equal(new URL(links.facebook).searchParams.get("u"), url);
  assert.equal(new URL(links.x).searchParams.get("url"), url);assert.equal(new URL(links.x).searchParams.get("text"), text);
  assert.equal(new URL(links.whatsapp).searchParams.get("text"), text + "\n" + url);
});

test("only three pilot tools generate iframe code targeting dedicated embed routes", () => {
  const pilots = tools.filter(tool => config(tool.slug).embedPath);
  assert.deepEqual(pilots.map(tool => tool.slug), ["cm-to-inches", "lbs-to-kg", "fahrenheit-to-celsius"]);
  for (const tool of pilots) {
    const settings = config(tool.slug);const code = embedCode(base(tool.slug), settings);
    assert.ok(code.includes('src="https://unitconverterbase.com' + settings.embedPath + '#ucb='));
    assert.match(code, /width="100%"/); assert.match(code, /loading="lazy"/);assert.match(code, /referrerpolicy="no-referrer"/);assert.match(code, /sandbox=/);
  }
  assert.throws(() => embedCode(base("kg-to-lbs"), config("kg-to-lbs")));
});
