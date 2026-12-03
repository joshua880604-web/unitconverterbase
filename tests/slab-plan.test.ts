import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeSlabPlan,
  slabPlanLink,
  decodeSlabPlanFragment,
  slabCostUrl,
  slabPlanPrefix,
} from "../src/lib/slab-plan";
import { calculateConcrete } from "../src/lib/concrete";
import { calculateSlabCost } from "../src/lib/slab-cost";
const input = {
  version: 1,
  sections: [
    {
      mode: "dimensions",
      length: 6,
      width: 4,
      unit: "ft",
      depth: 4,
      depthUnit: "inch",
      quantity: 2,
    },
    {
      mode: "area-depth",
      area: 1,
      areaUnit: "m2",
      depth: 100,
      depthUnit: "mm",
      quantity: 1,
    },
  ],
  concrete: { allowancePercent: 5, bagYield: 0.45, bagYieldUnit: "ft3" },
};
test("slab plan roundtrip preserves active inputs, units and the full material estimate", () => {
  const original = normalizeSlabPlan(input);
  const link = slabPlanLink(original);
  assert.ok(link.startsWith(slabCostUrl + slabPlanPrefix));
  const decoded = decodeSlabPlanFragment(
    new URL(link, "https://unitconverterbase.com").hash,
  )!;
  assert.deepEqual(decoded, original);
  assert.deepEqual(
    calculateConcrete(decoded.sections, decoded.concrete),
    calculateConcrete(original.sections, original.concrete),
  );
  const quote = calculateSlabCost(decoded.sections, {
    mode: "itemized",
    supply: "bags",
    ...decoded.concrete,
    materialRate: 7.5,
    laborAreaUnit: "ft2",
    extras: 0,
    taxPercent: 0,
  });
  assert.equal(
    quote.bags,
    calculateConcrete(original.sections, original.concrete).bags,
  );
  assert.equal(quote.total, quote.bags! * 7.5);
});
test("handoff strips inactive fields, user-supplied quote fields and unrelated data", () => {
  const plan = normalizeSlabPlan({
    ...input,
    installedRate: 999,
    extras: 99,
    sections: [
      { ...input.sections[0], area: 123, areaUnit: "m2", materialRate: 99 },
    ],
    concrete: { ...input.concrete, supply: "anything", price: 500 },
  });
  assert.equal(plan.sections[0].area, undefined);
  assert.deepEqual(Object.keys(plan).sort(), [
    "concrete",
    "sections",
    "version",
  ]);
  assert.doesNotMatch(
    decodeURIComponent(slabPlanLink(plan)),
    /Rate|extras|price|supply/,
  );
});
test("ready-mix needs no bag yield, including when inactive bag fields are unusable", () => {
  const plan = normalizeSlabPlan({
    ...input,
    concrete: { allowancePercent: 10, bagYieldUnit: "invalid" },
  });
  assert.deepEqual(plan.concrete, { allowancePercent: 10 });
  assert.equal(calculateConcrete(plan.sections, plan.concrete).bags, null);
});
test("zero volume, exact bag boundaries and tiny extra measurements survive transfer", () => {
  for (const depth of [0, 36, 36.000000000001]) {
    const plan = normalizeSlabPlan({
      ...input,
      sections: [
        {
          mode: "dimensions",
          length: 3,
          width: 3,
          unit: "ft",
          depth,
          depthUnit: "inch",
          quantity: 1,
        },
      ],
      concrete: { allowancePercent: 0, bagYield: 0.6, bagYieldUnit: "ft3" },
    });
    const decoded = decodeSlabPlanFragment(
      new URL(slabPlanLink(plan), "https://unitconverterbase.com").hash,
    )!;
    assert.equal(decoded.sections[0].depth, depth);
    assert.equal(
      calculateConcrete(decoded.sections, decoded.concrete).bags,
      depth === 0 ? 0 : depth === 36 ? 45 : 46,
    );
  }
});
test("slab handoff accepts 20 slabs, rejects empty, too many and non-slab modes", () => {
  assert.equal(
    normalizeSlabPlan({
      ...input,
      sections: Array.from({ length: 20 }, () => input.sections[0]),
    }).sections.length,
    20,
  );
  for (const sections of [
    [],
    Array.from({ length: 21 }, () => input.sections[0]),
    [null],
    [{ ...input.sections[0], mode: "cylinder" }],
    [{ ...input.sections[0], mode: "wall" }],
  ])
    assert.throws(() => normalizeSlabPlan({ ...input, sections }));
});
test("incomplete, nonnumeric, unsupported-unit and invalid quantity plans fail atomically", () => {
  for (const patch of [
    { length: undefined },
    { length: "6" },
    { width: -1 },
    { depth: Infinity },
    { unit: "bad" },
    { depthUnit: "bad" },
    { quantity: 0 },
    { quantity: 1.5 },
    { quantity: Number.MAX_SAFE_INTEGER + 1 },
  ])
    assert.throws(() =>
      normalizeSlabPlan({
        ...input,
        sections: [{ ...input.sections[0], ...patch }],
      }),
    );
  assert.throws(() =>
    normalizeSlabPlan({
      ...input,
      sections: [{ ...input.sections[1], areaUnit: "bad" }],
    }),
  );
});
test("unsupported versions and invalid material settings cannot load", () => {
  for (const version of [undefined, 0, 2, "1"])
    assert.throws(() => normalizeSlabPlan({ ...input, version }));
  for (const concrete of [
    null,
    {},
    { allowancePercent: -1 },
    { allowancePercent: 101 },
    { allowancePercent: "5" },
    { allowancePercent: 0, bagYield: 0, bagYieldUnit: "ft3" },
    { allowancePercent: 0, bagYield: 1, bagYieldUnit: "bad" },
  ])
    assert.throws(() => normalizeSlabPlan({ ...input, concrete }));
});
test("ordinary page anchors are preserved while malformed plan fragments fail safely", () => {
  assert.equal(decodeSlabPlanFragment("#examples"), null);
  assert.equal(decodeSlabPlanFragment(""), null);
  for (const fragment of [
    slabPlanPrefix,
    slabPlanPrefix + "%",
    slabPlanPrefix + "null",
    slabPlanPrefix + "{}",
    slabPlanPrefix + "x".repeat(24000),
  ])
    assert.throws(
      () => decodeSlabPlanFragment(fragment),
      /incomplete or unsupported/,
    );
});

test("product identity is carried explicitly and never inferred from equal bag yields", () => {
  const custom = normalizeSlabPlan({
    ...input,
    product: "custom",
    concrete: { allowancePercent: 0, bagYield: 0.6, bagYieldUnit: "ft3" },
  });
  const decoded = decodeSlabPlanFragment(
    new URL(slabPlanLink(custom), "https://unitconverterbase.com").hash,
  )!;
  assert.equal(decoded.product, "custom");
  assert.equal(
    normalizeSlabPlan({ ...custom, product: "quikrete-80" }).product,
    "quikrete-80",
  );
  assert.throws(() => normalizeSlabPlan({ ...custom, product: "quikrete-60" }));
  assert.throws(() => normalizeSlabPlan({ ...custom, product: "unknown" }));
  assert.equal(
    normalizeSlabPlan({ ...custom, product: undefined }).product,
    undefined,
  );
  assert.equal(
    normalizeSlabPlan({ ...custom, concrete: { allowancePercent: 0 } }).product,
    undefined,
  );
});
