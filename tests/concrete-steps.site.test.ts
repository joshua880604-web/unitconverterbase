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
  await page.goto(base + "/construction/concrete-steps-calculator/");
  assert.equal(
    await page.locator("h1").textContent(),
    "Concrete Steps Calculator",
  );
  assert.equal(
    await page
      .getByRole("img", {
        name: "Three filled treads on a flat base",
        exact: true,
      })
      .count(),
    1,
  );
  assert.equal(await result.textContent(), "0.4444");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 20 bags");
  assert.equal(
    await rows.first().getByLabel("Flight width", { exact: true }).inputValue(),
    "4",
  );
  assert.equal(
    await rows
      .first()
      .getByLabel("Number of filled treads", { exact: true })
      .inputValue(),
    "3",
  );
  assert.equal(
    await rows
      .first()
      .getByLabel("Tread depth (each)", { exact: true })
      .inputValue(),
    "12",
  );
  assert.equal(
    await rows
      .first()
      .getByLabel("Rise per step", { exact: true })
      .inputValue(),
    "6",
  );
  assert.equal(await first("[data-length]").isHidden(), true);
  assert.equal(await first("[data-unit]").inputValue(), "ft");
  assert.equal(await first("[data-tread-unit]").inputValue(), "inch");
  assert.equal(await first("[data-depth-unit]").inputValue(), "inch");
  await first("[data-tread-count]").fill("1");
  assert.equal(await result.textContent(), "0.0741");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 4 bags");
  await first("[data-tread-count]").fill("3");
  await first("[data-quantity]").fill("2");
  assert.equal(await result.textContent(), "0.8889");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 40 bags");
  await page.locator("[data-copy]").click();
  const copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /0.8889 yd³/);
  assert.match(copy, /40 bags/);
  assert.match(copy, /Measured step volume/);
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 40 bags");
  await page.locator("[data-reset]").click();
  for (const value of ["0", "-1", "1.5", ""]) {
    await first("[data-tread-count]").fill(value);
    assert.equal(await result.textContent(), "—");
    assert.equal(await bags.isHidden(), true);
    assert.equal(await page.locator("[data-copy]").isDisabled(), true);
    assert.equal(
      await first("[data-tread-count]").getAttribute("aria-invalid"),
      "true",
    );
    assert.match(
      (await page.locator("[data-message]").textContent()) ?? "",
      /positive whole number/,
    );
  }
  await page.locator("[data-reset]").click();
  await first("[data-unit]").selectOption("m");
  await first("[data-width]").fill("1.2192");
  await first("[data-tread-unit]").selectOption("mm");
  await first("[data-tread-depth]").fill("304.8");
  await first("[data-depth-unit]").selectOption("cm");
  await first("[data-depth]").fill("15.24");
  assert.equal(await result.textContent(), "0.4444");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 20 bags");
  await first("[data-width]").fill("1.2");
  await first("[data-tread-count]").fill("4");
  await first("[data-tread-depth]").fill("300");
  await first("[data-depth-unit]").selectOption("mm");
  await first("[data-depth]").fill("150");
  await page.locator("[data-slab-allowance]").fill("5");
  await page.locator("[data-slab-product]").selectOption("quikrete-60");
  assert.equal(await result.textContent(), "0.7416");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 45 bags");
  await page.locator("[data-reset]").click();
  await first("[data-depth]").fill("6.00000000000001");
  assert.equal(await result.textContent(), "0.4444");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 21 bags");
  await page.locator("[data-reset]").click();
  for (const selector of [
    "[data-width]",
    "[data-tread-depth]",
    "[data-depth]",
  ]) {
    await first(selector).fill("-1");
    assert.equal(await first(selector).getAttribute("aria-invalid"), "true");
    assert.equal(await page.locator("[data-copy]").isDisabled(), true);
    await first(selector).fill("0");
    assert.equal(await result.textContent(), "0");
    assert.equal(await bags.textContent(), "Estimated packaged mix: 0 bags");
    await page.locator("[data-reset]").click();
  }
  await first("[data-quantity]").fill("1.5");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-reset]").click();
  await page.locator("[data-add]").click();
  assert.equal(await result.textContent(), "—");
  assert.equal(await bags.isHidden(), true);
  await rows.nth(1).locator("[data-width]").fill("4");
  await rows.nth(1).locator("[data-tread-count]").fill("1");
  await rows.nth(1).locator("[data-tread-depth]").fill("12");
  await rows.nth(1).locator("[data-depth]").fill("6");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 24 bags");
  await first("[data-remove]").click();
  assert.equal(await first("legend").textContent(), "Step flight 1");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 4 bags");
  await page.locator("[data-slab-product]").selectOption("custom");
  await page.locator("[data-slab-yield-unit]").selectOption("l");
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "");
  await page.locator("[data-slab-yield]").fill("28.316846592");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 2 bags");
  await page.locator("[data-slab-yield]").fill("0");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-slab-supply]").selectOption("ready-mix");
  assert.equal(await page.locator("[data-slab-bag-fields]").isHidden(), true);
  assert.equal(
    await bags.textContent(),
    "Ready-mix: use the estimated volume above.",
  );
  assert.equal(await page.locator("[data-copy]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  assert.equal(await first("[data-tread-count]").inputValue(), "3");
  assert.equal(await first("[data-tread-depth]").inputValue(), "12");
  assert.equal(await first("[data-depth]").inputValue(), "6");
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "0.6");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await first("[data-tread-count]").fill("4");
  await page.locator("[data-slab-allowance]").fill("5");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await page.locator("[data-reset]").click();
  await first("[data-width]").blur();
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Steps page overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Steps table clipped ${width}`,
    );
    if (width === 375 || width === 1440) {
      await page.screenshot({
        path: `/tmp/unitconverterbase-concrete-steps-${width}.png`,
        fullPage: true,
      });
      await page
        .locator("[data-geometry]")
        .screenshot({ path: `/tmp/unitconverterbase-steps-form-${width}.png` });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: solid step flights, top tread count, independent units, exact bag boundaries, groups, allowance, ready-mix, custom yield, copy, validation, reset, local calculations and seven viewport widths.",
  );
} finally {
  await browser.close();
}
