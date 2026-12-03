import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateConcrete, defaultConcreteOptions } from "../src/lib/concrete";
import { volumeOfSection, type VolumeSection } from "../src/lib/geometry";
const tube: VolumeSection = {
  mode: "cylinder",
  diameter: 12,
  unit: "inch",
  depth: 4,
  depthUnit: "ft",
  quantity: 1,
};
const close = (a: number, b: number) =>
  assert.ok(
    Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-12,
    `${a} != ${b}`,
  );
test("12-inch inside diameter filled 4 feet high holds pi cubic feet", () => {
  close(volumeOfSection(tube), Math.PI);
  const r = calculateConcrete([tube]);
  close(r.measuredYards, Math.PI / 27);
  assert.equal(r.bags, 6);
});
test("diameter is halved before squaring and volume scales correctly", () => {
  close(volumeOfSection({ ...tube, diameter: 24 }), Math.PI * 4);
  close(volumeOfSection({ ...tube, depth: 8 }), Math.PI * 2);
  close(volumeOfSection({ ...tube, quantity: 3 }), Math.PI * 3);
});
test("metric and imperial diameter and height combinations agree", () => {
  const metric = {
    ...tube,
    diameter: 30.48,
    unit: "cm",
    depth: 1219.2,
    depthUnit: "mm",
  };
  close(volumeOfSection(metric), Math.PI);
  assert.equal(calculateConcrete([metric]).bags, 6);
});
test("identical form quantities round bags after aggregation", () => {
  assert.equal(calculateConcrete([{ ...tube, quantity: 4 }]).bags, 21);
  const small = { ...tube, diameter: 8, depth: 3 };
  assert.equal(calculateConcrete([small]).bags, 2);
  assert.equal(calculateConcrete([{ ...small, quantity: 4 }]).bags, 7);
});
test("different tube sizes combine before allowance and bag rounding", () => {
  const r = calculateConcrete([tube, { ...tube, diameter: 24, depth: 3 }]);
  close(r.cubicFeet, Math.PI * 4);
  assert.equal(r.bags, 21);
});
test("two 24-inch piers and a 5 percent allowance need 44 nominal 0.45 ft³ bags", () => {
  const r = calculateConcrete(
    [{ ...tube, diameter: 24, depth: 3, quantity: 2 }],
    { allowancePercent: 5, bagYield: 0.45, bagYieldUnit: "ft3" },
  );
  close(r.cubicFeet, 6.3 * Math.PI);
  assert.equal(r.bags, 44);
});
test("pi bounds resolve a bag boundary that binary pi alone would undercount", () => {
  const onePi = { ...tube, diameter: 2, unit: "ft", depth: 1 };
  assert.equal(
    calculateConcrete([onePi], {
      allowancePercent: 0,
      bagYield: Math.PI,
      bagYieldUnit: "ft3",
    }).bags,
    2,
  );
  assert.equal(
    calculateConcrete([onePi], {
      allowancePercent: 0,
      bagYield: Math.PI + 1e-15,
      bagYieldUnit: "ft3",
    }).bags,
    1,
  );
});
test("rational and circular sections can share the concrete quantity engine", () => {
  const block: VolumeSection = {
    mode: "dimensions",
    unit: "ft",
    length: 0.3,
    width: 1,
    depth: 1,
    depthUnit: "ft",
    quantity: 1,
  };
  const r = calculateConcrete([tube, block]);
  close(r.cubicFeet, Math.PI + 0.3);
  assert.equal(r.bags, 6);
});
test("zero fill is zero while a tiny positive circular fill needs one bag", () => {
  assert.equal(calculateConcrete([{ ...tube, diameter: 0 }]).bags, 0);
  assert.equal(calculateConcrete([{ ...tube, depth: 0 }]).bags, 0);
  assert.equal(calculateConcrete([{ ...tube, diameter: 1e-10 }]).bags, 1);
});
test("invalid circular dimensions, units and quantities are rejected", () => {
  for (const diameter of [undefined, -1, NaN, Infinity])
    assert.throws(() => calculateConcrete([{ ...tube, diameter }]));
  assert.throws(() => calculateConcrete([{ ...tube, depth: -1 }]));
  assert.throws(() => calculateConcrete([{ ...tube, unit: "kg" }]));
  assert.throws(() => calculateConcrete([{ ...tube, quantity: 1.5 }]));
  assert.throws(
    () =>
      calculateConcrete([tube], { ...defaultConcreteOptions, bagYield: 1e-20 }),
    /bag count/,
  );
});
test("ready-mix mode keeps circular volume without requiring bag yield", () => {
  const r = calculateConcrete([tube], { allowancePercent: 10 });
  assert.equal(r.bags, null);
  close(r.cubicFeet, Math.PI * 1.1);
});

test("unrepresentable positive tube sizes fail instead of showing zero fill", () => {
  assert.throws(() =>
    calculateConcrete([{ ...tube, diameter: Number.MIN_VALUE }]),
  );
  assert.throws(() =>
    calculateConcrete([{ ...tube, diameter: Number.MIN_VALUE, unit: "ft" }]),
  );
});
