import { test } from "node:test";
import assert from "node:assert/strict";
import { wallMeasurementDetails } from "../src/lib/wall-details";
import {
  calculateBlockWall,
  defaultBlockWallOptions,
} from "../src/lib/block-wall";
import { calculateConcrete, defaultConcreteOptions } from "../src/lib/concrete";
import { normalizeWallExample } from "../src/lib/wall-example";
import { geometryConstructionTools } from "../src/data/construction";
import { pageIntents } from "../src/data/search-intents";
const poured = geometryConstructionTools.find(
  (t) => t.estimator === "concrete-wall",
)!;
const block = geometryConstructionTools.find(
  (t) => t.estimator === "block-wall",
)!;
const wall = poured.cases[1].sections[0];
const sample = () => ({
  kind: "poured",
  sections: [wall],
  concrete: poured.cases[1].concrete,
  product: "quikrete-60",
});
const close = (actual: number | null, expected: number) =>
  assert.ok(
    actual !== null &&
      Math.abs(actual - expected) <= Math.max(1, Math.abs(expected)) * 1e-12,
    `${actual} vs ${expected}`,
  );
test("one-wall breakdown subtracts repeated openings before applying thickness", () => {
  const parts = wallMeasurementDetails(wall);
  assert.equal(parts.grossSquareFeet, 160);
  assert.equal(parts.openingSquareFeet, 45);
  assert.equal(parts.netSquareFeet, 115);
  close(parts.netCubicFeet, 230 / 3);
  const repeated = { ...wall, quantity: 4 };
  assert.deepEqual(wallMeasurementDetails(repeated), parts);
});
test("mixed metric dimensions and opening units retain the same face deductions", () => {
  const parts = wallMeasurementDetails({
    length: 6.096,
    width: 2.4384,
    unit: "m",
    depth: 203.2,
    depthUnit: "mm",
    openings: [
      { width: 91.44, height: 213.36, unit: "cm", quantity: 1 },
      { width: 914.4, height: 1219.2, unit: "mm", quantity: 2 },
    ],
  });
  assert.equal(parts.netSquareFeet, 115);
  close(parts.netCubicFeet, 230 / 3);
});
test("fully removed enormous faces may omit gross detail while keeping zero net", () => {
  const parts = wallMeasurementDetails({
    length: 1e308,
    width: 1e308,
    unit: "m",
    depth: 1,
    depthUnit: "m",
    openings: [{ width: 1e308, height: 1e308, unit: "m", quantity: 1 }],
  });
  assert.equal(parts.grossSquareFeet, null);
  assert.equal(parts.openingSquareFeet, null);
  assert.equal(parts.netSquareFeet, 0);
  assert.equal(parts.netCubicFeet, 0);
});
test("exact face subtraction retains a small remaining wall strip", () => {
  const parts = wallMeasurementDetails({
    length: 1,
    width: 1,
    unit: "ft",
    openings: [{ width: 0.99999999999999, height: 1, unit: "ft", quantity: 1 }],
  });
  close(parts.netSquareFeet, 1e-14);
  assert.ok(parts.netSquareFeet! > 0);
  assert.throws(
    () =>
      wallMeasurementDetails({
        ...wall,
        openings: [{ width: 21, height: 1, unit: "ft", quantity: 1 }],
      }),
    /fit within/,
  );
});
test("block coverage detail follows nominal and actual joint-aware modules", () => {
  const row = block.cases[1].sections[0];
  const estimate = calculateBlockWall([row], block.cases[1].blocks!);
  assert.equal(estimate.moduleLengthInches, 16);
  assert.equal(estimate.moduleHeightInches, 8);
  close(estimate.coverageSquareFeet, 8 / 9);
  assert.equal(estimate.unroundedBlocks, 129.375);
  assert.equal(estimate.adjustedBlocks, 135.84375);
  assert.equal(estimate.estimatedBlocks, 136);
  const nominal = calculateBlockWall([row], {
    ...defaultBlockWallOptions,
    joint: NaN,
  });
  assert.equal(nominal.moduleLengthInches, 16);
});
test("coverage display underflow does not change valid positive whole-block rounding", () => {
  const answer = calculateBlockWall(
    [{ length: 1, width: 1, unit: "ft", quantity: 1 }],
    {
      ...defaultBlockWallOptions,
      blockLength: 1e308,
      blockHeight: 1e308,
      unit: "m",
    },
  );
  assert.equal(answer.estimatedBlocks, 1);
  assert.equal(answer.coverageSquareFeet, null);
  assert.equal(answer.unroundedBlocks, null);
});
test("both published example types reproduce their static counts and explicit products", () => {
  for (const example of poured.cases) {
    const result = normalizeWallExample(
      {
        kind: "poured",
        sections: example.sections,
        concrete: example.concrete ?? defaultConcreteOptions,
        product: example.slabProduct,
      },
      "poured",
    );
    assert.equal(result.kind, "poured");
    if (result.kind === "poured")
      assert.ok(calculateConcrete(result.sections, result.concrete).bags! > 0);
  }
  for (const example of block.cases) {
    const result = normalizeWallExample(
      {
        kind: "block",
        sections: example.sections,
        blocks: example.blocks ?? defaultBlockWallOptions,
      },
      "block",
    );
    assert.equal(result.kind, "block");
    if (result.kind === "block")
      assert.ok(
        calculateBlockWall(result.sections, result.blocks).estimatedBlocks > 0,
      );
  }
});
test("wall examples reject mismatched kinds, invalid schedules and product identity", () => {
  for (const value of [
    null,
    {},
    { ...sample(), kind: "block" },
    { ...sample(), sections: [] },
    { ...sample(), sections: [{ ...wall, mode: "cylinder" }] },
    { ...sample(), sections: [{ ...wall, quantity: 1.5 }] },
    {
      ...sample(),
      sections: [
        {
          ...wall,
          openings: Array(21).fill({
            width: 1,
            height: 1,
            unit: "ft",
            quantity: 1,
          }),
        },
      ],
    },
    { ...sample(), product: "quikrete-80" },
  ])
    assert.throws(() => normalizeWallExample(value, "poured"));
});
test("block normalization ignores inactive joint and depth fields and preserves an absent price", () => {
  const example = block.cases[0];
  const result = normalizeWallExample(
    {
      kind: "block",
      sections: example.sections.map((row) => ({
        ...row,
        depth: 999,
        depthUnit: "m",
      })),
      blocks: { ...defaultBlockWallOptions, joint: NaN, unknown: "ignored" },
    },
    "block",
  );
  assert.equal(result.kind, "block");
  if (result.kind !== "block") return;
  assert.equal("depth" in result.sections[0], false);
  assert.equal(result.blocks.joint, undefined);
  assert.equal(result.blocks.unitPrice, undefined);
  assert.equal("unknown" in result.blocks, false);
  assert.throws(() =>
    normalizeWallExample(
      {
        kind: "block",
        sections: example.sections,
        blocks: { ...defaultBlockWallOptions, basis: "actual", joint: -1 },
      },
      "block",
    ),
  );
});
test("wall planning questions and existing price aliases keep distinct owners", () => {
  for (const tool of [poured, block]) {
    const question = tool.faqs[0].question;
    assert.deepEqual(
      pageIntents
        .filter((p) => p.supportingKeywords.includes(question))
        .map((p) => p.url),
      [`/construction/${tool.slug}/`],
    );
  }
  assert.equal(
    pageIntents.find((p) =>
      p.supportingKeywords.includes("concrete block wall cost calculator"),
    )?.url,
    "/construction/concrete-block-wall-calculator/",
  );
});
