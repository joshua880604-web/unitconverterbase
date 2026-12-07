import { calculateSlabCost } from "../src/lib/slab-cost";
import { calculateBlockWall } from "../src/lib/block-wall";
import { calculateConcrete } from "../src/lib/concrete";
import { calculateConcreteSlab } from "../src/lib/concrete-slab";
import { calculateGravel } from "../src/lib/gravel";
import {
  constructionTools,
  geometryConstructionTools,
  constructionUrl,
} from "../src/data/construction";
import { calculateGeometry } from "../src/lib/geometry";
import { informationPages } from "../src/data/site";
import { test } from "node:test";
import assert from "node:assert/strict";
import { tools, toolUrl } from "../src/data/tools";
import { categories } from "../src/data/units";
import { toolContent } from "../src/data/tool-content";
import { pageIntents } from "../src/data/search-intents";
import { convert } from "../src/lib/conversion";

test("every published content URL has exactly one keyword assignment", () => {
  const expected = [
    "/",
    ...informationPages.map((page) => `/${page.slug}/`),
    ...categories.map((category) => `/${category.id}/`),
    ...tools.map(toolUrl),
    "/construction/",
    ...constructionTools.map(constructionUrl),
  ];
  assert.deepEqual(pageIntents.map((page) => page.url).sort(), expected.sort());
  assert.equal(
    new Set(pageIntents.map((page) => page.url)).size,
    expected.length,
  );
});

test("a normalized explicit keyword cannot belong to multiple URLs", () => {
  const owners = new Map<string, string>();
  for (const page of pageIntents) {
    for (const keyword of [page.primaryKeyword, ...page.supportingKeywords]) {
      const normalized = keyword
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
      assert.ok(normalized, `Empty keyword on ${page.url}`);
      const owner = owners.get(normalized);
      assert.ok(
        !owner || owner === page.url,
        `${keyword} assigned to both ${owner} and ${page.url}`,
      );
      owners.set(normalized, page.url);
    }
  }
});

test("all tool pages have specific instructions, cases, FAQs, and valid quick inputs", () => {
  assert.deepEqual(
    Object.keys(toolContent).sort(),
    tools.map((tool) => tool.slug).sort(),
  );
  const introductions = new Set<string>();
  for (const tool of tools) {
    const content = toolContent[tool.slug];
    assert.ok(content.steps.length >= 3);
    assert.ok(content.cases.length >= 2);
    assert.ok(content.inputHint);
    assert.ok(!introductions.has(content.introduction));
    introductions.add(content.introduction);
    for (const value of [
      ...content.quickValues,
      ...tool.tableValues,
      ...content.cases.map((example) => example.value),
    ]) {
      assert.ok(
        Number.isFinite(convert(value, tool.category, tool.from, tool.to)),
        tool.slug,
      );
    }
    const questions = [...tool.faq, ...content.extraFaq].map((faq) =>
      faq.question.toLowerCase(),
    );
    assert.equal(new Set(questions).size, questions.length, tool.slug);
  }
});

