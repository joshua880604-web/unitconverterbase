import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  headless: true,
});
const context = await browser.newContext({
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
const panel = page.locator("[data-conversion-list]");
const input = page.locator("[data-list-input]");
const results = page.locator("[data-list-rows] strong");
const status = page.locator("[data-list-status]");
const copy = page.locator("[data-list-copy]");
const cm = "/length/cm-to-inches/";
const kg = "/weight/kg-to-lbs/";
try {
  await page.goto(base + cm);
  await panel.locator("summary").click();
  assert.equal(await input.isEnabled(), true);
  assert.equal(await copy.isDisabled(), true);
  const requests: string[] = [];
  const record = (r: { url(): string }) => requests.push(r.url());
  page.on("request", record);
  await input.fill("2.54\n10\n40");
  assert.deepEqual(await results.allTextContents(), [
    "1 in",
    "3.937 in",
    "15.748 in",
  ]);
  await copy.click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    '"Centimeters (cm)","Inches (in)"\r\n"2.54","1"\r\n"10","3.937"\r\n"40","15.748"',
  );
  await page.locator("[data-precision]").selectOption("2");
  assert.deepEqual(await results.allTextContents(), [
    "1 in",
    "3.94 in",
    "15.75 in",
  ]);
  await page.locator("[data-value]").fill("");
  assert.equal(await page.locator("[data-result]").innerText(), "—");
  assert.equal(
    await copy.isEnabled(),
    true,
    "List is independent of the main input",
  );
  assert.equal(await results.count(), 3);
  await page.locator("[data-swap]").click();
  assert.match(
    await page.locator("[data-list-direction]").innerText(),
    /Inches \(in\) → Centimeters \(cm\)/,
  );
  assert.equal(await results.first().innerText(), "2.54 cm");
  await input.fill("2.54\n10\n40");
  await page.locator("[data-conversion-example]").first().click();
  assert.equal(await page.locator("[data-value]").inputValue(), "40");
  assert.equal(await page.locator("[data-from]").inputValue(), "cm");
  assert.equal(await page.locator("[data-to]").inputValue(), "inch");
  assert.equal(await results.last().innerText(), "15.75 in");
  await page.locator('[data-quick-value="15"]').click();
  assert.equal(await page.locator("[data-value]").inputValue(), "15");
  assert.equal(await input.inputValue(), "2.54\n10\n40");
  await input.fill("2.54\n\n1,000");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.equal(await input.getAttribute("aria-invalid"), "true");
  assert.match(await status.innerText(), /Line 3.*grouping commas/);
  await page.locator("[data-to]").selectOption("m");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  await input.fill("100");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(await results.first().innerText(), "1 m");
  await input.fill(Array(51).fill("1").join("\n"));
  assert.equal(await results.count(), 0);
  assert.match(await status.innerText(), /50 values/);
  await input.fill(Array(50).fill("1").join("\n"));
  assert.equal(await results.count(), 50);
  await page.locator("[data-list-clear]").click();
  assert.equal(await input.inputValue(), "");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await page.locator("[data-value]").inputValue(), "15");
  assert.equal(await page.locator("[data-to]").inputValue(), "inch");
  await page.locator("[data-list-example]").click();
  assert.equal(await results.count(), 4);
  assert.equal(requests.length, 0);
  page.off("request", record);
  await page.goto(base + kg);
  await panel.locator("summary").click();
  await input.fill("23\n32\n80");
  requests.length = 0;
  page.on("request", record);
  assert.deepEqual(await results.allTextContents(), [
    "50.7063 lb",
    "70.5479 lb",
    "176.3698 lb",
  ]);
  await copy.click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /^"Kilograms \(kg\)","Pounds \(lb\)"/,
  );
  await page.locator("[data-to]").selectOption("oz");
  assert.match(await results.first().innerText(), /oz$/);
  assert.match(
    await page.locator("[data-list-direction]").innerText(),
    /Ounces/,
  );
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-from]").inputValue(), "oz");
  assert.match(await results.first().innerText(), /kg$/);
  await input.fill("23\n32\n80");
  await page.locator("[data-conversion-example]").nth(1).click();
  assert.equal(await page.locator("[data-value]").inputValue(), "80");
  assert.equal(await page.locator("[data-from]").inputValue(), "kg");
  assert.equal(await page.locator("[data-to]").inputValue(), "lb");
  assert.equal(await results.first().innerText(), "50.7063 lb");
  await page.locator("[data-precision]").selectOption("0");
  await copy.click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /"23","51"/,
  );
  await input.fill("23\n-0\n1e400");
  assert.equal(await results.count(), 0);
  assert.match(await status.innerText(), /Line 3.*numeric range/);
  await page.locator("[data-list-example]").click();
  assert.equal(await results.count(), 4);
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(requests.length, 0);
  page.off("request", record);
  for (const route of [cm, kg]) {
    await page.goto(base + route);
    await panel.locator("summary").click();
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      await page.locator("[data-list-example]").click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${route} ${theme} ${width}`,
        );
        await page.evaluate(() => scrollTo(0, 0));
        if (width === 375 || width === 1440)
          await page.screenshot({
            path: `/tmp/unitconverterbase-list-${route === cm ? "cm" : "kg"}-${theme}-${width}.png`,
            fullPage: true,
          });
      }
    }
  }
  await page.evaluate(
    String.raw`Object.defineProperty(navigator.clipboard,"writeText",{value:async()=>{throw new Error("blocked");}});`,
  );
  await copy.click();
  assert.match(await status.innerText(), /Copy unavailable/);
  const fallbackContext = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 900 },
  });
  const fallback = await fallbackContext.newPage();
  for (const route of [cm, kg]) {
    await fallback.goto(base + route);
    assert.equal(
      await fallback.locator("[data-list-input]").isDisabled(),
      true,
    );
    assert.equal(
      await fallback.locator("[data-conversion-example]").first().isDisabled(),
      true,
    );
    assert.ok(
      (await fallback.locator("#conversion-table tbody tr").count()) > 5,
    );
    assert.ok(
      (await fallback.locator("#measurement-guide").innerText()).length > 200,
    );
  }
  await fallbackContext.close();
  await page.goto(base + "/length/inches-to-cm/");
  assert.equal(await panel.count(), 1);
  assert.equal(await page.locator("[data-conversion-example]").count(), 2);
  await page.goto(base + "/length/");
  assert.equal(await panel.count(), 0);
  assert.equal(await page.locator("[data-conversion-example]").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: local multi-value conversions, current units and precision, independent input, examples, invalid-row clearing, 50-row bound, CSV quoting, swap and case synchronization, clipboard fallback, no-JS and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
