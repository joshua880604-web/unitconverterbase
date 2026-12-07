import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const psi = "/pressure/psi-to-bar/";
const bar = "/pressure/bar-to-psi/";
const panel = page.locator("[data-conversion-list]");
const input = page.locator("[data-list-input]");
const results = page.locator("[data-list-rows] strong");
const copy = page.locator("[data-list-copy]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const main = page.locator("[data-value]");
const status = page.locator("[data-list-status]");
const guide = page.locator("#pressure-reference");

try {
  await page.goto(base + psi);
  await panel.locator("summary").click();
  assert.match(await page.locator("[data-list-note]").innerText(), /CSV labels the units only/);
  assert.match(await guide.innerText(), /Actual atmospheric pressure varies/);
  assert.deepEqual(await guide.locator('[data-pressure-row="g"] th, [data-pressure-row="g"] td').allTextContents(), ["Gauge", "32 psi (g)", "2.206322 bar (g)"]);
  assert.deepEqual(await guide.locator('[data-pressure-row="a"] th, [data-pressure-row="a"] td').allTextContents(), ["Absolute", "46.695949 psi (a)", "3.219572 bar (a)"]);
  const fixedPsiGuide = await guide.innerText();
  await precision.selectOption("6");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await input.fill("-10\n0\n32");
  assert.deepEqual(await results.allTextContents(), ["-0.689476 bar", "0 bar", "2.206322 bar"]);
  await copy.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '"Pounds per square inch (psi)","Bar (bar)"\r\n"-10","-0.689476"\r\n"0","0"\r\n"32","2.206322"');
  await precision.selectOption("2");
  assert.deepEqual(await results.allTextContents(), ["-0.69 bar", "0 bar", "2.21 bar"]);
  await main.fill("");
  assert.equal(await results.count(), 3);
  assert.equal(await copy.isEnabled(), true);
  await page.locator("[data-swap]").click();
  assert.equal(await from.inputValue(), "bar");
  assert.equal(await to.inputValue(), "psi");
  assert.equal(await results.first().innerText(), "-10 psi");
  await input.fill("-10\n0\n32");
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await from.inputValue(), "psi");
  assert.equal(await to.inputValue(), "bar");
  assert.equal(await main.inputValue(), "32");
  assert.equal(await page.locator("[data-result]").innerText(), "2.21");
  assert.equal(await input.inputValue(), "-10\n0\n32");
  await to.selectOption("kpa");
  assert.equal(await results.last().innerText(), "220.63 kPa");
  await input.fill("32\n35 psig");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 2.*unit labels/);
  await page.locator("[data-list-example]").click();
  assert.equal(await input.inputValue(), "30\n32\n35\n100");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await main.inputValue(), "100");
  assert.equal(await to.inputValue(), "bar");
  assert.equal(await guide.innerText(), fixedPsiGuide, "Worked reference example stays fixed");
  assert.equal(requests.length, 0);
  page.off("request", record);

  await page.goto(base + bar);
  await panel.locator("summary").click();
  assert.match(await page.locator("[data-list-note]").innerText(), /CSV headers contain units only/);
  assert.deepEqual(await guide.locator('[data-pressure-row="g"] th, [data-pressure-row="g"] td').allTextContents(), ["Gauge", "2.5 bar (g)", "36.259434 psi (g)"]);
  assert.deepEqual(await guide.locator('[data-pressure-row="a"] th, [data-pressure-row="a"] td').allTextContents(), ["Absolute", "3.51325 bar (a)", "50.955383 psi (a)"]);
  const fixedBarGuide = await guide.innerText();
  await precision.selectOption("6");
  requests.length = 0;
  page.on("request", record);
  await page.locator("[data-list-example]").click();
  assert.deepEqual(await results.allTextContents(), ["14.503774 psi", "31.908302 psi", "36.259434 psi", "87.022643 psi"]);
  await copy.click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^"Bar \(bar\)","Pounds per square inch \(psi\)"/);
  await from.selectOption("atm");
  await input.fill("0\n1");
  assert.deepEqual(await results.allTextContents(), ["0 psi", "14.695949 psi"]);
  await to.selectOption("bar");
  assert.deepEqual(await results.allTextContents(), ["0 bar", "1.01325 bar"]);
  await precision.selectOption("0");
  assert.equal(await results.last().innerText(), "1 bar");
  await precision.selectOption("6");
  assert.equal(await results.last().innerText(), "1.01325 bar");
  await to.selectOption("pa");
  assert.equal(await results.last().innerText(), "101,325 Pa");
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await from.inputValue(), "bar");
  assert.equal(await to.inputValue(), "psi");
  assert.equal(await main.inputValue(), "2.5");
  assert.equal(await page.locator("[data-result]").innerText(), "36.259434");
  await input.fill("-.2\n-0\n0");
  assert.deepEqual(await results.allTextContents(), ["-2.900755 psi", "0 psi", "0 psi"]);
  await page.locator("[data-swap]").click();
  await input.fill("-10\n0\n100");
  assert.deepEqual(await results.allTextContents(), ["-0.689476 bar", "0 bar", "6.894757 bar"]);
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await main.inputValue(), "6");
  await input.fill("1\n1e308");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 2.*too large/);
  await page.locator("[data-list-clear]").click();
  assert.equal(await input.inputValue(), "");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(await guide.innerText(), fixedBarGuide);
  assert.equal(requests.length, 0);
  page.off("request", record);

  for (const route of [psi, bar]) {
    await page.goto(base + route);
    await panel.locator("summary").click();
    await page.locator("[data-list-example]").click();
    assert.equal(await guide.locator('thead th[scope="col"]').count(), 3);
    assert.equal(await guide.locator('tbody th[scope="row"]').count(), 2);
    assert.equal(await guide.locator("caption").count(), 1);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}`);
        assert.ok(await guide.locator("table").evaluate(element => element.scrollWidth <= element.clientWidth), `Reference table ${route} ${theme} ${width}`);
        if (width === 375) {
          await guide.screenshot({ path: `/tmp/unitconverterbase-${route === psi ? "psi" : "bar"}-reference-${theme}.png` });
          await panel.screenshot({ path: `/tmp/unitconverterbase-${route === psi ? "psi" : "bar"}-list-${theme}.png` });
        }
      }
    }
  }
  const fallbackContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await fallbackContext.newPage();
  for (const route of [psi, bar]) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-conversion-example]").first().isDisabled(), true);
    assert.match(await fallback.locator("#pressure-reference").innerText(), /101,325 Pa/);
    assert.match(await fallback.locator("#measurement-guide").innerText(), /reference/);
    assert.equal(await fallback.locator("#pressure-reference tbody tr").count(), 2);
    assert.equal(await fallback.locator("#examples .case-result").count(), 2);
  }
  await fallbackContext.close();
  await page.goto(base + "/pressure/kpa-to-psi/");
  assert.equal(await guide.count(), 1);
  assert.equal(await panel.count(), 1);
  assert.match(await guide.locator('[data-pressure-row="g"]').innerText(), /220 kPa \(g\)/);
  assert.deepEqual(errors, []);
  console.log("PASS: pressure reference examples with explicit atmospheric assumption, signed and zero list readings without offsets, bar versus atm, exact CSV units, precision, swap, case restoration, invalid rows, local calculations, no-JS and Day/Night at seven widths.");
} finally {
  await browser.close();
}
