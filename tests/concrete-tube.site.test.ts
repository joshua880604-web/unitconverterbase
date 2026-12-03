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
const rows = page.locator("[data-sections] [data-section]");
const result = page.locator("[data-result]");
const bags = page.locator("[data-slab-bags]");
try {
  await page.goto(base + "/construction/concrete-tube-calculator/");
  assert.equal(
    await page.locator("h1").textContent(),
    "Concrete Tube Calculator",
  );
  assert.equal(await result.textContent(), "0.1164");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 6 bags");
  assert.equal(
    await rows
      .first()
      .getByLabel("Inside diameter", { exact: true })
      .inputValue(),
    "12",
  );
  assert.equal(
    await rows
      .first()
      .getByLabel("Filled height", { exact: true })
      .inputValue(),
    "4",
  );
  assert.equal(await rows.first().locator("[data-unit]").inputValue(), "inch");
  assert.equal(
    await rows.first().locator("[data-depth-unit]").inputValue(),
    "ft",
  );
  assert.equal(
    await rows.first().locator("[data-dimensions]").isHidden(),
    true,
  );
  await rows.first().locator("[data-quantity]").fill("4");
  assert.equal(await result.textContent(), "0.4654");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 21 bags");
  await page.locator("[data-copy]").click();
  const copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /0.4654 yd³/);
  assert.match(copy, /21 bags/);
  assert.match(copy, /Measured tube volume/);
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 21 bags");
  await page.locator("[data-precision]").selectOption("4");
  await page.locator("[data-slab-allowance]").fill("5");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 22 bags");
  await page.locator("[data-slab-product]").selectOption("quikrete-60");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 30 bags");
  await page.locator("[data-reset]").click();
  assert.equal(
    await rows.first().locator("legend").textContent(),
    "Tube group 1",
  );
  await page.locator("[data-add]").click();
  assert.equal(await result.textContent(), "—");
  assert.equal(await bags.isHidden(), true);
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await rows.nth(1).locator("[data-diameter]").fill("8");
  await rows.nth(1).locator("[data-depth]").fill("3");
  await rows.nth(1).locator("[data-quantity]").fill("3");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 11 bags");
  await rows.first().locator("[data-remove]").click();
  assert.equal(await bags.textContent(), "Estimated packaged mix: 6 bags");
  assert.equal(
    await rows.first().locator("legend").textContent(),
    "Tube group 1",
  );
  await page.locator("[data-reset]").click();
  await rows.first().locator("[data-unit]").selectOption("cm");
  await rows.first().locator("[data-diameter]").fill("30.48");
  await rows.first().locator("[data-depth-unit]").selectOption("mm");
  await rows.first().locator("[data-depth]").fill("1219.2");
  assert.equal(await result.textContent(), "0.1164");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 6 bags");
  await rows.first().locator("[data-diameter]").fill("-1");
  assert.equal(
    await rows.first().locator("[data-diameter]").getAttribute("aria-invalid"),
    "true",
  );
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await rows.first().locator("[data-diameter]").fill("0");
  assert.equal(await result.textContent(), "0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 0 bags");
  await page.locator("[data-reset]").click();
  await rows.first().locator("[data-quantity]").fill("1.5");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-reset]").click();
  await rows.first().locator("[data-diameter]").fill("24");
  await rows.first().locator("[data-depth]").fill("1");
  await page.locator("[data-slab-product]").selectOption("custom");
  await page.locator("[data-slab-yield]").fill("3.141592653589793");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 2 bags");
  await page.locator("[data-slab-yield]").fill("3.141592653589794");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 1 bag");
  await page.locator("[data-slab-yield]").fill("0");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-slab-supply]").selectOption("ready-mix");
  assert.equal(
    await bags.textContent(),
    "Ready-mix: use the estimated volume above.",
  );
  assert.equal(await page.locator("[data-slab-bag-fields]").isHidden(), true);
  assert.equal(await page.locator("[data-copy]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  assert.equal(await rows.first().locator("[data-unit]").inputValue(), "inch");
  assert.equal(
    await rows.first().locator("[data-depth-unit]").inputValue(),
    "ft",
  );
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "0.6");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await rows.first().locator("[data-quantity]").fill("4");
  await page.locator("[data-slab-allowance]").fill("5");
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
      `Tube page overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Tube table clipped ${width}`,
    );
    if (width === 375 || width === 1440)
      await page.screenshot({
        path: `/tmp/unitconverterbase-concrete-tube-${width}.png`,
        fullPage: true,
      });
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: round concrete forms, mixed units, group quantities, pi bag boundaries, allowance, ready-mix mode, copy, validation, reset and seven viewport widths.",
  );
} finally {
  await browser.close();
}
