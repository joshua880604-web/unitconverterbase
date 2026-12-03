import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateGravel,
  densityToKgM3,
  densityFromKgM3,
  defaultGravelOptions,
  kgPerShortTon,
} from "../src/lib/gravel";
import type { VolumeSection } from "../src/lib/geometry";
import type { DensityUnit, GravelPriceBasis } from "../src/data/gravel";
const yard: VolumeSection = {
  mode: "dimensions",
  unit: "yd",
  length: 1,
  width: 1,
  depth: 1,
  depthUnit: "yd",
  quantity: 1,
};
const close = (a: number, b: number) =>
  assert.ok(
    Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-12,
    `${a} != ${b}`,
  );
test("one cubic yard at 100 lb per cubic foot weighs 2700 lb and 1.35 US short tons", () => {
  const r = calculateGravel([yard], {
    density: 100,
    densityUnit: "lb-ft3",
    allowancePercent: 0,
  });
  close(r.volumeYards, 1);
  close(r.cubicFeet, 27);
  close(r.pounds, 2700);
  close(r.shortTons, 1.35);
  close(r.tonnes, 1.224699399);
});
test("a cubic meter at 1600 kg/m³ is 1.6 metric tonnes", () => {
  const r = calculateGravel([{ ...yard, unit: "m", depthUnit: "m" }], {
    density: 1600,
    densityUnit: "kg-m3",
    allowancePercent: 0,
  });
  close(r.volumeM3, 1);
  close(r.kilograms, 1600);
  close(r.tonnes, 1.6);
  assert.notEqual(r.shortTons, r.tonnes);
  assert.equal(kgPerShortTon, 907.18474);
});
test("density-unit changes preserve mass across three representations", () => {
  for (const unit of ["kg-m3", "lb-ft3", "short-ton-yd3"] as const) {
    const density = densityFromKgM3(1680, unit);
    close(densityToKgM3(density, unit), 1680);
    close(
      calculateGravel([yard], {
        density,
        densityUnit: unit,
        allowancePercent: 0,
      }).kilograms,
      1284.45216141312,
    );
  }
  close(densityToKgM3(1, "lb-ft3"), 16.01846337396014);
});
test("allowance scales volume and mass without changing density", () => {
  const initial = calculateGravel([yard]);
  const extra = calculateGravel([yard], {
    ...defaultGravelOptions,
    allowancePercent: 10,
  });
  close(extra.volumeYards, initial.volumeYards * 1.1);
  close(extra.kilograms, initial.kilograms * 1.1);
  close(extra.densityKgM3, initial.densityKgM3);
});
test("multiple sections and quantities use the combined volume", () => {
  const r = calculateGravel([yard, { ...yard, quantity: 2 }]);
  close(r.measuredYards, 3);
  close(r.kilograms, calculateGravel([yard]).kilograms * 3);
});
test("cost follows the selected price basis and uses unrounded quantities", () => {
  for (const [basis, expected] of [
    ["yd3", 100],
    ["short-ton", 135],
    ["tonne", 122.4699399],
  ] as const) {
    const r = calculateGravel([yard], {
      density: 100,
      densityUnit: "lb-ft3",
      allowancePercent: 0,
      unitPrice: 100,
      priceBasis: basis,
    });
    close(r.cost!, expected);
  }
  assert.equal(calculateGravel([yard]).cost, null);
  assert.equal(
    calculateGravel([yard], { ...defaultGravelOptions, unitPrice: 0 }).cost,
    0,
  );
});
test("zero geometric volume produces zero mass and cost", () => {
  const r = calculateGravel([{ ...yard, depth: 0 }], {
    ...defaultGravelOptions,
    unitPrice: 100,
  });
  assert.equal(r.volumeYards, 0);
  assert.equal(r.kilograms, 0);
  assert.equal(r.cost, 0);
});
test("invalid density, units, allowances, and prices are rejected", () => {
  for (const density of [0, -1, NaN, Infinity])
    assert.throws(() =>
      calculateGravel([yard], { ...defaultGravelOptions, density }),
    );
  for (const allowancePercent of [-1, 101, NaN, Infinity])
    assert.throws(() =>
      calculateGravel([yard], { ...defaultGravelOptions, allowancePercent }),
    );
  for (const unitPrice of [-1, NaN, Infinity])
    assert.throws(() =>
      calculateGravel([yard], { ...defaultGravelOptions, unitPrice }),
    );
  assert.throws(() => densityToKgM3(1, "gallon" as DensityUnit));
  assert.throws(() =>
    calculateGravel([yard], {
      ...defaultGravelOptions,
      priceBasis: "ton" as GravelPriceBasis,
    }),
  );
});
test("overflow is rejected for density, mass, and material cost", () => {
  assert.throws(() => densityToKgM3(Number.MAX_VALUE, "lb-ft3"));
  assert.throws(() =>
    calculateGravel([{ ...yard, length: 1e100 }], {
      ...defaultGravelOptions,
      density: 1e250,
    }),
  );
  assert.throws(() =>
    calculateGravel([{ ...yard, quantity: 2 }], {
      ...defaultGravelOptions,
      unitPrice: Number.MAX_VALUE,
    }),
  );
});
