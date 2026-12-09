import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { calculationFragment, readCalculationFragment, type CalculationState } from "../src/lib/calculation-share";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const main = page.locator("[data-value]");
const result = page.locator("[data-result]");
const precision = page.locator("[data-precision]");
const grid = page.locator("[data-inch-denominator]");
const fraction = page.locator('[data-inch-result-mode][value="fraction"]');
const decimal = page.locator('[data-inch-result-mode][value="decimal"]');
const copy = page.locator("[data-copy]");
const rounding = page.locator("[data-inch-rounding]");
const config = (slug: string) => shareConfig(tools.find(tool => tool.slug === slug)!, toolContent[slug]);
const mm = config("mm-to-inches"); const inch = config("inches-to-mm");
try {
  await page.goto(base + mm.path);
  assert.equal(await main.getAttribute("type"), "text");
  assert.equal(await decimal.isChecked(), true);
  await main.fill("6"); assert.equal(await result.innerText(), "0.2362");
  await page.locator("[data-conversion-list] summary").click();
  await page.locator("[data-list-input]").fill("6\n8");
  const list = page.locator("[data-list-rows] strong");
  assert.deepEqual(await list.allTextContents(), ["0.2362 in", "0.315 in"]);
  const requests: string[] = []; const record = (r: {url():string}) => requests.push(r.url()); page.on("request", record);
  await fraction.check();
  assert.equal(await result.innerText(), "≈ 15/64 in");
  assert.match(await rounding.innerText(), /5\.953125 mm/);
  assert.match(await rounding.innerText(), /− input\): -0\.046875 mm/);
  await copy.click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "≈ 15/64 in (nearest 1/64 in)");
  await grid.selectOption("16"); assert.equal(await result.innerText(), "≈ 1/4 in"); assert.match(await rounding.innerText(), /\+0\.35 mm/);
  await grid.selectOption("32"); assert.equal(await result.innerText(), "≈ 1/4 in");
  await grid.selectOption("64"); await precision.selectOption("0"); assert.equal(await result.innerText(), "≈ 15/64 in");
  await precision.selectOption("4"); assert.deepEqual(await list.allTextContents(), ["0.2362 in", "0.315 in"]);
  await page.locator("[data-list-copy]").click(); assert.match(await page.evaluate(() => navigator.clipboard.readText()), /"6","0\.2362"/);
  await page.locator("[data-calculation-share] > summary").click();
  const link = await page.locator("[data-share-url]").inputValue();
  const state = readCalculationFragment(new URL(link).hash, mm)!;
  assert.equal(state.value, "6"); assert.equal(state.out, "inch-fraction"); assert.equal(state.d, 64);
  await page.locator("[data-share-copy]").click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), link);
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-from]").inputValue(), "inch");
  assert.ok(Math.abs(Number(await main.inputValue()) - 6 / 25.4) < 1e-15);
  assert.equal(await result.innerText(), "6"); assert.equal(await rounding.isVisible(), false);
  await page.locator("[data-swap]").click(); assert.equal(await main.inputValue(), "6"); assert.equal(await result.innerText(), "≈ 15/64 in");
  for (const [value, expected] of [["25.4", "1 in"], ["31.75", "1 1/4 in"], ["0.01", "≈ 0 in"], ["-6", "≈ -15/64 in"]]) {
    await main.fill(value); assert.equal(await result.innerText(), expected);
    assert.match(await rounding.innerText(), value === "25.4" || value === "31.75" ? /Exact on this fraction grid/ : /Approximation/);
  }
  await main.fill("1e20"); assert.equal(await result.innerText(), "—"); assert.match(await page.locator("[data-equation]").innerText(), /Decimal inches/); assert.equal(await copy.isDisabled(), true);
  await decimal.check(); assert.notEqual(await result.innerText(), "—");
  await fraction.check(); await main.fill("6");
  await page.evaluate(String.raw`window.__pendingCopy=null;Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:text=>new Promise(resolve=>window.__pendingCopy={text,resolve})});`);
  await copy.click(); await grid.selectOption("16"); await page.evaluate("window.__pendingCopy.resolve()");
  assert.equal(await page.locator("[data-status]").innerText(), "Results update as you type");
  assert.deepEqual(requests, []); page.off("request", record);

  await page.goto(base + inch.path);
  for (const [value, expected] of [["1/8", "3.175"], ["1 1/4", "31.75"], ["1¼", "31.75"], ["½", "12.7"], ["-1 1/4", "-31.75"], ["5/4", "31.75"], ["1⁄8", "3.175"]]) {
    await main.fill(value); assert.equal(await result.innerText(), expected);
    await copy.click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected + " mm");
  }
  await main.fill("1/3"); await precision.selectOption("0"); assert.equal(await result.innerText(), "8");
  await page.locator("[data-calculation-share] > summary").click();
  const rawLink = await page.locator("[data-share-url]").inputValue();
  const rawState = readCalculationFragment(new URL(rawLink).hash, inch)!;
  assert.equal(rawState.value, "1/3"); assert.equal(rawState.mode, "inch-fraction");
  await page.locator("[data-swap]").click(); assert.ok(Math.abs(Number(await main.inputValue()) - 25.4 / 3) < 1e-14);
  await precision.selectOption("10"); await fraction.check();
  assert.equal(await result.innerText(), "≈ 21/64 in");
  await page.locator("[data-swap]").click(); assert.equal(await main.inputValue(), "1/3"); assert.equal(await result.innerText(), "8.4666666667");
  for (const bad of ["1/0", "1/", "1+1/4", "1/2 in", "0x10", "1,000", "1e-400"]) {
    await main.fill(bad); assert.equal(await result.innerText(), "—"); assert.equal(await copy.isDisabled(), true); assert.equal(await page.locator("[data-share-copy]").isDisabled(), true);
  }
  await main.fill("1/8"); await page.locator("[data-from]").selectOption("mm"); assert.equal(await result.innerText(), "—"); assert.match(await page.locator("[data-equation]").innerText(), /Fractions/);
  await page.locator("[data-from]").selectOption("inch"); assert.equal(await result.innerText(), "3.175");
  await page.locator("[data-conversion-list] summary").click(); await page.locator("[data-list-input]").fill("0.125\n1/4");
  assert.equal(await page.locator("[data-list-copy]").isDisabled(), true); assert.equal(await result.innerText(), "3.175");
  await page.locator('[data-inch-format-example][data-inch-entry="1 1/4"]').click(); assert.equal(await main.inputValue(), "1 1/4"); assert.equal(await result.innerText(), "31.75"); assert.equal(await page.locator("[data-list-input]").inputValue(), "0.125\n1/4");

  for (const [settings, shared] of [[mm, state], [inch, rawState]] as const) {
    await page.goto(base + "/"); await page.goto(base + settings.path + calculationFragment(shared, settings));
    assert.equal(await main.inputValue(), shared.value);
    assert.equal(new URL(page.url()).hash, "");
    assert.equal(await result.innerText(), settings.slug === "mm-to-inches" ? "≈ 15/64 in" : "8");
    if (settings.slug === "mm-to-inches") assert.equal(await grid.inputValue(), "64");
  }
  const invalid: CalculationState = { ...state, d: 128 };
  await page.goto(base + mm.path + "#ucb=" + encodeURIComponent(JSON.stringify(invalid)));
  assert.equal(await main.inputValue(), "1"); assert.match(await page.locator("[data-status]").innerText(), /Current settings were kept/);

  for (const settings of [mm, inch]) {
    await page.goto(base + settings.path);
    if (settings.slug === "mm-to-inches") await page.locator('[data-inch-format-example][data-case-value="6"]').click();
    else await page.locator('[data-inch-format-example][data-inch-entry="1 1/4"]').click();
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [280, 320, 375, 601, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1100 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${settings.slug} ${theme} ${width}`);
        for (const target of await page.locator('[data-inch-result-modes]:visible label:not([hidden]), [data-inch-denominator]:visible, [data-inch-format-example], [data-swap], [data-copy]').all()) { const box = await target.boundingBox(); assert.ok(box && box.height >= 44); }
        if (width === 375) { await page.locator("[data-converter]").scrollIntoViewIfNeeded(); await page.screenshot({ path: `/tmp/ucb-inch-${settings.slug}-${theme}.png` }); }
      }
    }
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + settings.path);
    assert.equal(await page.locator("h1").count(), 1);
    const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    assert.deepEqual(schema.mainEntity.map((x: {name:string}) => x.name), await page.locator("#faq summary").allTextContents());
    assert.ok((await page.locator("#inch-formats").innerText()).length > 600);
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false }); const fallback = await nojs.newPage();
  for (const settings of [mm, inch]) {
    await fallback.goto(base + settings.path); assert.equal(await fallback.locator("[data-inch-format-example]:enabled").count(), 0); assert.equal(await fallback.locator('[data-inch-result-mode][value="fraction"]').isDisabled(), true); assert.ok((await fallback.locator("#inch-formats").innerText()).length > 600);
  }
  await nojs.close();
  for (const path of ["/length/cm-to-inches/", "/embed/length/cm-to-inches/"]) { await page.goto(base + path); assert.equal(await page.locator("[data-inch-result-modes]").count(), 0); await main.fill("25.4"); assert.equal(await result.innerText(), "10"); }
  assert.deepEqual(errors, []);
  console.log("PASS: direct fractional/mixed/Unicode inch input, signed ruler fractions at three steps, exact/approximate errors and zero, large/small range guards, raw swaps and share restores, malformed states, clipboard/stale responses, decimal list/CSV isolation, unchanged embed scope, semantic FAQ/canonical/no-JS and Day/Night across seven widths.");
} finally { await browser.close(); }
