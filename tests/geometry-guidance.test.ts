import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeGeometryExample } from "../src/lib/geometry-example";
import { geometryCalculationDetail } from "../src/lib/geometry-details";
import { calculateGeometry, type GeometryMode } from "../src/lib/geometry";
import { geometryConstructionTools } from "../src/data/construction";
import { pageIntents } from "../src/data/search-intents";
const rectangle = {
  shape: "rectangle" as const,
  unit: "ft",
  length: 12,
  width: 10,
  quantity: 2,
};
const known = {
  mode: "area-depth" as const,
  area: 200,
  areaUnit: "ft2",
  depth: 3,
  depthUnit: "inch",
  quantity: 1,
};
test("rectangle and triangle explanations use active dimensions and full repeated area", () => {
  assert.match(
    geometryCalculationDetail("area", rectangle, 4),
    /12 ft length × 10 ft width × quantity 2 = 240 ft²/,
  );
  assert.match(
    geometryCalculationDetail("area", { ...rectangle, shape: "triangle" }, 4),
    /12 ft base × 10 ft perpendicular height ÷ 2 × quantity 2 = 120 ft²/,
  );
});
test("circle explanation uses full diameter and labels approximate pi", () => {
  const text = geometryCalculationDetail(
    "area",
    { shape: "circle", diameter: 10, unit: "ft", quantity: 1 },
    4,
  );
  assert.match(text, /10 ft diameter ÷ 2/);
  assert.match(text, /78.5398 ft²/);
  assert.match(text, /π is approximate/);
});
test("known-area volume converts inch depth to feet before cubic yards", () => {
  const detail = geometryCalculationDetail("volume", known, 4);
  assert.match(
    detail,
    /200 ft² area × 0.25 ft depth × quantity 1 = 50 ft³ ÷ 27 = 1.8519 yd³/,
  );
  assert.match(detail, /No material allowance/);
});
test("display precision does not replace original inputs or alter core geometry", () => {
  const input = { ...known, depth: 3.123456 };
  const before = calculateGeometry("volume", [input]);
  geometryCalculationDetail("volume", input, 0);
  geometryCalculationDetail("volume", input, 8);
  assert.deepEqual(calculateGeometry("volume", [input]), before);
  assert.equal(input.depth, 3.123456);
});
test("published multi-area and known-volume examples retain their engine results", () => {
  for (const slug of ["square-footage-calculator", "cubic-yard-calculator"]) {
    const tool = geometryConstructionTools.find((tool) => tool.slug === slug)!;
    for (const example of tool.cases) {
      const value = normalizeGeometryExample(
        { mode: tool.mode, sections: example.sections },
        tool.mode,
      );
      assert.deepEqual(
        calculateGeometry(value.mode, value.sections),
        calculateGeometry(tool.mode, example.sections),
      );
    }
  }
});
test("normalization drops inactive shape and footprint fields", () => {
  const circle = normalizeGeometryExample(
    {
      mode: "area",
      sections: [
        {
          shape: "circle",
          unit: "ft",
          diameter: 10,
          quantity: 1,
          length: NaN,
          width: -1,
        },
      ],
    },
    "area",
  );
  assert.equal("length" in circle.sections[0], false);
  const volume = normalizeGeometryExample(
    {
      mode: "volume",
      sections: [
        { ...known, length: 999, width: 999, unit: "bad", unitPrice: 30 },
      ],
    },
    "volume",
  );
  assert.equal("unit" in volume.sections[0], false);
  assert.equal("unitPrice" in volume.sections[0], false);
});
test("wrong models, oversized lists, invalid dimensions and quantities fail before form replacement", () => {
  for (const mode of ["area", "volume"] as GeometryMode[]) {
    assert.throws(() => normalizeGeometryExample({ mode, sections: [] }, mode));
    assert.throws(() =>
      normalizeGeometryExample(
        { mode, sections: Array(21).fill(mode === "area" ? rectangle : known) },
        mode,
      ),
    );
  }
  for (const value of [
    null,
    {},
    { mode: "volume", sections: [rectangle] },
    { mode: "area", sections: [{ ...rectangle, shape: "wall" }] },
    { mode: "area", sections: [{ ...rectangle, quantity: 1.5 }] },
    { mode: "area", sections: [{ ...rectangle, length: -1 }] },
  ])
    assert.throws(() => normalizeGeometryExample(value, "area"));
  assert.throws(() =>
    normalizeGeometryExample(
      { mode: "volume", sections: [{ ...known, mode: "cylinder" }] },
      "volume",
    ),
  );
  assert.throws(() =>
    normalizeGeometryExample(
      { mode: "volume", sections: [{ ...known, depthUnit: "bad" }] },
      "volume",
    ),
  );
});
test("zero geometry remains valid and new planning questions keep their existing owner", () => {
  assert.match(
    geometryCalculationDetail("area", { ...rectangle, length: 0 }, 4),
    /= 0 ft²/,
  );
  assert.match(
    geometryCalculationDetail("volume", { ...known, depth: 0 }, 4),
    /= 0 ft³/,
  );
  for (const slug of ["square-footage-calculator", "cubic-yard-calculator"]) {
    const tool = geometryConstructionTools.find((tool) => tool.slug === slug)!;
    assert.deepEqual(
      pageIntents
        .filter((p) => p.supportingKeywords.includes(tool.faqs[0].question))
        .map((p) => p.url),
      [`/construction/${slug}/`],
    );
  }
});
