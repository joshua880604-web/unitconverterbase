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
const first = (selector: string) => rows.first().locator(selector);
try {
  await page.goto(base + "/construction/concrete-footing-calculator/");
  assert.equal(
    await page.locator("h1").textContent(),
    "Concrete Footing Calculator",
  );
  assert.equal(await result.textContent(), "0.6584");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 30 bags");
  assert.equal(await first("[data-length]").inputValue(), "20");
  assert.equal(await first("[data-footing-width]").inputValue(), "16");
  assert.equal(await first("[data-depth]").inputValue(), "8");
  assert.equal(await first("[data-unit]").inputValue(), "ft");
  assert.equal(await first("[data-footing-width-unit]").inputValue(), "inch");
  assert.equal(await first("[data-depth-unit]").inputValue(), "inch");
  assert.equal(
    await rows.first().getByLabel("Run length", { exact: true }).isVisible(),
    true,
  );
  assert.equal(await first("[data-width]").isHidden(), true);
  await first("[data-method]").selectOption("perimeter");
  assert.equal(
    await rows
      .first()
      .getByLabel("Outside length", { exact: true })
      .isVisible(),
    true,
  );
  await first("[data-length]").fill("30");
  await first("[data-width]").fill("20");
  assert.equal(await result.textContent(), "3.1166");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 141 bags");
  await page.locator("[data-slab-allowance]").fill("5");
  await page.locator("[data-slab-product]").selectOption("quikrete-60");
  assert.equal(await result.textContent(), "3.2724");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 197 bags");
  await page.locator("[data-copy]").click();
  const copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /3.2724 yd³/);
  assert.match(copy, /197 bags/);
  assert.match(copy, /Measured footing volume/);
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 197 bags");
  await page.locator("[data-reset]").click();
  await first("[data-method]").selectOption("perimeter");
  await first("[data-length]").fill("10");
  await first("[data-width]").fill("8");
  await first("[data-footing-width]").fill("12");
  await first("[data-depth]").fill("6");
  assert.equal(await result.textContent(), "0.5926");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 27 bags");
  await first("[data-footing-width]").fill("48");
  assert.equal(await result.textContent(), "—");
  assert.equal(await bags.isHidden(), true);
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /central opening/,
  );
  // Switching back must ignore the inactive outside-width input.
  await first("[data-width]").fill("");
  await first("[data-method]").selectOption("strip");
  await first("[data-footing-width]").fill("12");
  assert.equal(await page.locator("[data-copy]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  await first("[data-unit]").selectOption("m");
  await first("[data-length]").fill("6.096");
  await first("[data-footing-width-unit]").selectOption("mm");
  await first("[data-footing-width]").fill("406.4");
  await first("[data-depth-unit]").selectOption("cm");
  await first("[data-depth]").fill("20.32");
  assert.equal(await result.textContent(), "0.6584");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 30 bags");
  await first("[data-footing-width]").fill("-1");
  assert.equal(
    await first("[data-footing-width]").getAttribute("aria-invalid"),
    "true",
  );
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await first("[data-footing-width]").fill("0");
  assert.equal(await result.textContent(), "0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 0 bags");
  await page.locator("[data-reset]").click();
  await first("[data-quantity]").fill("1.5");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-reset]").click();
  await page.locator("[data-add]").click();
  assert.equal(await result.textContent(), "—");
  assert.equal(await bags.isHidden(), true);
  await rows.nth(1).locator("[data-length]").fill("12");
  await rows.nth(1).locator("[data-footing-width]").fill("12");
  await rows.nth(1).locator("[data-depth]").fill("6");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 40 bags");
  await first("[data-remove]").click();
  assert.equal(await bags.textContent(), "Estimated packaged mix: 10 bags");
  assert.equal(await first("legend").textContent(), "Footing group 1");
  await first("[data-quantity]").fill("2");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 20 bags");
  await page.locator("[data-slab-product]").selectOption("custom");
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
  assert.equal(await first("[data-method]").inputValue(), "strip");
  assert.equal(await first("[data-length]").inputValue(), "20");
  assert.equal(await first("[data-footing-width]").inputValue(), "16");
  assert.equal(await first("[data-depth]").inputValue(), "8");
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "0.6");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await first("[data-quantity]").fill("4");
  await page.locator("[data-slab-allowance]").fill("5");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await page.locator("[data-reset]").click();
  await first("[data-method]").selectOption("perimeter");
  await first("[data-method]").blur();
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Footing page overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Footing table clipped ${width}`,
    );
    if (width === 375 || width === 1440)
      await page.screenshot({
        path: `/tmp/unitconverterbase-concrete-footing-${width}.png`,
        fullPage: true,
      });
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: strip and perimeter footings, outside dimensions, exact half-width validation, mixed units, bag counts, copy, group quantities, ready-mix, reset, local calculations and seven viewport widths.",
  );
} finally {
  await browser.close();
}
