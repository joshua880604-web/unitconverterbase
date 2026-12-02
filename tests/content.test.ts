import { readFileSync } from "node:fs";
import { informationPages, contactEmail } from "../src/data/site";
import { test } from "node:test";
import assert from "node:assert/strict";
import { tools, toolUrl } from "../src/data/tools";
import { categories } from "../src/data/units";
import { toolContent } from "../src/data/tool-content";
import { pageIntents } from "../src/data/search-intents";
import { convert } from "../src/lib/conversion";

test("every published content URL has exactly one keyword assignment", () => {
  const expected = [
    "/",
    ...informationPages.map((page) => `/${page.slug}/`),
    ...categories.map((category) => `/${category.id}/`),
    ...tools.map(toolUrl),
  ];
  assert.deepEqual(pageIntents.map((page) => page.url).sort(), expected.sort());
  assert.equal(
    new Set(pageIntents.map((page) => page.url)).size,
    expected.length,
  );
});

test("a normalized explicit keyword cannot belong to multiple URLs", () => {
  const owners = new Map<string, string>();
  for (const page of pageIntents) {
    for (const keyword of [page.primaryKeyword, ...page.supportingKeywords]) {
      const normalized = keyword
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
      assert.ok(normalized, `Empty keyword on ${page.url}`);
      const owner = owners.get(normalized);
      assert.ok(
        !owner || owner === page.url,
        `${keyword} assigned to both ${owner} and ${page.url}`,
      );
      owners.set(normalized, page.url);
    }
  }
});

test("all tool pages have specific instructions, cases, FAQs, and valid quick inputs", () => {
  assert.deepEqual(
    Object.keys(toolContent).sort(),
    tools.map((tool) => tool.slug).sort(),
  );
  const introductions = new Set<string>();
  for (const tool of tools) {
    const content = toolContent[tool.slug];
    assert.ok(content.steps.length >= 3);
    assert.ok(content.cases.length >= 2);
    assert.ok(content.inputHint);
    assert.ok(!introductions.has(content.introduction));
    introductions.add(content.introduction);
    for (const value of [
      ...content.quickValues,
      ...tool.tableValues,
      ...content.cases.map((example) => example.value),
    ]) {
      assert.ok(
        Number.isFinite(convert(value, tool.category, tool.from, tool.to)),
        tool.slug,
      );
    }
    const questions = [...tool.faq, ...content.extraFaq].map((faq) =>
      faq.question.toLowerCase(),
    );
    assert.equal(new Set(questions).size, questions.length, tool.slug);
  }
});

test("directional aliases and numerical long tails have the intended owner", () => {
  const owner = (keyword: string) =>
    pageIntents.find((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
    )?.url;
  assert.equal(owner("60 kg to lbs"), "/weight/kg-to-lbs/");
  assert.equal(owner("lb to kg"), "/weight/lbs-to-kg/");
  assert.equal(owner("40 cm to inches"), "/length/cm-to-inches/");
  assert.equal(owner("inches to cm"), "/length/inches-to-cm/");
  assert.equal(owner("gallons to liters"), "/volume/us-gallons-to-liters/");
  assert.equal(owner("liters to gallons"), "/volume/liters-to-us-gallons/");
});

test("new directional tools have distinct keyword owners", () => {
  for (const [keyword, url] of [
    ["meters to feet", "/length/meters-to-feet/"],
    ["psi to bar", "/pressure/psi-to-bar/"],
    ["kpa to psi", "/pressure/kpa-to-psi/"],
    ["psi to kpa", "/pressure/psi-to-kpa/"],
  ])
    assert.equal(
      pageIntents.find((page) => page.primaryKeyword === keyword)?.url,
      url,
    );
});

test("www redirect preserves paths and contact uses the supplied public address", () => {
  const redirects = readFileSync(
    new URL("../public/_redirects", import.meta.url),
    "utf8",
  ).trim();
  assert.equal(
    redirects,
    "https://www.unitconverterbase.com/* https://unitconverterbase.com/:splat 301",
  );
  assert.equal(contactEmail, "joshua880604@gmail.com");
});
