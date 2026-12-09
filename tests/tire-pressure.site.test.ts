import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { readCalculationFragment } from "../src/lib/calculation-share";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const configurations = [
  { slug: "bar-to-psi", source: "bar", target: "psi", values: ["2.2", "2.5"], results: ["31.908302", "36.259434"], rounding: /2\.5 bar ≈ 36\.259434 psi.*0 decimal places.*36 psi.*2\.482113 bar/ },
  { slug: "psi-to-bar", source: "psi", target: "bar", values: ["32", "35"], results: ["2.206322", "2.413165"], rounding: /35 psi ≈ 2\.413165 bar.*2 decimal places.*2\.41 bar.*34\.954095 psi/ },
];
const guide = page.locator("#tire-pressure");
const main = page.locator("[data-value]");
const from = page.locator("[data-from]"); const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]"); const result = page.locator("[data-result]");
try {
  for (const item of configurations) {
    const path = `/pressure/${item.slug}/`;
    const config = shareConfig(tools.find(tool => tool.slug === item.slug)!, toolContent[item.slug]);
    await page.goto(base + path);
    assert.equal(await guide.locator("[data-tire-axle]").count(), 2);
    assert.match(await guide.innerText(), /Example pressures only/);
    assert.match(await guide.innerText(), /sidewall.*different purpose/);
    assert.match(await guide.innerText(), /at least three hours/);
    assert.match(await guide.innerText(), /does not add atmospheric pressure/);
    assert.match(await guide.locator("[data-tire-rounding]").innerText(), item.rounding);
    assert.equal(await guide.locator('a[href="https://www.nhtsa.gov/equipment/tires"]').count(), 1);
    const fixedGuide = await guide.innerText(); const fixedTable = await page.locator("#conversion-table table").innerText();
    await page.locator("[data-conversion-list] summary").click();
    const list = page.locator("[data-list-input]");
    await list.fill("32\ninvalid");
    await precision.selectOption("6");
    const requests: string[] = []; const watch = (r: {url():string}) => requests.push(r.url()); page.on("request", watch);
    for (const [index, axle] of ["front", "rear"].entries()) {
      await from.selectOption("atm"); await to.selectOption("pa"); await main.fill("");
      const button = guide.locator(`[data-tire-axle="${axle}"] button`);
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await main.inputValue(), item.values[index]); assert.equal(await result.innerText(), item.results[index]);
      assert.equal(await precision.inputValue(), "6"); assert.equal(await list.inputValue(), "32\ninvalid");
      assert.equal(await page.locator("[data-list-copy]").isDisabled(), true);
      assert.equal(await main.evaluate(element => element === document.activeElement), true);
      await page.locator("[data-copy]").click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${item.results[index]} ${item.target}`);
    }
    // A rounded main display must never become the source of a swap or share.
    await precision.selectOption("0");
    await page.locator("[data-calculation-share] > summary").click();
    const shared = await page.locator("[data-share-url]").inputValue();
    const state = readCalculationFragment(new URL(shared).hash, config)!;
    assert.equal(state.value, item.values[1]); assert.equal(state.from, item.source); assert.equal(state.to, item.target); assert.equal(state.p, 0);
    await page.locator("[data-swap]").click();
    assert.notEqual(await main.inputValue(), item.source === "bar" ? "36" : "2");
    await page.locator("[data-swap]").click(); assert.equal(await main.inputValue(), item.values[1]);
    for (const button of await page.locator("#conversion-table [data-reference-value]").all()) {
      await from.selectOption("pa"); await to.selectOption("atm"); await main.fill(""); await button.click();
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      assert.equal(await precision.inputValue(), "0"); assert.equal(await list.inputValue(), "32\ninvalid");
      assert.equal(await page.locator("[data-list-copy]").isDisabled(), true);
    }
    await precision.selectOption("6");
    await guide.locator('[data-tire-axle="rear"] button').click();
    await list.fill(item.values.join("\n")); await page.locator("[data-list-copy]").click();
    const csv = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(csv.endsWith(item.values.map((value, i) => `"${value}","${item.results[i]}"`).join("\r\n")));
    assert.equal(await guide.innerText(), fixedGuide); assert.equal(await page.locator("#conversion-table table").innerText(), fixedTable);
    assert.deepEqual(requests, []); page.off("request", watch);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + path);
    assert.equal(await page.locator("h1").innerText(), `${item.source} to ${item.target} converter`);
    const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    assert.deepEqual(schema.mainEntity.map((entry: {name:string}) => entry.name), await page.locator("#faq summary").allTextContents());
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [280, 320, 375, 601, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} ${theme} ${width}`);
        for (const button of await page.locator("#tire-pressure button, #conversion-table button").all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (width === 375) await guide.screenshot({ path: `/tmp/ucb-tire-${item.source}-${theme}.png` });
      }
    }
    // The restored share has the raw source value, while the static guide stays on the page direction.
    await page.goto(base + "/"); await page.goto(base + path + new URL(shared).hash);
    assert.equal(await main.inputValue(), item.values[1]); assert.equal(await precision.inputValue(), "0");
    assert.equal(await guide.innerText(), fixedGuide);
    await guide.locator(`a[href="/pressure/${item.target}-to-${item.source}/"]`).click();
    await page.waitForURL(`**/pressure/${item.target}-to-${item.source}/`);
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } });
  const fallback = await nojs.newPage();
  for (const item of configurations) {
    await fallback.goto(`${base}/pressure/${item.slug}/`);
    assert.equal(await fallback.locator("#tire-pressure [data-reference-value]:enabled, #conversion-table [data-reference-value]:enabled").count(), 0);
    assert.equal(await fallback.locator("#tire-pressure [data-tire-axle]").count(), 2);
    assert.match(await fallback.locator("#tire-pressure [data-tire-rounding]").innerText(), item.rounding);
  }
  await nojs.close();
  await page.goto(base + "/pressure/kpa-to-psi/"); assert.equal(await guide.count(), 0);
  await page.goto(base + "/");
  for (const query of ["bar to psi tire pressure", "bar to psi chart"]) {
    await page.getByRole("searchbox").fill(query); assert.equal(await page.locator(".search-results a").first().getAttribute("href"), "/pressure/bar-to-psi/");
  }
  assert.deepEqual(errors, []);
  console.log("PASS: labelled tire examples and every pressure table row restore direction/focus, precision and invalid list isolation; fixed rounding records, raw swaps/shares, CSV, canonical/FAQ/search, source and reverse link, local execution, no-JS and Day/Night at seven widths.");
} finally { await browser.close(); }
