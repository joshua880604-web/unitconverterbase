import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { tools } from "../src/data/tools";
import { constructionTools } from "../src/data/construction";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ viewport: { width: 320, height: 812 }, hasTouch: true });
const page = await context.newPage(); const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const routes = ["/", ...tools.map(tool => `/${tool.category}/${tool.slug}/`), ...constructionTools.map(tool => `/construction/${tool.slug}/`)];
async function checkLayout(touchTargets: boolean) {
  const issues = await page.evaluate(touchTargets => {
    const problems: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth) problems.push("page overflows viewport");
    for (const control of document.querySelectorAll<HTMLElement>(".converter button, .converter select")) {
      const rect = control.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const name = control.getAttribute("aria-label") || control.textContent?.trim().slice(0, 45) || control.tagName;
      if (touchTargets && (rect.width < 43.9 || rect.height < 43.9)) problems.push(`${name}: ${rect.width} × ${rect.height}`);
      // Horizontally scrollable category tabs intentionally expose more options by scrolling.
      if (!control.closest(".category-tabs") && (rect.left < -0.5 || rect.right > innerWidth + 0.5)) problems.push(`${name}: outside viewport`);
    }
    return problems;
  }, touchTargets);
  assert.deepEqual(issues, [], `${new URL(page.url()).pathname} at ${page.viewportSize()!.width}px`);
}
try {
  assert.equal(routes.length, 50);
  for (const route of routes) {
    await page.goto(base + route); await page.evaluate(() => document.fonts.ready);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).tap();
      await checkLayout(true);
    }
  }
  for (const route of ["/", "/length/cm-to-inches/", "/weight/lbs-to-kg/", "/construction/concrete-block-wall-calculator/", "/construction/concrete-slab-cost-calculator/"]) {
    await page.goto(base + route);
    for (const width of [280, 375, 600, 601, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 }); await checkLayout(width <= 600);
    }
  }
  await page.setViewportSize({ width: 375, height: 667 });
  for (const path of ["/", "/length/cm-to-inches/", "/length/cm-to-feet-and-inches/", "/weight/pounds-to-grams/"]) {
    await page.goto(base + path);
    const result = await page.locator("[data-result]").boundingBox();
    assert.ok(result && result.y + result.height <= 667, `First-screen result on ${path}`);
  }
  for (const tool of constructionTools) {
    await page.goto(base + "/construction/" + tool.slug + "/");
    const link = page.locator("[data-estimate-link]");
    const box = await link.boundingBox();
    assert.ok(box && box.y + box.height <= 667 && box.height >= 44, tool.slug);
    const mainValue = await page.locator("[data-result]").innerText();
    if (mainValue !== "—") assert.ok((await link.innerText()).includes(mainValue), tool.slug);
  }
  await page.goto(base + "/construction/concrete-slab-calculator/");
  const summary = page.locator("[data-estimate-link]");
  const length = page.locator("[data-length]").first();
  await length.fill("10");
  assert.equal(await summary.locator("strong").innerText(), "1.2346 yd³");
  await summary.tap();
  assert.ok(await page.locator(".result-box").evaluate(el => document.activeElement === el));
  await length.fill("");
  assert.equal(await summary.locator("strong").innerText(), "Check inputs");
  await page.setViewportSize({ width: 768, height: 1000 });
  assert.ok(await summary.isHidden());
  await page.setViewportSize({ width: 375, height: 1000 });
  await page.goto(base + "/length/cm-to-inches/");
  await page.evaluate("Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { window.copied = text; } } });");
  await page.locator("[data-value]").fill("25.4");
  await page.locator("[data-precision]").selectOption("2");
  assert.equal(await page.locator("[data-result]").innerText(), "10");
  await page.locator("[data-value]").fill("1");
  assert.equal(await page.locator("[data-result]").innerText(), "0.39");
  await page.locator("[data-copy]").tap();
  assert.match(await page.evaluate("window.copied") as string, /0\.39/);
  await page.locator("[data-swap]").tap();
  assert.equal(await page.locator("[data-result]").innerText(), "1");
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).tap();
    await page.locator(".converter").screenshot({ path: `/tmp/ucb-mobile-controls-${theme}.png` });
  }
  await page.goto(base + "/construction/concrete-slab-calculator/");
  await page.locator("[data-add]").tap();
  assert.equal(await page.locator("[data-remove]:visible").count(), 2);
  await page.locator("[data-reset]").tap();
  assert.equal(await page.locator("[data-remove]:visible").count(), 1);
  assert.deepEqual(errors, []);
  console.log("PASS: home and all 49 tools have 44px mobile calculator buttons/menus in Day and Night; 280–1440px representative layouts fit; touch copy/swap/add/reset and precision selection remain functional.");
} finally { await browser.close(); }
