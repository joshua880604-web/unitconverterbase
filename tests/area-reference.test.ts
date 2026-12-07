import assert from "node:assert/strict";
import { test } from "node:test";
import { areaReferences } from "../src/data/area-reference";
import { formatResult } from "../src/lib/conversion";

test("equal-area rectangle references preserve independent area and dimension facts", () => {
  for (const shape of areaReferences.ft2.shapes) {
    assert.equal(shape.area, 120);
    assert.equal(formatResult(shape.convertedArea, 8), "11.1483648");
    assert.ok(Math.abs(shape.convertedWidth * shape.convertedHeight - 11.1483648) < 1e-12);
  }
  assert.ok(Math.abs(areaReferences.ft2.shapes[0].convertedWidth - 3.6576) < 1e-12);
  assert.equal(formatResult(areaReferences.ft2.shapes[0].convertedHeight, 6), "3.048");
  for (const shape of areaReferences.m2.shapes) {
    assert.equal(shape.area, 20);
    assert.equal(formatResult(shape.convertedArea, 6), "215.278208");
    assert.ok(Math.abs(shape.convertedWidth * shape.convertedHeight - shape.convertedArea) < 1e-10);
  }
});

test("rectangles use a shared side scale and equal diagram areas within each pair", () => {
  for (const reference of Object.values(areaReferences)) {
    const areas = reference.shapes.map(shape => shape.width * reference.pixelsPerUnit * shape.height * reference.pixelsPerUnit);
    assert.equal(areas[0], areas[1]);
    assert.notEqual(reference.shapes[0].width, reference.shapes[1].width);
    assert.ok(reference.shapes.every(shape => shape.width * reference.pixelsPerUnit <= 280 && shape.height * reference.pixelsPerUnit <= 175));
  }
});

test("early row rounding has a different sum from converting the original area total", () => {
  const feet = areaReferences.ft2.rounding;
  assert.equal(feet.sourceTotal, 2);
  assert.equal(feet.oneConverted, 0.09290304);
  assert.equal(feet.sumAfterRounding, 0.18);
  assert.equal(formatResult(feet.totalConverted, 2), "0.19");
  const meters = areaReferences.m2.rounding;
  assert.equal(meters.sumAfterRounding, 21.52);
  assert.equal(formatResult(meters.totalConverted, 2), "21.53");
  assert.equal(meters.oneRounded, 10.76);
});