test("directional aliases and numerical long tails have the intended owner", () => {
  const owner = (keyword: string) =>
    pageIntents.find((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
    )?.url;
  assert.equal(owner("60 kg to lbs"), "/weight/kg-to-lbs/");
  assert.equal(owner("lb to kg"), "/weight/lbs-to-kg/");
  assert.equal(owner("1/4 pound in grams"), "/weight/pounds-to-grams/");
  assert.equal(owner("100g to pounds"), "/weight/grams-to-pounds/");
  assert.equal(owner("how many miles is a 5k"), "/length/km-to-miles/");
  assert.equal(owner("how many miles is a half marathon"), "/length/km-to-miles/");
  assert.equal(owner("how many kilometers is 13.1 miles"), "/length/miles-to-km/");
  assert.equal(owner("40 cm to inches"), "/length/cm-to-inches/");
  assert.equal(owner("190.5 cm in feet"), "/length/cm-to-feet-and-inches/");
  assert.equal(owner("190.5cm in feet"), "/length/cm-to-feet-and-inches/");
  assert.equal(owner("inches to cm"), "/length/inches-to-cm/");
  assert.equal(owner("gallons to liters"), "/volume/us-gallons-to-liters/");
  assert.equal(owner("liters to gallons"), "/volume/liters-to-us-gallons/");
});

test("new directional tools have distinct keyword owners", () => {
  for (const [keyword, url] of [
    ["meters to feet", "/length/meters-to-feet/"],
    ["psi to bar", "/pressure/psi-to-bar/"],
    ["kpa to psi", "/pressure/kpa-to-psi/"],
    ["psi to kpa", "/pressure/psi-to-kpa/"],
    ["km to miles", "/length/km-to-miles/"],
    ["miles to km", "/length/miles-to-km/"],
    ["cm to feet and inches", "/length/cm-to-feet-and-inches/"],
    ["feet and inches to cm", "/length/feet-and-inches-to-cm/"],
    ["cubic yards to cubic feet", "/volume/cubic-yards-to-cubic-feet/"],
    ["bar to psi", "/pressure/bar-to-psi/"],
    ["ounces to grams", "/weight/ounces-to-grams/"],
    ["inches to mm", "/length/inches-to-mm/"],
    ["square feet to square meters", "/area/square-feet-to-square-meters/"],
    ["square meters to square feet", "/area/square-meters-to-square-feet/"],
    ["acres to square feet", "/area/acres-to-square-feet/"],
    ["square feet to acres", "/area/square-feet-to-acres/"],
  ])
    assert.equal(
      pageIntents.find((page) => page.primaryKeyword === keyword)?.url,
      url,
    );
});

test("ounce-definition question belongs to the ounces-to-grams page", () => {
  const question = "How many grams are in an ounce?";
  const owners = pageIntents.filter((page) =>
    page.supportingKeywords.includes(question),
  );
  assert.deepEqual(
    owners.map((page) => page.url),
    ["/weight/ounces-to-grams/"],
  );
});

test("cubic-yard definition question has a single reverse-direction owner", () => {
  const question = "Why are there 27 cubic feet in a cubic yard?";
  const owners = pageIntents.filter((page) =>
    page.supportingKeywords.includes(question),
  );
  assert.deepEqual(
    owners.map((page) => page.url),
    ["/volume/cubic-yards-to-cubic-feet/"],
  );
});

test("fluid-ounce synonyms belong to one directional volume page", () => {
  for (const [keyword, expected] of [
    ["ml to oz", "/volume/ml-to-us-fl-oz/"],
    ["ml to ounces", "/volume/ml-to-us-fl-oz/"],
    ["fl oz to ml", "/volume/us-fl-oz-to-ml/"],
    ["oz to ml", "/volume/us-fl-oz-to-ml/"],
    ["500 ml to us fl oz", "/volume/ml-to-us-fl-oz/"],
    ["12 us fl oz to ml", "/volume/us-fl-oz-to-ml/"],
  ]) {
    const owners = pageIntents.filter((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
    );
    assert.deepEqual(
      owners.map((page) => page.url),
      [expected],
      keyword,
    );
  }
});

test("Kelvin conversion aliases and numeric queries have directional owners", () => {
  for (const [keyword, expected] of [
    ["c to k", "/temperature/celsius-to-kelvin/"],
    ["centigrade to kelvin", "/temperature/celsius-to-kelvin/"],
    ["25 celsius to kelvin", "/temperature/celsius-to-kelvin/"],
    ["k to c", "/temperature/kelvin-to-celsius/"],
    ["300 kelvin to celsius", "/temperature/kelvin-to-celsius/"],
    ["0 kelvin to celsius", "/temperature/kelvin-to-celsius/"],
  ]) {
    const owners = pageIntents.filter((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
    );
    assert.deepEqual(
      owners.map((page) => page.url),
      [expected],
      keyword,
    );
  }
});

test("gram and pound aliases and numeric queries have one directional owner", () => {
  for (const [keyword, expected] of [
    ["g to lbs", "/weight/grams-to-pounds/"],
    ["grams to lbs", "/weight/grams-to-pounds/"],
    ["500 grams to pounds", "/weight/grams-to-pounds/"],
    ["lb to g", "/weight/pounds-to-grams/"],
    ["lbs to grams", "/weight/pounds-to-grams/"],
    ["0.5 pounds to grams", "/weight/pounds-to-grams/"],
    ["How many grams are in one pound?", "/weight/pounds-to-grams/"],
  ]) {
    const owners = pageIntents.filter((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
    );
    assert.deepEqual(
      owners.map((page) => page.url),
      [expected],
      keyword,
    );
  }
});

test("construction content assigns geometry tasks separately from conversions", () => {
  for (const tool of geometryConstructionTools) {
    assert.ok(tool.steps.length >= 3);
    assert.equal(tool.cases.length, 2);
    assert.ok(tool.table.length >= 4);
    for (const item of [...tool.cases, ...tool.table])
      assert.ok(calculateGeometry(tool.mode, item.sections).primary > 0);
  }
  const owners = new Map(
    pageIntents.flatMap((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].map((keyword) => [
        keyword.toLowerCase(),
        page.url,
      ]),
    ),
  );
  assert.equal(
    owners.get("square footage calculator"),
    "/construction/square-footage-calculator/",
  );
  assert.equal(
    owners.get("square feet to square meters"),
    "/area/square-feet-to-square-meters/",
  );
  assert.equal(
    owners.get("square feet to cubic yards calculator"),
    "/construction/cubic-yard-calculator/",
  );
  assert.equal(
    owners.get("cubic feet to cubic yards"),
    "/volume/cubic-feet-to-cubic-yards/",
  );
});

test("gravel content keeps material-specific searches on one tool and calculates case masses", () => {
  const tool = geometryConstructionTools.find(
    (item) => item.slug === "gravel-calculator",
  )!;
  assert.equal(tool.estimator, "gravel");
  assert.ok(
    tool.sources?.some(
      (source) => source.url === "https://ficksupply.com/gravel-calculator/",
    ),
  );
  for (const item of tool.cases)
    assert.ok(calculateGravel(item.sections, item.gravel).kilograms > 0);
  for (const keyword of [
    "pea gravel calculator",
    "gravel driveway calculator",
    "gravel tonnage calculator",
    "gravel cost calculator",
  ]) {
    const owners = pageIntents.filter((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
    );
    assert.deepEqual(
      owners.map((page) => page.url),
      ["/construction/gravel-calculator/"],
    );
  }
});

test("concrete slab content owns specific slab and pad searches", () => {
  const tool = geometryConstructionTools.find(
    (item) => item.slug === "concrete-slab-calculator",
  )!;
  assert.equal(tool.estimator, "concrete-slab");
  assert.ok(
    tool.sources?.some((source) => source.url.includes("quikrete.com/pdfs/")),
  );
  assert.deepEqual(
    tool.cases.map(
      (item) => calculateConcreteSlab(item.sections, item.concrete).bags,
    ),
    [56, 38],
  );
  for (const keyword of [
    "concrete slab calculator",
    "concrete pad calculator",
    "10x10 concrete slab calculator",
    "4 inch concrete slab calculator",
  ]) {
    const owners = pageIntents.filter((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
    );
    assert.deepEqual(
      owners.map((page) => page.url),
      ["/construction/concrete-slab-calculator/"],
    );
  }
  assert.ok(
    !pageIntents.some((page) =>
      [page.primaryKeyword, ...page.supportingKeywords].includes(
        "concrete calculator",
      ),
    ),
  );
});

test("round concrete form keywords have a separate owner from rectangular slabs", () => {
  const tube = geometryConstructionTools.find(
    (tool) => tool.slug === "concrete-tube-calculator",
  )!;
  assert.deepEqual(
    tube.cases.map(
      (item) => calculateConcrete(item.sections, item.concrete).bags,
    ),
    [21, 44],
  );
  for (const keyword of [
    "concrete tube calculator",
    "concrete sonotube calculator",
    "sonotube concrete calculator",
    "concrete pier calculator",
    "concrete cylinder calculator",
  ]) {
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
        )
        .map((page) => page.url),
      ["/construction/concrete-tube-calculator/"],
    );
  }
  assert.equal(
    pageIntents.find(
      (page) => page.primaryKeyword === "concrete slab calculator",
    )?.url,
    "/construction/concrete-slab-calculator/",
  );
  assert.equal(
    pageIntents.find(
      (page) => page.primaryKeyword === "concrete footing calculator",
    )?.url,
    "/construction/concrete-footing-calculator/",
  );
});

test("strip and perimeter footing content has a separate keyword owner", () => {
  const tool = geometryConstructionTools.find(
    (item) => item.slug === "concrete-footing-calculator",
  )!;
  assert.deepEqual(
    tool.cases.map(
      (item) => calculateConcrete(item.sections, item.concrete).bags,
    ),
    [30, 197],
  );
  for (const keyword of [
    "concrete footing calculator",
    "strip footing calculator",
    "continuous footing calculator",
    "rectangular perimeter footing calculator",
  ]) {
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
        )
        .map((page) => page.url),
      ["/construction/concrete-footing-calculator/"],
    );
  }
  assert.equal(
    pageIntents.find(
      (page) => page.primaryKeyword === "concrete slab calculator",
    )?.url,
    "/construction/concrete-slab-calculator/",
  );
  assert.equal(
    pageIntents.find(
      (page) => page.primaryKeyword === "concrete tube calculator",
    )?.url,
    "/construction/concrete-tube-calculator/",
  );
});

test("solid step and stair searches share one owner and accurate examples", () => {
  const tool = geometryConstructionTools.find(
    (item) => item.slug === "concrete-steps-calculator",
  )!;
  assert.deepEqual(
    tool.cases.map(
      (item) => calculateConcrete(item.sections, item.concrete).bags,
    ),
    [20, 45],
  );
  assert.deepEqual(
    tool.table.map((item) => calculateConcrete(item.sections).bags),
    [10, 20, 34, 50],
  );
  for (const keyword of [
    "concrete step calculator",
    "concrete steps calculator",
    "concrete stair calculator",
    "concrete stairs calculator",
    "concrete staircase calculator",
  ])
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
        )
        .map((page) => page.url),
      ["/construction/concrete-steps-calculator/"],
    );
  assert.match(tool.note, /top one/);
  assert.match(tool.note, /flat base/);
});

