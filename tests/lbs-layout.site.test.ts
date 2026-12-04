import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], viewport: { width: 375, height: 812 } });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const main = page.locator("[data-value]");
const copy = page.getByRole("button", { name: "Copy result", exact: true });
const copyLabel = page.locator("[data-copy-label]");
const status = page.locator("[data-status]");
try {
  await page.goto(base + "/weight/lbs-to-kg/");
  assert.equal(await page.title(), "Lbs to Kg Converter (Pounds to Kilograms) | Unit Converter Base");
  assert.match(await page.locator('meta[name="description"]').getAttribute("content") ?? "", /Includes a formula and conversion table/);
  assert.equal(await page.locator(".input-tips").getAttribute("open"), null);
  assert.equal(await page.locator("[data-pound-mode-note]").isVisible(), false);
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    for (const mode of ["decimal", "compound"]) {
      await page.locator(`[data-pound-mode][value="${mode}"]`).check();
      if (mode === "compound") {
        await page.locator("[data-whole-pounds]").fill("10");
        await page.locator("[data-extra-ounces]").fill("8");
      }
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: width <= 375 ? 812 : 900 });
        await page.evaluate(() => scrollTo(0, 0));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme} ${mode} ${width}`);
        const box = await page.locator(".result-box").boundingBox();
        const button = await copy.boundingBox();
        assert.ok(button && button.height >= 44, "Copy touch target is at least 44 px");
        if (width <= 375) {
          assert.ok(box && box.y < 650, `${theme} ${mode} ${width}: result appears earlier`);
          assert.ok(button.y + button.height <= 812, `${theme} ${mode} ${width}: copy is visible without scrolling`);
        }
        assert.ok(await page.locator(".quick-values").evaluate(element => Boolean(element.compareDocumentPosition(document.querySelector(".result-box")!) & Node.DOCUMENT_POSITION_PRECEDING)), "Quick values follow results in DOM order");
        if (width === 375) await page.screenshot({ path: `/tmp/unitconverterbase-lbs-layout-${theme}-${mode}.png` });
      }
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator('[data-pound-mode][value="decimal"]').check();
  await main.fill("100");
  await copy.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "45.3592 kg");
  assert.equal(await copyLabel.innerText(), "Copied ✓");
  assert.equal(await copy.getAttribute("data-copy-state"), "copied");
  assert.equal(await status.innerText(), "Result copied to clipboard");
  await main.fill("150");
  assert.equal(await copyLabel.innerText(), "Copy result");
  assert.equal(await copy.getAttribute("data-copy-state"), null);
  await page.locator(".input-tips summary").click();
  assert.match(await page.locator("#value-hint").innerText(), /10 lb 8 oz/);
  await page.locator("[data-from]").selectOption("kg");
  assert.equal(await page.locator("[data-pound-mode-note]").isVisible(), true);
  assert.equal(await page.locator('[data-pound-mode][value="compound"]').isDisabled(), true);
  await page.locator('[data-quick-value="150"]').click();
  assert.equal(await page.locator("[data-pound-mode-note]").isVisible(), false);

  await page.evaluate(String.raw`window.__savedCopy=navigator.clipboard.writeText.bind(navigator.clipboard);Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{throw new Error('blocked')}});`);
  await copy.click();
  assert.equal(await copyLabel.innerText(), "Copy failed");
  assert.equal(await copy.getAttribute("data-copy-state"), "failed");
  assert.match(await status.innerText(), /Select the result to copy it manually/);
  await main.fill("100");
  assert.equal(await copyLabel.innerText(), "Copy result");

  await page.evaluate(String.raw`window.__pendingCopies=[];Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:text=>new Promise((resolve,reject)=>window.__pendingCopies.push({text,resolve,reject}))});`);
  await copy.click();
  assert.equal(await page.evaluate("window.__pendingCopies[0].text"), "45.3592 kg");
  await main.fill("12");
  await page.evaluate("window.__pendingCopies[0].resolve()");
  assert.equal(await copyLabel.innerText(), "Copy result", "Old copy completion cannot mark a new result copied");
  assert.equal(await status.innerText(), "Results update as you type");
  await copy.click();
  await copy.click();
  await page.evaluate("window.__pendingCopies[2].reject(new Error('blocked'))");
  assert.equal(await copyLabel.innerText(), "Copy failed");
  await page.evaluate("window.__pendingCopies[1].resolve()");
  assert.equal(await copyLabel.innerText(), "Copy failed", "An older request cannot replace the latest copy outcome");
  await page.evaluate(String.raw`Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:window.__savedCopy});`);
  await copy.focus();
  await copy.press("Enter");
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "5.4431 kg");
  assert.equal(await copyLabel.innerText(), "Copied ✓");
  await main.fill("");
  assert.equal(await copy.isDisabled(), true);
  assert.equal(await copyLabel.innerText(), "Copy result");

  const fallbackContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
  const fallback = await fallbackContext.newPage();
  await fallback.goto(base + "/weight/lbs-to-kg/");
  assert.equal(await fallback.locator("[data-copy]").isDisabled(), true);
  await fallback.locator(".input-tips summary").click();
  assert.match(await fallback.locator("#value-hint").innerText(), /decimal pounds/);
  assert.equal(await fallback.locator("#conversion-table tbody tr").count(), 17);
  await fallbackContext.close();
  await page.goto(base + "/length/cm-to-inches/");
  assert.equal(await page.locator(".pound-converter").count(), 0);
  assert.ok(await page.locator(".quick-values").evaluate(element => Boolean(element.compareDocumentPosition(document.querySelector(".result-box")!) & Node.DOCUMENT_POSITION_FOLLOWING)), "Other converter quick values keep their existing position");
  assert.deepEqual(errors, []);
  console.log("PASS: first-screen pound results and 44px copy targets, source modes and DOM order, seven widths in Day/Night, copy success/failure/reset, stale and concurrent clipboard requests, keyboard copy, no-JS and unchanged other-converter layout.");
} finally {
  await browser.close();
}
