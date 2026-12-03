import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateBlockWall,
  defaultBlockWallOptions,
  type BlockWallOptions,
} from "../src/lib/block-wall";
import { calculateGeometry } from "../src/lib/geometry";
const wall = { length: 20, width: 8, unit: "ft", quantity: 1, openings: [] };
const options = { ...defaultBlockWallOptions };
const openings = [
  { width: 3, height: 7, unit: "ft", quantity: 1 },
  { width: 3, height: 4, unit: "ft", quantity: 2 },
];
const close = (a: number, b: number) =>
  assert.ok(
    Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-12,
    `${a} != ${b}`,
  );
test("sixteen by eight inch nominal module needs 180 blocks for 160 square feet", () => {
  const r = calculateBlockWall([wall]);
  assert.equal(r.baseBlocks, 180);
  assert.equal(r.estimatedBlocks, 180);
  close(r.netSquareFeet, 160);
  assert.equal(r.cost, null);
});
test("actual block plus joint produces the same coverage as its nominal module", () => {
  const actual = calculateBlockWall([wall], {
    ...options,
    basis: "actual",
    blockLength: 15.625,
    blockHeight: 7.625,
    joint: 0.375,
  });
  assert.equal(actual.estimatedBlocks, 180);
  assert.equal(
    calculateBlockWall([wall], { ...options, joint: NaN }).estimatedBlocks,
    180,
  );
});
test("door and window deductions apply before allowance, count rounding and cost", () => {
  const r = calculateBlockWall([{ ...wall, openings }], {
    ...options,
    wastePercent: 5,
    unitPrice: 2.35,
  });
  close(r.netSquareFeet, 115);
  assert.equal(r.baseBlocks, 130);
  assert.equal(r.estimatedBlocks, 136);
  assert.equal(r.cost, 319.6);
});
test("metric wall dimensions and actual block faces agree with the inch module", () => {
  const r = calculateBlockWall(
    [{ ...wall, length: 6.096, width: 2.4384, unit: "m" }],
    {
      ...options,
      basis: "actual",
      blockLength: 396.875,
      blockHeight: 193.675,
      joint: 9.525,
      unit: "mm",
    },
  );
  assert.equal(r.estimatedBlocks, 180);
  close(r.netSquareMeters, 14.8644864);
});
test("different nominal modules change coverage rather than reusing a fixed factor", () => {
  assert.equal(
    calculateBlockWall([wall], { ...options, blockLength: 24 }).estimatedBlocks,
    120,
  );
  assert.equal(
    calculateBlockWall([wall], { ...options, blockHeight: 4 }).estimatedBlocks,
    360,
  );
});
test("multiple walls and wall quantities combine before whole-block rounding", () => {
  const tiny = { ...wall, length: 0.4, width: 1 };
  const unit = { ...options, blockLength: 1, blockHeight: 1, unit: "ft" };
  assert.equal(calculateBlockWall([tiny, tiny], unit).estimatedBlocks, 1);
  assert.equal(
    calculateBlockWall([{ ...tiny, quantity: 2 }], unit).estimatedBlocks,
    1,
  );
  assert.equal(
    calculateBlockWall([{ ...wall, openings, quantity: 2 }]).estimatedBlocks,
    259,
  );
});
test("allowance multiplies unrounded block equivalents, not a rounded base count", () => {
  const r = calculateBlockWall([{ ...wall, length: 9.01, width: 1 }], {
    ...options,
    blockLength: 1,
    blockHeight: 1,
    unit: "ft",
    wastePercent: 10,
  });
  assert.equal(r.baseBlocks, 10);
  assert.equal(r.estimatedBlocks, 10);
  assert.notEqual(r.estimatedBlocks, Math.ceil(r.baseBlocks * 1.1));
});
test("exact decimal boundaries do not add or lose a whole block", () => {
  const unit = { ...options, blockLength: 1, blockHeight: 1, unit: "ft" };
  assert.equal(
    calculateBlockWall([{ ...wall, length: 10, width: 1 }], unit)
      .estimatedBlocks,
    10,
  );
  assert.equal(
    calculateBlockWall(
      [{ ...wall, length: 10.000000000000002, width: 1 }],
      unit,
    ).estimatedBlocks,
    11,
  );
  assert.equal(
    calculateBlockWall([{ ...wall, length: 1, width: 1 }], {
      ...unit,
      basis: "actual",
      blockLength: 0.6,
      blockHeight: 0.6,
      joint: 0.4,
    }).estimatedBlocks,
    1,
  );
});
test("fully deducted or zero-area walls need zero blocks and zero material cost", () => {
  const empty = {
    ...wall,
    openings: [{ width: 20, height: 8, unit: "ft", quantity: 1 }],
  };
  assert.equal(
    calculateBlockWall([empty], {
      ...options,
      wastePercent: 10,
      unitPrice: 2.35,
    }).estimatedBlocks,
    0,
  );
  assert.equal(
    calculateBlockWall([empty], { ...options, unitPrice: 2.35 }).cost,
    0,
  );
  assert.equal(calculateBlockWall([{ ...wall, length: 0 }]).estimatedBlocks, 0);
});
test("wall area geometry shares exact opening deductions without requiring thickness", () => {
  const r = calculateGeometry("area", [{ shape: "wall", ...wall, openings }]);
  close(r.primary, 115);
  assert.equal(r.unit, "ft²");
});
test("invalid block dimensions, size basis, units and joints are rejected", () => {
  for (const key of ["blockLength", "blockHeight"] as const)
    for (const value of [0, -1, NaN, Infinity])
      assert.throws(() =>
        calculateBlockWall([wall], { ...options, [key]: value }),
      );
  assert.throws(() =>
    calculateBlockWall([wall], {
      ...options,
      basis: "other",
    } as unknown as BlockWallOptions),
  );
  assert.throws(() => calculateBlockWall([wall], { ...options, unit: "kg" }));
  for (const joint of [undefined, -1, NaN, Infinity])
    assert.throws(() =>
      calculateBlockWall([wall], { ...options, basis: "actual", joint }),
    );
  assert.equal(
    calculateBlockWall([wall], { ...options, basis: "actual", joint: 0 })
      .estimatedBlocks,
    180,
  );
});
test("invalid wall counts, openings, measurements and empty lists are rejected", () => {
  assert.throws(() => calculateBlockWall([]));
  assert.throws(() => calculateBlockWall([{ ...wall, quantity: 1.5 }]));
  assert.throws(() => calculateBlockWall([{ ...wall, width: NaN }]));
  assert.throws(
    () =>
      calculateBlockWall([
        {
          ...wall,
          openings: [{ width: 21, height: 1, unit: "ft", quantity: 1 }],
        },
      ]),
    /fit within/,
  );
  assert.throws(
    () =>
      calculateBlockWall([
        {
          ...wall,
          openings: [{ width: 20, height: 8, unit: "ft", quantity: 2 }],
        },
      ]),
    /cannot exceed/,
  );
});
test("allowance and optional unit prices are validated without inventing market prices", () => {
  for (const wastePercent of [-1, 101, NaN, Infinity])
    assert.throws(() =>
      calculateBlockWall([wall], { ...options, wastePercent }),
    );
  for (const unitPrice of [-1, NaN, Infinity])
    assert.throws(() => calculateBlockWall([wall], { ...options, unitPrice }));
  assert.equal(
    calculateBlockWall([wall], { ...options, unitPrice: 0 }).cost,
    0,
  );
  assert.equal(
    calculateBlockWall([wall], { ...options, unitPrice: 2.35 }).cost,
    423,
  );
});
test("unsafe counts and overflowing material costs fail clearly", () => {
  assert.throws(
    () =>
      calculateBlockWall([{ ...wall, length: 1e16, width: 1 }], {
        ...options,
        blockLength: 1,
        blockHeight: 1,
        unit: "ft",
      }),
    /too large/,
  );
  assert.throws(
    () => calculateBlockWall([wall], { ...options, unitPrice: 1e308 }),
    /cost is too large/,
  );
});
