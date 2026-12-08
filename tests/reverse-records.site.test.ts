import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const configurations = [
  { route: "/length/inches-to-cm/", guide: "#inch-fractions", source: "inch", target: "cm", alternateSource: "cm", alternateTarget: "m", sourceName: "Inches (in)", targetName: "Centimeters (cm)", symbol: "cm", precision: "6", seed: "1\n5.5\n12\n24", outputs: ["2.54", "13.97", "30.48", "60.96"], cases: ["13.97", "60.96"], bad: "1\n5 1/2" },
  { route: "/weight/grams-to-ounces/", guide: "#ounce-records", source: "g", target: "oz", alternateSource: "oz", alternateTarget: "kg", sourceName: "Grams (g)", targetName: "Ounces (oz)", symbol: "oz", precision: "10", seed: "28.349523125\n100\n250\n500", outputs: ["1", "3.527396195", "8.8184904874", "17.6369809748"], cases: ["8.8184904874", "3.527396195"], bad: "100\n250 g" },
];
const main = page.locator("[data-value]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const result = page.locator("[data-result]");
const list = page.locator("[data-list-input]");
const rows = page.locator("[data-list-rows] strong");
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
    assert.deepEqual(await rows.allTextContents(), item.outputs.map(value => `${value} ${item.symbol}`));
    await listCopy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `"${item.sourceName}","${item.targetName}"\r\n` + item.seed.split("\n").map((value, index) => `"${value}","${item.outputs[index]}"`).join("\r\n"));
    await main.fill(""); assert.equal(await page.locator("[data-copy]").isDisabled(), true); assert.equal(await listCopy.isEnabled(), true);
    await main.fill("0"); assert.equal(await result.innerText(), "0");
    await page.locator("[data-swap]").click();
    assert.deepEqual(await rows.allTextContents(), item.seed.split("\n").map(value => `${value} ${item.source === "g" ? "g" : "in"}`));
    await list.fill("1\n\n2");
    for (const [index, button] of (await page.locator("[data-conversion-example]").all()).entries()) {
      await from.selectOption(item.alternateSource); await to.selectOption(item.alternateTarget); await main.fill("");
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await result.innerText(), item.cases[index]);
      assert.equal(await main.evaluate(element => element === document.activeElement), true);
      assert.equal(await list.inputValue(), "1\n\n2");
    }
    await list.fill(item.bad); assert.equal(await rows.count(), 0); assert.equal(await listCopy.isDisabled(), true);
    for (const button of await page.locator(`${item.guide} [data-reference-value], #conversion-table [data-reference-value]`).all()) {
      await from.selectOption(item.alternateSource); await to.selectOption(item.alternateTarget); await main.fill("");
      await button.click();
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      assert.equal(await precision.inputValue(), item.precision);
      assert.equal(await list.inputValue(), item.bad); assert.equal(await listCopy.isDisabled(), true);
      assert.equal(await main.evaluate(element => element === document.activeElement), true);
      await page.locator("[data-copy]").click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${await result.innerText()} ${item.symbol}`);
    }
    await page.locator("[data-list-example]").click();
    await precision.selectOption("0"); assert.equal(await list.inputValue(), item.seed);
    await precision.selectOption(item.precision);
    assert.deepEqual(await rows.allTextContents(), item.outputs.map(value => `${value} ${item.symbol}`));
    await list.fill("1,000"); assert.equal(await listCopy.isDisabled(), true);
    await list.fill("1\n1e309"); assert.equal(await rows.count(), 0); assert.equal(await listCopy.isDisabled(), true);
    await page.locator("[data-list-clear]").click(); assert.equal(await list.inputValue(), "");
    assert.equal(await guide.innerText(), fixedGuide); assert.equal(await page.locator("#conversion-table table").innerText(), fixedTable);
    assert.deepEqual(requests, []); page.off("request", record);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + item.route);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${item.route} ${theme} ${width}`);
        for (const button of await page.locator(`${item.guide} button, #conversion-table button, [data-conversion-example], [data-list-copy]`).all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (width === 375) {
          await page.locator(`a[href="${item.guide}"]`).click();
          await page.screenshot({ path: `/tmp/unitconverterbase-reverse-${item.source}-${theme}.png` });
        }
      }
    }
  }
  await page.goto(base + configurations[0].route); await precision.selectOption("6");
  for (const [value, answer] of [["0.125", "0.3175"], ["0.25", "0.635"], ["0.375", "0.9525"], ["1.25", "3.175"]]) {
    await page.locator(`[data-inch-fraction="${value}"] button`).click(); assert.equal(await result.innerText(), answer);
  }
  assert.match(await page.locator("#inch-fractions .formula").innerText(), /0\.5 ± 0\.005 in = 1\.27 ± 0\.0127 cm/);
  await page.locator('[data-inch-limit="minimum"]').click(); assert.equal(await result.innerText(), "1.2573");
  await page.locator('[data-inch-limit="maximum"]').click(); assert.equal(await result.innerText(), "1.2827");
  await page.locator('#inch-fractions a[href="/length/inches-to-mm/#inch-fractions"]').click();
  await page.waitForURL("**/length/inches-to-mm/#inch-fractions");
  await precision.selectOption("6"); await page.locator('[data-inch-fraction="0.25"] button').click(); assert.equal(await result.innerText(), "6.35");
  assert.match(await page.locator("#inch-fractions .formula").innerText(), /12\.7 ± 0\.127 mm/);
  await page.locator('#inch-fractions a[href="/length/inches-to-cm/#inch-fractions"]').click();
  await page.waitForURL("**/length/inches-to-cm/#inch-fractions");

  await page.goto(base + configurations[1].route); await precision.selectOption("6");
  for (const [grams, ounces] of [["28.349523125", "1"], ["453.59237", "16"], ["680.388555", "24"]]) {
    await page.locator(`[data-gram-ounce-record="${grams}"] button`).click(); assert.equal(await result.innerText(), ounces);
  }
  await precision.selectOption("0");
  await page.locator('[data-rounding-record="original"]').click(); assert.equal(await result.innerText(), "9");
  await page.locator("[data-swap]").click(); assert.notEqual(await main.inputValue(), "9");
  await precision.selectOption("10"); assert.equal(await result.innerText(), "250");
  await page.locator('[data-rounding-record="rounded"]').click(); assert.equal(await result.innerText(), "9");
  assert.equal(await main.inputValue(), "255.145708125");
  assert.match(await page.locator("#ounce-records").innerText(), /5\.145708125 g more/);
  await page.locator('#ounce-records a[href="/weight/grams-to-pounds/#pounds-ounces-result"]').click();
  await page.waitForURL("**/weight/grams-to-pounds/#pounds-ounces-result");
  await main.fill("500"); await precision.selectOption("6");
  await page.locator('[data-pound-result-mode][value="compound"]').check(); assert.equal(await result.innerText(), "1 lb 1.636981 oz");
  await page.goto(base + configurations[1].route);
  await page.locator('#ounce-records a[href="/weight/ounces-to-grams/#ounce-definitions"]').click();
  await page.waitForURL("**/weight/ounces-to-grams/#ounce-definitions");
  assert.match(await page.locator("#ounce-definitions").innerText(), /31\.1034768 g/);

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
  for (const [query, route] of [["Can I convert a list of inch lengths to centimeters?", configurations[0].route], ["Can I convert several gram masses to ounces and copy CSV?", configurations[1].route]]) {
    await page.getByRole("searchbox").fill(query); assert.equal(await page.locator(".search-results a").first().getAttribute("href"), route);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: centimeter fractions and tolerance limits, cm/mm guide handoffs, total-ounce weight references, original versus rounded mass with raw swaps, compound-result handoff, exact lists/CSV, independent invalid rows, case/reference loading, precision/copy, FAQ/search/canonicals/no-JS, local execution and Day/Night at seven widths.");
} finally { await browser.close(); }
