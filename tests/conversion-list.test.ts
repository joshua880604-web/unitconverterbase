import { test } from "node:test";
import assert from "node:assert/strict";
import {
  convertList,
  conversionListCSV,
  maximumListRows,
} from "../src/lib/conversion-list";
import { toolContent } from "../src/data/tool-content";
import { pageIntents } from "../src/data/search-intents";
import { tools, toolUrl } from "../src/data/tools";
import { convert } from "../src/lib/conversion";
import { poundFractions } from "../src/data/pound-fractions";
const length = { category: "length", from: "cm", to: "inch", precision: 4 };
const weight = { category: "weight", from: "kg", to: "lb", precision: 4 };
test("fractional pounds use decimal inputs and the avoirdupois gram definition", () => {
  assert.deepEqual(poundFractions.map(fraction => fraction.value), [0.25, 0.5, 0.75, 1.5]);
  const settings = { category: "weight", from: "lb", to: "g", precision: 7 };
  assert.deepEqual(convertList("0.25\n0.5\n0.75\n1.5", settings).map(row => row.formatted), ["113.3980925", "226.796185", "340.1942775", "680.388555"]);
  for (const fraction of ["1/4", "¼", "1½", "1 lb 8 oz"])
    assert.throws(() => convertList(`1\n${fraction}`, settings), /Line 2.*plain number/);
});
test("gram records keep their full pound values before rounding or CSV export", () => {
  const settings = { category: "weight", from: "g", to: "lb", precision: 6 };
  assert.deepEqual(convertList("0\n113.3980925\n226.796185\n453.59237\n680.388555", settings).map(row => row.formatted), ["0", "0.25", "0.5", "1", "1.5"]);
  const rows = convertList("100\n500", settings);
  assert.deepEqual(rows.map(row => row.formatted), ["0.220462", "1.102311"]);
  const rounded = convertList("100\n500", { ...settings, precision: 0 });
  assert.ok(rows[1].result > 1, "A whole-pound display of 1 must not imply that 500 g meets a 1 lb limit");
  assert.deepEqual(rounded.map(row => row.result), rows.map(row => row.result));
  assert.equal(rounded[1].formatted, "1");
  assert.equal(conversionListCSV(rows, "Grams (g)", "Pounds (lb)"), '"Grams (g)","Pounds (lb)"\r\n"100","0.220462"\r\n"500","1.102311"');
});
test("distance lists distinguish exact race distances from rounded mile labels", () => {
  const kilometers = convertList("0\n1.609344\n5\n21.0975\n42.195", { category: "length", from: "km", to: "mi", precision: 6 });
  assert.deepEqual(kilometers.map(row => row.formatted), ["0", "1", "3.106856", "13.109379", "26.218757"]);
  const miles = convertList("0\n1\n3\n13.1\n26.2", { category: "length", from: "mi", to: "km", precision: 8 });
  assert.deepEqual(miles.map(row => row.formatted), ["0", "1.609344", "4.828032", "21.0824064", "42.1648128"]);
  assert.ok(Math.abs((42.195 - miles[4].result) - 0.0301872) < 1e-12);
  assert.ok(Math.abs((21.0975 - miles[3].result) - 0.0150936) < 1e-12);
});
test("distance CSV exports selected precision without changing the underlying route readings", () => {
  const settings = { category: "length", from: "km", to: "mi", precision: 6 };
  const rows = convertList("5\n42.195", settings);
  const rounded = convertList("5\n42.195", { ...settings, precision: 0 });
  assert.deepEqual(rounded.map(row => row.formatted), ["3", "26"]);
  assert.deepEqual(rounded.map(row => row.result), rows.map(row => row.result));
  assert.equal(conversionListCSV(rows, "Kilometers (km)", "Miles (mi)"), '"Kilometers (km)","Miles (mi)"\r\n"5","3.106856"\r\n"42.195","26.218757"');
  assert.equal(conversionListCSV(rounded, "Kilometers (km)", "Miles (mi)"), '"Kilometers (km)","Miles (mi)"\r\n"5","3"\r\n"42.195","26"');
});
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
test("only the selected landing pages own the list questions and seeded values", () => {
  assert.deepEqual(
    Object.entries(toolContent)
      .filter(([, content]) => content.listValues)
      .map(([slug]) => slug)
      .sort(),
    ["bar-to-psi", "celsius-to-fahrenheit", "celsius-to-kelvin", "cm-to-inches", "cubic-feet-to-cubic-yards", "cubic-yards-to-cubic-feet", "fahrenheit-to-celsius", "feet-to-meters", "grams-to-ounces", "grams-to-pounds", "inches-to-cm", "inches-to-mm", "kelvin-to-celsius", "kg-to-lbs", "km-to-miles", "kpa-to-psi", "lbs-to-kg", "liters-to-us-gallons", "meters-to-feet", "miles-to-km", "ml-to-us-fl-oz", "mm-to-inches", "ounces-to-grams", "pounds-to-grams", "psi-to-bar", "psi-to-kpa", "square-feet-to-square-meters", "square-meters-to-square-feet", "us-fl-oz-to-ml", "us-gallons-to-liters"],
  );
  for (const slug of [
    "cm-to-inches",
    "kg-to-lbs",
    "lbs-to-kg",
    "mm-to-inches",
    "celsius-to-fahrenheit",
    "fahrenheit-to-celsius",
    "celsius-to-kelvin",
    "kelvin-to-celsius",
    "liters-to-us-gallons",
    "us-gallons-to-liters",
    "ml-to-us-fl-oz",
    "us-fl-oz-to-ml",
    "psi-to-bar",
    "bar-to-psi",
    "kpa-to-psi",
    "psi-to-kpa",
    "inches-to-mm",
    "ounces-to-grams",
    "inches-to-cm",
    "grams-to-ounces",
    "feet-to-meters",
    "meters-to-feet",
    "cubic-feet-to-cubic-yards",
    "cubic-yards-to-cubic-feet",
    "square-feet-to-square-meters",
    "square-meters-to-square-feet",
    "km-to-miles",
    "miles-to-km",
    "grams-to-pounds",
    "pounds-to-grams",
  ]) {
    const content = toolContent[slug];
    assert.ok(content.listValues!.length > 1);
    const question = content.extraFaq[0].question;
    assert.deepEqual(
      pageIntents
        .filter((page) => page.supportingKeywords.includes(question))
        .map((page) => page.url),
      [toolUrl(tools.find(tool => tool.slug === slug)!)],
    );
  }
});

