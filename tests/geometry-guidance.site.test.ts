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
const area = "/construction/square-footage-calculator/";
const volume = "/construction/cubic-yard-calculator/";
const rows = page.locator("[data-sections] [data-section]");
const first = (s: string) => rows.first().locator(s);
const result = page.locator("[data-result]");
const examples = page.locator("[data-geometry-example]");
try {
  await page.goto(base + area);
  await examples.first().waitFor();
  assert.equal(await examples.count(), 2);
  assert.match(
    await first("[data-geometry-calculation]").innerText(),
    /12 ft length × 10 ft width/,
  );
  assert.match(
    await page.locator("#planning-guide").innerText(),
    /perpendicular/,
  );
  const requests: string[] = [];
  const listener = (r: { url(): string }) => requests.push(r.url());
  page.on("request", listener);
  await examples.nth(1).click();
  assert.equal(await rows.count(), 2);
  assert.equal(await result.innerText(), "144");
  assert.match(
    await rows.nth(1).locator("[data-geometry-calculation]").innerText(),
    /6 ft length × 4 ft width/,
  );
  await page.locator("[data-copy]").click();
  let copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /Area 1: Rectangle/);
  assert.match(copied, /Area 2: Rectangle/);
  await first("[data-length]").fill("");
  assert.equal(await result.innerText(), "—");
  assert.deepEqual(
    await rows.locator("[data-geometry-calculation]").allTextContents(),
    ["", ""],
  );
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await examples.first().click();
  assert.equal(await rows.count(), 1);
  assert.equal(await result.innerText(), "120");
  assert.equal(await first("[data-length]").getAttribute("aria-invalid"), null);
  await first("[data-shape]").selectOption("triangle");
  assert.equal(await result.innerText(), "60");
  assert.match(
    await first("[data-geometry-calculation]").innerText(),
    /perpendicular height ÷ 2/,
  );
  await first("[data-quantity]").fill("2");
  assert.equal(await result.innerText(), "120");
  assert.match(
    await first("[data-geometry-calculation]").innerText(),
    /quantity 2 = 120 ft²/,
  );
  await first("[data-shape]").selectOption("circle");
  await first("[data-diameter]").fill("10");
  await first("[data-quantity]").fill("1");
  assert.equal(await result.innerText(), "78.5398");
  assert.match(
    await first("[data-geometry-calculation]").innerText(),
    /diameter ÷ 2/,
  );
  await first("[data-unit]").selectOption("m");
  await first("[data-diameter]").fill("3.048");
  assert.equal(await result.innerText(), "78.5398");
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await result.innerText(), "79");
  await page.locator("[data-precision]").selectOption("4");
  assert.equal(await result.innerText(), "78.5398");
  await first("[data-diameter]").fill("0");
  assert.equal(await result.innerText(), "0");
  assert.match(
    await first("[data-geometry-calculation]").innerText(),
    /= 0 ft²/,
  );
  await page.locator("[data-reset]").click();
  assert.equal(await first("[data-shape]").inputValue(), "rectangle");
  assert.equal(await result.innerText(), "120");
  assert.equal(requests.length, 0);
  page.off("request", listener);
  await page.goto(base + volume);
  await examples.nth(1).click();
  requests.length = 0;
  page.on("request", listener);
  assert.equal(await first("[data-method]").inputValue(), "area-depth");
  assert.equal(await first("[data-area]").inputValue(), "200");
  assert.equal(await first("[data-depth]").inputValue(), "3");
  assert.equal(await first("[data-depth-unit]").inputValue(), "inch");
  assert.equal(await result.innerText(), "1.8519");
  assert.match(
    await first("[data-geometry-calculation]").innerText(),
    /200 ft² area × 0.25 ft depth × quantity 1 = 50 ft³ ÷ 27/,
  );
  await page.locator("[data-copy]").click();
  copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /Section 1: 200 ft² area/);
  assert.match(copied, /No material allowance/);
  await first("[data-quantity]").fill("2");
  assert.equal(await result.innerText(), "3.7037");
  assert.match(
    await first("[data-geometry-calculation]").innerText(),
    /quantity 2 = 100 ft³/,
  );
  await first("[data-depth-unit]").selectOption("mm");
  await first("[data-depth]").fill("76.2");
  assert.equal(await result.innerText(), "3.7037");
  await first("[data-depth]").fill("-1");
  assert.equal(await result.innerText(), "—");
  assert.equal(await first("[data-geometry-calculation]").textContent(), "");
  assert.equal(await first("[data-geometry-calculation]").isHidden(), true);
  await examples.first().click();
  assert.equal(await first("[data-method]").inputValue(), "dimensions");
  assert.equal(await first("[data-depth]").inputValue(), "4");
  assert.equal(await first("[data-depth-unit]").inputValue(), "inch");
  assert.equal(await first("[data-quantity]").inputValue(), "1");
  assert.equal(await result.innerText(), "1.4815");
  await page.locator("[data-add]").click();
  assert.equal(await result.innerText(), "—");
  assert.equal(
    await rows.first().locator("[data-geometry-calculation]").isHidden(),
    true,
  );
  await examples.nth(1).click();
  assert.equal(await rows.count(), 1);
  await page.locator("[data-precision]").selectOption("8");
  await examples.first().click();
  assert.equal(await page.locator("[data-precision]").inputValue(), "4");
  await first("[data-depth]").fill("0");
  assert.equal(await result.innerText(), "0");
  assert.match(
    await first("[data-geometry-calculation]").innerText(),
    /= 0 ft³/,
  );
  await page.locator("[data-reset]").click();
  assert.equal(await result.innerText(), "1.4815");
  assert.equal(requests.length, 0);
  page.off("request", listener);
  for (const route of [area, volume]) {
    await page.goto(base + route);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      await examples.nth(1).click();
      await page
        .locator("[data-geometry-guide]")
        .evaluate((node) => ((node as HTMLDetailsElement).open = true));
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
            path: `/tmp/unitconverterbase-geometry-guide-${route === area ? "area" : "volume"}-${theme}-${width}.png`,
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
  for (const route of [area, volume]) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-geometry-example]").count(), 2);
    assert.equal(
      await fallback.locator("[data-geometry-example]").first().isDisabled(),
      true,
    );
    assert.ok(
      (await fallback.locator("#planning-guide").innerText()).length > 200,
    );
    assert.equal(await fallback.locator("#examples .case-result").count(), 2);
    assert.equal(
      await fallback.locator("[data-geometry-calculation]").isHidden(),
      true,
    );
  }
  await fallbackContext.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: area shape guides, perpendicular heights, full diameters, independent volume depth, repeated sections, multi-area examples, active fields, copy, precision, invalid-detail clearing, reset, local calculations, no-JS and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
