import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const cases = [
  { route: "/volume/ml-to-us-fl-oz/", from: "ml", to: "floz", fromName: "Milliliters (mL)", toName: "US fluid ounces (US fl oz)", symbol: "US fl oz", seed: "30\n100\n250\n500", answers: ["1.014421", "3.381402", "8.453506", "16.907011"], raw: "30", converted: 1.01442068105529, rounded: "1", tableRows: 3, question: "Can I convert a list of mL volumes to US fluid ounces?" },
  { route: "/volume/us-fl-oz-to-ml/", from: "floz", to: "ml", fromName: "US fluid ounces (US fl oz)", toName: "Milliliters (mL)", symbol: "mL", seed: "1\n2\n8\n12\n16", answers: ["29.57353", "59.147059", "236.588237", "354.882355", "473.176473"], raw: "12", converted: 354.88235475, rounded: "355", tableRows: 5, question: "Can I convert several US fluid-ounce volumes to mL and copy CSV?" },
];
const main = page.locator("[data-value]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const result = page.locator("[data-result]");
const list = page.locator("[data-list-input]");
const rows = page.locator("[data-list-rows] strong");
const copy = page.locator("[data-list-copy]");
const guide = page.locator("#fluid-ounce-guide");
try {
  for (const item of cases) {
    await page.goto(base + item.route);
    const fixedGuide = await guide.innerText();
    const fixedTable = await page.locator("#conversion-table table").innerText();
    assert.equal(await guide.locator("tbody tr").count(), item.tableRows);
    assert.equal(await guide.locator("thead th[scope=col]").count(), 3);
    assert.equal(await guide.locator('a[href="https://www.nist.gov/pml/special-publication-811"]').count(), 1);
    assert.ok(fixedGuide.includes("29.5735295625 mL") && fixedGuide.includes("28.4130625 mL"));
    await page.locator("[data-conversion-list] summary").click();
    await precision.selectOption("6");
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    await page.locator("[data-list-example]").click();
    assert.equal(await list.inputValue(), item.seed);
    assert.deepEqual(await rows.allTextContents(), item.answers.map(answer => `${answer} ${item.symbol}`));
    await copy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `"${item.fromName}","${item.toName}"\r\n` + item.seed.split("\n").map((value, i) => `"${value}","${item.answers[i]}"`).join("\r\n"));
    await main.fill(""); assert.equal(await copy.isEnabled(), true);
    await main.fill("0"); assert.equal(await result.innerText(), "0");
    if (item.from === "ml") {
      await to.selectOption("impfloz"); await main.fill("500"); assert.equal(await result.innerText(), "17.59754");
      assert.match((await rows.allTextContents())[3], /17\.59754 Imp fl oz/);
    } else {
      await from.selectOption("impfloz"); await main.fill("16"); assert.equal(await result.innerText(), "454.609");
      assert.equal((await rows.allTextContents())[4], "454.609 mL");
    }
    await copy.click();
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes('"Imperial fluid ounces (Imp fl oz)"'));
    await from.selectOption(item.from); await to.selectOption(item.to);
    await main.fill(item.raw); await precision.selectOption("0"); assert.equal(await result.innerText(), item.rounded);
    await page.locator("[data-swap]").click();
    assert.ok(Math.abs(Number(await main.inputValue()) - item.converted) < 1e-12);
    await precision.selectOption("10"); assert.equal(await result.innerText(), item.raw);
    await page.locator("[data-swap]").click(); assert.equal(await main.inputValue(), item.raw);
    const invalid = "1\n8 fl oz";
    await list.fill(invalid); assert.equal(await rows.count(), 0); assert.equal(await copy.isDisabled(), true);
    for (const button of await page.locator("#fluid-ounce-guide [data-reference-value], #conversion-table [data-reference-value], [data-conversion-example]").all()) {
      await from.selectOption("impfloz"); await to.selectOption("l"); await main.fill("");
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), item.from); assert.equal(await to.inputValue(), item.to);
      assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      assert.equal(await precision.inputValue(), "10"); assert.equal(await list.inputValue(), invalid);
      assert.equal(await copy.isDisabled(), true);
      assert.equal(await main.evaluate(element => element === document.activeElement), true);
      await page.locator("[data-copy]").click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${await result.innerText()} ${item.symbol}`);
    }
    if (item.from === "floz") {
      await page.locator('[data-fluid-label="rounded"] button').click();
      assert.equal(await result.innerText(), "355");
      assert.notEqual(await main.inputValue(), "12.003978");
      await main.fill("1.5"); assert.equal(await result.innerText(), "44.3602943438");
      await list.fill("0\n1.5"); assert.deepEqual(await rows.allTextContents(), ["0 mL", "44.3602943438 mL"]);
    }
    for (const invalidValue of ["1,000", "1\n1e309", "1\n1½", "1\n1e-400"]) {
      await list.fill(invalidValue); assert.equal(await rows.count(), 0); assert.equal(await copy.isDisabled(), true);
    }
    await page.locator("[data-list-example]").click(); await precision.selectOption("6");
    assert.deepEqual(await rows.allTextContents(), item.answers.map(answer => `${answer} ${item.symbol}`));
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
        assert.ok(await guide.locator("table").evaluate(element => element.scrollWidth <= element.clientWidth));
        for (const button of await page.locator("#fluid-ounce-guide button, #conversion-table button, [data-conversion-example], [data-list-copy]").all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (width === 375) {
          await page.locator('a[href="#fluid-ounce-guide"]').click();
          await page.screenshot({ path: `/tmp/unitconverterbase-fluid-ounce-${item.from}-${theme}.png` });
        }
      }
    }
  }
  await page.goto(base + cases[0].route);
  await page.locator('#fluid-ounce-guide a[href="/weight/ounces-to-grams/#ounce-definitions"]').click();
  await page.waitForURL("**/weight/ounces-to-grams/#ounce-definitions");
  assert.ok((await page.locator("#ounce-definitions").innerText()).includes("31.1034768 g"));
  await page.goto(base + cases[1].route);
  await page.locator('#fluid-ounce-guide a[href="/volume/liters-to-us-gallons/"]').click();
  await page.waitForURL("**/volume/liters-to-us-gallons/");
  await main.fill("3.785411784"); assert.equal(await result.innerText(), "1");
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } });
  const fallback = await nojs.newPage();
  for (const item of cases) {
    await fallback.goto(base + item.route);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-reference-value]:enabled, [data-conversion-example]:enabled").count(), 0);
    assert.ok((await fallback.locator("#fluid-ounce-guide").innerText()).length > 1000);
    assert.equal(await fallback.locator("#fluid-ounce-guide tbody tr").count(), item.tableRows);
  }
  await nojs.close();
  await page.goto(base + "/");
  for (const item of cases) {
    await page.getByRole("searchbox").fill(item.question);
    assert.equal(await page.locator(".search-results a").first().getAttribute("href"), item.route);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: distinct US/Imperial fluid-ounce definitions, list/CSV headers, precise ties and raw swaps, full-value label references, reference/case restoration, invalid-row isolation, sources/FAQ/canonical/search, linked mass/gallon handoffs, no-JS, local execution and Day/Night at seven widths.");
} finally { await browser.close(); }
