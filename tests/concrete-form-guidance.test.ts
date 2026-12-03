import { test } from "node:test";
import assert from "node:assert/strict";
import { stepDetails, tubeDetails } from "../src/lib/concrete-form-details";
import {
  validateConcreteExample,
  type ConcreteExample,
} from "../src/lib/concrete-example";
import { geometryConstructionTools } from "../src/data/construction";
import { calculateConcrete, defaultConcreteOptions } from "../src/lib/concrete";
import { pageIntents } from "../src/data/search-intents";
import type { VolumeSection } from "../src/lib/geometry";
const steps: VolumeSection = {
  mode: "steps",
  width: 4,
  unit: "ft",
  treadCount: 3,
  treadDepth: 12,
  treadUnit: "inch",
  depth: 6,
  depthUnit: "inch",
  quantity: 1,
};
const tube: VolumeSection = {
  mode: "cylinder",
  diameter: 12,
  unit: "inch",
  depth: 4,
  depthUnit: "ft",
  quantity: 1,
};
const close = (a: number | null, b: number) =>
  assert.ok(
    a !== null && Math.abs(a - b) <= Math.max(1e-12, Math.abs(b) * 1e-12),
    `${a} vs ${b}`,
  );
test("solid step detail includes the upper tread, complete run and rectangular layer sum", () => {
  const detail = stepDetails(steps);
  assert.equal(detail.runFeet, 3);
  assert.equal(detail.heightFeet, 1.5);
  assert.equal(detail.layerFactor, 6);
  assert.equal(detail.cubicFeet, 12);
  assert.deepEqual(stepDetails({ ...steps, quantity: 5 }), detail);
  assert.equal(stepDetails({ ...steps, treadCount: 4 }).cubicFeet, 20);
});
test("mixed-unit metric stairs retain one-flight volume and total dimensions", () => {
  const detail = stepDetails({
    ...steps,
    width: 1.2,
    unit: "m",
    treadCount: 4,
    treadDepth: 300,
    treadUnit: "mm",
    depth: 150,
    depthUnit: "mm",
  });
  close(detail.runFeet, 1.2 / 0.3048);
  close(detail.heightFeet, 0.6 / 0.3048);
  close(detail.cubicFeet, 0.54 / 0.028316846592);
  assert.equal(detail.layerFactor, 10);
});
test("step breakdown omits an overflowing run without changing a usable volume", () => {
  const detail = stepDetails({
    ...steps,
    width: 1e-300,
    treadDepth: 1e300,
    treadUnit: "ft",
    depth: 1e-30,
    depthUnit: "ft",
    treadCount: 1e15,
  });
  assert.equal(detail.runFeet, null);
  assert.ok(Number.isFinite(detail.cubicFeet));
  assert.ok(detail.cubicFeet! > 0);
});
test("one cylinder uses inside radius, circular area and actual filled height", () => {
  const detail = tubeDetails(tube);
  assert.equal(detail.radiusFeet, 0.5);
  close(detail.crossSectionSquareFeet, Math.PI / 4);
  assert.equal(detail.heightFeet, 4);
  close(detail.cubicFeet, Math.PI);
  assert.deepEqual(tubeDetails({ ...tube, quantity: 8 }), detail);
  close(tubeDetails({ ...tube, diameter: 24 }).cubicFeet, Math.PI * 4);
});
test("metric cylinder inputs and zero fill retain the same supported geometry", () => {
  close(
    tubeDetails({
      ...tube,
      diameter: 304.8,
      unit: "mm",
      depth: 1.2192,
      depthUnit: "m",
    }).cubicFeet,
    Math.PI,
  );
  assert.equal(tubeDetails({ ...tube, depth: 0 }).cubicFeet, 0);
  assert.equal(tubeDetails({ ...tube, diameter: 0 }).crossSectionSquareFeet, 0);
  assert.equal(stepDetails({ ...steps, depth: 0 }).cubicFeet, 0);
});
test("active model and measurement validation remains unchanged", () => {
  assert.throws(() => stepDetails(tube));
  assert.throws(() => tubeDetails(steps));
  assert.throws(
    () => stepDetails({ ...steps, treadCount: 1.5 }),
    /whole number/,
  );
  assert.throws(() => tubeDetails({ ...tube, diameter: -1 }));
});
test("all four supported example modes preserve product identity and nominal bag counts", () => {
  for (const material of [
    "concrete-tube",
    "concrete-steps",
    "concrete-footing",
    "concrete-post-hole",
  ] as const) {
    const tool = geometryConstructionTools.find(
      (tool) => tool.estimator === material,
    )!;
    const answers = tool.cases.map((example) => {
      const value = validateConcreteExample(
        {
          material,
          sections: example.sections as VolumeSection[],
          concrete: example.concrete ?? defaultConcreteOptions,
          product: example.slabProduct,
        },
        material,
      );
      return calculateConcrete(value.sections, value.concrete).bags;
    });
    assert.deepEqual(
      answers,
      material === "concrete-tube"
        ? [21, 44]
        : material === "concrete-steps"
          ? [20, 45]
          : material === "concrete-footing"
            ? [30, 197]
            : [3, 23],
    );
  }
});
test("repeated flights combine volume before one final bag ceiling", () => {
  const metric: VolumeSection = {
    ...steps,
    width: 1.2,
    unit: "m",
    treadCount: 4,
    treadDepth: 300,
    treadUnit: "mm",
    depth: 150,
    depthUnit: "mm",
  };
  const options = {
    allowancePercent: 5,
    bagYield: 0.45,
    bagYieldUnit: "ft3" as const,
  };
  assert.equal(calculateConcrete([metric], options).bags, 45);
  assert.equal(
    calculateConcrete([{ ...metric, quantity: 2 }], options).bags,
    89,
  );
});
test("form example validation rejects wrong models, quantities, allowances and products", () => {
  const example: ConcreteExample = {
    material: "concrete-tube",
    sections: [tube],
    concrete: defaultConcreteOptions,
    product: "quikrete-80",
  };
  assert.throws(() => validateConcreteExample(example, "concrete-steps"));
  assert.throws(() =>
    validateConcreteExample({ ...example, sections: [steps] }, "concrete-tube"),
  );
  assert.throws(() =>
    validateConcreteExample(
      { ...example, sections: [{ ...tube, quantity: 0 }] },
      "concrete-tube",
    ),
  );
  assert.throws(() =>
    validateConcreteExample(
      {
        ...example,
        concrete: { ...defaultConcreteOptions, allowancePercent: 101 },
      },
      "concrete-tube",
    ),
  );
  assert.throws(() =>
    validateConcreteExample(
      { ...example, product: "quikrete-60" },
      "concrete-tube",
    ),
  );
});
test("new measurement questions keep each existing tool as the only owner", () => {
  for (const slug of [
    "concrete-tube-calculator",
    "concrete-steps-calculator",
  ]) {
    const tool = geometryConstructionTools.find((tool) => tool.slug === slug)!;
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          page.supportingKeywords.includes(tool.faqs[0].question),
        )
        .map((page) => page.url),
      [`/construction/${slug}/`],
    );
  }
});
