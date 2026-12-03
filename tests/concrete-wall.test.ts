import { test } from "node:test";
import assert from "node:assert/strict";
import { volumeOfSection, type VolumeSection } from "../src/lib/geometry";
import { calculateConcrete } from "../src/lib/concrete";
const wall: VolumeSection = {
  mode: "wall",
  length: 20,
  width: 8,
  unit: "ft",
  depth: 8,
  depthUnit: "inch",
  quantity: 1,
  openings: [],
};
const openings = [
  { width: 3, height: 7, unit: "ft", quantity: 1 },
  { width: 3, height: 4, unit: "ft", quantity: 2 },
];
const close = (actual: number, expected: number) =>
  assert.ok(
    Math.abs(actual - expected) <= Math.max(Math.abs(expected), 1e-300) * 1e-12,
    `${actual} != ${expected}`,
  );
test("rectangular wall uses face area and independent thickness units", () => {
  close(volumeOfSection(wall), 320 / 3);
  assert.equal(calculateConcrete([wall]).bags, 178);
  close(volumeOfSection({ ...wall, openings: undefined }), 320 / 3);
});
test("one door and two windows remove forty-five square feet per wall", () => {
  const cut = { ...wall, openings };
  close(volumeOfSection(cut), ((160 - 21 - 24) * 8) / 12);
  assert.equal(calculateConcrete([cut]).bags, 128);
});
test("opening example with five percent allowance and 0.45 cubic foot yield needs 179 bags", () => {
  const r = calculateConcrete([{ ...wall, openings }], {
    allowancePercent: 5,
    bagYield: 0.45,
    bagYieldUnit: "ft3",
  });
  close(r.cubicFeet, 80.5);
  assert.equal(r.bags, 179);
});
test("wall quantity repeats both the wall and its opening schedule", () => {
  const cut = { ...wall, openings };
  close(volumeOfSection({ ...cut, quantity: 2 }), volumeOfSection(cut) * 2);
  assert.equal(calculateConcrete([{ ...cut, quantity: 2 }]).bags, 256);
});
test("multiple walls combine their separate openings before bag rounding", () => {
  const a = { ...wall, openings: [openings[0]] };
  const b = { ...wall, openings: [openings[1]] };
  const r = calculateConcrete([a, b]);
  close(r.cubicFeet, volumeOfSection(a) + volumeOfSection(b));
  const small = { ...wall, length: 0.3, width: 1, depth: 1, depthUnit: "ft" };
  assert.equal(calculateConcrete([small, small]).bags, 1);
});
test("wall face, thickness and each opening can use independent unit groups", () => {
  const metric: VolumeSection = {
    ...wall,
    length: 6.096,
    width: 2.4384,
    unit: "m",
    depth: 203.2,
    depthUnit: "mm",
    openings: [
      { width: 0.9144, height: 2.1336, unit: "m", quantity: 1 },
      { width: 91.44, height: 121.92, unit: "cm", quantity: 2 },
    ],
  };
  close(volumeOfSection(metric), volumeOfSection({ ...wall, openings }));
  assert.equal(calculateConcrete([metric]).bags, 128);
});
test("individual openings must fit wall length and height across exact unit boundaries", () => {
  assert.throws(
    () =>
      volumeOfSection({
        ...wall,
        openings: [{ width: 21, height: 1, unit: "ft", quantity: 1 }],
      }),
    /fit within/,
  );
  assert.throws(
    () =>
      volumeOfSection({
        ...wall,
        openings: [{ width: 1, height: 9, unit: "ft", quantity: 1 }],
      }),
    /fit within/,
  );
  assert.throws(
    () =>
      volumeOfSection({
        ...wall,
        openings: [
          { width: 6.096000000000001, height: 1, unit: "m", quantity: 1 },
        ],
      }),
    /fit within/,
  );
  close(
    volumeOfSection({
      ...wall,
      openings: [{ width: 6.096, height: 2.4384, unit: "m", quantity: 1 }],
    }),
    0,
  );
});
test("combined opening area cannot exceed the wall face", () => {
  assert.throws(
    () =>
      volumeOfSection({
        ...wall,
        openings: [{ width: 20, height: 8, unit: "ft", quantity: 2 }],
      }),
    /cannot exceed/,
  );
  assert.throws(
    () =>
      volumeOfSection({
        ...wall,
        openings: [
          { width: 10, height: 8, unit: "ft", quantity: 1 },
          { width: 11, height: 8, unit: "ft", quantity: 1 },
        ],
      }),
    /cannot exceed/,
  );
});
test("complete face deduction returns exactly zero with decimal metric inputs", () => {
  const empty: VolumeSection = {
    ...wall,
    length: 0.3,
    width: 0.2,
    unit: "m",
    depth: 0.1,
    depthUnit: "m",
    openings: [{ width: 0.3, height: 0.2, unit: "m", quantity: 1 }],
  };
  assert.equal(volumeOfSection(empty), 0);
  assert.equal(calculateConcrete([empty]).bags, 0);
});
test("small positive net areas survive opening subtraction", () => {
  const thin: VolumeSection = {
    ...wall,
    length: 1,
    width: 1,
    unit: "m",
    depth: 0.1,
    depthUnit: "m",
    openings: [
      { width: 0.9999999999999999, height: 1, unit: "m", quantity: 1 },
    ],
  };
  close(volumeOfSection(thin), 1e-17 / 0.028316846592);
  assert.equal(calculateConcrete([thin]).bags, 1);
});
test("exact opening arithmetic preserves whole-bag ceilings", () => {
  const cut: VolumeSection = {
    ...wall,
    length: 3,
    width: 4,
    depth: 6,
    openings: [{ width: 3, height: 2, unit: "ft", quantity: 1 }],
  };
  assert.equal(calculateConcrete([cut]).bags, 5);
  assert.equal(
    calculateConcrete([{ ...cut, depth: 6.00000000000001 }]).bags,
    6,
  );
});
test("all active measurements, units and opening quantities are validated", () => {
  for (const field of ["length", "width", "depth"] as const)
    for (const value of [undefined, -1, NaN, Infinity])
      assert.throws(() =>
        volumeOfSection({ ...wall, [field]: value } as VolumeSection),
      );
  for (const field of ["width", "height"] as const)
    for (const value of [-1, NaN, Infinity])
      assert.throws(() =>
        volumeOfSection({
          ...wall,
          openings: [{ ...openings[0], [field]: value }],
        }),
      );
  for (const quantity of [0, -1, 1.5, NaN, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(
      () =>
        volumeOfSection({ ...wall, openings: [{ ...openings[0], quantity }] }),
      /positive whole/,
    );
  assert.throws(() => volumeOfSection({ ...wall, unit: "kg" }));
  assert.throws(() => volumeOfSection({ ...wall, depthUnit: "kg" }));
  assert.throws(() =>
    volumeOfSection({ ...wall, openings: [{ ...openings[0], unit: "kg" }] }),
  );
  assert.throws(() => volumeOfSection({ ...wall, quantity: 1.5 }));
});
test("zero dimensions and zero-area openings preserve valid quantities", () => {
  assert.equal(calculateConcrete([{ ...wall, depth: 0 }]).bags, 0);
  assert.equal(calculateConcrete([{ ...wall, length: 0 }]).bags, 0);
  close(
    volumeOfSection({
      ...wall,
      openings: [{ width: 0, height: 1, unit: "ft", quantity: 1 }],
    }),
    volumeOfSection(wall),
  );
});
test("final overflow and unrepresentably small positive net volumes fail clearly", () => {
  assert.throws(
    () => volumeOfSection({ ...wall, length: 1e300, width: 1e300, unit: "m" }),
    /numeric range/,
  );
  assert.throws(
    () =>
      volumeOfSection({ ...wall, length: 1e-200, width: 1e-200, unit: "m" }),
    /numeric range/,
  );
});
test("ready-mix mode reports net wall volume plus allowance without bag yield", () => {
  const cut = { ...wall, openings };
  const r = calculateConcrete([cut], { allowancePercent: 10 });
  assert.equal(r.bags, null);
  close(r.cubicFeet, volumeOfSection(cut) * 1.1);
});
