import { test } from "node:test";
import assert from "node:assert/strict";
import {
  geometryConstructionTools,
  constructionUrl,
} from "../src/data/construction";
import { defaultGravelOptions, calculateGravel } from "../src/lib/gravel";
import { normalizeGravelExample } from "../src/lib/gravel-example";
import { pageIntents } from "../src/data/search-intents";
const tool = geometryConstructionTools.find(
  (tool) => tool.estimator === "gravel",
)!;
const sample = () => ({
  sections: tool.cases[1].sections,
  material: "pea",
  options: { ...tool.cases[1].gravel! },
});
test("gravel examples restore explicit material identity and the quoted unit", () => {
  for (const example of tool.cases) {
    const parsed = normalizeGravelExample({
      sections: example.sections,
      material: example.gravelMaterial,
      options: example.gravel ?? defaultGravelOptions,
    });
    const answer = calculateGravel(parsed.sections, parsed.options);
    assert.ok(answer.kilograms > 0);
  }
  const parsed = normalizeGravelExample(sample());
  assert.equal(parsed.material, "pea");
  assert.equal(parsed.options.priceBasis, "tonne");
  assert.ok(
    Math.abs(calculateGravel(parsed.sections, parsed.options).cost! - 44) <
      1e-10,
  );
});
test("normalization strips inactive dimensions and does not retain unknown settings", () => {
  const parsed = normalizeGravelExample({
    ...sample(),
    sections: [
      {
        ...tool.cases[1].sections[0],
        length: 999,
        width: 999,
        unexpected: "ignored",
      },
    ],
    options: { ...sample().options, unexpected: 100 },
  });
  assert.equal("length" in parsed.sections[0], false);
  assert.equal("unexpected" in parsed.options, false);
});
test("gravel examples reject incomplete rows, unsupported modes and invalid material settings", () => {
  for (const value of [
    null,
    {},
    { ...sample(), material: "unknown" },
    { ...sample(), options: null },
    { ...sample(), sections: [] },
    {
      ...sample(),
      sections: [{ ...tool.cases[1].sections[0], mode: "cylinder" }],
    },
    { ...sample(), sections: [{ ...tool.cases[1].sections[0], depth: -1 }] },
  ])
    assert.throws(() => normalizeGravelExample(value));
  for (const options of [
    { density: 0 },
    { density: Infinity },
    { densityUnit: "bad" },
    { allowancePercent: 101 },
    { unitPrice: -1 },
    { priceBasis: "long-ton" },
  ])
    assert.throws(() =>
      normalizeGravelExample({
        ...sample(),
        options: { ...sample().options, ...options },
      }),
    );
});
test("reference identity requires its stated density and unquoted prices remain absent", () => {
  const example = tool.cases[0];
  const parsed = normalizeGravelExample({
    sections: example.sections,
    material: "reference",
    options: defaultGravelOptions,
  });
  assert.equal(parsed.options.unitPrice, undefined);
  assert.equal(calculateGravel(parsed.sections, parsed.options).cost, null);
  assert.throws(
    () => normalizeGravelExample({ ...sample(), material: "reference" }),
    /stated density/,
  );
});
test("new procurement question and existing gravel price searches retain one URL owner", () => {
  const question = tool.guidance!.title;
  assert.match(question, /supplier quote/);
  for (const keyword of [
    "gravel cost calculator",
    "pea gravel calculator",
    "How should I check a gravel estimate before ordering?",
  ]) {
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
        )
        .map((page) => page.url),
      [constructionUrl(tool)],
    );
  }
});
