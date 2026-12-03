import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  headless: true,
});
const context = await browser.newContext({
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (error) => errors.push(error.message));
const result = page.locator("[data-result]");
const row = page.locator("[data-sections] [data-section]").first();
const bags = page.locator("[data-slab-bags]");
try {
  await page.goto(base + "/construction/concrete-slab-calculator/");
  assert.equal(
    await page.locator("h1").textContent(),
    "Concrete Slab Calculator",
  );
  assert.equal(await result.textContent(), "1.4815");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 67 bags");
  assert.equal(await row.locator("legend").textContent(), "Slab 1");
  assert.equal(
    await row.getByLabel("Slab thickness", { exact: true }).inputValue(),
    "4",
  );
  await row.locator("[data-length]").fill("10");
  assert.equal(await result.textContent(), "1.2346");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 56 bags");
  await page.locator("[data-copy]").click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /1.2346 yd³ including 0% allowance/);
  assert.match(copied, /56 bags/);
  assert.match(copied, /0.6 Cubic feet per bag/);
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await result.textContent(), "1");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 56 bags");
  await page.locator("[data-precision]").selectOption("4");
  await page.locator("[data-slab-product]").selectOption("quikrete-60");
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "0.45");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 75 bags");
  await page.locator("[data-slab-allowance]").fill("5");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 78 bags");
  await page.locator("[data-slab-product]").selectOption("quikrete-80");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 59 bags");
  await page.locator("[data-slab-product]").selectOption("custom");
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.equal(await bags.isHidden(), true);
  await page.locator("[data-slab-yield]").fill("1");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 35 bags");
  await page.locator("[data-slab-yield-unit]").selectOption("l");
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-slab-yield]").fill("28.316846592");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 35 bags");
  await page.locator("[data-slab-yield]").fill("0");
  assert.equal(await result.textContent(), "—");
  assert.equal(
    await page.locator("[data-slab-yield]").getAttribute("aria-invalid"),
    "true",
  );
  await page.locator("[data-slab-supply]").selectOption("ready-mix");
  assert.equal(await page.locator("[data-slab-bag-fields]").isHidden(), true);
  assert.equal(await result.textContent(), "1.2963");
  assert.equal(
    await bags.textContent(),
    "Ready-mix: use the estimated volume above.",
  );
  await page.locator("[data-copy]").click();
  assert.doesNotMatch(
    await page.evaluate(() => navigator.clipboard.readText()),
    /Estimated packaged mix/,
  );
  await page.locator("[data-slab-allowance]").fill("101");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.equal(await bags.isHidden(), true);
  await page.locator("[data-reset]").click();
  assert.equal(await page.locator("[data-slab-supply]").inputValue(), "bags");
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "quikrete-80",
  );
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "0.6");
  assert.equal(
    await page.locator("[data-slab-yield-unit]").inputValue(),
    "ft3",
  );
  assert.equal(await page.locator("[data-slab-allowance]").inputValue(), "0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 67 bags");
  await row.locator("[data-length]").fill("3");
  await row.locator("[data-width]").fill("3");
  await row.locator("[data-depth]").fill("36");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 45 bags");
  await row.locator("[data-depth]").fill("36.000000000001");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 46 bags");
  await page.locator("[data-reset]").click();
  await row.locator("[data-length]").fill("6");
  await row.locator("[data-width]").fill("4");
  await row.locator("[data-quantity]").fill("2");
  await page.locator("[data-slab-product]").selectOption("quikrete-60");
  await page.locator("[data-slab-allowance]").fill("5");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 38 bags");
  await page.locator("[data-slab-yield-unit]").selectOption("m3");
  await page.locator("[data-slab-yield]").fill("0.0127425809664");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 38 bags");
  await page.locator("[data-add]").click();
  assert.equal(
    await page.locator("[data-sections] legend").last().textContent(),
    "Slab 2",
  );
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page
    .locator("[data-sections] [data-section]")
    .last()
    .locator("[data-remove]")
    .click();
  assert.equal(await bags.textContent(), "Estimated packaged mix: 38 bags");
  await row.locator("[data-depth]").fill("0");
  assert.equal(await result.textContent(), "0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 0 bags");
  await row.locator("[data-depth]").fill("-1");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-reset]").click();
  await row.locator("[data-method]").selectOption("area-depth");
  await row.locator("[data-area-unit]").selectOption("m2");
  await row.locator("[data-area]").fill("1");
  await row.locator("[data-depth-unit]").selectOption("cm");
  await row.locator("[data-depth]").fill("100");
  await page.locator("[data-slab-yield-unit]").selectOption("l");
  await page.locator("[data-slab-yield]").fill("10");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 100 bags");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await page.locator("[data-slab-allowance]").fill("5");
  await page.locator("[data-precision]").selectOption("2");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await page.locator("[data-reset]").click();
  await page.locator("[data-slab-allowance]").blur();
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Slab overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Slab reference table clipped ${width}`,
    );
    if (width === 375 || width === 1440)
      await page.screenshot({
        path: `/tmp/unitconverterbase-concrete-slab-${width}.png`,
        fullPage: true,
      });
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: concrete slab estimates, exact bag boundaries, nominal product yields, allowance, ready-mix mode, custom units, copy, reset and seven responsive widths.",
  );
} finally {
  await browser.close();
}
