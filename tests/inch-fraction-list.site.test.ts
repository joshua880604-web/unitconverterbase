import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { readCalculationFragment } from "../src/lib/calculation-share";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const path = "/length/inches-to-mm/";
const config = shareConfig(tools.find(tool => tool.slug === "inches-to-mm")!, toolContent["inches-to-mm"]);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage(); const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const list = page.locator("[data-list-input]"); const rows = page.locator("[data-list-rows] strong");
const mode = page.locator("[data-list-inch-fractions]"); const options = page.locator("[data-list-inch-options]");
const copy = page.locator("[data-list-copy]"); const status = page.locator("[data-list-status]");
const main = page.locator("[data-value]"); const precision = page.locator("[data-precision]");
const original = " 1/8 \n\n1 1/4\n½\n-1/3\n0.125";
try {
  await page.goto(base + path); await page.locator("[data-conversion-list] summary").click();
  assert.equal(await mode.isChecked(), false); await list.fill(original); assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 1.*plain number/); await main.fill("1/3"); await precision.selectOption("6");
  const requests: string[] = []; const watch = (r: {url():string}) => requests.push(r.url()); page.on("request", watch);
  await mode.check();
  assert.deepEqual(await rows.allTextContents(), ["3.175 mm", "31.75 mm", "12.7 mm", "-8.466667 mm", "3.175 mm"]);
  assert.equal(await main.inputValue(), "1/3"); assert.equal(await page.locator("[data-result]").innerText(), "8.466667");
  await copy.click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Inches (in)","Millimeters (mm)"\r\n"1/8","3.175"\r\n"1 1/4","31.75"\r\n"½","12.7"\r\n"-1/3","-8.466667"\r\n"0.125","3.175"');
  await precision.selectOption("0"); assert.deepEqual(await rows.allTextContents(), ["3 mm", "32 mm", "13 mm", "-8 mm", "3 mm"]);
  await page.locator("[data-swap]").click();
  assert.equal(await options.isVisible(), false); assert.equal(await mode.isChecked(), true);
  assert.equal(await list.inputValue(), " 3.175 \n\n31.75\n12.7\n-8.466666666666667\n3.175");
  await precision.selectOption("10"); await page.locator("[data-swap]").click();
  assert.equal(await list.inputValue(), original); assert.equal(await options.isVisible(), true); assert.equal(await main.inputValue(), "1/3");
  await page.locator("[data-calculation-share] > summary").click();
  const share = await page.locator("[data-share-url]").inputValue(); const state = readCalculationFragment(new URL(share).hash, config)!;
  assert.equal(state.value, "1/3"); assert.equal(Object.hasOwn(state, "list"), false);
  await mode.uncheck(); assert.equal(await rows.count(), 0); assert.equal(await copy.isDisabled(), true);
  assert.equal(await list.inputValue(), original); assert.equal(await main.inputValue(), "1/3");
  await mode.check();
  for (const bad of ["1/0", "1-1/4", "1/8 in", "1 ± .1", "1e-400", "<script>"]) {
    await list.fill(`1/8\n\n${bad}`); assert.equal(await rows.count(), 0); assert.equal(await copy.isDisabled(), true);
    assert.match(await status.innerText(), /Line 3/); assert.equal(await main.inputValue(), "1/3");
  }
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await list.inputValue(), "1/8\n\n<script>"); assert.equal(await copy.isDisabled(), true);
  await page.locator("[data-list-example]").click(); assert.equal(await list.inputValue(), "1/8\n1 1/4\n½\n1/3");
  await page.locator("[data-from]").selectOption("mm"); assert.equal(await options.isVisible(), false); assert.equal(await copy.isDisabled(), true);
  await page.locator("[data-from]").selectOption("inch"); assert.equal(await rows.count(), 4);
  await mode.uncheck(); await page.locator("[data-list-example]").click(); assert.equal(await list.inputValue(), "0.125\n0.25\n0.375\n1.25");
  await mode.check(); await list.fill("1/8\n½");
  await page.evaluate(String.raw`window.__listCopy=null;Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:text=>new Promise(resolve=>window.__listCopy={text,resolve})});`);
  await copy.click(); await list.fill("1/0"); const invalidStatus = await status.innerText();
  await page.evaluate("window.__listCopy.resolve()"); assert.equal(await status.innerText(), invalidStatus);
  await list.fill("1/8\n1 1/4\n½");
  assert.deepEqual(requests, []); page.off("request", watch);
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    for (const width of [280, 320, 375, 601, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1100 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme} ${width}`);
      for (const control of await page.locator("[data-list-inch-options] label, [data-list-example], [data-list-clear], [data-list-copy]").all()) { const box = await control.boundingBox(); assert.ok(box && box.height >= 44); }
      if (width === 375) await page.locator("[data-conversion-list]").screenshot({ path: `/tmp/ucb-inch-list-${theme}.png` });
    }
  }
  await page.goto(base + "/"); await page.goto(base + path + new URL(share).hash);
  assert.equal(await main.inputValue(), "1/3"); assert.equal(await mode.isChecked(), false); assert.equal(await list.inputValue(), "");
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + path);
  const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  assert.deepEqual(schema.mainEntity.map((entry: {name:string}) => entry.name), await page.locator("#faq summary").allTextContents());
  await page.goto(base + "/length/mm-to-inches/"); assert.equal(await options.isVisible(), false);
  await page.locator("[data-swap]").click(); await page.locator("[data-conversion-list] summary").click();
  assert.equal(await options.isVisible(), true); await mode.check(); await list.fill("1/8\n1 1/4");
  assert.deepEqual(await rows.allTextContents(), ["3.175 mm", "31.75 mm"]);
  for (const route of ["/length/inches-to-cm/", "/length/cm-to-inches/"]) {
    await page.goto(base + route); assert.equal(await options.count(), 0); await page.locator("[data-conversion-list] summary").click();
    await page.locator("[data-from]").selectOption("inch"); await list.fill("1/8"); assert.equal(await copy.isDisabled(), true);
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false }); const fallback = await nojs.newPage();
  await fallback.goto(base + path); await fallback.locator("[data-conversion-list] summary").click();
  assert.equal(await fallback.locator("[data-list-inch-fractions]").isDisabled(), true);
  assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
  assert.match(await fallback.locator("#inch-formats").innerText(), /enable Inch fractions/); await nojs.close();
  assert.deepEqual(errors, []);
  console.log("PASS: explicit fractional-list opt-in, exact mixed records/CSV, precision and raw swaps, line errors and main/share isolation, mode/source/sample changes, stale clipboard protection, unrelated decimal-list scope, no-JS/FAQ/canonical and Day/Night at seven widths.");
} finally { await browser.close(); }
