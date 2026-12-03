import { test } from "node:test";
import assert from "node:assert/strict";
import {
  areaOfSection,
  volumeOfSection,
  calculateGeometry,
  type AreaSection,
  type VolumeSection,
} from "../src/lib/geometry";
const rectangle: AreaSection = {
  shape: "rectangle",
  unit: "ft",
  length: 12,
  width: 10,
  quantity: 1,
};
const volume: VolumeSection = {
  mode: "dimensions",
  unit: "ft",
  length: 12,
  width: 10,
  depth: 4,
  depthUnit: "inch",
  quantity: 1,
};
const close = (actual: number, expected: number) =>
  assert.ok(
    Math.abs(actual - expected) <= Math.max(1, Math.abs(expected)) * 1e-12,
    `${actual} != ${expected}`,
  );

test("rectangle and triangular area use their stated perpendicular dimensions", () => {
  assert.equal(areaOfSection(rectangle), 120);
  assert.equal(areaOfSection({ ...rectangle, shape: "triangle" }), 60);
});
test("circle uses diameter, not radius, and includes quantity", () => {
  close(
    areaOfSection({ shape: "circle", unit: "ft", diameter: 2, quantity: 1 }),
    Math.PI,
  );
  close(
    areaOfSection({ shape: "circle", unit: "ft", diameter: 2, quantity: 3 }),
    3 * Math.PI,
  );
});
test("area dimensions convert before squaring", () => {
  close(
    areaOfSection({ ...rectangle, unit: "inch", length: 12, width: 12 }),
    1,
  );
  close(
    areaOfSection({ ...rectangle, unit: "m", length: 1, width: 1 }),
    10.763910416709722,
  );
  close(
    areaOfSection({ ...rectangle, unit: "cm", length: 100, width: 100 }),
    10.763910416709722,
  );
});
test("multiple shapes and quantities combine with independent units", () => {
  const total = calculateGeometry("area", [
    rectangle,
    { shape: "triangle", unit: "ft", length: 6, width: 4, quantity: 2 },
    { shape: "rectangle", unit: "m", length: 1, width: 1, quantity: 1 },
  ]);
  close(total.primary, 154.76391041670972);
  close(total.secondary[0].value, 14.37803776);
});
test("doubling both dimensions quadruples an area", () => {
  close(
    areaOfSection({ ...rectangle, length: 24, width: 20 }),
    areaOfSection(rectangle) * 4,
  );
});
test("depth in inches is converted independently from feet", () => {
  close(volumeOfSection(volume), 40);
  const total = calculateGeometry("volume", [volume]);
  close(total.primary, 40 / 27);
  close(total.secondary[0].value, 40);
  close(total.secondary[1].value, 1.13267386368);
});
test("known square feet and depth give the same volume as dimensions", () => {
  const fromArea = volumeOfSection({
    mode: "area-depth",
    area: 120,
    areaUnit: "ft2",
    depth: 4,
    depthUnit: "inch",
    quantity: 1,
  });
  close(fromArea, volumeOfSection(volume));
});
test("metric area and depth agree with metric dimensions", () => {
  const sections: VolumeSection[] = [
    {
      mode: "area-depth",
      area: 1,
      areaUnit: "m2",
      depth: 10,
      depthUnit: "cm",
      quantity: 1,
    },
    {
      mode: "dimensions",
      length: 100,
      width: 100,
      unit: "cm",
      depth: 100,
      depthUnit: "mm",
      quantity: 1,
    },
  ];
  close(volumeOfSection(sections[0]), volumeOfSection(sections[1]));
  close(calculateGeometry("volume", sections).secondary[1].value, 0.2);
});
test("multi-section volume quantities and varying depths add correctly", () => {
  const total = calculateGeometry("volume", [
    volume,
    { ...volume, depth: 6, quantity: 2 },
  ]);
  close(total.secondary[0].value, 160);
  close(total.primary, 160 / 27);
});
test("zero dimensions and zero depth return zero", () => {
  assert.equal(areaOfSection({ ...rectangle, length: 0 }), 0);
  assert.equal(volumeOfSection({ ...volume, depth: 0 }), 0);
  assert.equal(
    calculateGeometry("area", [{ ...rectangle, length: 0 }]).primary,
    0,
  );
});
test("negative, missing and nonfinite measurements are rejected", () => {
  for (const length of [-1, undefined, NaN, Infinity])
    assert.throws(() => areaOfSection({ ...rectangle, length }));
  assert.throws(() => volumeOfSection({ ...volume, depth: -1 }));
  assert.throws(() => volumeOfSection({ ...volume, depth: NaN }));
  assert.throws(() =>
    areaOfSection({ shape: "circle", unit: "ft", quantity: 1 }),
  );
});
test("invalid units, shapes, modes and quantities are rejected", () => {
  for (const quantity of [0, -1, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => areaOfSection({ ...rectangle, quantity }));
  assert.throws(() => areaOfSection({ ...rectangle, unit: "kg" }));
  assert.throws(() => volumeOfSection({ ...volume, depthUnit: "m2" }));
  assert.throws(() =>
    volumeOfSection({
      mode: "area-depth",
      area: 120,
      areaUnit: "ft",
      depth: 4,
      depthUnit: "inch",
      quantity: 1,
    }),
  );
  assert.throws(() =>
    areaOfSection({ ...rectangle, shape: "square" } as unknown as AreaSection),
  );
  assert.throws(() =>
    volumeOfSection({ ...volume, mode: "unknown" } as unknown as VolumeSection),
  );
});
test("overflow and unrepresentable positive products fail clearly", () => {
  assert.throws(() =>
    areaOfSection({ ...rectangle, length: 1e200, width: 1e200 }),
  );
  assert.throws(() =>
    areaOfSection({ ...rectangle, length: 1e-200, width: 1e-200 }),
  );
  assert.throws(() =>
    calculateGeometry("area", [
      { ...rectangle, length: 1e308, width: 1 },
      { ...rectangle, length: 1e308, width: 1 },
    ]),
  );
});
test("empty inputs and mismatched calculator section types fail", () => {
  assert.throws(() => calculateGeometry("area", []));
  assert.throws(() => calculateGeometry("area", [volume]));
  assert.throws(() => calculateGeometry("volume", [rectangle]));
});
test("small sections remain in a combined large area", () => {
  const total = calculateGeometry("area", [
    { ...rectangle, length: 1e8, width: 1e8 },
    { ...rectangle, length: 1, width: 1 },
    { ...rectangle, length: 1, width: 1 },
  ]);
  assert.equal(total.primary, 1e16 + 2);
});
