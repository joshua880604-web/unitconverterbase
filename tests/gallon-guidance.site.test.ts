import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  headless: true,
});
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const liters = "/volume/liters-to-us-gallons/";
const gallons = "/volume/us-gallons-to-liters/";
const panel = page.locator("[data-conversion-list]");
const input = page.locator("[data-list-input]");
const results = page.locator("[data-list-rows] strong");
const copy = page.locator("[data-list-copy]");
const direction = page.locator("[data-list-direction]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const main = page.locator("[data-value]");
const status = page.locator("[data-list-status]");
const table = page.locator("#gallon-comparison table");

try {
  await page.goto(base + liters);
  await panel.locator("summary").click();
  assert.match(await page.locator("[data-list-note]").innerText(), /US liquid gallons and Imperial gallons are different/);
  assert.deepEqual(await table.locator("tbody tr").last().locator("th,td").allTextContents(), ["50", "13.208603", "10.998462"]);
  const fixedLitersTable = await table.innerText();
  await precision.selectOption("6");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await input.fill("3.785411784\n20\n50");
  assert.deepEqual(await results.allTextContents(), ["1 US gal", "5.283441 US gal", "13.208603 US gal"]);
  await copy.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Liters (L)","US liquid gallons (US gal)"\r\n"3.785411784","1"\r\n"20","5.283441"\r\n"50","13.208603"');
  await to.selectOption("impgal");
  assert.equal(await results.last().innerText(), "10.998462 Imp gal");
  assert.match(await direction.innerText(), /Liters \(L\) → Imperial gallons \(Imp gal\)/);
  await copy.click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^"Liters \(L\)","Imperial gallons \(Imp gal\)"/);
  await input.fill("4.54609");
  assert.equal(await results.first().innerText(), "1 Imp gal");
  await main.fill("");
  assert.equal(await results.count(), 1, "List does not depend on the main input");
  await page.locator("[data-swap]").click();
  assert.equal(await from.inputValue(), "impgal");
  assert.equal(await to.inputValue(), "l");
  await input.fill("1\n20");
  assert.deepEqual(await results.allTextContents(), ["4.54609 L", "90.9218 L"]);
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await from.inputValue(), "l");
  assert.equal(await to.inputValue(), "usgal");
  assert.equal(await main.inputValue(), "50");
  assert.equal(await page.locator("[data-result]").innerText(), "13.208603");
  assert.equal(await input.inputValue(), "1\n20");
  assert.equal(await results.last().innerText(), "5.283441 US gal");
  assert.equal(await table.innerText(), fixedLitersTable, "Reference comparison stays fixed when units change");
  await input.fill("1\n\n20 Imp gal");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 3.*unit labels/);
  await page.locator("[data-list-example]").click();
  assert.equal(await input.inputValue(), "1\n10\n20\n50");
  assert.equal(await results.count(), 4);
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(requests.length, 0);
  page.off("request", record);

  await page.goto(base + gallons);
  await panel.locator("summary").click();
  assert.match(await page.locator("[data-list-note]").innerText(), /separate lists/);
  assert.deepEqual(await table.locator("tbody tr").last().locator("th,td").allTextContents(), ["20", "75.708236", "90.9218"]);
  const fixedGallonsTable = await table.innerText();
  await precision.selectOption("8");
  requests.length = 0;
  page.on("request", record);
  await input.fill("1\n2.5\n5\n20");
  assert.deepEqual(await results.allTextContents(), ["3.78541178 L", "9.46352946 L", "18.92705892 L", "75.70823568 L"]);
  await copy.click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^"US liquid gallons \(US gal\)","Liters \(L\)"/);
  await from.selectOption("impgal");
  assert.deepEqual(await results.allTextContents(), ["4.54609 L", "11.365225 L", "22.73045 L", "90.9218 L"]);
  await precision.selectOption("0");
  assert.equal(await results.last().innerText(), "91 L");
  await copy.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Imperial gallons (Imp gal)","Liters (L)"\r\n"1","5"\r\n"2.5","11"\r\n"5","23"\r\n"20","91"');
  await precision.selectOption("8");
  assert.equal(await results.last().innerText(), "90.9218 L");
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await from.inputValue(), "usgal");
  assert.equal(await to.inputValue(), "l");
  assert.equal(await main.inputValue(), "20");
  assert.equal(await page.locator("[data-result]").innerText(), "75.70823568");
  assert.equal(await results.first().innerText(), "3.78541178 L");
  await page.locator("[data-swap]").click();
  await input.fill("3.785411784\n7.570823568");
  assert.deepEqual(await results.allTextContents(), ["1 US gal", "2 US gal"]);
  await to.selectOption("impgal");
  await input.fill("4.54609\n9.09218");
  assert.deepEqual(await results.allTextContents(), ["1 Imp gal", "2 Imp gal"]);
  assert.equal(await table.innerText(), fixedGallonsTable);
  await input.fill("1\n1e400");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 2.*numeric range/);
  await page.locator("[data-list-clear]").click();
  assert.equal(await input.inputValue(), "");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  await page.locator("[data-list-example]").click();
  assert.equal(await input.inputValue(), "1\n2.5\n5\n20");
  assert.equal(requests.length, 0);
  page.off("request", record);

  for (const route of [liters, gallons]) {
    await page.goto(base + route);
    await panel.locator("summary").click();
    await page.locator("[data-list-example]").click();
    assert.equal(await table.locator("caption").count(), 1);
    assert.equal(await table.locator('thead th[scope="col"]').count(), 3);
    assert.equal(await table.locator('tbody th[scope="row"]').count(), 5);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}`);
        assert.ok(await table.evaluate(element => element.scrollWidth <= element.clientWidth), `Comparison table ${route} ${theme} ${width}`);
        if (width === 375) {
          await page.locator("#gallon-comparison").screenshot({ path: `/tmp/unitconverterbase-${route === liters ? "liters" : "gallons"}-comparison-${theme}.png` });
          await panel.screenshot({ path: `/tmp/unitconverterbase-${route === liters ? "liters" : "gallons"}-list-${theme}.png` });
        }
      }
    }
  }
  const fallbackContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await fallbackContext.newPage();
  for (const route of [liters, gallons]) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-conversion-example]").first().isDisabled(), true);
    assert.equal(await fallback.locator("#gallon-comparison tbody tr").count(), 5);
    assert.match(await fallback.locator("#measurement-guide").innerText(), /3\.785411784/);
    assert.match(await fallback.locator("#gallon-comparison").innerText(), /Fixed reference values/);
    assert.equal(await fallback.locator("#examples .case-result").count(), 2);
  }
  await fallbackContext.close();
  await page.goto(base + "/volume/ml-to-us-fl-oz/");
  assert.equal(await table.count(), 0);
  assert.equal(await panel.count(), 1);
  assert.equal(await page.locator("#fluid-ounce-guide").count(), 1);
  await page.goto(base + "/volume/");
  assert.equal(await panel.count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS: directional US liquid/Imperial comparison tables, exact list factors, explicit CSV units, precision and swap, independent input, case restoration, invalid-row clearing, local calculations, no-JS and Day/Night at seven widths.");
} finally {
  await browser.close();
}
