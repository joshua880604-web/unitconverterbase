import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import {
  geometryConstructionTools as constructionTools,
  constructionUrl,
} from "../src/data/construction";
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
const areaUrl = "/construction/square-footage-calculator/";
const volumeUrl = "/construction/cubic-yard-calculator/";
const result = page.locator("[data-result]");
const rows = page.locator("[data-sections] [data-section]");
try {
  for (const tool of constructionTools) {
    await page.goto(base + constructionUrl(tool));
    assert.equal(await page.locator("h1").textContent(), tool.name);
    assert.equal(await page.locator("#examples .case-study").count(), 2);
    assert.equal(
      await page.locator(".instruction-list li").count(),
      tool.steps.length,
    );
    assert.equal(
      await page.locator("#formula .formula").count(),
      tool.formulas.length,
    );
    assert.equal(
      await page.locator("#reference-table tbody tr").count(),
      tool.table.length,
    );
    const schema = JSON.parse(
      (await page
        .locator('script[type="application/ld+json"]')
        .textContent()) ?? "{}",
    );
    assert.deepEqual(
      schema.mainEntity.map((faq: { name: string }) => faq.name),
      await page.locator("#faq summary").allTextContents(),
    );
    assert.equal(schema.mainEntity.length, tool.faqs.length);
  }
  await page.goto(base + areaUrl);
  assert.equal(await result.textContent(), "120");
  assert.equal(
    await page.locator("[data-secondary]").textContent(),
    "11.1484 m²",
  );
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "120 ft²\n11.1484 m²\nArea 1: Rectangle: 12 ft length × 10 ft width × quantity 1 = 120 ft². Values shown are rounded; the total uses the full inputs.",
  );
  assert.equal(await rows.first().locator("[data-remove]").isDisabled(), true);
  await page.locator("[data-add]").click();
  assert.equal(await rows.count(), 2);
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.equal(await result.textContent(), "—");
  assert.equal(
    await rows
      .nth(1)
      .locator("[data-shape]")
      .evaluate((node) => document.activeElement === node),
    true,
  );
  await rows.nth(1).locator("[data-length]").fill("6");
  await rows.nth(1).locator("[data-width]").fill("4");
  assert.equal(await result.textContent(), "144");
  await rows.first().locator("[data-remove]").click();
  assert.equal(await result.textContent(), "24");
  await rows.first().locator("[data-quantity]").fill("2");
  assert.equal(await result.textContent(), "48");
  await page.locator("[data-add]").click();
  await rows.nth(1).locator("[data-shape]").selectOption("triangle");
  assert.equal(
    await rows.nth(1).locator("[data-width-label]").textContent(),
    "Perpendicular height",
  );
  await rows.nth(1).locator("[data-length]").fill("6");
  await rows.nth(1).locator("[data-width]").fill("4");
  assert.equal(await result.textContent(), "60");
  await rows.nth(1).locator("[data-shape]").selectOption("circle");
  await rows.nth(1).locator("[data-diameter]").fill("2");
  assert.equal(await result.textContent(), "51.1416");
  await rows.nth(1).locator("[data-unit]").selectOption("inch");
  await rows.nth(1).locator("[data-diameter]").fill("24");
  assert.equal(await result.textContent(), "51.1416");
  await page.locator("[data-reset]").click();
  assert.equal(await rows.count(), 1);
  assert.equal(await result.textContent(), "120");
  await page.locator("[data-add]").click();
  await rows.nth(1).locator("[data-unit]").selectOption("m");
  await rows.nth(1).locator("[data-length]").fill("1");
  await rows.nth(1).locator("[data-width]").fill("1");
  assert.equal(await result.textContent(), "130.7639");
  await page.locator("[data-precision]").selectOption("2");
  assert.equal(await result.textContent(), "130.76");
  await rows.nth(1).locator("[data-quantity]").fill("1.5");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /whole number/,
  );
  await rows.nth(1).locator("[data-quantity]").fill("1");
  await rows.nth(1).locator("[data-length]").fill("-1");
  assert.equal(
    await rows.nth(1).locator("[data-length]").getAttribute("aria-invalid"),
    "true",
  );
  await rows.nth(1).locator("[data-length]").fill("0");
  assert.equal(await result.textContent(), "120");
  await page.locator("[data-reset]").click();
  assert.equal(await page.locator("[data-precision]").inputValue(), "4");
  for (let index = 1; index < 20; index++)
    await page.locator("[data-add]").click();
  assert.equal(await rows.count(), 20);
  assert.equal(await page.locator("[data-add]").isDisabled(), true);
  await rows.last().locator("[data-remove]").click();
  assert.equal(await rows.count(), 19);
  assert.equal(await page.locator("[data-add]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await rows.first().locator("[data-length]").fill("20");
  await page.locator("[data-precision]").selectOption("6");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await page.goto(base + volumeUrl);
  assert.equal(await result.textContent(), "1.4815");
  assert.equal(
    await page.locator("[data-secondary]").textContent(),
    "40 ft³ · 1.1327 m³",
  );
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "1.4815 yd³\n40 ft³\n1.1327 m³\nSection 1: 12 ft length × 10 ft width × 0.3333 ft depth × quantity 1 = 40 ft³ ÷ 27 = 1.4815 yd³. Values shown are rounded; the total uses the full inputs. No material allowance is added.",
  );
  await rows.first().locator("[data-method]").selectOption("area-depth");
  assert.equal(await result.textContent(), "1.4815");
  await rows.first().locator("[data-area]").fill("200");
  await rows.first().locator("[data-depth]").fill("3");
  assert.equal(await result.textContent(), "1.8519");
  await rows.first().locator("[data-area-unit]").selectOption("m2");
  await rows.first().locator("[data-area]").fill("1");
  await rows.first().locator("[data-depth-unit]").selectOption("cm");
  await rows.first().locator("[data-depth]").fill("10");
  assert.match(
    (await page.locator("[data-secondary]").textContent()) ?? "",
    /0.1 m³/,
  );
  await rows.first().locator("[data-depth]").fill("");
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await rows.first().locator("[data-depth]").fill("-1");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await rows.first().locator("[data-depth]").fill("0");
  assert.equal(await result.textContent(), "0");
  await page.locator("[data-reset]").click();
  await page.locator("[data-add]").click();
  await rows.nth(1).locator("[data-method]").selectOption("area-depth");
  await rows.nth(1).locator("[data-area]").fill("100");
  await rows.nth(1).locator("[data-depth]").fill("6");
  assert.equal(await result.textContent(), "3.3333");
  await rows.nth(1).locator("[data-quantity]").fill("2");
  assert.equal(await result.textContent(), "5.1852");
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  for (const tool of constructionTools) {
    const staticPage = await noJs.newPage();
    await staticPage.goto(base + constructionUrl(tool));
    assert.equal(
      await staticPage.locator("noscript .notice").isVisible(),
      true,
    );
    assert.equal(await staticPage.locator("#examples .case-study").count(), 2);
    assert.equal(
      await staticPage.locator("#reference-table tbody tr").count(),
      tool.table.length,
    );
    await staticPage.close();
  }
  await noJs.close();
  for (const tool of constructionTools) {
    await page.goto(base + constructionUrl(tool));
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width === 375 || width === 1440)
        await page.screenshot({
          path: `/tmp/unitconverterbase-${tool.slug}-${width}.png`,
          fullPage: true,
        });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: construction geometry interactions, mixed units, multiple sections, shapes, clipboard, reset, limits, no-JS content, and four screen widths.",
  );
} finally {
  await browser.close();
}
