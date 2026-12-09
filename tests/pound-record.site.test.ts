import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { calculationFragment, readCalculationFragment } from "../src/lib/calculation-share";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const path = "/weight/lbs-to-kg/";
const config = shareConfig(tools.find(tool => tool.slug === "lbs-to-kg")!, toolContent["lbs-to-kg"]);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage(); const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const record = page.locator("[data-pound-record-input]"); const load = page.locator("[data-pound-record-load]");
const status = page.locator("[data-pound-record-status]"); const result = page.locator("[data-result]");
const pounds = page.locator("[data-whole-pounds]"); const ounces = page.locator("[data-extra-ounces]");
const precision = page.locator("[data-precision]"); const main = page.locator("[data-value]");
try {
  await page.goto(base + path);
  assert.equal(await page.locator("[data-pound-record]").getAttribute("open"), null);
  assert.equal(await page.locator('[data-pound-mode][value="decimal"]').isChecked(), true);
  await page.locator("[data-pound-record] summary").click();
  await page.locator("[data-conversion-list] summary").click(); const list = page.locator("[data-list-input]");
  await precision.selectOption("10"); await list.fill("10.5\n7.8125");
  const requests: string[] = []; const watch = (r: {url():string}) => requests.push(r.url()); page.on("request", watch);
  await page.locator("[data-from]").selectOption("g"); await page.locator("[data-to]").selectOption("oz"); await main.fill("");
  await record.fill("7 lb 13 oz"); await record.press("Enter");
  assert.equal(await page.locator("[data-from]").inputValue(), "lb"); assert.equal(await page.locator("[data-to]").inputValue(), "kg");
  assert.equal(await page.locator('[data-pound-mode][value="compound"]').isChecked(), true);
  assert.equal(await pounds.inputValue(), "7"); assert.equal(await ounces.inputValue(), "13");
  assert.equal(await result.innerText(), "3.5436903906"); assert.match(await page.locator("[data-equation]").innerText(), /7 lb \+ 13 oz = 7\.8125 lb/);
  assert.equal(await pounds.evaluate(element => element === document.activeElement), true); assert.match(await status.innerText(), /Loaded 7 lb \+ 13 oz/);
  assert.equal(await list.inputValue(), "10.5\n7.8125"); assert.deepEqual(await page.locator("[data-list-rows] strong").allTextContents(), ["4.762719885 kg", "3.5436903906 kg"]);
  await page.locator("[data-copy]").click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "3.5436903906 kg");
  await page.locator("[data-list-copy]").click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Pounds (lb)","Kilograms (kg)"\r\n"10.5","4.762719885"\r\n"7.8125","3.5436903906"');
  await page.locator("[data-calculation-share] > summary").click();
  const url = await page.locator("[data-share-url]").inputValue(); const state = readCalculationFragment(new URL(url).hash, config)!;
  assert.equal(state.mode, "pounds"); assert.equal(state.whole, "7"); assert.equal(state.part, "13");
  assert.equal(Object.hasOwn(state, "value"), false); assert.doesNotMatch(decodeURIComponent(new URL(url).hash), /3\.54369/);
  const before = { result: await result.innerText(), list: await list.inputValue(), pounds: await pounds.inputValue(), ounces: await ounces.inputValue() };
  for (const invalid of ["", "7.13", "7.5 lb 13 oz", "7 lb -1 oz", "7 lb 13 oz to kg", "8. oz", "1 lb 0.00000000000000001 oz", "<img src=x>"]) {
    await record.fill(invalid); await load.click();
    assert.match(await status.innerText(), /Record not loaded; current calculation kept/); assert.equal(await record.getAttribute("aria-invalid"), "true");
    assert.deepEqual({ result: await result.innerText(), list: await list.inputValue(), pounds: await pounds.inputValue(), ounces: await ounces.inputValue() }, before);
    assert.equal(await page.locator("[data-copy]").isEnabled(), true); assert.equal(await page.locator("[data-share-url]").inputValue(), url);
  }
  for (const [text, whole, part, answer] of [["7lbs13oz", "7", "13", "3.5436903906"], ["8.5 oz", "0", "8.5", "0.2409709466"], ["0 lb .5 oz", "0", ".5", "0.0141747616"], ["7 pounds", "7", "0", "3.17514659"], ["1 lb 24 ounces", "1", "24", "1.133980925"]]) {
    await record.fill(text); await load.click(); assert.equal(await record.getAttribute("aria-invalid"), null);
    assert.equal(await pounds.inputValue(), whole); assert.equal(await ounces.inputValue(), part); assert.equal(await result.innerText(), answer);
  }
  await pounds.fill("2"); assert.equal(await status.innerText(), "");
  await list.fill("10.5\n7 lb 13 oz"); assert.equal(await page.locator("[data-list-copy]").isDisabled(), true);
  await record.fill("7 lb 13 oz"); await load.click(); assert.equal(await list.inputValue(), "10.5\n7 lb 13 oz"); assert.equal(await page.locator("[data-list-copy]").isDisabled(), true);
  await precision.selectOption("0"); assert.equal(await result.innerText(), "4");
  await page.locator("[data-swap]").click(); assert.ok(Math.abs(Number(await main.inputValue()) - 3.543690390625) < 1e-14);
  await page.locator("[data-swap]").click(); assert.equal(await main.inputValue(), "7.8125");
  await precision.selectOption("6");
  for (const [whole, part, answer] of [["7", "13", "3.54369"], ["0", "8.5", "0.240971"], ["1", "24", "1.133981"]]) {
    await page.locator("[data-from]").selectOption("kg"); await page.locator("[data-to]").selectOption("lb");
    const button = page.locator(`[data-pound-record-example][data-case-pounds="${whole}"][data-case-ounces="${part}"]`);
    await button.focus(); await page.keyboard.press("Enter");
    assert.equal(await pounds.inputValue(), whole); assert.equal(await ounces.inputValue(), part); assert.equal(await result.innerText(), answer);
    assert.equal(await precision.inputValue(), "6"); assert.equal(await list.inputValue(), "10.5\n7 lb 13 oz");
  }
  assert.deepEqual(requests, []); page.off("request", watch);
  await page.goto(base + "/"); await page.goto(base + path + calculationFragment(state, config));
  assert.equal(await pounds.inputValue(), "7"); assert.equal(await ounces.inputValue(), "13"); assert.equal(await result.innerText(), "3.5436903906");
  await page.goto(base + config.embedPath! + calculationFragment(state, config));
  assert.equal(await page.locator("[data-pound-record]").count(), 0); assert.equal(await pounds.inputValue(), "7"); assert.equal(await ounces.inputValue(), "13"); assert.equal(await result.innerText(), "3.5436903906");
  await page.goto(base + path); await page.locator("[data-pound-record] summary").click(); await record.fill("7 lb 13 oz"); await load.click();
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + path);
  const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  assert.deepEqual(schema.mainEntity.map((x: {name:string}) => x.name), await page.locator("#faq summary").allTextContents());
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    for (const width of [280, 320, 375, 601, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1100 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme} ${width}`);
      for (const target of await page.locator('[data-pound-record] summary, [data-pound-record-input], [data-pound-record-load], [data-pound-record-example]').all()) { const box = await target.boundingBox(); assert.ok(box && box.height >= 44); }
      if (width === 375) { await page.locator("[data-pound-record]").scrollIntoViewIfNeeded(); await page.screenshot({ path: `/tmp/ucb-pound-record-${theme}.png` }); }
    }
  }
  await page.goto(base + "/weight/pounds-to-grams/"); assert.equal(await page.locator("[data-pound-record]").count(), 0); assert.equal(await page.locator("[data-pound-record-example]").count(), 0);
  await page.goto(base + "/"); for (const query of ["7 lbs 13 oz to kg", "7 lb 13 oz to kg"]) { await page.getByRole("searchbox").fill(query); assert.equal(await page.locator(".search-results a").first().getAttribute("href"), path); }
  const nojs = await browser.newContext({ javaScriptEnabled: false }); const fallback = await nojs.newPage(); await fallback.goto(base + path);
  assert.equal(await fallback.locator("[data-pound-record-load]").isDisabled(), true); assert.equal(await fallback.locator('[data-pound-record-example]:enabled').count(), 0);
  assert.match(await fallback.locator("#pounds-ounces").innerText(), /3\.543690391/); await nojs.close();
  assert.deepEqual(errors, []);
  console.log("PASS: explicit record loading and Enter, label variants/single parts/decimal and excess ounces, atomic invalid loads, source and focus restoration, original shares/embed and swaps, independent decimal CSV, fixed records/FAQ/canonical/search, no-JS and Day/Night across seven widths.");
} finally { await browser.close(); }
