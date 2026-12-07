import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
// Independent reference answers exercise rendering, selection restoration and copying.
const cases = [
  { path: "/weight/lbs-to-kg/", value: "4", from: "lb", to: "kg", result: "1.81", table: "1.814369", symbol: "kg", queries: ["4", "10", "12", "30", "40", "150"] },
  { path: "/weight/kg-to-lbs/", value: "4", from: "kg", to: "lb", result: "8.82", table: "8.81849", symbol: "lb", queries: ["4", "6", "12", "40"] },
  { path: "/area/square-feet-to-square-meters/", value: "100", from: "ft2", to: "m2", result: "9.29", table: "9.290304", symbol: "m²", queries: ["1", "100", "1000"] },
];
try {
  for (const item of cases) {
    await page.goto(base + item.path);
    const table = page.locator("#conversion-table");
    const button = table.locator(`[data-reference-value][data-case-value="${item.value}"]`);
    const row = button.locator("xpath=ancestor::tr");
    assert.equal(await row.locator("td").last().innerText(), item.table);
    for (const value of item.queries) assert.equal(await table.locator(`[data-reference-value][data-case-value="${value}"]`).count(), 1);
    const fixedTable = await table.innerText();
    await page.locator("[data-conversion-list] summary").click();
    await page.locator("[data-list-input]").fill("123\n456");
    await page.locator("[data-precision]").selectOption("2");
    await page.locator("[data-swap]").click();
    await page.locator("[data-value]").fill("");
    if (item.from === "lb") {
      await page.locator("[data-from]").selectOption("lb");
      await page.locator('[data-pound-mode][value="compound"]').check();
      await page.locator("[data-extra-ounces]").fill("");
      assert.equal(await page.locator("[data-copy]").isDisabled(), true);
    }
    assert.equal(await table.innerText(), fixedTable, "Reference values retain their stated direction and precision");
    const listBefore = await page.locator("[data-list-input]").inputValue();
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    await button.focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("[data-from]").inputValue(), item.from);
    assert.equal(await page.locator("[data-to]").inputValue(), item.to);
    assert.equal(await page.locator("[data-value]").inputValue(), item.value);
    assert.equal(await page.locator("[data-value]").evaluate(el => el === document.activeElement), true);
    assert.equal(await page.locator("[data-result]").innerText(), item.result);
    assert.equal(await page.locator("[data-precision]").inputValue(), "2");
    assert.equal(await page.locator("[data-list-input]").inputValue(), listBefore, "Loading a single reference does not overwrite the user's list");
    if (item.from === "lb") assert.equal(await page.locator('[data-pound-mode][value="decimal"]').isChecked(), true);
    await page.locator("[data-copy]").click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${item.result} ${item.symbol}`);
    await page.locator("[data-swap]").click();
    await page.locator("[data-swap]").click();
    assert.equal(await page.locator("[data-value]").inputValue(), item.value);
    await page.locator("[data-precision]").selectOption("6");
    assert.equal(await page.locator("[data-result]").innerText(), item.table);
    assert.equal(await table.innerText(), fixedTable);
    assert.deepEqual(requests, [], "Reference loading and calculation stay local");
    page.off("request", record);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${item.path} ${theme} ${width}`);
        const box = await button.boundingBox();
        assert.ok(box && box.height >= 44 && box.width >= 44);
        if (width === 375) await table.screenshot({ path: `/tmp/unitconverterbase-${item.from}-reference-${theme}.png` });
      }
    }
  }
  const fallback = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await fallback.newPage();
  for (const item of cases) {
    await staticPage.goto(base + item.path);
    const button = staticPage.locator(`[data-reference-value][data-case-value="${item.value}"]`);
    assert.equal(await button.isDisabled(), true);
    assert.equal(await button.innerText(), item.value);
    assert.equal(await button.locator("xpath=ancestor::tr").locator("td").last().innerText(), item.table);
    assert.match(await staticPage.locator("#conversion-table").innerText(), /always shows.*6 decimal places/);
  }
  await fallback.close();
  await page.goto(base + "/weight/grams-to-ounces/");
  assert.equal(await page.locator("[data-reference-value]").count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS: query reference values, fixed SSG answers, keyboard loading after swaps and invalid compound input, precision/copy, independent lists, local execution, no-JS, 44px targets and Day/Night layouts.");
} finally { await browser.close(); }
