import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const routes = ["/length/cm-to-feet-and-inches/", "/length/feet-and-inches-to-cm/"];
const from = page.locator("[data-from]");
const cm = page.locator("[data-cm]");
const feet = page.locator("[data-feet]");
const inches = page.locator("[data-inches]");
const result = page.locator("[data-result]");
const precision = page.locator("[data-precision]");
const guide = page.locator("#height-formats");
const copy = page.locator("[data-copy]");
const status = page.locator("[data-status]");
try {
  for (const [index, route] of routes.entries()) {
    const source = index === 0 ? "cm" : "ft";
    await page.goto(base + route);
    await precision.selectOption("6");
    const fixedGuide = await guide.innerText();
    const fixedTable = await page.locator("#conversion-table table").innerText();
    assert.equal(await guide.locator('[data-inch-filled="true"]').count(), 11);
    for (const [id, count] of [["decimal-feet", 6], ["feet-and-inches", 5]] as const) {
      const card = guide.locator(`[data-height-notation="${id}"]`);
      assert.equal(await card.locator("[data-inch-filled]").count(), 12);
      assert.equal(await card.locator('[data-inch-filled="true"]').count(), count);
    }
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    for (const button of await page.locator("[data-height-cm], [data-reference-value], [data-conversion-example]").all()) {
      // Load every source kind after leaving the page direction and invalidating input.
      await from.selectOption(source === "cm" ? "ft" : "cm");
      await (source === "cm" ? feet : cm).fill("");
      const physical = await button.getAttribute("data-height-cm");
      const value = Number(physical ?? await button.getAttribute("data-case-value"));
      const expectedCm = physical !== null || source === "cm" ? value : value * 30.48;
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), source);
      assert.equal(await precision.inputValue(), "6");
      const loadedCm = source === "cm" ? Number(await cm.inputValue()) : Number(await feet.inputValue()) * 30.48 + Number(await inches.inputValue()) * 2.54;
      assert.ok(Math.abs(loadedCm - expectedCm) < 1e-10, `${route} loaded ${loadedCm} rather than ${expectedCm}`);
      assert.equal(await (source === "cm" ? cm : feet).evaluate(el => el === document.activeElement), true);
      assert.equal(await copy.isDisabled(), false);
      await copy.click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await result.innerText());
    }
    assert.equal(await guide.innerText(), fixedGuide);
    assert.equal(await page.locator("#conversion-table table").innerText(), fixedTable);
    assert.deepEqual(requests, []);
    page.off("request", record);
    if (source === "ft") {
      assert.equal(await page.locator('[data-reference-value][data-case-value="5.5"]').innerText(), "5 ft 6 in");
      assert.equal(await page.locator('[data-reference-value][data-case-value="5.5"]').getAttribute("aria-label"), "Load 5 ft 6 in into the calculator");
    }
    await precision.selectOption("0");
    await guide.locator('[data-height-cm="180"]').click();
    if (source === "ft") await page.locator("[data-swap]").click();
    assert.equal(await result.innerText(), "5 ft 11 in");
    await page.locator("[data-swap]").click();
    await precision.selectOption("6");
    assert.equal(await result.innerText(), "180 cm");
    await guide.locator('[data-height-cm="180.34"]').click();
    if (source === "cm") await page.locator("[data-swap]").click();
    assert.equal(await result.innerText(), "180.34 cm");
    await feet.fill("5"); await inches.fill("15");
    assert.equal(await result.innerText(), "190.5 cm");
    await page.locator("[data-swap]").click();
    assert.equal(await result.innerText(), "6 ft 3 in");
    await page.locator("[data-swap]").click();
    await feet.fill("5"); await inches.fill("6.5");
    assert.equal(await result.innerText(), "168.91 cm");
    await feet.fill("5.5"); assert.equal(await copy.isDisabled(), true);
    await guide.locator('[data-height-notation="feet-and-inches"] button').click();
    if (source === "cm") await page.locator("[data-swap]").click();
    assert.equal(await result.innerText(), "165.1 cm");
    assert.equal(await feet.inputValue(), "5"); assert.equal(await inches.inputValue(), "5");
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + route);
    assert.equal(await guide.locator('a[href="https://www.nist.gov/pml/special-publication-811"]').count(), 1);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
  }

  // Clipboard feedback must belong to the result and copy request that started it.
  await page.goto(base + routes[0]);
  await page.evaluate(`(() => {
    window.pendingCopies = [];
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: text => new Promise((resolve, reject) => window.pendingCopies.push({ resolve, reject, text })) } });
  })()`);
  await copy.click();
  await guide.locator('[data-height-notation="decimal-feet"] button').click();
  await page.evaluate(() => (window as any).pendingCopies[0].resolve());
  assert.equal(await status.innerText(), "Results update as you type");
  await copy.click(); await copy.click();
  await page.evaluate(() => (window as any).pendingCopies[2].resolve());
  assert.equal(await status.innerText(), "Result copied to clipboard");
  await page.evaluate(() => (window as any).pendingCopies[1].reject(new Error("blocked")));
  assert.equal(await status.innerText(), "Result copied to clipboard");
  await copy.click();
  await page.evaluate(() => (window as any).pendingCopies[3].reject(new Error("blocked")));
  assert.match(await status.innerText(), /Copy unavailable/);
  await copy.click(); await cm.fill("");
  await page.evaluate(() => (window as any).pendingCopies[4].resolve());
  assert.equal(await copy.isDisabled(), true);
  assert.equal(await status.innerText(), "Results update as you type");

  for (const [index, route] of routes.entries()) {
    await page.goto(base + route);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}`);
        for (const button of await page.locator("#height-formats button, [data-reference-value], [data-conversion-example], [data-copy]").all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (width === 375) {
          await page.locator('a[href="#height-formats"]').click();
          await page.screenshot({ path: `/tmp/unitconverterbase-height-${index}-${theme}.png` });
        }
      }
    }
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await nojs.newPage();
  for (const route of routes) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-height-cm]:enabled, [data-reference-value]:enabled, [data-conversion-example]:enabled, [data-quick-value]:enabled, [data-copy]:enabled").count(), 0);
    assert.match(await fallback.locator("#height-formats").innerText(), /180\.34 cm/);
    assert.match(await fallback.locator("#conversion-table").innerText(), /Feet and inches/);
  }
  await nojs.close();
  await page.goto(base + "/");
  for (const query of ["190.5 cm in feet", "190.5cm in feet"]) {
    await page.getByRole("searchbox").fill(query);
    assert.equal(await page.locator(".search-results a").first().getAttribute("href"), routes[0]);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: both height directions, all case/reference/notation loads, compound labels, decimal inches, carry, raw swap versus rounded labels, precision/copy and stale clipboard feedback, source/FAQ/search/canonical, no-JS, and Day/Night at seven widths.");
} finally { await browser.close(); }
