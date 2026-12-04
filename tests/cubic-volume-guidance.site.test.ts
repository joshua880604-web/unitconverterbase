import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const feet = "/volume/cubic-feet-to-cubic-yards/";
const yards = "/volume/cubic-yards-to-cubic-feet/";
const panel = page.locator("[data-conversion-list]");
const input = page.locator("[data-list-input]");
const results = page.locator("[data-list-rows] strong");
const copy = page.locator("[data-list-copy]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const main = page.locator("[data-value]");
const status = page.locator("[data-list-status]");
const guide = page.locator("#cubic-volume-guide");

try {
  await page.goto(base + feet);
  await panel.locator("summary").click();
  assert.match(await page.locator("[data-list-note]").innerText(), /without a total/);
  assert.match(await page.locator("#measurement-guide").innerText(), /6 ÷ 12/);
  const diagram = await guide.innerText();
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await page.locator("[data-list-example]").click();
  assert.deepEqual(await results.allTextContents(), ["0.3333 yd³", "1 yd³", "1.1111 yd³", "2 yd³"]);
  await precision.selectOption("8");
  assert.deepEqual(await results.allTextContents(), ["0.33333333 yd³", "1 yd³", "1.11111111 yd³", "2 yd³"]);
  await copy.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Cubic feet (ft³)","Cubic yards (yd³)"\r\n"9","0.33333333"\r\n"27","1"\r\n"30","1.11111111"\r\n"54","2"');
  await main.fill("");
  assert.equal(await copy.isEnabled(), true);
  assert.equal(await results.count(), 4, "List stays independent from main input");
  await page.locator("[data-swap]").click();
  assert.equal(await from.inputValue(), "yd3");
  assert.equal(await to.inputValue(), "ft3");
  assert.equal(await results.first().innerText(), "9 ft³");
  await input.fill("9\n27\n30\n54");
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await from.inputValue(), "ft3");
  assert.equal(await to.inputValue(), "yd3");
  assert.equal(await main.inputValue(), "30");
  assert.equal(await page.locator("[data-result]").innerText(), "1.11111111");
  assert.equal(await input.inputValue(), "9\n27\n30\n54");
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await main.inputValue(), "9");
  await to.selectOption("l");
  await input.fill("1\n0");
  assert.deepEqual(await results.allTextContents(), ["28.31684659 L", "0 L"]);
  await copy.click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^"Cubic feet \(ft³\)","Liters \(L\)"/);
  await input.fill("1\n\n27 ft³");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 3.*unit labels/);
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await results.count(), 0, "Changing units does not expose a partial invalid list");
  await page.locator("[data-list-example]").click();
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(await guide.innerText(), diagram, "Unit definition illustration stays fixed");
  assert.equal(requests.length, 0);
  page.off("request", record);

  await page.goto(base + yards);
  await panel.locator("summary").click();
  assert.match(await page.locator("#measurement-guide").innerText(), /14 whole bags/);
  requests.length = 0;
  page.on("request", record);
  await page.locator("[data-list-example]").click();
  assert.deepEqual(await results.allTextContents(), ["6.75 ft³", "13.5 ft³", "27 ft³", "54 ft³"]);
  await precision.selectOption("0");
  assert.deepEqual(await results.allTextContents(), ["7 ft³", "14 ft³", "27 ft³", "54 ft³"]);
  await copy.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Cubic yards (yd³)","Cubic feet (ft³)"\r\n"0.25","7"\r\n"0.5","14"\r\n"1","27"\r\n"2","54"');
  await precision.selectOption("6");
  assert.equal(await results.first().innerText(), "6.75 ft³");
  await to.selectOption("m3");
  assert.equal(await results.first().innerText(), "0.191139 m³");
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await from.inputValue(), "yd3");
  assert.equal(await to.inputValue(), "ft3");
  assert.equal(await main.inputValue(), "2");
  assert.equal(await page.locator("[data-result]").innerText(), "54");
  assert.equal(await input.inputValue(), "0.25\n0.5\n1\n2");
  assert.equal(await results.first().innerText(), "6.75 ft³");
  await page.locator("[data-swap]").click();
  await input.fill("0\n27\n54");
  assert.deepEqual(await results.allTextContents(), ["0 yd³", "1 yd³", "2 yd³"]);
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await main.inputValue(), "1");
  await input.fill("1\n1e308");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 2.*too large/);
  await page.locator("[data-list-clear]").click();
  assert.equal(await input.inputValue(), "");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(requests.length, 0);
  page.off("request", record);

  for (const route of [feet, yards]) {
    await page.goto(base + route);
    await panel.locator("summary").click();
    await page.locator("[data-list-example]").click();
    assert.match(await guide.locator("figcaption").innerText(), /27 ft³ = 1 yd³/);
    assert.match(await guide.locator("svg desc").textContent() ?? "", /Three layers of nine/);
    assert.equal(await guide.locator('a[href="/construction/cubic-yard-calculator/"]').count(), 1);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}`);
        if (width === 375) {
          await guide.screenshot({ path: `/tmp/unitconverterbase-${route === feet ? "cubic-feet" : "cubic-yards"}-guide-${theme}.png` });
          await panel.screenshot({ path: `/tmp/unitconverterbase-${route === feet ? "cubic-feet" : "cubic-yards"}-list-${theme}.png` });
        }
      }
    }
  }
  await guide.locator('a[href="/construction/cubic-yard-calculator/"]').click();
  assert.equal(new URL(page.url()).pathname, "/construction/cubic-yard-calculator/");
  const fallbackContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await fallbackContext.newPage();
  for (const route of [feet, yards]) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-conversion-example]").first().isDisabled(), true);
    assert.equal(await fallback.locator("#cubic-volume-guide svg").count(), 1);
    assert.match(await fallback.locator("#cubic-volume-guide figcaption").innerText(), /27 ft³ = 1 yd³/);
    assert.ok((await fallback.locator("#measurement-guide").innerText()).length > 500);
    assert.equal(await fallback.locator("#examples .case-result").count(), 2);
  }
  await fallbackContext.close();
  await page.goto(base + "/volume/liters-to-us-gallons/");
  assert.equal(await guide.count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS: cubic-unit factor and accessible cube diagram, fractional volumes and zero, unchanged full precision, CSV units, swap and case restoration, independent lists, invalid-row clearing, dimension-tool link, local calculations, no-JS and Day/Night at seven widths.");
} finally {
  await browser.close();
}
