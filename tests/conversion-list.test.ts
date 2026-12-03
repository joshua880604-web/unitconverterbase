import { test } from "node:test";
import assert from "node:assert/strict";
import {
  convertList,
  conversionListCSV,
  maximumListRows,
} from "../src/lib/conversion-list";
import { toolContent } from "../src/data/tool-content";
import { pageIntents } from "../src/data/search-intents";
const length = { category: "length", from: "cm", to: "inch", precision: 4 };
const weight = { category: "weight", from: "kg", to: "lb", precision: 4 };
test("list values reuse exact unit definitions before display rounding", () => {
  assert.deepEqual(
    convertList("2.54\n10\n40", length).map((row) => row.formatted),
    ["1", "3.937", "15.748"],
  );
  assert.deepEqual(
    convertList("0.45359237\n23\n80", weight).map((row) => row.formatted),
    ["1", "50.7063", "176.3698"],
  );
});
test("empty lines, CRLF and surrounding whitespace preserve entry order", () => {
  const rows = convertList(" \r\n 2.54 \r\n\r\n10\r40\n", length);
  assert.deepEqual(
    rows.map((row) => row.input),
    ["2.54", "10", "40"],
  );
  assert.deepEqual(convertList(" \n\n", length), []);
});
test("decimal signs and scientific notation are accepted as plain numbers", () => {
  assert.deepEqual(
    convertList("+2.54\n-2.54\n.254\n2.54e2\n-0e-999", length).map(
      (row) => row.formatted,
    ),
    ["1", "-1", "0.1", "100", "0"],
  );
});
test("invalid lines reject the entire list and report original line numbers", () => {
  for (const text of [
    "2.54\n\n1,000",
    "2.54\n\n23 cm",
    "2.54\n\n0x10",
    "2.54\n\nInfinity",
  ])
    assert.throws(() => convertList(text, length), /Line 3/);
  assert.throws(() => convertList("2.54\n1 000", length), /Line 2/);
});
test("range errors and positive underflow do not silently turn a measurement into zero", () => {
  for (const text of ["1e400", "1e-400", "-1e-400"])
    assert.throws(() => convertList(text, length), /numeric range/);
  assert.throws(
    () => convertList("5e-324", { ...length, to: "km" }),
    /numeric range/,
  );
  assert.throws(() => convertList("1e308", weight), /too large/);
});
test("bounds allow 50 rows and reject excessive rows or text", () => {
  assert.equal(
    convertList(Array(maximumListRows).fill("1").join("\n"), length).length,
    50,
  );
  assert.throws(
    () => convertList(Array(51).fill("1").join("\n"), length),
    /50 values/,
  );
  assert.throws(
    () => convertList(" ".repeat(5001), length),
    /5,000 characters/,
  );
});
test("CSV escapes cells, retains original input notation and exports displayed precision", () => {
  const rows = convertList("2540\n2.54e2", length);
  assert.equal(
    conversionListCSV(rows, "Centimeters (cm)", "Inches (in)"),
    '"Centimeters (cm)","Inches (in)"\r\n"2540","1,000"\r\n"2.54e2","100"',
  );
  assert.match(
    conversionListCSV(rows, 'A "quoted" unit', "B, unit"),
    /^"A ""quoted"" unit","B, unit"/,
  );
});
test("precision changes formatting without mutating input values or factor results", () => {
  const rows = convertList("40", length);
  const rounded = convertList("40", { ...length, precision: 0 });
  assert.equal(rounded[0].formatted, "16");
  assert.equal(rounded[0].result, rows[0].result);
  assert.equal(rounded[0].input, "40");
  assert.throws(
    () => convertList("40", { ...length, precision: 11 }),
    /Invalid precision/,
  );
});
test("offset conversions still use the shared engine and reject invalid absolute readings", () => {
  assert.deepEqual(
    convertList("0\n100", {
      category: "temperature",
      from: "c",
      to: "f",
      precision: 4,
    }).map((row) => row.formatted),
    ["32", "212"],
  );
  assert.throws(
    () =>
      convertList("-273.16", {
        category: "temperature",
        from: "c",
        to: "k",
        precision: 4,
      }),
    /absolute zero/,
  );
});
test("only the two selected landing pages own the list questions and seeded values", () => {
  assert.deepEqual(
    Object.entries(toolContent)
      .filter(([, content]) => content.listValues)
      .map(([slug]) => slug)
      .sort(),
    ["cm-to-inches", "kg-to-lbs"],
  );
  for (const slug of ["cm-to-inches", "kg-to-lbs"]) {
    const content = toolContent[slug];
    assert.ok(content.listValues!.length > 1);
    const question = content.extraFaq[0].question;
    assert.deepEqual(
      pageIntents
        .filter((page) => page.supportingKeywords.includes(question))
        .map((page) => page.url),
      [
        slug === "cm-to-inches"
          ? "/length/cm-to-inches/"
          : "/weight/kg-to-lbs/",
      ],
    );
  }
});
