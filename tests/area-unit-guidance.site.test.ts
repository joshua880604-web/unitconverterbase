import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const feet = "/area/square-feet-to-square-meters/";
const meters = "/area/square-meters-to-square-feet/";
const panel = page.locator("[data-conversion-list]");
const input = page.locator("[data-list-input]");
const results = page.locator("[data-list-rows] strong");
const copy = page.locator("[data-list-copy]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const main = page.locator("[data-value]");
const status = page.locator("[data-list-status]");
const guide = page.locator("#area-unit-guide");

try {
  await page.goto(base + feet);
  await panel.locator("summary").click();
  assert.match(await page.locator("[data-list-note]").innerText(), /not room lengths/);
  assert.match(await page.locator("#measurement-guide").innerText(), /price per ft²/);
  assert.match(await guide.locator(".formula").innerText(), /0.09290304 m²/);
  const svg = guide.locator("svg");
  const largeSide = Number(await svg.locator("rect").first().getAttribute("width"));
  const smallSide = Number(await svg.locator("[data-square-foot]").getAttribute("width"));
  assert.ok(Math.abs(smallSide / largeSide - 0.3048) < 1e-12);
  assert.ok(Math.abs((smallSide / largeSide) ** 2 - 0.09290304) < 1e-12);
  const fixedGuide = await guide.innerText();
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await input.fill("1\n100\n250");
  assert.deepEqual(await results.allTextContents(), ["0.0929 m²", "9.2903 m²", "23.2258 m²"]);
  await precision.selectOption("8");
  assert.deepEqual(await results.allTextContents(), ["0.09290304 m²", "9.290304 m²", "23.22576 m²"]);
  await copy.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Square feet (ft²)","Square meters (m²)"\r\n"1","0.09290304"\r\n"100","9.290304"\r\n"250","23.22576"');
  await main.fill("");
  assert.equal(await copy.isEnabled(), true);
  assert.equal(await results.count(), 3);
  await page.locator("[data-swap]").click();
  assert.equal(await from.inputValue(), "m2");
  assert.equal(await to.inputValue(), "ft2");
  assert.equal(await results.first().innerText(), "1 ft²");
  await input.fill("1\n100\n250");
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await from.inputValue(), "ft2");
  assert.equal(await to.inputValue(), "m2");
  assert.equal(await main.inputValue(), "1000");
  assert.equal(await page.locator("[data-result]").innerText(), "92.90304");
  assert.equal(await input.inputValue(), "1\n100\n250");
  await to.selectOption("in2");
  assert.equal(await results.first().innerText(), "144 in²");
  await copy.click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^"Square feet \(ft²\)","Square inches \(in²\)"/);
  await input.fill("100\n\n1,000");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 3.*grouping commas/);
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await main.inputValue(), "100");
  assert.equal(await results.count(), 0);
  await page.locator("[data-list-example]").click();
  assert.equal(await input.inputValue(), "100\n250\n500\n1000");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(await guide.innerText(), fixedGuide);
  assert.equal(requests.length, 0);
  page.off("request", record);

  await page.goto(base + meters);
  await panel.locator("summary").click();
  assert.match(await page.locator("[data-list-note]").innerText(), /does not turn gross area into usable area/);
  await precision.selectOption("6");
  requests.length = 0;
  page.on("request", record);
  await page.locator("[data-list-example]").click();
  assert.deepEqual(await results.allTextContents(), ["10.76391 ft²", "107.639104 ft²", "215.278208 ft²", "538.195521 ft²"]);
  await precision.selectOption("0");
  assert.deepEqual(await results.allTextContents(), ["11 ft²", "108 ft²", "215 ft²", "538 ft²"]);
  await copy.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Square meters (m²)","Square feet (ft²)"\r\n"1","11"\r\n"10","108"\r\n"20","215"\r\n"50","538"');
  await precision.selectOption("6");
  assert.equal(await results.last().innerText(), "538.195521 ft²");
  await to.selectOption("ha");
  assert.equal(await results.last().innerText(), "0.005 ha");
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await from.inputValue(), "m2");
  assert.equal(await to.inputValue(), "ft2");
  assert.equal(await main.inputValue(), "50");
  assert.equal(await page.locator("[data-result]").innerText(), "538.195521");
  assert.equal(await input.inputValue(), "1\n10\n20\n50");
  await page.locator("[data-swap]").click();
  await input.fill("0\n100");
  assert.deepEqual(await results.allTextContents(), ["0 m²", "9.290304 m²"]);
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await main.inputValue(), "20");
  assert.equal(await page.locator("[data-result]").innerText(), "215.278208");
  await input.fill("1\n1e308");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 2.*too large/);
  await page.locator("[data-list-clear]").click();
  assert.equal(await input.inputValue(), "");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(requests.length, 0);
  page.off("request", record);

  for (const route of [feet, meters]) {
    await page.goto(base + route);
    await panel.locator("summary").click();
    await page.locator("[data-list-example]").click();
    assert.match(await guide.locator("svg desc").textContent() ?? "", /same length scale/);
    assert.equal(await guide.locator('a[href="/construction/square-footage-calculator/"]').count(), 1);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}`);
        if (width === 375) {
          await guide.screenshot({ path: `/tmp/unitconverterbase-${route === feet ? "square-feet" : "square-meters"}-guide-${theme}.png` });
          await panel.screenshot({ path: `/tmp/unitconverterbase-${route === feet ? "square-feet" : "square-meters"}-list-${theme}.png` });
        }
      }
    }
  }
  await guide.locator('a[href="/construction/square-footage-calculator/"]').click();
  assert.equal(new URL(page.url()).pathname, "/construction/square-footage-calculator/");
  const fallbackContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await fallbackContext.newPage();
  for (const route of [feet, meters]) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-conversion-example]").first().isDisabled(), true);
    assert.equal(await fallback.locator("#area-unit-guide svg rect").count(), 2);
    assert.match(await fallback.locator("#area-unit-guide .formula").innerText(), /0.09290304 m²/);
    assert.ok((await fallback.locator("#measurement-guide").innerText()).length > 500);
    assert.equal(await fallback.locator("#examples .case-result").count(), 2);
  }
  await fallbackContext.close();
  await page.goto(base + "/area/acres-to-square-feet/");
  assert.equal(await guide.count(), 0);
  assert.equal(await panel.count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS: squared area factors and proportional accessible SVG, area-list precision and CSV units, swap, case restoration, independent inputs, invalid-row clearing, measurement conventions, dimension-tool link, local calculations, no-JS and Day/Night at seven widths.");
} finally {
  await browser.close();
}
