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
const first = (selector: string) => rows.first().locator(selector);
const openings = () => first("[data-opening]");
async function addOpening(width: string, height: string, count = "1") {
  await first("[data-add-opening]").click();
  const item = openings().last();
  await item.locator("[data-opening-width]").fill(width);
  await item.locator("[data-opening-height]").fill(height);
  await item.locator("[data-opening-quantity]").fill(count);
}
try {
  await page.goto(base + "/construction/concrete-block-wall-calculator/");
  assert.equal(
    await page.locator("h1").textContent(),
    "Concrete Block Wall Calculator",
  );
  assert.equal(await result.textContent(), "180");
  assert.equal(
    await page.locator("[data-result-unit]").textContent(),
    "blocks",
  );
  assert.equal(await first("[data-depth]").count(), 0);
  assert.equal(await page.locator("[data-joint-fields]").isHidden(), true);
  assert.equal(await page.locator("[data-block-cost]").isHidden(), true);
  await first("[data-add-opening]").click();
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  const door = openings().first();
  await door.locator("[data-opening-width]").fill("3");
  await door.locator("[data-opening-height]").fill("7");
  assert.equal(await result.textContent(), "157");
  await addOpening("3", "4", "2");
  assert.equal(await result.textContent(), "130");
  await page.locator("[data-block-allowance]").fill("5");
  assert.equal(await result.textContent(), "136");
  await page.locator("[data-block-price]").fill("2.35");
  assert.equal(
    await page.locator("[data-block-cost]").textContent(),
    "Estimated block material cost: $319.60",
  );
  await page.locator("[data-copy]").click();
  const copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /136 blocks including 5% allowance/);
  assert.match(copy, /115 ft²/);
  assert.match(copy, /\$319.60/);
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await result.textContent(), "136");
  await page.locator("[data-precision]").selectOption("4");
  await first("[data-quantity]").fill("2");
  assert.equal(await result.textContent(), "272");
  await first("[data-quantity]").fill("1");
  await page.locator("[data-block-basis]").selectOption("actual");
  assert.equal(await page.locator("[data-block-length]").inputValue(), "");
  assert.equal(await page.locator("[data-block-height]").inputValue(), "");
  assert.equal(await page.locator("[data-joint-fields]").isVisible(), true);
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-block-cost]").isHidden(), true);
  await page.locator("[data-block-length]").fill("15.625");
  await page.locator("[data-block-height]").fill("7.625");
  await page.locator("[data-block-joint]").fill("0.375");
  assert.equal(await result.textContent(), "136");
  await page.locator("[data-block-unit]").selectOption("mm");
  await page.locator("[data-block-length]").fill("396.875");
  await page.locator("[data-block-height]").fill("193.675");
  await page.locator("[data-block-joint]").fill("9.525");
  await first("[data-unit]").selectOption("m");
  await first("[data-length]").fill("6.096");
  await first("[data-width]").fill("2.4384");
  await door.locator("[data-opening-unit]").selectOption("m");
  await door.locator("[data-opening-width]").fill("0.9144");
  await door.locator("[data-opening-height]").fill("2.1336");
  const windows = openings().nth(1);
  await windows.locator("[data-opening-unit]").selectOption("cm");
  await windows.locator("[data-opening-width]").fill("91.44");
  await windows.locator("[data-opening-height]").fill("121.92");
  assert.equal(await result.textContent(), "136");
  await door.locator("[data-opening-width]").fill("7");
  assert.equal(await result.textContent(), "—");
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /fit within/,
  );
  await door.locator("[data-opening-width]").fill("0.9144");
  await door.locator("[data-opening-quantity]").fill("20");
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /cannot exceed/,
  );
  await door.locator("[data-opening-quantity]").fill("1.5");
  assert.equal(
    await door.locator("[data-opening-quantity]").getAttribute("aria-invalid"),
    "true",
  );
  await door.locator("[data-opening-quantity]").fill("1");
  await page.locator("[data-block-allowance]").fill("0");
  await door.locator("[data-remove-opening]").click();
  assert.equal(
    await openings().first().getAttribute("aria-label"),
    "Opening 1",
  );
  assert.equal(await result.textContent(), "153");
  await page.locator("[data-block-allowance]").fill("101");
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-block-allowance]").fill("0");
  await page.locator("[data-block-price]").fill("-1");
  assert.equal(
    await page.locator("[data-block-price]").getAttribute("aria-invalid"),
    "true",
  );
  assert.equal(await page.locator("[data-block-cost]").isHidden(), true);
  await page.locator("[data-block-price]").fill("");
  assert.equal(await page.locator("[data-block-cost]").isHidden(), true);
  await page.locator("[data-block-basis]").selectOption("module");
  assert.equal(await page.locator("[data-joint-fields]").isHidden(), true);
  assert.equal(await result.textContent(), "—");
  await page.locator("[data-reset]").click();
  assert.equal(await result.textContent(), "180");
  assert.equal(await page.locator("[data-block-basis]").inputValue(), "module");
  assert.equal(await page.locator("[data-block-unit]").inputValue(), "inch");
  assert.equal(await openings().count(), 0);
  await page.locator("[data-add]").click();
  assert.equal(await result.textContent(), "—");
  await rows.nth(1).locator("[data-length]").fill("5");
  await rows.nth(1).locator("[data-width]").fill("8");
  assert.equal(await result.textContent(), "225");
  await first("[data-remove]").click();
  assert.equal(await result.textContent(), "45");
  assert.equal(await first("legend").textContent(), "Wall group 1");
  await page.locator("[data-reset]").click();
  await page.locator("[data-block-unit]").selectOption("ft");
  await page.locator("[data-block-length]").fill("1");
  await page.locator("[data-block-height]").fill("1");
  await first("[data-length]").fill("9.01");
  await first("[data-width]").fill("1");
  await page.locator("[data-block-allowance]").fill("10");
  assert.equal(await result.textContent(), "10");
  await first("[data-length]").fill("0.5");
  await page.locator("[data-block-allowance]").fill("0");
  assert.equal(await result.textContent(), "1");
  assert.equal(await page.locator("[data-result-unit]").textContent(), "block");
  await first("[data-length]").fill("0");
  await page.locator("[data-block-price]").fill("2.35");
  assert.equal(await result.textContent(), "0");
  assert.equal(
    await page.locator("[data-block-cost]").textContent(),
    "Estimated block material cost: $0.00",
  );
  await page.locator("[data-block-length]").fill("0");
  assert.equal(await result.textContent(), "—");
  await page.locator("[data-reset]").click();
  for (let i = 1; i < 20; i++) await page.locator("[data-add]").click();
  assert.equal(await rows.count(), 20);
  assert.equal(await page.locator("[data-add]").isDisabled(), true);
  await rows.last().locator("[data-remove]").click();
  assert.equal(await page.locator("[data-add]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  for (let i = 0; i < 20; i++) await first("[data-add-opening]").click();
  assert.equal(await openings().count(), 20);
  assert.equal(await first("[data-add-opening]").isDisabled(), true);
  await openings().last().locator("[data-remove-opening]").click();
  assert.equal(await first("[data-add-opening]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await addOpening("3", "7");
  await addOpening("3", "4", "2");
  await page.locator("[data-block-allowance]").fill("5");
  await page.locator("[data-block-price]").fill("2.35");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await page.locator("[data-block-price]").blur();
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Block page overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Block table clipped ${width}`,
    );
    if (width === 375 || width === 1440) {
      await page.screenshot({
        path: `/tmp/unitconverterbase-block-wall-${width}.png`,
        fullPage: true,
      });
      await page
        .locator("[data-block-wall]")
        .screenshot({ path: `/tmp/unitconverterbase-block-form-${width}.png` });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: block coverage modules, actual dimensions plus joints, opening deductions, allowance rounding, material cost, mixed units, copy, reset, wall and opening limits, local calculations and seven viewport widths.",
  );
} finally {
  await browser.close();
}
