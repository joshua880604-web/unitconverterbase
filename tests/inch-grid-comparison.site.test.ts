import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { readCalculationFragment } from "../src/lib/calculation-share";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const path = "/length/mm-to-inches/";
const config = shareConfig(tools.find(tool => tool.slug === "mm-to-inches")!, toolContent["mm-to-inches"]);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage(); const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const main = page.locator("[data-value]"); const result = page.locator("[data-result]");
const comparison = page.locator("[data-inch-grid-comparison]");
const choices = comparison.locator("[data-inch-grid-choice]");
const labels = comparison.locator("[data-inch-grid-result]");
const differences = comparison.locator("[data-inch-grid-difference]");
const grid = page.locator("[data-inch-denominator]"); const precision = page.locator("[data-precision]");
try {
  await page.goto(base + path); assert.equal(await comparison.getAttribute("open"), null);
  await comparison.locator("summary").click(); await main.fill("6");
  assert.deepEqual(await labels.allTextContents(), ["≈ 1/4 in", "≈ 1/4 in", "≈ 15/64 in"]);
  assert.deepEqual(await differences.allTextContents(), ["+0.35 mm", "+0.35 mm", "-0.046875 mm"]);
  assert.equal(await comparison.locator('[aria-pressed="true"]').count(), 0, "Decimal output has no selected grid");
  await page.locator("[data-conversion-list] summary").click(); const list = page.locator("[data-list-input]");
  await list.fill("6\n1/4"); await precision.selectOption("0");
  const requests: string[] = []; const watch = (r: {url():string}) => requests.push(r.url()); page.on("request", watch);
  for (const [step, answer] of [["16", "≈ 1/4 in"], ["32", "≈ 1/4 in"], ["64", "≈ 15/64 in"]]) {
    const button = comparison.locator(`[data-inch-grid-choice="${step}"]`); await button.focus(); await page.keyboard.press("Enter");
    assert.equal(await result.innerText(), answer); assert.equal(await grid.inputValue(), step);
    assert.equal(await button.getAttribute("aria-pressed"), "true"); assert.equal(await comparison.locator('[aria-pressed="true"]').count(), 1);
    assert.equal(await button.evaluate(element => element === document.activeElement), true);
    assert.equal(await main.inputValue(), "6"); assert.equal(await precision.inputValue(), "0");
    assert.equal(await list.inputValue(), "6\n1/4"); assert.equal(await page.locator("[data-list-copy]").isDisabled(), true);
  }
  await page.locator("[data-copy]").click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "≈ 15/64 in (nearest 1/64 in)");
  await page.locator("[data-calculation-share] > summary").click();
  const link = await page.locator("[data-share-url]").inputValue(); const state = readCalculationFragment(new URL(link).hash, config)!;
  assert.equal(state.value, "6"); assert.equal(state.d, 64); assert.equal(state.out, "inch-fraction");
  await main.fill("25.4"); assert.deepEqual(await labels.allTextContents(), ["1 in", "1 in", "1 in"]);
  assert.deepEqual(await differences.allTextContents(), ["0 mm (exact)", "0 mm (exact)", "0 mm (exact)"]);
  await main.fill("-6"); assert.deepEqual(await labels.allTextContents(), ["≈ -1/4 in", "≈ -1/4 in", "≈ -15/64 in"]);
  assert.deepEqual(await differences.allTextContents(), ["-0.35 mm", "-0.35 mm", "+0.046875 mm"]);
  await main.fill("0.01"); assert.deepEqual(await labels.allTextContents(), ["≈ 0 in", "≈ 0 in", "≈ 0 in"]);
  assert.deepEqual(await differences.allTextContents(), ["-0.01 mm", "-0.01 mm", "-0.01 mm"]);
  for (const invalid of ["", "1/4", "3e-323", "1e-400", "<script>"]) {
    await main.fill(invalid); assert.deepEqual(await labels.allTextContents(), ["—", "—", "—"]);
    assert.deepEqual(await differences.allTextContents(), ["—", "—", "—"]);
    assert.equal(await comparison.locator("button:enabled").count(), 0);
    assert.equal(await comparison.locator("[data-inch-grid-input]").innerText(), "");
  }
  // A coarse grid can remain available when a finer grid exceeds safe tick counts.
  await main.fill("5e15"); assert.equal(await comparison.locator('[data-inch-grid-choice="16"]').isEnabled(), true);
  assert.equal(await comparison.locator('[data-inch-grid-choice="64"]').isDisabled(), true);
  assert.match(await comparison.locator("[data-inch-grid-status]").innerText(), /Some steps/);
  await comparison.locator('[data-inch-grid-choice="16"]').click(); assert.notEqual(await result.innerText(), "—");
  await page.locator("[data-to]").selectOption("cm"); assert.equal(await comparison.isVisible(), false);
  assert.deepEqual(await labels.allTextContents(), ["—", "—", "—"]);
  await page.locator("[data-to]").selectOption("inch"); await main.fill("6"); await precision.selectOption("6");
  await list.fill("6\n8"); await comparison.locator('[data-inch-grid-choice="64"]').click();
  assert.deepEqual(await page.locator("[data-list-rows] strong").allTextContents(), ["0.23622 in", "0.314961 in"]);
  await page.locator("[data-list-copy]").click(); assert.match(await page.evaluate(() => navigator.clipboard.readText()), /"6","0\.23622"/);
  assert.deepEqual(requests, []); page.off("request", watch);
  await page.goto(base + "/"); await page.goto(base + path + new URL(link).hash);
  await comparison.locator("summary").click(); assert.equal(await main.inputValue(), "6");
  assert.equal(await comparison.locator('[data-inch-grid-choice="64"]').getAttribute("aria-pressed"), "true");
  assert.equal(await result.innerText(), "≈ 15/64 in");
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    for (const width of [280, 320, 375, 601, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1100 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme} ${width}`);
      for (const button of await choices.all()) { const box = await button.boundingBox(); assert.ok(box && box.height >= 44); }
      if (width === 375) await comparison.screenshot({ path: `/tmp/ucb-inch-grid-${theme}.png` });
    }
  }
  await page.goto(base + "/length/inches-to-mm/"); assert.equal(await comparison.isVisible(), false);
  assert.equal(await main.getAttribute("inputmode"), "text"); await main.fill("1/3");
  await page.locator("[data-swap]").click(); assert.equal(await comparison.isVisible(), true);
  assert.equal(await main.getAttribute("inputmode"), "decimal"); await comparison.locator("summary").click();
  await comparison.locator('[data-inch-grid-choice="16"]').click();
  assert.equal(await result.innerText(), "≈ 5/16 in");
  await page.locator("[data-swap]").click(); assert.equal(await main.inputValue(), "1/3", "Display selection must retain exact original fraction swap memory");
  assert.equal(await comparison.isVisible(), false); assert.equal(await main.getAttribute("inputmode"), "text");
  const nojs = await browser.newContext({ javaScriptEnabled: false }); const fallback = await nojs.newPage();
  await fallback.goto(base + path); await fallback.locator("[data-inch-grid-comparison] summary").click();
  assert.equal(await fallback.locator("[data-inch-grid-choice]:enabled").count(), 0);
  assert.match(await fallback.locator("[data-inch-grid-status]").innerText(), /Enable JavaScript/);
  assert.equal(await fallback.locator("#inch-formats table tbody tr").count(), 4); await nojs.close();
  for (const route of ["/length/cm-to-inches/", "/embed/length/cm-to-inches/"]) {
    await page.goto(base + route); assert.equal(await comparison.count(), 0);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: live three-grid comparison, signed/exact/near-zero errors, stale clearing and underflow guards, partial grid limits and recovery, keyboard selection and focus, list/precision isolation, copy/share restore, original fraction swap memory, mobile input modes, no-JS and Day/Night at seven widths.");
} finally { await browser.close(); }
