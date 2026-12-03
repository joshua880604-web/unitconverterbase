import { test } from "node:test";
import assert from "node:assert/strict";
import { footingDetails, postHoleDetails } from "../src/lib/foundation-details";
import {
  validateFoundationExample,
  type FoundationExample,
} from "../src/lib/foundation-example";
import { geometryConstructionTools } from "../src/data/construction";
import { calculateConcrete } from "../src/lib/concrete";
import type { VolumeSection } from "../src/lib/geometry";
const close = (a: number | null, b: number) =>
  assert.ok(
    a !== null && Math.abs(a - b) <= Math.max(1e-12, Math.abs(b) * 1e-12),
    `${a} vs ${b}`,
  );
const ring: VolumeSection = {
  mode: "perimeter",
  length: 30,
  width: 20,
  unit: "ft",
  footingWidth: 16,
  footingWidthUnit: "inch",
  depth: 8,
  depthUnit: "inch",
  quantity: 1,
};
const hole: VolumeSection = {
  mode: "post-hole",
  diameter: 12,
  unit: "inch",
  depth: 30,
  depthUnit: "inch",
  quantity: 1,
  postShape: "rectangle",
  postWidth: 3.5,
  postThickness: 3.5,
  postUnit: "inch",
  postDepth: 30,
  postDepthUnit: "inch",
};
test("perimeter details subtract the inner opening and count four corners once", () => {
  const d = footingDetails(ring);
  close(d.footprintSquareFeet, 1136 / 9);
  close(d.innerLengthFeet, 82 / 3);
  close(d.innerWidthFeet, 52 / 3);
  close(2 * (30 + 20) * (16 / 12) - d.footprintSquareFeet!, 4 * (16 / 12) ** 2);
});
test("straight-run details are per footing and independent of thickness and repeated quantity", () => {
  const d = footingDetails({
    ...ring,
    mode: "strip",
    length: 20,
    quantity: 5,
    depth: 0,
  });
  close(d.footprintSquareFeet, 80 / 3);
  assert.equal(d.innerLengthFeet, null);
  assert.equal(d.innerWidthFeet, null);
  close(footingDetails({ ...ring, quantity: 8 }).footprintSquareFeet, 1136 / 9);
});
test("metric and mixed-unit perimeter details use exact dimensional arithmetic", () => {
  const d = footingDetails({
    ...ring,
    length: 9.144,
    width: 6.096,
    unit: "m",
    footingWidth: 406.4,
    footingWidthUnit: "mm",
  });
  close(d.footprintSquareFeet, 1136 / 9);
  close(d.innerLengthFeet, 82 / 3);
});
test("post-hole detail subtracts only the measured rectangular post overlap", () => {
  const d = postHoleDetails(hole);
  close(d.holeCubicFeet, Math.PI * 0.5 ** 2 * 2.5);
  close(d.displacedCubicFeet, (3.5 / 12) ** 2 * 2.5);
  close(d.concreteCubicFeet, d.holeCubicFeet! - d.displacedCubicFeet!);
  assert.deepEqual(postHoleDetails({ ...hole, quantity: 8 }), d);
});
test("round-post partial overlap leaves full concrete below the post", () => {
  const d = postHoleDetails({
    ...hole,
    diameter: 10,
    postShape: "round",
    postDiameter: 4,
    postDepth: 24,
  });
  close(d.displacedCubicFeet, Math.PI * (4 / 24) ** 2 * 2);
  close(
    d.concreteCubicFeet,
    Math.PI * (10 / 24) ** 2 * 2.5 - Math.PI * (4 / 24) ** 2 * 2,
  );
  const full = postHoleDetails({
    ...hole,
    diameter: 10,
    postShape: "round",
    postDiameter: 4,
    postDepth: 30,
  });
  assert.ok(d.concreteCubicFeet! > full.concreteCubicFeet!);
});
test("no-post mode ignores inactive sizes, and zero overlap displaces no concrete", () => {
  const d = postHoleDetails({
    ...hole,
    postShape: "none",
    postDepth: NaN,
    postWidth: NaN,
    postUnit: "bad",
  });
  assert.equal(d.displacedCubicFeet, 0);
  assert.equal(d.holeCubicFeet, d.concreteCubicFeet);
  assert.equal(
    postHoleDetails({ ...hole, postDepth: 0 }).displacedCubicFeet,
    0,
  );
});
test("display breakdowns retain existing fit and active-input validation", () => {
  assert.throws(
    () => footingDetails({ ...ring, footingWidth: 10, footingWidthUnit: "ft" }),
    /half/,
  );
  assert.throws(
    () =>
      postHoleDetails({
        ...hole,
        diameter: 10,
        postWidth: 6,
        postThickness: 8,
      }),
    /diagonal/,
  );
  assert.throws(
    () => postHoleDetails({ ...hole, postDepth: 31 }),
    /cannot exceed/,
  );
  assert.throws(() => postHoleDetails({ ...hole, unit: "bad" }));
  assert.throws(() => footingDetails(hole));
  assert.throws(() => postHoleDetails(ring));
});
test("unrepresentable gross components do not invalidate a representable net result", () => {
  const d = postHoleDetails({
    ...hole,
    unit: "ft",
    diameter: 1e160,
    postShape: "round",
    postUnit: "ft",
    postDiameter: 9.999999999999998e159,
    depth: 1,
    depthUnit: "ft",
    postDepth: 1,
    postDepthUnit: "ft",
  });
  assert.equal(d.holeCubicFeet, null);
  assert.equal(d.displacedCubicFeet, null);
  assert.ok(Number.isFinite(d.concreteCubicFeet));
});
test("both pages' examples validate their modes, material settings and explicit products", () => {
  for (const material of ["concrete-footing", "concrete-post-hole"] as const) {
    const tool = geometryConstructionTools.find(
      (t) => t.estimator === material,
    )!;
    const results = tool.cases.map((c) => {
      const ex = validateFoundationExample(
        {
          material,
          sections: c.sections as VolumeSection[],
          concrete: c.concrete ?? {
            allowancePercent: 0,
            bagYield: 0.6,
            bagYieldUnit: "ft3",
          },
          product: c.slabProduct,
        },
        material,
      );
      return calculateConcrete(ex.sections, ex.concrete).bags;
    });
    assert.deepEqual(
      results,
      material === "concrete-footing" ? [30, 197] : [3, 23],
    );
  }
});
test("foundation example validation rejects wrong pages, unsupported modes and inconsistent products", () => {
  const ex: FoundationExample = {
    material: "concrete-footing",
    sections: [ring],
    concrete: { allowancePercent: 0, bagYield: 0.6, bagYieldUnit: "ft3" },
    product: "quikrete-80",
  };
  assert.equal(validateFoundationExample(ex, "concrete-footing"), ex);
  assert.throws(() => validateFoundationExample(ex, "concrete-post-hole"));
  assert.throws(() =>
    validateFoundationExample({ ...ex, sections: [hole] }, "concrete-footing"),
  );
  assert.throws(() =>
    validateFoundationExample({ ...ex, sections: [] }, "concrete-footing"),
  );
  assert.throws(() =>
    validateFoundationExample(
      { ...ex, sections: Array.from({ length: 21 }, () => ring) },
      "concrete-footing",
    ),
  );
  assert.throws(() =>
    validateFoundationExample(
      { ...ex, product: "quikrete-60" },
      "concrete-footing",
    ),
  );
  assert.equal(
    validateFoundationExample({ ...ex, product: "custom" }, "concrete-footing")
      .product,
    "custom",
  );
});
