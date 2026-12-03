import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateConcreteSlab,
  defaultConcreteSlabOptions,
} from "../src/lib/concrete-slab";
import type { VolumeSection } from "../src/lib/geometry";
import type { ConcreteYieldUnit } from "../src/data/concrete-slab";
const slab: VolumeSection = {
  mode: "dimensions",
  length: 10,
  width: 10,
  unit: "ft",
  depth: 4,
  depthUnit: "inch",
  quantity: 1,
};
const cube: VolumeSection = {
  mode: "dimensions",
  length: 1,
  width: 1,
  unit: "ft",
  depth: 1,
  depthUnit: "ft",
  quantity: 1,
};
const close = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-12);
test("10 by 10 slab at 4 inches gives 56 nominal 0.6 ft³ bags", () => {
  const r = calculateConcreteSlab([slab]);
  close(r.cubicFeet, 100 / 3);
  close(r.measuredYards, 100 / 81);
  assert.equal(r.bags, 56);
});
test("whole-bag boundaries do not gain a bag from binary residue", () => {
  assert.equal(
    calculateConcreteSlab([{ ...cube, length: 3, width: 3, depth: 3 }]).bags,
    45,
  );
  assert.equal(
    calculateConcreteSlab([{ ...cube, length: 30, width: 3, depth: 0.25 }], {
      allowancePercent: 0,
      bagYield: 0.45,
      bagYieldUnit: "ft3",
    }).bags,
    50,
  );
  assert.equal(
    calculateConcreteSlab([cube], {
      allowancePercent: 0,
      bagYield: 0.1,
      bagYieldUnit: "ft3",
    }).bags,
    10,
  );
});
test("genuine small excesses round up while values just below a boundary do not", () => {
  const options = {
    allowancePercent: 0,
    bagYield: 0.1,
    bagYieldUnit: "ft3" as const,
  };
  assert.equal(
    calculateConcreteSlab([{ ...cube, depth: 1.0000000000001 }], options).bags,
    11,
  );
  assert.equal(
    calculateConcreteSlab([{ ...cube, depth: 0.9999999999999 }], options).bags,
    10,
  );
});
test("bag count is rounded once after combining slabs", () => {
  const half = { ...cube, length: 0.3 };
  assert.equal(calculateConcreteSlab([half, half]).bags, 1);
  assert.equal(calculateConcreteSlab([{ ...half, quantity: 2 }]).bags, 1);
});
test("an example allowance scales volume before rounding bag quantity", () => {
  const r = calculateConcreteSlab(
    [{ ...slab, length: 6, width: 4, quantity: 2 }],
    { allowancePercent: 5, bagYield: 0.45, bagYieldUnit: "ft3" },
  );
  close(r.cubicFeet, 16.8);
  assert.equal(r.bags, 38);
});
test("equivalent cubic-foot, liter and cubic-meter yields agree", () => {
  for (const [bagYield, bagYieldUnit] of [
    [0.6, "ft3"],
    [16.9901079552, "l"],
    [0.0169901079552, "m3"],
  ] as const) {
    assert.equal(
      calculateConcreteSlab([{ ...cube, length: 3, width: 3, depth: 3 }], {
        allowancePercent: 0,
        bagYield,
        bagYieldUnit,
      }).bags,
      45,
    );
  }
});
test("metric footprint and thickness stay exact at integer bag boundaries", () => {
  const input: VolumeSection = {
    mode: "dimensions",
    length: 100,
    width: 100,
    unit: "cm",
    depth: 1000,
    depthUnit: "mm",
    quantity: 1,
  };
  const options = {
    allowancePercent: 0,
    bagYield: 10,
    bagYieldUnit: "l" as const,
  };
  assert.equal(calculateConcreteSlab([input], options).bags, 100);
  assert.equal(
    calculateConcreteSlab(
      [
        {
          mode: "area-depth",
          area: 1,
          areaUnit: "m2",
          depth: 100,
          depthUnit: "cm",
          quantity: 1,
        },
      ],
      options,
    ).bags,
    100,
  );
});
test("volume-only estimates do not need bag yield", () => {
  const r = calculateConcreteSlab([slab], { allowancePercent: 10 });
  assert.equal(r.bags, null);
  close(r.cubicFeet, 110 / 3);
});
test("zero volume needs zero bags and a tiny positive volume still needs one", () => {
  assert.equal(calculateConcreteSlab([{ ...cube, depth: 0 }]).bags, 0);
  assert.equal(calculateConcreteSlab([{ ...cube, length: 1e-20 }]).bags, 1);
});
test("invalid yield, allowance, units and measurements are rejected", () => {
  for (const bagYield of [0, -1, NaN, Infinity])
    assert.throws(() =>
      calculateConcreteSlab([slab], {
        ...defaultConcreteSlabOptions,
        bagYield,
      }),
    );
  for (const allowancePercent of [-1, 101, NaN, Infinity])
    assert.throws(() =>
      calculateConcreteSlab([slab], {
        ...defaultConcreteSlabOptions,
        allowancePercent,
      }),
    );
  assert.throws(() =>
    calculateConcreteSlab([slab], {
      allowancePercent: 0,
      bagYield: 1,
      bagYieldUnit: "lb" as ConcreteYieldUnit,
    }),
  );
  assert.throws(() => calculateConcreteSlab([{ ...slab, depth: -1 }]));
  assert.throws(() => calculateConcreteSlab([]));
});
test("unsafe bag counts are rejected", () => {
  assert.throws(
    () =>
      calculateConcreteSlab([slab], {
        allowancePercent: 0,
        bagYield: 1e-20,
        bagYieldUnit: "ft3",
      }),
    /bag count/,
  );
});
