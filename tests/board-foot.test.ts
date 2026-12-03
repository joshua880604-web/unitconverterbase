import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateBoardFeet, formatBoardFootCost } from "../src/lib/board-foot";
import { defaultBoard, boardFootTool } from "../src/data/board-foot";
import { pageIntents } from "../src/data/search-intents";
const close = (actual: number, expected: number) =>
  assert.ok(
    Math.abs(actual - expected) <= Math.max(1e-12, Math.abs(expected) * 1e-12),
    `${actual} vs ${expected}`,
  );
test("one board foot is 144 cubic inches and exactly 1/12 cubic foot", () => {
  const answer = calculateBoardFeet([
    { ...defaultBoard, width: 12, length: 1 },
  ]);
  assert.equal(answer.boardFeet, 1);
  assert.equal(answer.cubicFeet, 1 / 12);
  assert.equal(answer.cubicMeters, 0.002359737216);
  assert.equal(answer.lines[0].eachBoardFeet, 1);
  assert.equal(answer.pieces, 1);
});
test("every supported dimension unit gives the same physical lumber volume", () => {
  const units = [
    ["inch", 12],
    ["ft", 1],
    ["yd", 1 / 3],
    ["m", 0.3048],
    ["cm", 30.48],
    ["mm", 304.8],
  ] as const;
  for (const [thicknessUnit, t] of units)
    for (const [widthUnit, w] of units)
      for (const [lengthUnit, l] of units) {
        const answer = calculateBoardFeet([
          {
            thickness: t,
            thicknessUnit,
            width: w,
            widthUnit,
            length: l,
            lengthUnit,
            quantity: 2,
          },
        ]);
        close(answer.boardFeet, 24);
      }
});
test("metric inputs equivalent to inch and foot inputs produce exact board feet", () => {
  assert.equal(
    calculateBoardFeet([
      {
        thickness: 25.4,
        thicknessUnit: "mm",
        width: 20.32,
        widthUnit: "cm",
        length: 1.8288,
        lengthUnit: "m",
        quantity: 1,
      },
    ]).boardFeet,
    4,
  );
});
test("multiple sizes preserve each-piece volume, full totals, quantities and entered prices", () => {
  const answer = calculateBoardFeet(boardFootTool.cases[1].boards);
  assert.equal(answer.boardFeet, 32);
  assert.equal(answer.pieces, 7);
  assert.deepEqual(
    answer.lines.map((r) => [r.eachBoardFeet, r.boardFeet, r.costCents]),
    [
      [4, 20, 9000],
      [6, 12, 7200],
    ],
  );
  assert.equal(answer.totalCostCents, 16200);
});
test("nominal and actual dimensions remain the entered sizes", () => {
  close(
    calculateBoardFeet([{ ...defaultBoard, thickness: 2, width: 4, length: 8 }])
      .boardFeet,
    16 / 3,
  );
  assert.equal(
    calculateBoardFeet([
      { ...defaultBoard, thickness: 1.5, width: 3.5, length: 8 },
    ]).boardFeet,
    3.5,
  );
});
test("rough quarter thicknesses are decimal dimensions rather than finished-size presets", () => {
  close(
    calculateBoardFeet([
      { ...defaultBoard, thickness: 1.25, width: 8, length: 8 },
    ]).boardFeet,
    20 / 3,
  );
});
test("blank prices do not imply zero or an entire-list cost", () => {
  const none = calculateBoardFeet([defaultBoard]);
  assert.equal(none.totalCostCents, null);
  assert.equal(none.pricedRows, 0);
  assert.equal(none.lines[0].costCents, null);
  const partial = calculateBoardFeet([
    { ...defaultBoard, price: 4.5 },
    defaultBoard,
  ]);
  assert.equal(partial.pricedRows, 1);
  assert.equal(partial.totalCostCents, null);
  assert.equal(partial.pricedCostCents, 1800);
  assert.equal(
    calculateBoardFeet([{ ...defaultBoard, price: 0 }]).totalCostCents,
    0,
  );
});
test("prices use exact half-up cents and total the rounded row charges", () => {
  const board = { ...defaultBoard, width: 12, length: 1, price: 1.005 };
  const answer = calculateBoardFeet([board, board]);
  assert.deepEqual(
    answer.lines.map((r) => r.costCents),
    [101, 101],
  );
  assert.equal(answer.totalCostCents, 202);
  assert.equal(formatBoardFootCost(answer.totalCostCents!), "$2.02");
});
test("unrounded board feet determine cost even for repeating decimal volumes", () => {
  const answer = calculateBoardFeet([
    { ...defaultBoard, width: 1, length: 1, price: 12 },
  ]);
  close(answer.boardFeet, 1 / 12);
  assert.equal(answer.totalCostCents, 100);
});
test("zero, negative, incomplete and nonfinite sizes are rejected", () => {
  for (const dimension of ["thickness", "width", "length"])
    for (const value of [0, -1, NaN, Infinity, undefined])
      assert.throws(
        () => calculateBoardFeet([{ ...defaultBoard, [dimension]: value }]),
        /positive measurement/,
      );
  assert.throws(
    () => calculateBoardFeet([{ ...defaultBoard, widthUnit: "bad" }]),
    /supported length unit/,
  );
});
test("piece quantities and row count are bounded without partial totals", () => {
  for (const quantity of [
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ])
    assert.throws(
      () => calculateBoardFeet([{ ...defaultBoard, quantity }]),
      /positive whole number/,
    );
  assert.throws(() => calculateBoardFeet([]), /between 1 and 20/);
  assert.throws(
    () => calculateBoardFeet(Array.from({ length: 21 }, () => defaultBoard)),
    /between 1 and 20/,
  );
  assert.equal(
    calculateBoardFeet(Array.from({ length: 20 }, () => defaultBoard))
      .boardFeet,
    80,
  );
});
test("invalid prices, excessive cost and numeric underflow or overflow fail clearly", () => {
  for (const price of [-1, NaN, Infinity])
    assert.throws(
      () => calculateBoardFeet([{ ...defaultBoard, price }]),
      /nonnegative price/,
    );
  assert.throws(
    () => calculateBoardFeet([{ ...defaultBoard, price: 1e12 }]),
    /supported range/,
  );
  assert.throws(
    () => calculateBoardFeet([{ ...defaultBoard, thickness: 1e300 }]),
    /numeric range/,
  );
  assert.throws(
    () =>
      calculateBoardFeet([
        { ...defaultBoard, thickness: 1e-300, width: 1e-300 },
      ]),
    /numeric range/,
  );
  assert.throws(
    () =>
      calculateBoardFeet([
        {
          ...defaultBoard,
          thickness: 1e-10,
          quantity: Number.MAX_SAFE_INTEGER,
        },
        { ...defaultBoard, quantity: 1 },
      ]),
    /piece quantity/,
  );
});
test("published board examples and reference values use the calculation engine", () => {
  assert.deepEqual(
    boardFootTool.cases.map((c) => calculateBoardFeet(c.boards).boardFeet),
    [4, 32],
  );
  const values = boardFootTool.table.map(
    (r) => calculateBoardFeet([r.board]).boardFeet,
  );
  close(values[2], 20 / 3);
  assert.equal(values[3], 20);
});
test("board synonyms and pricing keywords share a single owner, distinct intents stay reserved", () => {
  const url = "/construction/board-foot-calculator/";
  for (const keyword of [
    boardFootTool.primaryKeyword,
    ...boardFootTool.aliases,
    ...boardFootTool.faqs.map((f) => f.question),
  ]) {
    const owners = pageIntents.filter((p) =>
      [p.primaryKeyword, ...p.supportingKeywords].includes(keyword),
    );
    assert.deepEqual(
      owners.map((p) => p.url),
      [url],
    );
  }
  const keywords = pageIntents.find((p) => p.url === url)!.supportingKeywords;
  for (const distinct of [
    "log board foot calculator",
    "spray foam board foot calculator",
    "omni board foot calculator",
  ])
    assert.ok(!keywords.includes(distinct));
});
