import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const configurations = [
  { route: "/length/inches-to-mm/", guide: "#inch-fractions", source: "inch", target: "mm", sourceName: "Inches (in)", targetName: "Millimeters (mm)", sourceSymbol: "in", targetSymbol: "mm", precision: "6", seed: "0.125\n0.25\n0.375\n1.25", outputs: ["3.175", "6.35", "9.525", "31.75"], bad: "0.125\n1/4", reverseSource: "mm", reverseTarget: "ft", rawSource: "0.125", converted: 3.175, rounded: "3", caseInputs: ["0.5", "0.125"], caseOutputs: ["12.7", "3.175"] },
  { route: "/weight/ounces-to-grams/", guide: "#ounce-definitions", source: "oz", target: "g", sourceName: "Ounces (oz)", targetName: "Grams (g)", sourceSymbol: "oz", targetSymbol: "g", precision: "10", seed: "1\n2\n4\n8\n16", outputs: ["28.349523125", "56.69904625", "113.3980925", "226.796185", "453.59237"], bad: "1\n1 lb 8 oz", reverseSource: "g", reverseTarget: "kg", rawSource: "1", converted: 28.349523125, rounded: "28", caseInputs: ["8", "16"], caseOutputs: ["226.796185", "453.59237"] },
];
const main = page.locator("[data-value]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const result = page.locator("[data-result]");
const list = page.locator("[data-list-input]");
const listRows = page.locator("[data-list-rows] strong");
const listCopy = page.locator("[data-list-copy]");
try {
  for (const item of configurations) {
    await page.goto(base + item.route);
    const guide = page.locator(item.guide);
    const fixedGuide = await guide.innerText();
    const fixedTable = await page.locator("#conversion-table table").innerText();
    await page.locator("[data-conversion-list] summary").click();
    await precision.selectOption(item.precision);
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    await page.locator("[data-list-example]").click();
    assert.equal(await list.inputValue(), item.seed);
    assert.deepEqual(await listRows.allTextContents(), item.outputs.map(value => `${value} ${item.targetSymbol}`));
    await listCopy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `"${item.sourceName}","${item.targetName}"\r\n` + item.seed.split("\n").map((value, index) => `"${value}","${item.outputs[index]}"`).join("\r\n"));
    await main.fill(""); assert.equal(await listCopy.isEnabled(), true);
    await main.fill("0"); assert.equal(await result.innerText(), "0");
    await main.fill(item.rawSource); await precision.selectOption("0");
    assert.equal(await result.innerText(), item.rounded);
    await page.locator("[data-swap]").click();
    assert.ok(Math.abs(Number(await main.inputValue()) - item.converted) < 1e-12);
    await precision.selectOption(item.precision);
    assert.equal(await result.innerText(), item.rawSource);
    await list.fill("1\n\n2");
    for (const [index, button] of (await page.locator("[data-conversion-example]").all()).entries()) {
      await from.selectOption(item.reverseSource); await to.selectOption(item.reverseTarget); await main.fill("");
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await main.inputValue(), item.caseInputs[index]);
      assert.equal(await result.innerText(), item.caseOutputs[index]);
      assert.equal(await main.evaluate(element => element === document.activeElement), true);
      assert.equal(await list.inputValue(), "1\n\n2");
    }
    await list.fill(item.bad); assert.equal(await listRows.count(), 0); assert.equal(await listCopy.isDisabled(), true);
    for (const button of await page.locator(`${item.guide} [data-reference-value], #conversion-table [data-reference-value]`).all()) {
      await from.selectOption(item.reverseSource); await to.selectOption(item.reverseTarget); await main.fill("");
      await button.click();
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      assert.equal(await precision.inputValue(), item.precision);
      assert.equal(await list.inputValue(), item.bad); assert.equal(await listCopy.isDisabled(), true);
      assert.equal(await main.evaluate(element => element === document.activeElement), true);
      await page.locator("[data-copy]").click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${await result.innerText()} ${item.targetSymbol}`);
    }
    await page.locator("[data-list-example]").click();
    await precision.selectOption("2");
    assert.equal(await list.inputValue(), item.seed);
    await precision.selectOption(item.precision);
    assert.deepEqual(await listRows.allTextContents(), item.outputs.map(value => `${value} ${item.targetSymbol}`));
    await list.fill("1,000"); assert.equal(await listCopy.isDisabled(), true);
    await list.fill("1\n1e309"); assert.equal(await listRows.count(), 0); assert.equal(await listCopy.isDisabled(), true);
    await page.locator("[data-list-clear]").click(); assert.equal(await list.inputValue(), "");
    assert.equal(await guide.innerText(), fixedGuide);
    assert.equal(await page.locator("#conversion-table table").innerText(), fixedTable);
    assert.deepEqual(requests, []); page.off("request", record);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + item.route);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${item.route} ${theme} ${width}`);
        if (item.source === "oz") assert.ok(await guide.locator("table").evaluate(element => element.scrollWidth <= element.clientWidth), "The complete definition table fits the page");
        for (const button of await page.locator(`${item.guide} button, #conversion-table button, [data-conversion-example], [data-list-copy]`).all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (width === 375) {
          await page.locator(`a[href="${item.guide}"]`).click();
          await page.screenshot({ path: `/tmp/unitconverterbase-inch-ounce-${item.source}-${theme}.png` });
        }
      }
    }
  }
  await page.goto(base + configurations[0].route);
  await precision.selectOption("6");
  const fractions = [["0.125", "3.175"], ["0.25", "6.35"], ["0.375", "9.525"], ["1.25", "31.75"]];
  for (const [value, millimeters] of fractions) {
    await page.locator(`[data-inch-fraction="${value}"] button`).click(); assert.equal(await result.innerText(), millimeters);
  }
  await page.locator('[data-inch-limit="minimum"]').click(); assert.equal(await result.innerText(), "12.573");
  await page.locator('[data-inch-limit="maximum"]').click(); assert.equal(await result.innerText(), "12.827");
  assert.match(await page.locator("#inch-fractions .formula").innerText(), /0\.5 ± 0\.005 in = 12\.7 ± 0\.127 mm/);
  await page.goto(base + configurations[1].route);
  await precision.selectOption("10");
  await page.locator("[data-avoirdupois-example]").click(); assert.equal(await result.innerText(), "28.349523125");
  await page.locator("[data-package-ounces]").click(); assert.equal(await result.innerText(), "680.388555");
  const definitions = await page.locator("#ounce-definitions tbody tr").allTextContents();
  for (const [index, value] of ["28.349523125 g", "31.1034768 g", "29.5735295625 mL", "28.4130625 mL"].entries()) assert.ok(definitions[index].includes(value));
  assert.equal(await page.locator('#ounce-definitions a[href="https://www.nist.gov/pml/special-publication-811"]').count(), 1);
  await page.setViewportSize({ width: 320, height: 900 });
  assert.equal(await page.locator("#ounce-definitions thead th").count(), 2);
  assert.ok(await page.locator("#ounce-definitions table").evaluate(element => element.scrollWidth <= element.clientWidth));
  await page.locator('#ounce-definitions a[href="/volume/us-fl-oz-to-ml/"]').click();
  await page.waitForURL("**/volume/us-fl-oz-to-ml/");
  await precision.selectOption("10"); await main.fill("1"); assert.equal(await result.innerText(), "29.5735295625");
  await from.selectOption("impfloz"); assert.equal(await result.innerText(), "28.4130625");
  await page.goto(base + configurations[1].route);
  await page.locator('#ounce-definitions a[href="/weight/pounds-to-grams/#pounds-ounces"]').click();
  await page.waitForURL("**/weight/pounds-to-grams/#pounds-ounces");
  await page.locator('[data-pound-mode][value="compound"]').check();
  await page.locator("[data-whole-pounds]").fill("1"); await page.locator("[data-extra-ounces]").fill("8");
  await precision.selectOption("6"); assert.equal(await result.innerText(), "680.388555");
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await nojs.newPage();
  for (const item of configurations) {
    await fallback.goto(base + item.route);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-reference-value]:enabled, [data-conversion-example]:enabled").count(), 0);
    assert.ok((await fallback.locator(item.guide).innerText()).length > 600);
  }
  await nojs.close();
  await page.goto(base + "/");
  for (const [query, route] of [["Can I paste fractional inch measurements into a millimeter conversion list?", configurations[0].route], ["Can I convert a list of weight ounces to grams?", configurations[1].route]]) {
    await page.getByRole("searchbox").fill(query); assert.equal(await page.locator(".search-results a").first().getAttribute("href"), route);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: decimal fraction and mixed-inch loads, nominal/tolerance endpoints, mass/volume/troy ounce distinctions, full-value package handoff, exact numeric lists/CSV, raw swaps and precision, reference/case restoration, list isolation, fully visible definition table, source/FAQ/search/canonical/no-JS, local execution and Day/Night at seven widths.");
} finally { await browser.close(); }
