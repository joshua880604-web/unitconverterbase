import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { calculationFragment, readCalculationFragment } from "../src/lib/calculation-share";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const path = "/weight/kg-to-lbs/";
const config = shareConfig(tools.find(tool => tool.slug === "kg-to-lbs")!, toolContent["kg-to-lbs"]);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage(); const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const main = page.locator("[data-value]"); const result = page.locator("[data-result]");
const precision = page.locator("[data-precision]"); const copy = page.locator("[data-copy]");
const mixed = page.locator('[data-pound-result-mode][value="compound"]');
const decimal = page.locator('[data-pound-result-mode][value="decimal"]');
const from = page.locator("[data-from]"); const to = page.locator("[data-to]");
const guide = page.locator("#pounds-ounces-result");
try {
  await page.goto(base + path);
  assert.equal(await decimal.isChecked(), true); assert.equal(await result.innerText(), "2.2046");
  assert.equal(await page.locator("[data-pound-mode]").count(), 0);
  assert.match(await guide.locator("h2").innerText(), /kilograms/); assert.match(await guide.locator(".formula").innerText(), /kg ÷ 0\.45359237/);
  await precision.selectOption("6"); await mixed.check(); assert.equal(await result.innerText(), "2 lb 3.273962 oz");
  await copy.click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "2 lb 3.273962 oz");
  await page.locator("[data-conversion-list] summary").click(); const list = page.locator("[data-list-input]");
  await list.fill("1\n0.9071"); const rows = page.locator("[data-list-rows] strong");
  assert.deepEqual(await rows.allTextContents(), ["2.204623 lb", "1.999813 lb"]);
  await page.locator("[data-list-copy]").click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Kilograms (kg)","Pounds (lb)"\r\n"1","2.204623"\r\n"0.9071","1.999813"');
  const requests: string[] = []; const record = (request: {url():string}) => requests.push(request.url()); page.on("request", record);
  for (const [value, expected] of [["0", "0 lb 0 oz"], ["0.45359237", "1 lb 0 oz"], ["3.5", "7 lb 11.458867 oz"], ["4.762719885", "10 lb 8 oz"]]) {
    await main.fill(value); assert.equal(await result.innerText(), expected);
  }
  await main.fill("1e-100"); assert.match(await result.innerText(), /^0 lb .*e-99 oz$/);
  for (const value of ["-1", "1e20"]) {
    await main.fill(value); assert.equal(await result.innerText(), "—"); assert.equal(await copy.isDisabled(), true);
    assert.equal(await page.locator("[data-list-copy]").isEnabled(), true);
    await decimal.check(); assert.notEqual(await result.innerText(), "—"); await mixed.check();
  }
  await main.fill("1"); await to.selectOption("oz"); assert.equal(await page.locator("[data-pound-result-modes]").isVisible(), false);
  await to.selectOption("lb"); assert.equal(await decimal.isChecked(), true);
  const fixedGuide = await guide.innerText();
  for (const [value, expected] of [["1", "2 lb 3.273962 oz"], ["3.5", "7 lb 11.458867 oz"], ["4.762719885", "10 lb 8 oz"]]) {
    await from.selectOption("oz"); await to.selectOption("g"); await main.fill("");
    const button = guide.locator(`[data-case-value="${value}"]`); await button.focus(); await page.keyboard.press("Enter");
    assert.equal(await from.inputValue(), "kg"); assert.equal(await to.inputValue(), "lb"); assert.equal(await mixed.isChecked(), true);
    assert.equal(await precision.inputValue(), "6"); assert.equal(await main.inputValue(), value); assert.equal(await result.innerText(), expected);
    assert.equal(await main.evaluate(element => element === document.activeElement), true); assert.equal(await list.inputValue(), "1\n0.9071");
  }
  await guide.locator("[data-kg-carry]").click(); assert.equal(await main.inputValue(), "0.9071"); assert.equal(await precision.inputValue(), "2");
  assert.equal(await result.innerText(), "2 lb 0 oz"); assert.deepEqual(await rows.allTextContents(), ["2.2 lb", "2 lb"]);
  assert.equal(await list.inputValue(), "1\n0.9071"); assert.match(await guide.innerText(), /0\.90718474 kg/); assert.match(await guide.innerText(), /0\.08474 g/);
  await copy.click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "2 lb 0 oz");
  await page.locator("[data-calculation-share] > summary").click();
  const link = await page.locator("[data-share-url]").inputValue(); const state = readCalculationFragment(new URL(link).hash, config)!;
  assert.equal(state.value, "0.9071"); assert.equal(state.out, "pounds"); assert.equal(state.p, 2);
  await page.locator("[data-share-copy]").click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), link);
  await page.locator("[data-swap]").click(); assert.ok(Math.abs(Number(await main.inputValue()) - 1.9998131802790244) < 1e-14);
  assert.equal(await result.innerText(), "0.91"); assert.equal(await to.inputValue(), "kg");
  await page.locator("[data-swap]").click(); assert.equal(await main.inputValue(), "0.9071"); assert.equal(await decimal.isChecked(), true);
  await guide.locator("[data-kg-carry]").click(); await precision.selectOption("6"); assert.equal(await result.innerText(), "1 lb 15.997011 oz");
  await page.locator('[data-quick-value="23"]').click(); assert.equal(await result.innerText(), "50 lb 11.301125 oz");
  assert.equal(await guide.innerText(), fixedGuide);
  assert.deepEqual(requests, []); page.off("request", record);

  await page.goto(base + "/"); await page.goto(base + path + calculationFragment(state, config));
  assert.equal(await main.inputValue(), "0.9071"); assert.equal(await mixed.isChecked(), true); assert.equal(await result.innerText(), "2 lb 0 oz");
  assert.equal(new URL(page.url()).hash, "");
  await page.goto(base + path + "#ucb=" + encodeURIComponent(JSON.stringify({ ...state, value: "-1" })));
  assert.equal(await main.inputValue(), "0.9071"); assert.match(await page.locator("[data-status]").innerText(), /Current settings were kept/);
  await page.evaluate(String.raw`window.__resolveKgCopy=null;Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:()=>new Promise(resolve=>window.__resolveKgCopy=resolve)});`);
  await copy.click(); await precision.selectOption("6"); await page.evaluate("window.__resolveKgCopy()");
  assert.equal(await page.locator("[data-copy-label]").innerText(), "Copy result");
  await page.evaluate(String.raw`Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{throw new Error('blocked')}});`);
  await copy.click(); assert.match(await page.locator("[data-status]").innerText(), /Copy unavailable/);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + path);
  const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  assert.deepEqual(schema.mainEntity.map((item: {name:string}) => item.name), await page.locator("#faq summary").allTextContents());
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    for (const width of [280, 320, 375, 601, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1100 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme} ${width}`);
      for (const target of await page.locator('#pounds-ounces-result button, [data-copy]').all()) { const box = await target.boundingBox(); assert.ok(box && box.height >= 44); }
      if (width === 375) { await page.locator("[data-converter]").scrollIntoViewIfNeeded(); await page.screenshot({ path: `/tmp/ucb-kg-compound-${theme}.png` }); }
    }
  }
  await guide.locator('a[href="/weight/lbs-to-kg/#pounds-ounces"]').click(); await page.waitForURL("**/weight/lbs-to-kg/#pounds-ounces");
  assert.equal(await page.locator("#pounds-ounces").count(), 1); assert.equal(await page.locator("[data-pound-result-modes]").count(), 0);
  await page.goto(base + "/weight/grams-to-pounds/"); assert.match(await guide.locator("h2").innerText(), /grams/); assert.match(await guide.locator(".formula").innerText(), /g ÷ 453\.59237/);
  assert.equal(await page.locator("[data-kg-carry]").count(), 0); await guide.locator('[data-case-value="500"]').click(); assert.equal(await result.innerText(), "1 lb 1.637 oz");
  await page.goto(base + "/"); for (const query of ["kg to lbs and oz", "kg to pounds and ounces"]) { await page.getByRole("searchbox").fill(query); assert.equal(await page.locator(".search-results a").first().getAttribute("href"), path); }
  const nojs = await browser.newContext({ javaScriptEnabled: false }); const fallback = await nojs.newPage(); await fallback.goto(base + path);
  assert.equal(await fallback.locator('[data-pound-result-mode][value="compound"]').isDisabled(), true);
  assert.equal(await fallback.locator("[data-copy]").isDisabled(), true); assert.equal(await fallback.locator('#pounds-ounces-result [data-reference-value]:enabled').count(), 0);
  assert.match(await fallback.locator("#pounds-ounces-result").innerText(), /2 lb 3\.273962 oz/); assert.match(await fallback.locator("#pounds-ounces-result").innerText(), /0\.08474 g/);
  await nojs.close(); assert.deepEqual(errors, []);
  console.log("PASS: kilogram compound result/copy, decimal CSV isolation, exact records and rounding carry, explicit example precision, full-value swaps/shares, malformed shared range, mode reset, stale/failed copy, guide source parameterization, reverse links, aliases/FAQ/canonical, local execution, no-JS and Day/Night across seven widths.");
} finally { await browser.close(); }