test("area lists use squared length units for both directions and zero", () => {
  const settings = { category: "area", from: "ft2", to: "m2", precision: 6 };
  assert.deepEqual(convertList("0\n1\n100\n250", settings).map(row => row.formatted), ["0", "0.092903", "9.290304", "23.22576"]);
  assert.deepEqual(convertList("0\n1\n10\n20\n50", { ...settings, from: "m2", to: "ft2" }).map(row => row.formatted), ["0", "10.76391", "107.639104", "215.278208", "538.195521"]);
  const edge = convert(1, "length", "ft", "m");
  assert.ok(Math.abs(convertList("1", settings)[0].result - edge ** 2) < 1e-15);
  assert.equal(convertList("144", { ...settings, from: "in2", to: "ft2" })[0].formatted, "1");
});
test("area list display precision preserves measured inputs and full conversion results", () => {
  const settings = { category: "area", from: "m2", to: "ft2", precision: 8 };
  const precise = convertList("1\n20", settings);
  const rounded = convertList("1\n20", { ...settings, precision: 0 });
  assert.deepEqual(precise.map(row => row.formatted), ["10.76391042", "215.27820833"]);
  assert.deepEqual(rounded.map(row => row.formatted), ["11", "215"]);
  assert.deepEqual(precise.map(row => row.result), rounded.map(row => row.result));
  assert.deepEqual(rounded.map(row => row.input), ["1", "20"]);
  assert.equal(convertList("9.290304", settings)[0].formatted, "100");
});

test("cubic-volume lists apply the cubed length factor to fractional and repeated volumes", () => {
  const settings = { category: "volume", from: "ft3", to: "yd3", precision: 6 };
  assert.deepEqual(convertList("0\n9\n27\n30\n54", settings).map(row => row.formatted), ["0", "0.333333", "1", "1.111111", "2"]);
  assert.deepEqual(convertList("0\n0.25\n0.5\n1\n2", { ...settings, from: "yd3", to: "ft3" }).map(row => row.formatted), ["0", "6.75", "13.5", "27", "54"]);
  assert.equal(convertList("27\n27", settings).length, 2, "Duplicate records remain independent rows");
});
test("cubic-volume list rounding preserves full values for subsequent material calculations", () => {
  const settings = { category: "volume", from: "ft3", to: "yd3", precision: 8 };
  const full = convertList("9\n30", settings);
  const rounded = convertList("9\n30", { ...settings, precision: 0 });
  assert.deepEqual(full.map(row => row.formatted), ["0.33333333", "1.11111111"]);
  assert.deepEqual(rounded.map(row => row.formatted), ["3e-1", "1"]);
  assert.deepEqual(full.map(row => row.result), rounded.map(row => row.result));
  assert.deepEqual(full.map(row => row.input), ["9", "30"]);
  assert.equal(convertList("1", { ...settings, from: "yd3", to: "l", precision: 9 })[0].formatted, "764.554857984");
});

