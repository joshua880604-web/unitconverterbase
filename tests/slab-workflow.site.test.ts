import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { slabPlanLink, normalizeSlabPlan } from "../src/lib/slab-plan";
import { calculateConcrete } from "../src/lib/concrete";
const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const quantityUrl = "/construction/concrete-slab-calculator/";
const costUrl = "/construction/concrete-slab-cost-calculator/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  headless: true,
});
const context = await browser.newContext({
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
const rows = page.locator("[data-sections] [data-section]");
const first = (selector: string) => rows.first().locator(selector);
const result = page.locator("[data-result]");
const next = page.locator("[data-slab-cost-next]");
const examples = page.locator("[data-slab-example]");
try {
  await page.goto(base + quantityUrl);
  assert.equal(await examples.count(), 2);
  assert.equal(await next.isEnabled(), true);
  assert.equal(
    await page.locator("[data-slab-guide]").getAttribute("open"),
    null,
  );
  await page.locator("[data-slab-guide] summary").click();
  assert.equal(await page.locator("[data-slab-guide] svg").isVisible(), true);
  await examples.first().click();
  assert.equal(await result.textContent(), "1.2346");
  assert.equal(
    await page.locator("[data-slab-bags]").textContent(),
    "Estimated packaged mix: 56 bags",
  );
  await examples.nth(1).click();
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "quikrete-60",
  );
  assert.equal(
    await page.locator("[data-slab-bags]").textContent(),
    "Estimated packaged mix: 38 bags",
  );
  await page.locator("[data-precision]").selectOption("0");
  const documentRequests: string[] = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest()) documentRequests.push(request.url());
  });
  await next.click();
  await page.waitForURL(base + costUrl);
  assert.equal(await first("[data-length]").inputValue(), "6");
  assert.equal(await first("[data-quantity]").inputValue(), "2");
  assert.equal(await page.locator("[data-cost-mode]").inputValue(), "itemized");
  assert.equal(await page.locator("[data-slab-allowance]").inputValue(), "5");
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "quikrete-60",
  );
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "0.45");
  assert.equal(await page.locator("[data-material-rate]").inputValue(), "");
  assert.equal(await result.textContent(), "—");
  assert.match(
    await page.locator("[data-material-quantity]").innerText(),
    /38 bags/,
  );
  assert.match(
    await page.locator("[data-slab-import]").innerText(),
    /Slab plan loaded/,
  );
  assert.ok(
    documentRequests.every(
      (url) => !url.includes("slab-plan") && !url.includes("bagYield"),
    ),
    "Plan fragments never enter page requests",
  );
  assert.equal(new URL(page.url()).hash, "");
  assert.equal(
    await page.locator('link[rel="canonical"]').getAttribute("href"),
    "https://unitconverterbase.com" + costUrl,
  );
  await page.locator("[data-material-rate]").fill("7.5");
  assert.equal(await result.textContent(), "$285.00");
  await page.locator("[data-copy]").click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /38 bags/,
  );
  await examples.first().click();
  assert.equal(await result.textContent(), "$3,832.50");
  assert.equal(
    await page.locator("[data-cost-mode]").inputValue(),
    "installed",
  );
  assert.match(
    await page.locator("[data-slab-import]").innerText(),
    /Illustrative quote example/,
  );
  await examples.nth(1).click();
  assert.equal(await result.textContent(), "$924.00");
  assert.equal(await page.locator("[data-cost-mode]").inputValue(), "itemized");
  assert.equal(
    await page.locator("[data-slab-supply]").inputValue(),
    "ready-mix",
  );
  await page.locator("[data-reset]").click();
  assert.equal(await page.locator("[data-slab-import]").isHidden(), true);
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-installed-rate]").inputValue(), "");
  await page.goto(base + quantityUrl);
  await first("[data-length]").fill("");
  assert.equal(await next.isDisabled(), true);
  await examples.first().click();
  await page.locator("[data-slab-product]").selectOption("custom");
  assert.equal(await next.isDisabled(), true);
  await page.locator("[data-slab-supply]").selectOption("ready-mix");
  assert.equal(await next.isEnabled(), true);
  await page.locator("[data-add]").click();
  assert.equal(await next.isDisabled(), true);
  await rows.nth(1).locator("[data-method]").selectOption("area-depth");
  await rows.nth(1).locator("[data-area-unit]").selectOption("m2");
  await rows.nth(1).locator("[data-area]").fill("1.234567890123");
  await rows.nth(1).locator("[data-depth]").fill("123.4567890123");
  await rows.nth(1).locator("[data-depth-unit]").selectOption("mm");
  await page.locator("[data-slab-allowance]").fill("7.25");
  await page.locator("[data-precision]").selectOption("0");
  await next.click();
  await page.waitForURL(base + costUrl);
  assert.equal(await rows.count(), 2);
  assert.equal(
    await rows.nth(1).locator("[data-area]").inputValue(),
    "1.234567890123",
  );
  assert.equal(
    await rows.nth(1).locator("[data-depth]").inputValue(),
    "123.4567890123",
  );
  assert.equal(await rows.nth(1).locator("[data-dimensions]").isHidden(), true);
  assert.equal(
    await page.locator("[data-slab-allowance]").inputValue(),
    "7.25",
  );
  assert.equal(
    await page.locator("[data-slab-supply]").inputValue(),
    "ready-mix",
  );
  assert.equal(await page.locator("[data-extras]").inputValue(), "0");
  assert.equal(await page.locator("[data-tax-percent]").inputValue(), "0");
  await page.reload();
  assert.equal(
    await rows.count(),
    1,
    "Plan is not retained as saved calculation history",
  );
  assert.equal(
    await page.locator("[data-cost-mode]").inputValue(),
    "installed",
  );
  const custom = normalizeSlabPlan({
    version: 1,
    sections: [
      {
        mode: "area-depth",
        area: 3,
        areaUnit: "m2",
        depth: 100,
        depthUnit: "mm",
        quantity: 2,
      },
    ],
    concrete: { allowancePercent: 5, bagYield: 18, bagYieldUnit: "l" },
  });
  await page.goto(base + slabPlanLink(custom));
  await page.waitForURL(base + costUrl);
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "custom",
  );
  assert.equal(await page.locator("[data-slab-yield-unit]").inputValue(), "l");
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "18");
  assert.match(
    await page.locator("[data-material-quantity]").innerText(),
    new RegExp(
      `${calculateConcrete(custom.sections, custom.concrete).bags} bags`,
    ),
  );
  await page.locator("[data-material-rate]").fill("10");
  assert.equal(await result.textContent(), "$350.00");
  await page.goto(base + quantityUrl);
  await page.locator("[data-slab-product]").selectOption("custom");
  await page.locator("[data-slab-yield]").fill("0.6");
  await next.click();
  await page.waitForURL(base + costUrl);
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "custom",
  );
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "0.6");
  for (const bad of [
    "%",
    "null",
    encodeURIComponent(JSON.stringify({ ...custom, version: 2 })),
  ]) {
    await page.goto(base + costUrl + "#slab-plan=" + bad);
    await page.waitForURL(base + costUrl);
    assert.match(
      await page.locator("[data-slab-import]").innerText(),
      /could not be loaded/,
    );
    assert.equal(
      await page.locator("[data-cost-mode]").inputValue(),
      "installed",
    );
    assert.equal(await first("[data-length]").inputValue(), "12");
    assert.equal(await result.textContent(), "—");
    assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  }
  await page.goto(base + costUrl + "#examples");
  assert.equal(new URL(page.url()).hash, "#examples");
  const blocked = await browser.newContext();
  await blocked.addInitScript(
    String.raw`for (const key of ["localStorage","sessionStorage"]) Object.defineProperty(window,key,{get(){throw new Error("blocked");}});`,
  );
  const isolated = await blocked.newPage();
  await isolated.goto(base + slabPlanLink(custom));
  await isolated.waitForURL(base + costUrl);
  assert.equal(await isolated.locator("[data-slab-yield]").inputValue(), "18");
  await blocked.close();
  for (const path of [quantityUrl, costUrl]) {
    await page.goto(base + path);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      await page.locator("[data-slab-guide] summary").click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${path} ${theme} ${width}`,
        );
      }
      await page.locator("[data-slab-guide] summary").click();
    }
  }
  const fallback = await browser.newContext({ javaScriptEnabled: false });
  const noJS = await fallback.newPage();
  for (const path of [quantityUrl, costUrl]) {
    await noJS.goto(base + path);
    assert.equal(
      await noJS.locator("[data-slab-example]").first().isDisabled(),
      true,
    );
    assert.ok(await noJS.locator("#planning-guide").innerText());
    await noJS.locator("[data-slab-guide] summary").click();
    assert.equal(await noJS.locator("[data-slab-guide] svg").isVisible(), true);
  }
  await fallback.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: slab measurement guides, quantity and quote examples, unrounded multi-slab handoff, mixed units, bag/ready-mix/custom yields, empty prices, malformed plans, fragment cleanup, no plan storage, blocked storage, no-JS and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
