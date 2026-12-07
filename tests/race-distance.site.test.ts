import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const kilometers = "/length/km-to-miles/";
const miles = "/length/miles-to-km/";
const main = page.locator("[data-value]");
const result = page.locator("[data-result]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const list = page.locator("[data-list-input]");
const cards = page.locator("#race-distances");
const comparisons = page.locator("#race-labels");
const raceCases = [
  { id: "5k", value: "5", output: "3.106856" },
  { id: "10k", value: "10", output: "6.213712" },
  { id: "half-marathon", value: "21.0975", output: "13.109379" },
  { id: "marathon", value: "42.195", output: "26.218757" },
];
const labelCases = [
  { value: "13.1", output: "21.0824064", standard: "21.0975", shownMiles: 13.109379, gap: "15.0936" },
  { value: "26.2", output: "42.1648128", standard: "42.195", shownMiles: 26.218757, gap: "30.1872" },
];
try {
  await page.goto(base + kilometers);
  assert.equal(await cards.locator("[data-race-distance]").count(), 4);
  assert.equal(await comparisons.count(), 0);
  const fixedCards = await cards.innerText();
  await page.locator("[data-conversion-list] summary").click();
  await list.fill("5\n\n10");
  await precision.selectOption("6");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  for (const item of raceCases) {
    const card = cards.locator(`[data-race-distance="${item.id}"]`);
    assert.match(await card.innerText(), new RegExp(item.output.replaceAll(".", "\\.")));
    await from.selectOption("m"); await to.selectOption("ft"); await main.fill("");
    const button = card.locator("[data-reference-value]");
    await button.focus(); await page.keyboard.press("Enter");
    assert.equal(await from.inputValue(), "km");
    assert.equal(await to.inputValue(), "mi");
    assert.equal(await main.inputValue(), item.value);
    assert.equal(await result.innerText(), item.output);
    assert.equal(await list.inputValue(), "5\n\n10");
    assert.equal(await main.evaluate(el => el === document.activeElement), true);
    await page.locator("[data-copy]").click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${item.output} mi`);
  }
  await precision.selectOption("0");
  await cards.locator('[data-race-distance="half-marathon"] button').click();
  assert.equal(await result.innerText(), "13");
  assert.equal(await precision.inputValue(), "0");
  await page.locator("[data-swap]").click();
  assert.ok(Number(await main.inputValue()) > 13.109 && Number(await main.inputValue()) < 13.11);
  await precision.selectOption("10");
  assert.equal(await result.innerText(), "21.0975");
  await page.locator("[data-swap]").click();
  assert.equal(await main.inputValue(), "21.0975");
  await list.fill("5 km");
  await cards.locator('[data-race-distance="5k"] button').click();
  assert.equal(await list.inputValue(), "5 km");
  assert.equal(await page.locator("[data-list-copy]").isDisabled(), true);
  assert.equal(await cards.innerText(), fixedCards);
  assert.deepEqual(requests, []);
  page.off("request", record);
  await cards.locator(`a[href="${miles}#race-labels"]`).click();
  await page.waitForURL("**/length/miles-to-km/#race-labels");
  assert.equal(await comparisons.isVisible(), true);
  assert.equal(await cards.count(), 0);
  const fixedComparisons = await comparisons.innerText();
  await page.locator("[data-conversion-list] summary").click();
  await list.fill("13.1\n26.2");
  await precision.selectOption("8");
  page.on("request", record);
  for (const item of labelCases) {
    const card = comparisons.locator(`[data-race-label="${item.value}"]`);
    assert.match(await card.innerText(), new RegExp(item.gap.replaceAll(".", "\\.") + " m shorter"));
    await from.selectOption("km"); await to.selectOption("ft");
    await card.locator('[data-race-label-load="rounded"]').click();
    assert.equal(await main.inputValue(), item.value);
    assert.equal(await from.inputValue(), "mi");
    assert.equal(await to.inputValue(), "km");
    assert.equal(await result.innerText(), item.output);
    await page.locator("[data-copy]").click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${item.output} km`);
    await card.locator('[data-race-label-load="standard"]').click();
    assert.notEqual(Number(await main.inputValue()), item.shownMiles, "Do not load the rounded reference text");
    assert.equal(await result.innerText(), item.standard);
    assert.equal(await list.inputValue(), "13.1\n26.2");
    await page.locator("[data-swap]").click();
    assert.ok(Math.abs(Number(await main.inputValue()) - Number(item.standard)) < 1e-12);
    await page.locator("[data-swap]").click();
    assert.equal(await result.innerText(), item.standard);
  }
  await page.locator("[data-list-copy]").click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Miles (mi)","Kilometers (km)"\r\n"13.1","21.0824064"\r\n"26.2","42.1648128"');
  await precision.selectOption("2");
  await comparisons.locator('[data-race-label="13.1"] [data-race-label-load="rounded"]').click();
  assert.equal(await result.innerText(), "21.08");
  assert.equal(await main.inputValue(), "13.1");
  assert.equal(await comparisons.innerText(), fixedComparisons);
  assert.deepEqual(requests, []);
  page.off("request", record);
  await comparisons.locator(`a[href="${kilometers}#race-distances"]`).click();
  await page.waitForURL("**/length/km-to-miles/#race-distances");

  for (const route of [kilometers, miles]) {
    await page.goto(base + route);
    const guide = route === kilometers ? cards : comparisons;
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + route);
    assert.equal(await guide.locator('a[href="https://worldathletics.org/about-iaaf/documents/book-of-rules"]').count(), 1);
    assert.equal(await guide.locator('a[href="https://worldathletics.org/disciplines/road-running/half-marathon"]').count(), 1);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}`);
        for (const button of await guide.locator("button").all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (route === kilometers) {
          for (const bar of await cards.locator("[data-distance-bar]").all()) {
            const ratio = await bar.evaluate(el => el.getBoundingClientRect().width / el.parentElement!.getBoundingClientRect().width);
            const kilometers = Number(await bar.getAttribute("data-distance"));
            assert.ok(Math.abs(ratio - kilometers / 42.195) < 0.01, "Reference bars share an honest distance scale");
          }
        }
        if (width === 375) await guide.screenshot({ path: `/tmp/unitconverterbase-race-${route === kilometers ? "km" : "mi"}-${theme}.png` });
      }
    }
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await nojs.newPage();
  for (const route of [kilometers, miles]) {
    await fallback.goto(base + route);
    const guide = fallback.locator(route === kilometers ? "#race-distances" : "#race-labels");
    assert.equal(await guide.locator("button:enabled").count(), 0);
    assert.match(await guide.innerText(), route === kilometers ? /13\.109379 mi/ : /15\.0936 m shorter/);
  }
  await nojs.close();
  await page.goto(base + "/");
  for (const [query, path] of [["how many miles is a 5k", kilometers], ["how many miles is a half marathon", kilometers], ["how many kilometers is 13.1 miles", miles]]) {
    await page.getByRole("searchbox").fill(query);
    assert.equal(await page.locator(".search-results a").first().getAttribute("href"), path);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: named race references, proportional distance bars, full-value rounded/standard mile loading, precision and swaps, independent list/CSV, fixed comparisons, keyboard/touch, official source links, FAQ/search/canonicals/no-JS and Day/Night at seven widths.");
} finally { await browser.close(); }