test("post-hole intent is distinct from full cylindrical fills and examples subtract posts", () => {
  const tool = geometryConstructionTools.find(
    (item) => item.slug === "post-hole-concrete-calculator",
  )!;
  assert.deepEqual(
    tool.cases.map(
      (item) => calculateConcrete(item.sections, item.concrete).bags,
    ),
    [3, 23],
  );
  assert.deepEqual(
    tool.table.map((item) => calculateConcrete(item.sections).bags),
    [2, 2, 3, 6],
  );
  for (const keyword of [
    "post hole concrete calculator",
    "concrete post hole calculator",
    "fence post concrete calculator",
  ])
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
        )
        .map((page) => page.url),
      ["/construction/post-hole-concrete-calculator/"],
    );
  assert.equal(
    pageIntents.find(
      (page) => page.primaryKeyword === "concrete tube calculator",
    )?.url,
    "/construction/concrete-tube-calculator/",
  );
});

test("poured wall intent owns its aliases and accurate opening examples", () => {
  const tool = geometryConstructionTools.find(
    (item) => item.slug === "concrete-wall-calculator",
  )!;
  assert.deepEqual(
    tool.cases.map(
      (item) => calculateConcrete(item.sections, item.concrete).bags,
    ),
    [178, 179],
  );
  assert.deepEqual(
    tool.table.map((item) => calculateConcrete(item.sections).bags),
    [134, 178, 223, 267],
  );
  for (const keyword of [
    "concrete wall calculator",
    "poured concrete wall calculator",
    "concrete calculator for walls",
  ])
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
        )
        .map((page) => page.url),
      ["/construction/concrete-wall-calculator/"],
    );
  assert.ok(!tool.aliases.includes("concrete block wall calculator"));
  assert.match(tool.note, /does not position openings/);
});

