import { test } from "node:test";
import assert from "node:assert/strict";
import { volumeOfSection, type VolumeSection } from "../src/lib/geometry";
import { calculateConcrete } from "../src/lib/concrete";
const hole: VolumeSection = {
  mode: "post-hole",
  diameter: 12,
  unit: "inch",
  depth: 30,
  depthUnit: "inch",
  quantity: 1,
  postShape: "rectangle",
  postWidth: 3.5,
  postThickness: 3.5,
  postUnit: "inch",
  postDepth: 30,
  postDepthUnit: "inch",
};
const close = (actual: number, expected: number) =>
  assert.ok(
    Math.abs(actual - expected) <= Math.max(Math.abs(expected), 1e-300) * 1e-12,
    `${actual} != ${expected}`,
  );
test("round hole subtracts actual rectangular post volume over concrete overlap", () => {
  const expected = Math.PI * 0.5 ** 2 * 2.5 - (3.5 / 12) ** 2 * 2.5;
  close(volumeOfSection(hole), expected);
  assert.equal(calculateConcrete([hole]).bags, 3);
});
test("a shorter post overlap retains concrete below the post", () => {
  const short = { ...hole, postDepth: 24 };
  const expected = Math.PI * 0.25 * 2.5 - (3.5 / 12) ** 2 * 2;
  close(volumeOfSection(short), expected);
  close(volumeOfSection(short) - volumeOfSection(hole), (3.5 / 12) ** 2 * 0.5);
});
test("round post subtraction agrees with the annular-area formula", () => {
  const round: VolumeSection = {
    ...hole,
    postShape: "round",
    postDiameter: 6,
    depth: 12,
    postDepth: 12,
  };
  close(volumeOfSection(round), Math.PI * (0.5 ** 2 - 0.25 ** 2));
  assert.equal(calculateConcrete([round]).bags, 1);
});
test("eight-hole example allowance and nominal 0.45 cubic foot yield need 23 bags", () => {
  const r = calculateConcrete(
    [
      {
        ...hole,
        diameter: 10,
        postShape: "round",
        postDiameter: 4,
        postDepth: 24,
        quantity: 8,
      },
    ],
    { allowancePercent: 5, bagYield: 0.45, bagYieldUnit: "ft3" },
  );
  close(r.cubicFeet, Math.PI * (109 / 288) * 8 * 1.05);
  assert.equal(r.bags, 23);
});
test("hole diameter, fill depth, post size and overlap units convert independently", () => {
  const metric: VolumeSection = {
    ...hole,
    diameter: 30.48,
    unit: "cm",
    depth: 0.762,
    depthUnit: "m",
    postWidth: 88.9,
    postThickness: 88.9,
    postUnit: "mm",
    postDepth: 2.5,
    postDepthUnit: "ft",
  };
  close(volumeOfSection(metric), volumeOfSection(hole));
  assert.equal(calculateConcrete([metric]).bags, 3);
});
test("no-post mode matches the solid tube calculator and ignores inactive post fields", () => {
  const noPost: VolumeSection = {
    ...hole,
    postShape: "none",
    postWidth: NaN,
    postDepth: Infinity,
    postUnit: "invalid",
  };
  const tube: VolumeSection = {
    mode: "cylinder",
    diameter: 12,
    unit: "inch",
    depth: 30,
    depthUnit: "inch",
    quantity: 1,
  };
  close(volumeOfSection(noPost), volumeOfSection(tube));
  assert.equal(
    calculateConcrete([noPost]).bags,
    calculateConcrete([tube]).bags,
  );
});
test("quantities and different hole groups combine before rounding bags", () => {
  const one = calculateConcrete([hole]);
  const ten = calculateConcrete([{ ...hole, quantity: 10 }]);
  close(ten.cubicFeet, one.cubicFeet * 10);
  assert.equal(ten.bags, 30);
  const two = calculateConcrete([hole, { ...hole, diameter: 10 }]);
  close(
    two.cubicFeet,
    volumeOfSection(hole) + volumeOfSection({ ...hole, diameter: 10 }),
  );
  assert.equal(two.bags, 5);
});
test("rectangular post fitting checks its diagonal rather than its side widths", () => {
  assert.throws(
    () =>
      volumeOfSection({
        ...hole,
        diameter: 4,
        postWidth: 3.5,
        postThickness: 3.5,
      }),
    /diagonal/,
  );
  assert.throws(
    () =>
      volumeOfSection({
        ...hole,
        diameter: 50,
        unit: "cm",
        postWidth: 0.3,
        postThickness: 0.4,
        postUnit: "m",
      }),
    /diagonal/,
  );
  assert.ok(
    volumeOfSection({
      ...hole,
      diameter: 50,
      unit: "cm",
      postWidth: 0.3,
      postThickness: 0.39999999999999997,
      postUnit: "m",
    }) > 0,
  );
});
test("round post must fit strictly inside the hole across mixed units", () => {
  assert.throws(
    () =>
      volumeOfSection({
        ...hole,
        postShape: "round",
        postDiameter: 1,
        postUnit: "ft",
      }),
    /smaller/,
  );
  assert.throws(
    () => volumeOfSection({ ...hole, postShape: "round", postDiameter: 13 }),
    /smaller/,
  );
});
test("post overlap cannot exceed concrete fill depth across mixed units", () => {
  assert.throws(
    () =>
      volumeOfSection({
        ...hole,
        postDepth: 2.500000000000001,
        postDepthUnit: "ft",
      }),
    /cannot exceed/,
  );
  close(
    volumeOfSection({ ...hole, postDepth: 0.762, postDepthUnit: "m" }),
    volumeOfSection(hole),
  );
});
test("pi-sensitive bag ceilings remain correct after round and rectangular subtraction", () => {
  const round: VolumeSection = {
    ...hole,
    postShape: "round",
    postDiameter: 6,
    depth: 12,
    postDepth: 12,
  };
  assert.equal(
    calculateConcrete([round], {
      allowancePercent: 0,
      bagYield: 0.5890486225480862,
      bagYieldUnit: "ft3",
    }).bags,
    2,
  );
  assert.equal(
    calculateConcrete([round], {
      allowancePercent: 0,
      bagYield: 0.5890486225480863,
      bagYieldUnit: "ft3",
    }).bags,
    1,
  );
  assert.equal(
    calculateConcrete([hole], {
      allowancePercent: 0,
      bagYield: 1.750821797382509,
      bagYieldUnit: "ft3",
    }).bags,
    2,
  );
  assert.equal(
    calculateConcrete([hole], {
      allowancePercent: 0,
      bagYield: 1.750821797382511,
      bagYieldUnit: "ft3",
    }).bags,
    1,
  );
});
test("a small positive annular gap survives mixed-unit subtraction", () => {
  const thin: VolumeSection = {
    ...hole,
    diameter: 1,
    unit: "ft",
    depth: 1,
    depthUnit: "ft",
    postShape: "round",
    postDiameter: 0.30479999999999996,
    postUnit: "m",
    postDepth: 1,
    postDepthUnit: "ft",
  };
  assert.ok(volumeOfSection(thin) > 0);
  assert.equal(calculateConcrete([thin]).bags, 1);
});
test("zero overlap or zero post cross-section subtracts no concrete", () => {
  const full = volumeOfSection({ ...hole, postShape: "none" });
  close(volumeOfSection({ ...hole, postDepth: 0 }), full);
  close(volumeOfSection({ ...hole, postWidth: 0 }), full);
  close(
    volumeOfSection({ ...hole, postShape: "round", postDiameter: 0 }),
    full,
  );
  assert.equal(
    calculateConcrete([{ ...hole, diameter: 0, depth: 0, postDepth: 0 }]).bags,
    0,
  );
});
test("active fields, shape, units and hole quantities are validated", () => {
  for (const field of [
    "diameter",
    "depth",
    "postWidth",
    "postThickness",
    "postDepth",
  ] as const)
    for (const value of [undefined, -1, NaN, Infinity])
      assert.throws(() =>
        volumeOfSection({ ...hole, [field]: value } as VolumeSection),
      );
  assert.throws(() =>
    volumeOfSection({ ...hole, postShape: "round", postDiameter: undefined }),
  );
  for (const field of [
    "unit",
    "depthUnit",
    "postUnit",
    "postDepthUnit",
  ] as const)
    assert.throws(() => volumeOfSection({ ...hole, [field]: "kg" }));
  assert.throws(() =>
    volumeOfSection({
      ...hole,
      postShape: "triangle",
    } as unknown as VolumeSection),
  );
  for (const quantity of [0, 1.5, NaN, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => volumeOfSection({ ...hole, quantity }));
});
test("very small and large factors combine before conversion, with final range checks", () => {
  const tiny: VolumeSection = {
    ...hole,
    postShape: "none",
    diameter: 1e-200,
    unit: "m",
    depth: 1e300,
    depthUnit: "m",
  };
  close(volumeOfSection(tiny), ((Math.PI / 4) * 1e-100) / 0.028316846592);
  assert.equal(calculateConcrete([tiny]).bags, 1);
  assert.throws(
    () => volumeOfSection({ ...tiny, depth: 1e-200 }),
    /numeric range/,
  );
  assert.throws(
    () => volumeOfSection({ ...tiny, diameter: 1e300 }),
    /numeric range/,
  );
});
test("ready-mix returns post-adjusted volume without bag input", () => {
  const r = calculateConcrete([hole], { allowancePercent: 10 });
  assert.equal(r.bags, null);
  close(r.cubicFeet, volumeOfSection(hole) * 1.1);
});