test("pressure lists preserve signed readings and zero without an atmospheric offset", () => {
  const settings = { category: "pressure", from: "psi", to: "bar", precision: 6 };
  assert.deepEqual(convertList("-10\n0\n32\n100", settings).map(row => row.formatted), ["-0.689476", "0", "2.206322", "6.894757"]);
  assert.deepEqual(convertList("-1\n0\n2.5\n6", { ...settings, from: "bar", to: "psi" }).map(row => row.formatted), ["-14.503774", "0", "36.259434", "87.022643"]);
  assert.equal(convertList("-0", settings)[0].result, 0);
});
test("pressure list rounding cannot replace the bar or standard-atmosphere definition", () => {
  const settings = { category: "pressure", from: "atm", to: "bar", precision: 6 };
  const full = convertList("0\n1", settings);
  const rounded = convertList("0\n1", { ...settings, precision: 0 });
  assert.deepEqual(full.map(row => row.formatted), ["0", "1.01325"]);
  assert.deepEqual(rounded.map(row => row.formatted), ["0", "1"]);
  assert.deepEqual(full.map(row => row.result), rounded.map(row => row.result));
  assert.equal(convertList("1", { ...settings, from: "bar", to: "pa" })[0].result, 100000);
  assert.equal(convertList("1", { ...settings, from: "atm", to: "pa" })[0].result, 101325);
  assert.deepEqual(convertList("0\n100000", { ...settings, from: "pa", to: "bar" }).map(row => row.formatted), ["0", "1"]);
});

test("gallon lists keep US liquid and Imperial volume definitions distinct in both directions", () => {
  const settings = { category: "volume", from: "usgal", to: "l", precision: 6 };
  assert.deepEqual(convertList("1\n2.5\n20", settings).map(row => row.formatted), ["3.785412", "9.463529", "75.708236"]);
  assert.deepEqual(convertList("1\n2.5\n20", { ...settings, from: "impgal" }).map(row => row.formatted), ["4.54609", "11.365225", "90.9218"]);
  assert.deepEqual(convertList("1\n20\n50", { ...settings, from: "l", to: "usgal" }).map(row => row.formatted), ["0.264172", "5.283441", "13.208603"]);
  assert.deepEqual(convertList("1\n20\n50", { ...settings, from: "l", to: "impgal" }).map(row => row.formatted), ["0.219969", "4.399385", "10.998462"]);
});
test("gallon list precision preserves original readings and the exact defining factors", () => {
  const settings = { category: "volume", from: "usgal", to: "l", precision: 8 };
  const precise = convertList("1\n20", settings);
  const rounded = convertList("1\n20", { ...settings, precision: 0 });
  assert.equal(precise[0].formatted, "3.78541178");
  assert.deepEqual(rounded.map(row => row.formatted), ["4", "76"]);
  assert.deepEqual(precise.map(row => row.result), rounded.map(row => row.result));
  assert.equal(convertList("3.785411784", { ...settings, from: "l", to: "usgal" })[0].result, 1);
  assert.equal(convertList("4.54609", { ...settings, from: "l", to: "impgal" })[0].result, 1);
  assert.deepEqual(rounded.map(row => row.input), ["1", "20"]);
});

test("millimeter lists retain small dimensions and full factors when precision changes", () => {
  const settings = { category: "length", from: "mm", to: "inch", precision: 8 };
  const rows = convertList("1\n6\n25.4", settings);
  assert.deepEqual(
    rows.map((row) => row.formatted),
    ["0.03937008", "0.23622047", "1"],
  );
  const shorter = convertList("1\n6\n25.4", { ...settings, precision: 4 });
  assert.deepEqual(
    shorter.map((row) => row.formatted),
    ["0.0394", "0.2362", "1"],
  );
  assert.deepEqual(
    rows.map((row) => row.result),
    shorter.map((row) => row.result),
  );
});
test("absolute-zero readings and fixed points survive list conversion in all temperature units", () => {
  const settings = {
    category: "temperature",
    from: "c",
    to: "f",
    precision: 4,
  };
  assert.deepEqual(
    convertList("-273.15\n-40\n0\n100", settings).map((row) => row.formatted),
    ["-459.67", "-40", "32", "212"],
  );
  assert.equal(
    convertList("-273.15", { ...settings, to: "k" })[0].formatted,
    "0",
  );
  assert.equal(
    convertList("-459.67", { ...settings, from: "f", to: "k" })[0].formatted,
    "0",
  );
  assert.deepEqual(
    convertList("0\n273.15", { ...settings, from: "k", to: "f" }).map(
      (row) => row.formatted,
    ),
    ["-459.67", "32"],
  );
});
test("source absolute-zero bounds apply before display rounding in every list", () => {
  for (const [from, text] of [
    ["c", "0\n-273.1500001"],
    ["f", "32\n-459.6700001"],
    ["k", "273.15\n-0.0000001"],
  ]) {
    assert.throws(
      () =>
        convertList(text, {
          category: "temperature",
          from,
          to: "k",
          precision: 0,
        }),
      /Line 2.*absolute zero/,
    );
  }
});
