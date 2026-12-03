import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateSlabCost,
  slabCostQuantities,
  type SlabCostOptions,
} from "../src/lib/slab-cost";
import type { VolumeSection } from "../src/lib/geometry";
const slab: VolumeSection = {
  mode: "dimensions",
  length: 20,
  width: 20,
  unit: "ft",
  depth: 4,
  depthUnit: "inch",
  quantity: 1,
};
const small = { ...slab, length: 12, width: 10 };
const installed: SlabCostOptions = {
  mode: "installed",
  installedRate: 8.5,
  installedUnit: "ft2",
  extras: 250,
  taxPercent: 5,
};
const item: SlabCostOptions = {
  mode: "itemized",
  supply: "ready-mix",
  materialRate: 180,
  materialVolumeUnit: "yd3",
  laborRate: 4,
  laborAreaUnit: "ft2",
  allowancePercent: 5,
  extras: 120,
  taxPercent: 5,
};
const close = (a: number, b: number) =>
  assert.ok(
    Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-12,
    `${a} != ${b}`,
  );
test("installed area quote adds only excluded extras and explicitly entered tax", () => {
  const r = calculateSlabCost([slab], installed);
  assert.equal(r.quoteCost, 3400);
  assert.equal(r.materialCost, 0);
  assert.equal(r.laborCost, 0);
  assert.equal(r.subtotal, 3650);
  assert.equal(r.tax, 182.5);
  assert.equal(r.total, 3832.5);
  assert.equal(r.perSquareFoot, 9.58);
  close(r.measuredYards, 400 / 81);
});
test("itemized ready-mix quote preserves measured labor area and prices allowed volume", () => {
  const r = calculateSlabCost([small], item);
  assert.equal(r.materialCost, 280);
  assert.equal(r.laborCost, 480);
  assert.equal(r.subtotal, 880);
  assert.equal(r.tax, 44);
  assert.equal(r.total, 924);
  assert.equal(r.perSquareFoot, 7.7);
  assert.equal(r.quoteCost, 0);
  close(r.adjustedYards, 14 / 9);
});
test("bagged material prices exact whole bags before adding other quote items", () => {
  const r = calculateSlabCost([small], {
    ...item,
    supply: "bags",
    materialRate: 7.5,
    bagYield: 0.6,
    bagYieldUnit: "ft3",
  });
  assert.equal(r.bags, 70);
  assert.equal(r.materialCost, 525);
  assert.equal(r.total, 1181.25);
  const liters = calculateSlabCost([small], {
    ...item,
    supply: "bags",
    materialRate: 7.5,
    bagYield: 16.9901079552,
    bagYieldUnit: "l",
  });
  assert.equal(liters.total, r.total);
});
test("measured area inputs and metric dimensions preserve quantities and prices", () => {
  const known: VolumeSection = {
    mode: "area-depth",
    area: 120,
    areaUnit: "ft2",
    depth: 4,
    depthUnit: "inch",
    quantity: 1,
  };
  assert.equal(calculateSlabCost([known], item).total, 924);
  const metric = {
    ...small,
    length: 3.6576,
    width: 3.048,
    unit: "m",
    depth: 101.6,
    depthUnit: "mm",
  };
  assert.equal(calculateSlabCost([metric], item).total, 924);
  close(slabCostQuantities([metric]).areaSquareFeet, 120);
});
test("area rate units and concrete volume rate units use exact definitions", () => {
  const a = calculateSlabCost([small], {
    ...installed,
    installedRate: 10,
    installedUnit: "m2",
    extras: 0,
    taxPercent: 0,
  });
  const b = calculateSlabCost([small], {
    ...installed,
    installedRate: 0.9290304,
    extras: 0,
    taxPercent: 0,
  });
  assert.equal(a.total, b.total);
  assert.equal(a.total, 111.48);
  const m = calculateSlabCost([small], {
    ...item,
    materialRate: 10,
    materialVolumeUnit: "m3",
  });
  const y = calculateSlabCost([small], {
    ...item,
    materialRate: 7.64554857984,
  });
  assert.equal(m.total, y.total);
});
test("installed mode ignores hidden itemized prices, supply, yield and allowance", () => {
  const r = calculateSlabCost([slab], {
    ...installed,
    materialRate: 1e308,
    laborRate: NaN,
    allowancePercent: Infinity,
    bagYield: 0,
    supply: "bags",
  });
  assert.equal(r.total, 3832.5);
  assert.equal(
    calculateSlabCost([{ ...slab, depth: 8 }], installed).total,
    r.total,
  );
});
test("itemized mode ignores the inactive installed quote", () => {
  assert.equal(
    calculateSlabCost([small], { ...item, installedRate: 1e308 }).total,
    924,
  );
});
test("volume allowance changes concrete material but not measured labor area", () => {
  const a = calculateSlabCost([small], item);
  const b = calculateSlabCost([small], { ...item, allowancePercent: 0 });
  assert.equal(a.laborCost, b.laborCost);
  assert.equal(b.materialCost, 266.67);
  assert.equal(a.areaSquareFeet, 120);
});
test("different slabs combine before bag rounding and monetary line rounding", () => {
  const little = { ...slab, length: 0.3, width: 1, depth: 1, depthUnit: "ft" };
  const r = calculateSlabCost([little, little], {
    ...item,
    supply: "bags",
    materialRate: 10,
    bagYield: 0.6,
    bagYieldUnit: "ft3",
    allowancePercent: 0,
    laborRate: 0,
    extras: 0,
    taxPercent: 0,
  });
  assert.equal(r.bags, 1);
  assert.equal(r.total, 10);
  const face = { ...slab, length: 0.1, width: 1 };
  assert.equal(
    calculateSlabCost([face, face, face], {
      ...installed,
      installedRate: 0.05,
      extras: 0,
      taxPercent: 0,
    }).total,
    0.02,
  );
});
test("half-cent quote lines round half up and added tax uses their displayed subtotal", () => {
  const one = { ...slab, length: 1, width: 1 };
  const r = calculateSlabCost([one], {
    ...installed,
    installedRate: 1.005,
    extras: 0.005,
    taxPercent: 50,
  });
  assert.equal(r.quoteCost, 1.01);
  assert.equal(r.extrasCost, 0.01);
  assert.equal(r.subtotal, 1.02);
  assert.equal(r.tax, 0.51);
  assert.equal(r.total, 1.53);
});
test("material, labor and extras each round to cents before added tax", () => {
  const one = { ...slab, length: 1, width: 1, depth: 1, depthUnit: "ft" };
  const r = calculateSlabCost([one], {
    ...item,
    supply: "bags",
    materialRate: 0.005,
    bagYield: 1,
    bagYieldUnit: "ft3",
    laborRate: 0.005,
    allowancePercent: 0,
    extras: 0.005,
    taxPercent: 50,
  });
  assert.equal(r.materialCost, 0.01);
  assert.equal(r.laborCost, 0.01);
  assert.equal(r.extrasCost, 0.01);
  assert.equal(r.subtotal, 0.03);
  assert.equal(r.tax, 0.02);
  assert.equal(r.total, 0.05);
});
test("zero slab area still permits entered fixed costs and has no per-area total", () => {
  const r = calculateSlabCost([{ ...slab, length: 0 }], {
    ...installed,
    extras: 5,
    taxPercent: 10,
  });
  assert.equal(r.total, 5.5);
  assert.equal(r.perSquareFoot, null);
  assert.equal(r.perSquareMeter, null);
});
test("quote rates, optional labor, extras and tax inputs reject invalid values", () => {
  for (const value of [undefined, -1, NaN, Infinity])
    assert.throws(() =>
      calculateSlabCost([slab], { ...installed, installedRate: value }),
    );
  for (const key of ["extras", "taxPercent"] as const)
    for (const value of [-1, NaN, Infinity])
      assert.throws(() =>
        calculateSlabCost([slab], { ...installed, [key]: value }),
      );
  assert.throws(() =>
    calculateSlabCost([slab], { ...installed, taxPercent: 101 }),
  );
  assert.throws(() =>
    calculateSlabCost([small], { ...item, materialRate: undefined }),
  );
  assert.throws(() => calculateSlabCost([small], { ...item, laborRate: -1 }));
  assert.throws(() =>
    calculateSlabCost([small], { ...item, allowancePercent: 101 }),
  );
  assert.equal(
    calculateSlabCost([slab], {
      ...installed,
      installedRate: 0,
      extras: 0,
      taxPercent: 0,
    }).total,
    0,
  );
  assert.equal(
    calculateSlabCost([small], { ...item, laborRate: undefined }).laborCost,
    0,
  );
});
test("only supported modes and quote units are accepted", () => {
  assert.throws(() =>
    calculateSlabCost([slab], {
      ...installed,
      mode: "other",
    } as unknown as SlabCostOptions),
  );
  assert.throws(() =>
    calculateSlabCost([slab], {
      ...installed,
      installedUnit: "yd2",
    } as unknown as SlabCostOptions),
  );
  assert.throws(() =>
    calculateSlabCost([small], {
      ...item,
      materialVolumeUnit: "ft3",
    } as unknown as SlabCostOptions),
  );
  assert.throws(() =>
    calculateSlabCost([small], {
      ...item,
      supply: "other",
    } as unknown as SlabCostOptions),
  );
  assert.throws(() =>
    calculateSlabCost([small], {
      ...item,
      supply: "bags",
      bagYield: 0,
      bagYieldUnit: "ft3",
    }),
  );
});
test("slab dimensions, quantities, supported geometry and empty lists are validated", () => {
  assert.throws(() => calculateSlabCost([], installed));
  assert.throws(() => calculateSlabCost([{ ...slab, length: -1 }], installed));
  assert.throws(() =>
    calculateSlabCost([{ ...slab, quantity: 1.5 }], installed),
  );
  assert.throws(
    () =>
      calculateSlabCost(
        [
          {
            mode: "cylinder",
            diameter: 12,
            unit: "inch",
            depth: 4,
            depthUnit: "ft",
            quantity: 1,
          },
        ],
        installed,
      ),
    /rectangular/,
  );
});
test("unsafe currency totals are rejected rather than returned as infinity", () => {
  assert.throws(
    () => calculateSlabCost([slab], { ...installed, installedRate: 1e308 }),
    /too large/,
  );
});

test("large monetary results retain displayed cents within the supported range", () => {
  const result = calculateSlabCost([slab], {
    ...installed,
    installedRate: 2.5e9,
    extras: 0.01,
    taxPercent: 0,
  });
  assert.equal(result.total.toFixed(2), "1000000000000.01");
  assert.throws(
    () =>
      calculateSlabCost([slab], {
        ...installed,
        installedRate: 2.5e11,
        extras: 0,
        taxPercent: 0,
      }),
    /too large/,
  );
});
