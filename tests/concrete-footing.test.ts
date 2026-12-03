import { test } from "node:test";
import assert from "node:assert/strict";
import { volumeOfSection, type VolumeSection } from "../src/lib/geometry";
import { calculateConcrete, defaultConcreteOptions } from "../src/lib/concrete";
const strip: VolumeSection = {
  mode: "strip",
  length: 20,
  unit: "ft",
  footingWidth: 16,
  footingWidthUnit: "inch",
  depth: 8,
  depthUnit: "inch",
  quantity: 1,
};
const ring: VolumeSection = {
  mode: "perimeter",
  length: 10,
  width: 8,
  unit: "ft",
  footingWidth: 1,
  footingWidthUnit: "ft",
  depth: 0.5,
  depthUnit: "ft",
  quantity: 1,
};
const close = (a: number, b: number) =>
  assert.ok(
    Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-12,
    `${a} != ${b}`,
  );
test("straight footing converts length, band width and thickness independently", () => {
  close(volumeOfSection(strip), 160 / 9);
  const r = calculateConcrete([strip]);
  close(r.measuredYards, 160 / 243);
  assert.equal(r.bags, 30);
});
test("rectangular perimeter subtracts the opening and counts corners once", () => {
  close(volumeOfSection(ring), (10 * 8 - 8 * 6) * 0.5);
  close(volumeOfSection(ring), 16);
  assert.notEqual(volumeOfSection(ring), 2 * (10 + 8) * 1 * 0.5);
  assert.equal(calculateConcrete([ring]).bags, 27);
});
test("perimeter area agrees with four non-overlapping straight runs", () => {
  const long = {
    ...strip,
    length: 10,
    footingWidth: 1,
    footingWidthUnit: "ft",
    depth: 0.5,
    depthUnit: "ft",
    quantity: 2,
  };
  const inner = { ...long, length: 6 };
  close(
    calculateConcrete([long, inner]).cubicFeet,
    calculateConcrete([ring]).cubicFeet,
  );
  assert.equal(
    calculateConcrete([long, inner]).bags,
    calculateConcrete([ring]).bags,
  );
});
test("metric and imperial footing dimensions agree", () => {
  const metricStrip = {
    ...strip,
    length: 6.096,
    unit: "m",
    footingWidth: 40.64,
    footingWidthUnit: "cm",
    depth: 203.2,
    depthUnit: "mm",
  };
  close(volumeOfSection(metricStrip), volumeOfSection(strip));
  assert.equal(calculateConcrete([metricStrip]).bags, 30);
  const metricRing = {
    ...ring,
    length: 3.048,
    width: 2.4384,
    unit: "m",
    footingWidth: 30.48,
    footingWidthUnit: "cm",
    depth: 152.4,
    depthUnit: "mm",
  };
  close(volumeOfSection(metricRing), 16);
  assert.equal(calculateConcrete([metricRing]).bags, 27);
});
test("different footing groups and identical quantities combine before bag rounding", () => {
  const small = {
    ...strip,
    length: 0.3,
    footingWidth: 1,
    footingWidthUnit: "ft",
    depth: 1,
    depthUnit: "ft",
  };
  assert.equal(calculateConcrete([small, small]).bags, 1);
  assert.equal(calculateConcrete([{ ...small, quantity: 2 }]).bags, 1);
});
test("whole-bag boundaries remain exact for strip and perimeter formulas", () => {
  assert.equal(
    calculateConcrete([
      {
        ...strip,
        length: 6,
        footingWidth: 1,
        footingWidthUnit: "ft",
        depth: 1,
        depthUnit: "ft",
      },
    ]).bags,
    10,
  );
  assert.equal(
    calculateConcrete([ring], {
      allowancePercent: 0,
      bagYield: 0.5,
      bagYieldUnit: "ft3",
    }).bags,
    32,
  );
  assert.equal(
    calculateConcrete([{ ...ring, depth: 0.5000000000001 }], {
      allowancePercent: 0,
      bagYield: 0.5,
      bagYieldUnit: "ft3",
    }).bags,
    33,
  );
});
test("example perimeter allowance and nominal 0.45 ft³ yield need 197 bags", () => {
  const r = calculateConcrete(
    [
      {
        ...ring,
        length: 30,
        width: 20,
        footingWidth: 16,
        footingWidthUnit: "inch",
        depth: 8,
        depthUnit: "inch",
      },
    ],
    { allowancePercent: 5, bagYield: 0.45, bagYieldUnit: "ft3" },
  );
  close(r.cubicFeet, 3976 / 45);
  assert.equal(r.bags, 197);
});
test("closed or negative perimeter openings are rejected across unit systems", () => {
  for (const footingWidth of [4, 5, 8])
    assert.throws(
      () => volumeOfSection({ ...ring, footingWidth }),
      /central opening/,
    );
  assert.throws(
    () =>
      volumeOfSection({
        ...ring,
        length: 1,
        width: 1,
        footingWidth: 6,
        footingWidthUnit: "inch",
      }),
    /central opening/,
  );
  assert.throws(
    () =>
      volumeOfSection({
        ...ring,
        length: 1,
        width: 1,
        unit: "m",
        footingWidth: 50,
        footingWidthUnit: "cm",
      }),
    /central opening/,
  );
  assert.ok(
    volumeOfSection({
      ...ring,
      length: 1,
      width: 1,
      footingWidth: 5.9999,
      footingWidthUnit: "inch",
    }) > 0,
  );
});
test("negative, missing or nonfinite footing fields and units are rejected", () => {
  for (const footingWidth of [undefined, -1, NaN, Infinity])
    assert.throws(() => volumeOfSection({ ...strip, footingWidth }));
  assert.throws(() => volumeOfSection({ ...ring, width: undefined }));
  assert.throws(() => volumeOfSection({ ...strip, footingWidthUnit: "kg" }));
  assert.throws(() => volumeOfSection({ ...strip, quantity: 1.5 }));
  assert.throws(() =>
    calculateConcrete([strip], {
      ...defaultConcreteOptions,
      allowancePercent: -1,
    }),
  );
});
test("zero band width or thickness yields zero concrete", () => {
  assert.equal(calculateConcrete([{ ...strip, footingWidth: 0 }]).bags, 0);
  assert.equal(calculateConcrete([{ ...ring, footingWidth: 0 }]).bags, 0);
  assert.equal(calculateConcrete([{ ...ring, depth: 0 }]).bags, 0);
});
test("ready-mix mode retains footing volume without bag-yield input", () => {
  const r = calculateConcrete([ring], { allowancePercent: 10 });
  assert.equal(r.bags, null);
  close(r.cubicFeet, 17.6);
});
