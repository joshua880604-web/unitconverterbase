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
page.on("pageerror", (e) => errors.push(e.message));
const rows = page.locator("[data-sections] [data-section]");
const first = (s: string) => rows.first().locator(s);
const result = page.locator("[data-result]");
try {
  await page.goto(base + "/construction/concrete-slab-cost-calculator/");
  assert.equal(
    await page.locator("h1").textContent(),
    "Concrete Slab Cost Calculator",
  );
  assert.equal(await page.locator("[data-installed-rate]").inputValue(), "");
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.match(
    (await page.locator("[data-secondary]").textContent()) ?? "",
    /120 ft²/,
  );
  assert.equal(await page.locator("[data-itemized-fields]").isHidden(), true);
  await first("[data-length]").fill("20");
  await first("[data-width]").fill("20");
  await page.locator("[data-installed-rate]").fill("8.5");
  await page.locator("[data-extras]").fill("250");
  await page.locator("[data-tax-percent]").fill("5");
  assert.equal(await result.textContent(), "$3,832.50");
  assert.match(
    (await page.locator("[data-area-cost]").textContent()) ?? "",
    /\$9.58/,
  );
  assert.deepEqual(
    await page.locator("[data-cost-breakdown] dd").allTextContents(),
    ["$3,400.00", "$250.00", "$3,650.00", "$182.50"],
  );
  await page.locator("[data-copy]").click();
  const copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /\$3,832.50 USD/);
  assert.match(copy, /Installed area quote: \$3,400.00/);
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await result.textContent(), "$3,832.50");
  await page.locator("[data-precision]").selectOption("4");
  await first("[data-depth]").fill("8");
  assert.equal(await result.textContent(), "$3,832.50");
  assert.match(
    (await page.locator("[data-material-quantity]").textContent()) ?? "",
    /9.8765 yd³/,
  );
  await page.locator("[data-reset]").click();
  await page.locator("[data-cost-mode]").selectOption("itemized");
  assert.equal(await page.locator("[data-installed-fields]").isHidden(), true);
  assert.equal(
    await page.locator("[data-slab-supply]").inputValue(),
    "ready-mix",
  );
  assert.equal(await result.textContent(), "—");
  await page.locator("[data-material-rate]").fill("180");
  assert.equal(await result.textContent(), "$266.67");
  await page.locator("[data-slab-allowance]").fill("5");
  assert.equal(await result.textContent(), "$280.00");
  await page.locator("[data-labor-rate]").fill("4");
  await page.locator("[data-extras]").fill("120");
  await page.locator("[data-tax-percent]").fill("5");
  assert.equal(await result.textContent(), "$924.00");
  assert.deepEqual(
    await page.locator("[data-cost-breakdown] dd").allTextContents(),
    ["$280.00", "$480.00", "$120.00", "$880.00", "$44.00"],
  );
  await page.locator("[data-slab-supply]").selectOption("bags");
  assert.equal(await page.locator("[data-material-rate]").inputValue(), "");
  assert.equal(await result.textContent(), "—");
  await page.locator("[data-material-rate]").fill("7.5");
  assert.equal(await result.textContent(), "$1,181.25");
  assert.match(
    (await page.locator("[data-material-quantity]").textContent()) ?? "",
    /70 bags/,
  );
  await page.locator("[data-slab-product]").selectOption("quikrete-60");
  assert.equal(await result.textContent(), "$1,370.25");
  assert.match(
    (await page.locator("[data-material-quantity]").textContent()) ?? "",
    /94 bags/,
  );
  await page.locator("[data-slab-product]").selectOption("custom");
  assert.equal(await result.textContent(), "—");
  await page.locator("[data-slab-yield]").fill("0");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.equal(await page.locator("[data-cost-breakdown]").isHidden(), true);
  await page.locator("[data-cost-mode]").selectOption("installed");
  await page.locator("[data-installed-rate]").fill("8.5");
  assert.equal(await result.textContent(), "$1,197.00");
  await page.locator("[data-reset]").click();
  await page.locator("[data-installed-unit]").selectOption("m2");
  assert.equal(await page.locator("[data-installed-rate]").inputValue(), "");
  await page.locator("[data-installed-rate]").fill("10");
  assert.equal(await result.textContent(), "$111.48");
  await first("[data-unit]").selectOption("m");
  await first("[data-length]").fill("3.6576");
  await first("[data-width]").fill("3.048");
  await first("[data-depth-unit]").selectOption("mm");
  await first("[data-depth]").fill("101.6");
  assert.equal(await result.textContent(), "$111.48");
  await first("[data-method]").selectOption("area-depth");
  assert.equal(await first("[data-dimensions]").isHidden(), true);
  assert.equal(await first("[data-known-area]").isVisible(), true);
  assert.equal(await result.textContent(), "$111.48");
  await first("[data-area]").fill("0");
  assert.equal(await result.textContent(), "$0.00");
  assert.match(
    (await page.locator("[data-area-cost]").textContent()) ?? "",
    /zero slab area/,
  );
  await first("[data-area]").fill("120");
  await page.locator("[data-tax-percent]").fill("101");
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-tax-percent]").fill("0");
  await page.locator("[data-extras]").fill("-1");
  assert.equal(
    await page.locator("[data-extras]").getAttribute("aria-invalid"),
    "true",
  );
  assert.equal(await result.textContent(), "—");
  await page.locator("[data-reset]").click();
  await page.locator("[data-installed-rate]").fill("8.5");
  await page.locator("[data-add]").click();
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-secondary]").textContent(), "");
  await page.locator("[data-add]").click();
  await rows.nth(2).locator("[data-method]").selectOption("area-depth");
  assert.equal(
    await rows.nth(2).locator("[data-known-area]").isVisible(),
    true,
  );
  await rows.nth(2).locator("[data-remove]").click();
  await rows.nth(1).locator("[data-length]").fill("12");
  await rows.nth(1).locator("[data-width]").fill("10");
  await rows.nth(1).locator("[data-depth]").fill("4");
  assert.equal(await result.textContent(), "$2,040.00");
  await first("[data-remove]").click();
  assert.equal(await first("legend").textContent(), "Slab 1");
  assert.equal(await result.textContent(), "$1,020.00");
  await first("[data-quantity]").fill("1.5");
  assert.equal(await result.textContent(), "—");
  await page.locator("[data-reset]").click();
  for (let i = 1; i < 20; i++) await page.locator("[data-add]").click();
  assert.equal(await rows.count(), 20);
  assert.equal(await page.locator("[data-add]").isDisabled(), true);
  await rows.last().locator("[data-remove]").click();
  assert.equal(await page.locator("[data-add]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  assert.equal(await rows.count(), 1);
  assert.equal(
    await page.locator("[data-cost-mode]").inputValue(),
    "installed",
  );
  assert.equal(await page.locator("[data-installed-rate]").inputValue(), "");
  assert.equal(await page.locator("[data-tax-percent]").inputValue(), "0");
  assert.equal(
    await page.locator("[data-slab-supply]").inputValue(),
    "ready-mix",
  );
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (r: { url(): string }) => requests.push(r.url());
  page.on("request", record);
  await page.locator("[data-cost-mode]").selectOption("itemized");
  await page.locator("[data-material-rate]").fill("180");
  await page.locator("[data-slab-allowance]").fill("5");
  await page.locator("[data-labor-rate]").fill("4");
  await page.locator("[data-extras]").fill("120");
  await page.locator("[data-tax-percent]").fill("5");
  assert.equal(await result.textContent(), "$924.00");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await page.locator("[data-tax-percent]").blur();
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Slab cost overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Slab cost table clipped ${width}`,
    );
    if (width === 375 || width === 1440) {
      await page.screenshot({
        path: `/tmp/unitconverterbase-slab-cost-${width}.png`,
        fullPage: true,
      });
      await page
        .locator("[data-slab-cost]")
        .screenshot({
          path: `/tmp/unitconverterbase-slab-cost-form-${width}.png`,
        });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: entered quotes, installed/itemized modes, no double counting, ready-mix and bags, exact cents, units, known area, invalid/inactive fields, multiple slabs, copy, reset, local calculations and seven viewport widths.",
  );
} finally {
  await browser.close();
}
