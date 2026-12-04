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
const copy = page.locator("[data-list-copy]");
const status = page.locator("[data-list-status]");
const examples = page.locator("[data-conversion-example]");
const mm = "/length/mm-to-inches/";
const temperature = "/temperature/celsius-to-fahrenheit/";
try {
  await page.goto(base + mm);
  await panel.locator("summary").click();
  await page.locator("[data-list-example]").click();
  assert.deepEqual(await results.allTextContents(), [
    "0.0394 in",
    "0.2362 in",
    "0.4724 in",
    "1 in",
  ]);
  assert.equal(await page.locator("[data-list-note]").count(), 0);
  assert.match(
    await page.locator("#measurement-guide").innerText(),
    /tolerance/,
  );
  const requests: string[] = [];
  const listener = (r: { url(): string }) => requests.push(r.url());
  page.on("request", listener);
  await page.locator("[data-precision]").selectOption("8");
  assert.deepEqual(await results.allTextContents(), [
    "0.03937008 in",
    "0.23622047 in",
    "0.47244094 in",
    "1 in",
  ]);
  await copy.click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /^"Millimeters \(mm\)","Inches \(in\)"/,
  );
  await page.locator("[data-swap]").click();
  assert.equal(await results.first().innerText(), "1 mm");
  await input.fill("1\n6\n12\n25.4");
  await examples.nth(1).click();
  assert.equal(await page.locator("[data-value]").inputValue(), "25.4");
  assert.equal(await page.locator("[data-from]").inputValue(), "mm");
  assert.equal(await page.locator("[data-to]").inputValue(), "inch");
  assert.equal(await page.locator("[data-result]").innerText(), "1");
  assert.equal(await results.first().innerText(), "0.03937008 in");
  await input.fill(".01\n6 mm");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 2/);
  await input.fill(".01\n6");
  assert.equal(await results.first().innerText(), "0.0003937 in");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(requests.length, 0);
  page.off("request", listener);
  await page.goto(base + temperature);
  await panel.locator("summary").click();
  requests.length = 0;
  page.on("request", listener);
  assert.match(
    await page.locator("[data-list-note]").innerText(),
    /absolute readings, not temperature differences/,
  );
  assert.match(
    await page.locator("#measurement-guide").innerText(),
    /increase of 18/,
  );
  await input.fill("-40\n0\n100");
  assert.deepEqual(await results.allTextContents(), [
    "-40 °F",
    "32 °F",
    "212 °F",
  ]);
  await copy.click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    '"Celsius (°C)","Fahrenheit (°F)"\r\n"-40","-40"\r\n"0","32"\r\n"100","212"',
  );
  await page.locator("[data-to]").selectOption("k");
  await input.fill("-273.15\n0");
  assert.deepEqual(await results.allTextContents(), ["0 K", "273.15 K"]);
  await page.locator("[data-precision]").selectOption("0");
  await input.fill("0\n-273.1500001");
  assert.equal(await results.count(), 0);
  assert.equal(await copy.isDisabled(), true);
  assert.match(await status.innerText(), /Line 2.*absolute zero/);
  assert.notEqual(
    await page.locator("[data-result]").innerText(),
    "—",
    "Main input remains independent",
  );
  await input.fill("-273.15\n0");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(await results.first().innerText(), "0 K");
  await page.locator("[data-from]").selectOption("k");
  assert.equal(await results.count(), 0);
  assert.match(await status.innerText(), /Line 1.*absolute zero/);
  await input.fill("0\n273.15");
  await page.locator("[data-to]").selectOption("f");
  await page.locator("[data-precision]").selectOption("4");
  assert.deepEqual(await results.allTextContents(), ["-459.67 °F", "32 °F"]);
  await input.fill("0\n-0.0001");
  assert.equal(await results.count(), 0);
  assert.match(await status.innerText(), /Line 2.*absolute zero/);
  await page.locator("[data-list-example]").click();
  assert.equal(
    await results.count(),
    4,
    "Nonnegative sample works with Kelvin source",
  );
  assert.equal(await input.getAttribute("aria-invalid"), null);
  await examples.nth(1).click();
  assert.equal(await page.locator("[data-from]").inputValue(), "c");
  assert.equal(await page.locator("[data-to]").inputValue(), "f");
  assert.equal(await page.locator("[data-value]").inputValue(), "180");
  assert.equal(await page.locator("[data-result]").innerText(), "356");
  assert.deepEqual(await results.allTextContents(), [
    "32 °F",
    "68 °F",
    "98.6 °F",
    "212 °F",
  ]);
  await page.locator("[data-swap]").click();
  await input.fill("-459.67\n-40\n32");
  assert.deepEqual(await results.allTextContents(), [
    "-273.15 °C",
    "-40 °C",
    "0 °C",
  ]);
  await input.fill("0\n-459.6701");
  assert.equal(await results.count(), 0);
  assert.match(await status.innerText(), /Line 2.*absolute zero/);
  await examples.first().click();
  assert.equal(await page.locator("[data-value]").inputValue(), "30");
  assert.equal(await page.locator("[data-result]").innerText(), "86");
  await page.locator("[data-list-clear]").click();
  assert.equal(await results.count(), 0);
  assert.equal(await input.getAttribute("aria-invalid"), null);
  assert.equal(requests.length, 0);
  page.off("request", listener);
  for (const route of [mm, temperature]) {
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
            path: `/tmp/unitconverterbase-list-${route === mm ? "mm" : "temperature"}-${theme}-${width}.png`,
            fullPage: true,
          });
      }
    }
  }
  const fallbackContext = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 900 },
  });
  const fallback = await fallbackContext.newPage();
  for (const route of [mm, temperature]) {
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
      (await fallback.locator("#measurement-guide").innerText()).length > 200,
    );
    assert.equal(await fallback.locator("#examples .case-result").count(), 2);
  }
  await fallback.goto(base + temperature);
  await fallback.locator('[data-conversion-list] summary').click();
  assert.match(
    await fallback.locator("[data-list-note]").innerText(),
    /absolute readings/,
  );
  await fallbackContext.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: millimeter list resolution, unchanged full-factor results, temperature offsets and all source-unit absolute-zero boundaries before rounding, Kelvin-safe samples, current units and precision, CSV, cases, local calculations, no-JS and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
