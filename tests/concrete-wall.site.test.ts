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
const openings = () => first("[data-opening]");
async function addOpening(width: string, height: string, count = "1") {
  await first("[data-add-opening]").click();
  const opening = openings().last();
  await opening.locator("[data-opening-width]").fill(width);
  await opening.locator("[data-opening-height]").fill(height);
  await opening.locator("[data-opening-quantity]").fill(count);
}
try {
  await page.goto(base + "/construction/concrete-wall-calculator/");
  assert.equal(
    await page.locator("h1").textContent(),
    "Concrete Wall Calculator",
  );
  assert.equal(
    await rows.first().getByLabel("Wall length", { exact: true }).inputValue(),
    "20",
  );
  assert.equal(
    await rows.first().getByLabel("Wall height", { exact: true }).inputValue(),
    "8",
  );
  assert.equal(
    await rows
      .first()
      .getByLabel("Wall thickness", { exact: true })
      .inputValue(),
    "8",
  );
  assert.equal(await result.textContent(), "3.9506");
  assert.equal(
    await page.locator("[data-slab-supply]").inputValue(),
    "ready-mix",
  );
  assert.equal(
    await bags.textContent(),
    "Ready-mix: use the estimated volume above.",
  );
  assert.equal(await page.locator("[data-slab-bag-fields]").isHidden(), true);
  await page.locator("[data-slab-supply]").selectOption("bags");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 178 bags");
  await first("[data-add-opening]").click();
  assert.equal(await result.textContent(), "—");
  assert.equal(await bags.isHidden(), true);
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  const door = openings().first();
  await door.locator("[data-opening-width]").fill("3");
  await door.locator("[data-opening-height]").fill("7");
  assert.equal(await result.textContent(), "3.4321");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 155 bags");
  await addOpening("3", "4", "2");
  assert.equal(await result.textContent(), "2.8395");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 128 bags");
  await first("[data-quantity]").fill("2");
  assert.equal(await result.textContent(), "5.679");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 256 bags");
  await page.locator("[data-copy]").click();
  const copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /5.679 yd³/);
  assert.match(copy, /256 bags/);
  assert.match(copy, /Net wall volume/);
  await first("[data-quantity]").fill("1");
  await page.locator("[data-slab-allowance]").fill("5");
  await page.locator("[data-slab-product]").selectOption("quikrete-60");
  assert.equal(await result.textContent(), "2.9815");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 179 bags");
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 179 bags");
  await page.locator("[data-precision]").selectOption("4");
  await door.locator("[data-opening-width]").fill("21");
  assert.equal(await result.textContent(), "—");
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /fit within/,
  );
  assert.equal(await bags.isHidden(), true);
  await door.locator("[data-opening-width]").fill("3");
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
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /positive whole/,
  );
  await door.locator("[data-opening-quantity]").fill("1");
  await door.locator("[data-opening-height]").fill("-1");
  assert.equal(
    await door.locator("[data-opening-height]").getAttribute("aria-invalid"),
    "true",
  );
  await door.locator("[data-opening-height]").fill("7");
  await page.locator("[data-slab-allowance]").fill("0");
  await page.locator("[data-slab-product]").selectOption("quikrete-80");
  await first("[data-unit]").selectOption("m");
  await first("[data-length]").fill("6.096");
  await first("[data-width]").fill("2.4384");
  await first("[data-depth-unit]").selectOption("mm");
  await first("[data-depth]").fill("203.2");
  await door.locator("[data-opening-unit]").selectOption("m");
  await door.locator("[data-opening-width]").fill("0.9144");
  await door.locator("[data-opening-height]").fill("2.1336");
  const windows = openings().nth(1);
  await windows.locator("[data-opening-unit]").selectOption("cm");
  await windows.locator("[data-opening-width]").fill("91.44");
  await windows.locator("[data-opening-height]").fill("121.92");
  assert.equal(await result.textContent(), "2.8395");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 128 bags");
  await door.locator("[data-remove-opening]").click();
  assert.equal(
    await openings().first().getAttribute("aria-label"),
    "Opening 1",
  );
  assert.equal(await bags.textContent(), "Estimated packaged mix: 152 bags");
  await page.locator("[data-reset]").click();
  await page.locator("[data-slab-supply]").selectOption("bags");
  await addOpening("3", "7");
  await addOpening("3", "4", "2");
  await page.locator("[data-add]").click();
  assert.equal(await result.textContent(), "—");
  await rows.nth(1).locator("[data-length]").fill("20");
  await rows.nth(1).locator("[data-width]").fill("8");
  await rows.nth(1).locator("[data-depth]").fill("8");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 306 bags");
  await first("[data-remove]").click();
  assert.equal(await first("legend").textContent(), "Wall group 1");
  assert.equal(await openings().count(), 0);
  assert.equal(await bags.textContent(), "Estimated packaged mix: 178 bags");
  await page.locator("[data-reset]").click();
  await page.locator("[data-slab-supply]").selectOption("bags");
  await first("[data-length]").fill("3");
  await first("[data-width]").fill("4");
  await first("[data-depth]").fill("6");
  await addOpening("3", "2");
  assert.equal(await result.textContent(), "0.1111");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 5 bags");
  await first("[data-depth]").fill("6.00000000000001");
  assert.equal(await result.textContent(), "0.1111");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 6 bags");
  await first("[data-depth]").fill("6");
  await openings().first().locator("[data-opening-height]").fill("4");
  assert.equal(await result.textContent(), "0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 0 bags");
  await page.locator("[data-reset]").click();
  for (let i = 0; i < 20; i++) await first("[data-add-opening]").click();
  assert.equal(await openings().count(), 20);
  assert.equal(await first("[data-add-opening]").isDisabled(), true);
  await openings().last().locator("[data-remove-opening]").click();
  assert.equal(await first("[data-add-opening]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  assert.equal(await openings().count(), 0);
  assert.equal(
    await page.locator("[data-slab-supply]").inputValue(),
    "ready-mix",
  );
  await page.locator("[data-slab-supply]").selectOption("bags");
  await page.locator("[data-slab-product]").selectOption("custom");
  await page.locator("[data-slab-yield-unit]").selectOption("l");
  await page.locator("[data-slab-yield]").fill("20");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 152 bags");
  await page.locator("[data-slab-yield]").fill("0");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-slab-supply]").selectOption("ready-mix");
  assert.equal(await page.locator("[data-copy]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await addOpening("3", "7");
  await addOpening("3", "4", "2");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await openings().last().locator("[data-opening-quantity]").blur();
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Wall page overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Wall table clipped ${width}`,
    );
    if (width === 375 || width === 1440) {
      await page.screenshot({
        path: `/tmp/unitconverterbase-concrete-wall-${width}.png`,
        fullPage: true,
      });
      await page
        .locator("[data-geometry]")
        .screenshot({ path: `/tmp/unitconverterbase-wall-form-${width}.png` });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: poured walls, opening sizes and quantities, exact deductions, mixed units, net bag boundaries, repeated walls, group scoping, opening limits, ready-mix reset, copy, local calculations and seven viewport widths.",
  );
} finally {
  await browser.close();
}
