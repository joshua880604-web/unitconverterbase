import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const path = "/construction/gravel-calculator/";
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
const result = page.locator("[data-result]");
const audit = page.locator("[data-gravel-audit]");
const fields = page.locator("[data-gravel-equations] dd");
const row = page.locator("[data-sections] [data-section]").first();
try {
  await page.goto(base + path);
  await page.locator("[data-gravel-example]").first().waitFor();
  assert.equal(await page.locator("[data-gravel-example]").count(), 2);
  assert.match(
    await page.locator("#planning-guide").innerText(),
    /bulk density/,
  );
  assert.match(await page.locator("#planning-guide").innerText(), /1.20.*20%/);
  assert.match(
    await page.locator("#examples .case-result").nth(1).innerText(),
    /\$44.00 material only/,
  );
  assert.equal(await audit.getAttribute("hidden"), null);
  await audit.locator("summary").click();
  assert.match(await fields.last().innerText(), /Not entered/);
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.locator("[data-gravel-example]").nth(1).click();
  assert.equal(await page.locator("[data-material]").inputValue(), "pea");
  assert.equal(await page.locator("[data-price]").inputValue(), "50");
  assert.equal(await page.locator("[data-price-basis]").inputValue(), "tonne");
  assert.equal(await page.locator("[data-density]").inputValue(), "1600");
  assert.equal(await page.locator("[data-density-unit]").inputValue(), "kg-m3");
  assert.equal(await row.locator("[data-method]").inputValue(), "area-depth");
  assert.equal(await row.locator("[data-area-unit]").inputValue(), "m2");
  assert.equal(await row.locator("[data-depth-unit]").inputValue(), "cm");
  assert.deepEqual((await fields.allTextContents()).slice(0, 3), [
    "0.5 m³ before allowance",
    "0.5 m³ × 10% = 0.05 m³",
    "0.5 m³ × (1 + 10 ÷ 100) = 0.55 m³",
  ]);
  assert.match(
    await fields.nth(4).innerText(),
    /0.55 m³ × 1,600 kg\/m³ = 880 kg/,
  );
  assert.match(
    await fields.last().innerText(),
    /0.88 metric tonnes × 50 USD per metric tonne = \$44.00 USD/,
  );
  await page.locator("[data-copy]").click();
  let copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /Material: Pea gravel/);
  assert.match(copy, /Section 1: 10 m²; added depth 5 cm; quantity 1/);
  assert.match(copy, /50 USD per metric tonne/);
  assert.match(copy, /No automatic compaction factor/);
  await page.locator("[data-density-unit]").selectOption("lb-ft3");
  assert.match(
    await page.locator("[data-weight-details]").innerText(),
    /880 kg/,
  );
  await page.locator("[data-gravel-example]").nth(1).click();
  await page.locator("[data-density-unit]").selectOption("short-ton-yd3");
  assert.match(
    await page.locator("[data-weight-details]").innerText(),
    /880 kg/,
    "Example updates density conversion baseline",
  );
  await page.locator("[data-precision]").selectOption("0");
  assert.match(
    await page.locator("[data-material-cost]").innerText(),
    /\$44.00/,
  );
  await page.locator("[data-gravel-example]").first().click();
  assert.equal(await page.locator("[data-price]").inputValue(), "");
  assert.equal(await page.locator("[data-material]").inputValue(), "reference");
  assert.equal(await page.locator("[data-price-basis]").inputValue(), "yd3");
  assert.equal(await page.locator("[data-precision]").inputValue(), "4");
  assert.equal(await page.locator("[data-allowance]").inputValue(), "0");
  assert.equal(await result.innerText(), "2.4691");
  assert.match(await fields.last().innerText(), /Not entered/);
  await page.locator("[data-price]").fill("60");
  await page.locator("[data-price-basis]").selectOption("short-ton");
  assert.match(
    await fields.last().innerText(),
    /US short tons × 60 USD per US short ton/,
  );
  await page.locator("[data-copy]").click();
  copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /20 ft × 10 ft; added depth 4 in; quantity 1/);
  assert.match(copy, /USD per US short ton/);
  await page.locator("[data-price]").fill("0");
  assert.match(await fields.last().innerText(), /\$0.00/);
  await page.locator("[data-add]").click();
  assert.equal(await result.innerText(), "—");
  assert.equal(await audit.isVisible(), false);
  assert.equal(await fields.count(), 0);
  await page.locator("[data-gravel-example]").nth(1).click();
  assert.equal(await page.locator("[data-sections] [data-section]").count(), 1);
  await page.locator("[data-density]").fill("0");
  assert.equal(await audit.isVisible(), false);
  assert.equal(await fields.count(), 0);
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-gravel-example]").nth(1).click();
  assert.equal(
    await page.locator("[data-density]").getAttribute("aria-invalid"),
    null,
  );
  await row.locator("[data-quantity]").fill("2");
  assert.match(await fields.nth(4).innerText(), /1,760 kg/);
  await page.locator("[data-price]").fill("-1");
  assert.equal(await fields.count(), 0);
  await page.locator("[data-reset]").click();
  assert.equal(await result.innerText(), "1.4815");
  assert.equal(await page.locator("[data-price]").inputValue(), "");
  assert.equal(
    await page.locator("[data-price]").getAttribute("aria-invalid"),
    null,
  );
  assert.match(await fields.last().innerText(), /Not entered/);
  assert.equal(requests.length, 0);
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    await page.locator("[data-gravel-guide] summary").click();
    await page.locator("[data-gravel-example]").nth(1).click();
    if (!(await audit.evaluate((node) => (node as HTMLDetailsElement).open)))
      await audit.locator("summary").click();
    for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${theme} overflow at ${width}`,
      );
      assert.ok(
        await audit.evaluate((node) => node.scrollWidth <= node.clientWidth),
      );
      await page.evaluate(() => scrollTo(0, 0));
      if (width === 375 || width === 1440)
        await page.screenshot({
          path: `/tmp/unitconverterbase-gravel-guidance-${theme}-${width}.png`,
          fullPage: true,
        });
    }
  }
  const noJS = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 900 },
  });
  const fallback = await noJS.newPage();
  await fallback.goto(base + path);
  assert.match(
    await fallback.locator("#planning-guide").innerText(),
    /minimum loads/,
  );
  assert.match(
    await fallback.locator("#examples .case-result").nth(1).innerText(),
    /\$44.00/,
  );
  assert.equal(
    await fallback.locator("[data-gravel-example]").first().isDisabled(),
    true,
  );
  assert.equal(await fallback.locator("[data-gravel-audit]").isHidden(), true);
  await noJS.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: gravel measurement guide, same-page procurement content, validated example loads, quoted units, live calculation chain, copy, invalid-state clearing, reset, local calculations, no-JS examples and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
