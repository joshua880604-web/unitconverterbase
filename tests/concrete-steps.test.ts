import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateGeometry,
  volumeOfSection,
  type VolumeSection,
} from "../src/lib/geometry";
import { calculateConcrete, defaultConcreteOptions } from "../src/lib/concrete";
const flight: VolumeSection = {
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
const close = (actual: number, expected: number) =>
  assert.ok(
    Math.abs(actual - expected) <= Math.max(Math.abs(expected), 1) * 1e-12,
    `${actual} != ${expected}`,
  );
test("three solid filled treads include the top tread and total twelve cubic feet", () => {
  close(volumeOfSection(flight), 2 + 4 + 6);
  const r = calculateConcrete([flight]);
  close(r.measuredYards, 4 / 9);
  close(r.cubicFeet, 12);
  assert.equal(r.bags, 20);
});
test("one filled tread reduces to a rectangular block", () => {
  const single = { ...flight, treadCount: 1 };
  close(volumeOfSection(single), 2);
  assert.equal(calculateConcrete([single]).bags, 4);
});
test("solid flight agrees with a direct sum of non-overlapping rectangular sections", () => {
  for (let n = 1; n <= 12; n++) {
    const sections: VolumeSection[] = Array.from({ length: n }, (_, i) => ({
      mode: "dimensions",
      length: 12,
      width: 48,
      unit: "inch",
      depth: 6 * (i + 1),
      depthUnit: "inch",
      quantity: 1,
    }));
    const stepped = calculateConcrete([{ ...flight, treadCount: n }]);
    const blocks = calculateConcrete(sections);
    close(stepped.cubicFeet, blocks.cubicFeet);
    assert.equal(stepped.bags, blocks.bags);
  }
});
test("arithmetic-series step volume is larger than its triangle approximation", () => {
  const volume = volumeOfSection(flight);
  const triangle = (4 * 3 * 1.5) / 2;
  close(volume - triangle, 3);
  assert.notEqual(volume, triangle);
});
test("width, tread depth and rise units convert independently", () => {
  const metric = {
    ...flight,
    width: 1.2192,
    unit: "m",
    treadDepth: 304.8,
    treadUnit: "mm",
    depth: 15.24,
    depthUnit: "cm",
  };
  close(volumeOfSection(metric), 12);
  assert.equal(calculateConcrete([metric]).bags, 20);
  const yards = { ...flight, width: 4 / 3, unit: "yd" };
  close(volumeOfSection(yards), 12);
});
test("metric example allowance and nominal 0.45 cubic foot yield need forty-five bags", () => {
  const r = calculateConcrete(
    [
      {
        ...flight,
        width: 1.2,
        unit: "m",
        treadCount: 4,
        treadDepth: 300,
        treadUnit: "mm",
        depth: 150,
        depthUnit: "mm",
      },
    ],
    { allowancePercent: 5, bagYield: 0.45, bagYieldUnit: "ft3" },
  );
  close(r.cubicMeters, 0.567);
  assert.equal(r.bags, 45);
});
test("identical flight quantities and different groups combine before bag rounding", () => {
  const tiny = {
    ...flight,
    width: 0.1,
    treadCount: 1,
    treadDepth: 1,
    treadUnit: "ft",
    depth: 1,
    depthUnit: "ft",
  };
  assert.equal(calculateConcrete([tiny, tiny, tiny]).bags, 1);
  assert.equal(calculateConcrete([{ ...tiny, quantity: 3 }]).bags, 1);
  close(
    calculateConcrete([
      { ...flight, quantity: 2 },
      { ...flight, treadCount: 1 },
    ]).cubicFeet,
    26,
  );
});
test("bag boundaries are exact and ignore volume display rounding", () => {
  assert.equal(calculateConcrete([flight]).bags, 20);
  assert.equal(
    calculateConcrete([{ ...flight, depth: 6.00000000000001 }]).bags,
    21,
  );
  assert.equal(
    calculateConcrete([flight], {
      ...defaultConcreteOptions,
      allowancePercent: 5,
    }).bags,
    21,
  );
  assert.equal(
    calculateConcrete([flight], {
      allowancePercent: 0,
      bagYield: 12 * 0.028316846592 * 1000,
      bagYieldUnit: "l",
    }).bags,
    1,
  );
});
test("filled tread count must be a positive safe whole number", () => {
  for (const treadCount of [
    undefined,
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ])
    assert.throws(
      () => volumeOfSection({ ...flight, treadCount }),
      /tread count/,
    );
});
test("active step measurements, units and flight quantities are validated", () => {
  for (const field of ["width", "treadDepth", "depth"] as const)
    for (const value of [undefined, -1, NaN, Infinity])
      assert.throws(() =>
        volumeOfSection({ ...flight, [field]: value } as VolumeSection),
      );
  for (const field of ["unit", "treadUnit", "depthUnit"] as const)
    assert.throws(() => volumeOfSection({ ...flight, [field]: "kg" }));
  assert.throws(() => volumeOfSection({ ...flight, quantity: 0 }));
  assert.throws(() => volumeOfSection({ ...flight, quantity: 1.5 }));
});
test("zero width, tread depth or rise gives zero measured volume and bags", () => {
  for (const field of ["width", "treadDepth", "depth"] as const) {
    const r = calculateConcrete([{ ...flight, [field]: 0 }]);
    assert.equal(r.measuredYards, 0);
    assert.equal(r.bags, 0);
  }
});
test("overflow and unrepresentably small positive volumes are rejected", () => {
  assert.throws(
    () => volumeOfSection({ ...flight, width: 1e308, treadDepth: 1e308 }),
    /numeric range/,
  );
  assert.throws(
    () => volumeOfSection({ ...flight, width: 1e-200, treadDepth: 1e-200 }),
    /numeric range/,
  );
});
test("ready-mix mode and geometry output retain measured and allowed volumes", () => {
  const r = calculateConcrete([flight], { allowancePercent: 10 });
  close(r.measuredYards, 4 / 9);
  close(r.cubicFeet, 13.2);
  assert.equal(r.bags, null);
  close(calculateGeometry("volume", [flight]).primary, 4 / 9);
});
