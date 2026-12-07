import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const cases = [
  {
    path: "/length/km-to-miles/", from: "km", to: "mi", sample: "5\n10\n21.0975\n42.195",
    sampleResults: ["3.106856 mi", "6.213712 mi", "13.109379 mi", "26.218757 mi"],
    raw: " 5 \n\n42.195", rounded: ["3 mi", "26 mi"], swappedFirst: 3.1068559611866697,
    csv: '"Kilometers (km)","Miles (mi)"\r\n"5","3.106856"\r\n"42.195","26.218757"',
    exampleValue: "100", exampleResult: "62.137119", tableValue: "21.0975", tableResult: "13.109379",
    search: "kilometres to miles", guidance: /0\.62/, faq: /list of kilometer distances/,
  },
  {
    path: "/length/miles-to-km/", from: "mi", to: "km", sample: "1\n3\n13.1\n26.2",
    sampleResults: ["1.609344 km", "4.828032 km", "21.082406 km", "42.164813 km"],
    raw: " 3 \n\n26.2", rounded: ["5 km", "42 km"], swappedFirst: 4.828032,
    csv: '"Miles (mi)","Kilometers (km)"\r\n"3","4.828032"\r\n"26.2","42.164813"',
    exampleValue: "50", exampleResult: "80.4672", tableValue: "13.1", tableResult: "21.082406",
    search: "miles to kilometres", guidance: /42\.1648128 km/, faq: /several mile distances/,
  },
];
const panel = page.locator("[data-conversion-list]");
const list = page.locator("[data-list-input]");
const rows = page.locator("[data-list-rows] strong");
const copy = page.locator("[data-list-copy]");
const main = page.locator("[data-value]");
const precision = page.locator("[data-precision]");
const swap = page.locator("[data-swap]");
const status = page.locator("[data-list-status]");
try {
  for (const item of cases) {
    await page.goto(base + item.path);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + item.path);
    assert.match(await page.locator('meta[name="description"]').getAttribute("content") ?? "", /list.*CSV/i);
    assert.match(await page.locator("#measurement-guide").innerText(), item.guidance);
    assert.match(await page.locator("#faq").innerText(), item.faq);
    assert.match(await page.locator("[data-list-note]").textContent() ?? "", /separately/);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    await panel.locator("summary").click();
    assert.equal(await copy.isDisabled(), true);
    await precision.selectOption("6");
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    await page.locator("[data-list-example]").click();
    assert.equal(await list.inputValue(), item.sample);
    assert.deepEqual(await rows.allTextContents(), item.sampleResults);
    await list.fill(item.raw);
    await main.fill("");
    assert.equal(await page.locator("[data-result]").innerText(), "—");
    assert.equal(await copy.isEnabled(), true);
    await copy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), item.csv);
    await precision.selectOption("0");
    assert.deepEqual(await rows.allTextContents(), item.rounded);
    await swap.click();
    const swapped = (await list.inputValue()).split("\n");
    assert.ok(Math.abs(Number(swapped[0]) - item.swappedFirst) < 1e-13, "Swap must use the full conversion, not the displayed integer");
    assert.equal(swapped[1], "");
    assert.equal(await page.locator("[data-from]").inputValue(), item.to);
    await swap.click();
    assert.equal(await list.inputValue(), item.raw, "Reverse swap restores original record notation");
    await precision.selectOption("6");
    await page.locator("[data-to]").selectOption("ft");
    assert.equal(await list.inputValue(), item.raw, "Direct unit selection keeps input numbers");
    await page.locator("[data-conversion-example]").nth(1).click();
    assert.equal(await page.locator("[data-from]").inputValue(), item.from);
    assert.equal(await page.locator("[data-to]").inputValue(), item.to);
    assert.equal(await main.inputValue(), item.exampleValue);
    assert.equal(await page.locator("[data-result]").innerText(), item.exampleResult);
    assert.equal(await list.inputValue(), item.raw);
    const table = page.locator("#conversion-table");
    const reference = table.locator(`[data-reference-value][data-case-value="${item.tableValue}"]`);
    assert.equal(await reference.locator("xpath=ancestor::tr").locator("td").last().innerText(), item.tableResult);
    const fixedTable = await table.innerText();
    await swap.click();
    const afterSwap = await list.inputValue();
    await reference.focus();
    await page.keyboard.press("Enter");
    assert.equal(await main.inputValue(), item.tableValue);
    assert.equal(await page.locator("[data-result]").innerText(), item.tableResult);
    assert.equal(await page.locator("[data-from]").inputValue(), item.from);
    assert.equal(await page.locator("[data-to]").inputValue(), item.to);
    assert.equal(await main.evaluate(el => el === document.activeElement), true);
    assert.equal(await list.inputValue(), afterSwap);
    assert.equal(await table.innerText(), fixedTable);
    await page.locator("[data-copy]").click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${item.tableResult} ${item.to}`);
    await list.fill("1\n\n5 km");
    assert.equal(await rows.count(), 0);
    assert.equal(await copy.isDisabled(), true);
    assert.match(await status.innerText(), /Line 3.*plain number/);
    await swap.click();
    assert.match(await status.innerText(), /List was not swapped/);
    assert.equal(await list.inputValue(), "1\n\n5 km");
    await page.locator("[data-conversion-example]").first().click();
    assert.equal(await rows.count(), 0, "Loading one example cannot clear invalid list records");
    await page.locator("[data-list-example]").click();
    assert.deepEqual(await rows.allTextContents(), item.sampleResults);
    await list.fill(Array(51).fill("1").join("\n"));
    assert.equal(await copy.isDisabled(), true);
    assert.match(await status.innerText(), /50 values/);
    await list.fill(Array(50).fill("1").join("\n"));
    assert.equal(await rows.count(), 50);
    await list.fill("1\n1e308");
    assert.equal(await rows.count(), 0);
    assert.match(await status.innerText(), /Line 2.*too large/);
    await page.locator("[data-list-clear]").click();
    assert.equal(await list.inputValue(), "");
    assert.equal(await copy.isDisabled(), true);
    assert.equal(await list.getAttribute("aria-invalid"), null);
    await page.locator("[data-list-example]").click();
    assert.deepEqual(requests, [], "Distance calculations and CSV copying remain local");
    page.off("request", record);
    await page.evaluate(String.raw`Object.defineProperty(navigator.clipboard,"writeText",{value:async()=>{throw new Error("blocked");}});`);
    await copy.click();
    assert.match(await status.innerText(), /Copy unavailable/);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${item.path} ${theme} ${width}`);
        for (const button of [page.locator("[data-list-example]"), reference, page.locator("[data-conversion-example]").first()]) {
          const box = await button.boundingBox();
          assert.ok(box && box.height >= 44);
        }
        if (width === 375) await panel.screenshot({ path: `/tmp/unitconverterbase-distance-${item.from}-${theme}.png` });
      }
    }
  }
  const fallback = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const staticPage = await fallback.newPage();
  for (const item of cases) {
    await staticPage.goto(base + item.path);
    assert.equal(await staticPage.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await staticPage.locator("[data-list-example]").isDisabled(), true);
    assert.equal(await staticPage.locator("[data-conversion-example]:enabled").count(), 0);
    assert.equal(await staticPage.locator("[data-reference-value]:enabled").count(), 0);
    assert.equal(await staticPage.locator("#examples .case-result").count(), 2);
    assert.match(await staticPage.locator("#measurement-guide").innerText(), item.guidance);
    assert.match(await staticPage.locator("#conversion-table").innerText(), /6 decimal places/);
  }
  await fallback.close();
  await page.goto(base + "/");
  for (const item of cases) {
    await page.getByRole("searchbox").fill(item.search);
    assert.equal(await page.locator(".search-results a").first().getAttribute("href"), item.path);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: directional distance lists and CSV answers, exact-vs-rounded race distances, independent inputs, full-value swaps, case/reference restoration, invalid rows and limits, local execution, copy failure, static SEO/FAQ/search/no-JS and Day/Night at seven widths.");
} finally { await browser.close(); }