test("masonry block quantities own their aliases separately from poured-wall volume", () => {
  const tool = geometryConstructionTools.find(
    (item) => item.slug === "concrete-block-wall-calculator",
  )!;
  assert.deepEqual(
    tool.cases.map(
      (item) => calculateBlockWall(item.sections, item.blocks).estimatedBlocks,
    ),
    [180, 136],
  );
  assert.deepEqual(
    tool.table.map((item) => calculateBlockWall(item.sections).estimatedBlocks),
    [45, 90, 135, 180],
  );
  assert.equal(
    calculateBlockWall(tool.cases[1].sections, tool.cases[1].blocks).cost,
    319.6,
  );
  for (const keyword of [
    "concrete block wall calculator",
    "concrete block calculator",
    "cinder block calculator",
    "concrete block wall cost calculator",
  ])
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
        )
        .map((page) => page.url),
      ["/construction/concrete-block-wall-calculator/"],
    );
  assert.equal(
    pageIntents.find(
      (page) => page.primaryKeyword === "concrete wall calculator",
    )?.url,
    "/construction/concrete-wall-calculator/",
  );
  assert.ok(
    tool.sources?.some(
      (source) => source.url === "https://www.cmha.org/resource/cmu-tec-001/",
    ),
  );
});

test("slab cost searches have a separate quote-calculation owner with priced examples", () => {
  const tool = geometryConstructionTools.find(
    (item) => item.slug === "concrete-slab-cost-calculator",
  )!;
  assert.deepEqual(
    tool.cases.map(
      (item) => calculateSlabCost(item.sections, item.cost!).total,
    ),
    [3832.5, 924],
  );
  assert.deepEqual(
    tool.table.map(
      (item) => calculateSlabCost(item.sections, item.cost!).total,
    ),
    [850, 1224, 3400, 4896],
  );
  for (const keyword of [
    "concrete slab cost calculator",
    "concrete pad cost calculator",
    "calculating concrete slab cost",
  ])
    assert.deepEqual(
      pageIntents
        .filter((page) =>
          [page.primaryKeyword, ...page.supportingKeywords].includes(keyword),
        )
        .map((page) => page.url),
      ["/construction/concrete-slab-cost-calculator/"],
    );
  assert.equal(
    pageIntents.find(
      (page) => page.primaryKeyword === "concrete slab calculator",
    )?.url,
    "/construction/concrete-slab-calculator/",
  );
  assert.match(tool.introduction, /No local/);
});
