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
page.on("pageerror", (error) => errors.push(error.message));
const result = page.locator("[data-result]");
const row = page.locator("[data-sections] [data-section]").first();
try {
  await page.goto(base + "/construction/gravel-calculator/");
  assert.equal(await result.textContent(), "1.4815");
  assert.equal(await page.locator("[data-density]").inputValue(), "1680");
  assert.equal(await page.locator("[data-allowance]").inputValue(), "0");
  assert.equal(
    await page.locator("[data-weight]").textContent(),
    "Estimated weight: 2.0976 US short tons · 1.9029 metric tonnes",
  );
  assert.equal(await page.locator("[data-material-cost]").isHidden(), true);
  assert.match(
    (await page.locator("[data-density-note]").textContent()) ?? "",
    /Fick Supply/,
  );
  await page.locator("[data-price]").fill("100");
  assert.match(
    (await page.locator("[data-material-cost]").textContent()) ?? "",
    /\$148\.15/,
  );
  await page.locator("[data-price-basis]").selectOption("short-ton");
  assert.match(
    (await page.locator("[data-material-cost]").textContent()) ?? "",
    /\$209\.76/,
  );
  await page.locator("[data-price-basis]").selectOption("tonne");
  assert.match(
    (await page.locator("[data-material-cost]").textContent()) ?? "",
    /\$190\.29/,
  );
  await page.locator("[data-density-unit]").selectOption("lb-ft3");
  assert.ok(
    Math.abs(
      Number(await page.locator("[data-density]").inputValue()) -
        104.878973767923,
    ) < 1e-9,
  );
  assert.equal(
    await page.locator("[data-weight]").textContent(),
    "Estimated weight: 2.0976 US short tons · 1.9029 metric tonnes",
  );
  await page.locator("[data-density-unit]").selectOption("short-ton-yd3");
  assert.equal(
    await page.locator("[data-weight]").textContent(),
    "Estimated weight: 2.0976 US short tons · 1.9029 metric tonnes",
  );
  await page.locator("[data-density-unit]").selectOption("kg-m3");
  await page.locator("[data-copy]").click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /1\.4815 yd³ including 0% allowance/);
  assert.match(copied, /2\.0976 US short tons/);
  assert.match(copied, /1\.9029 metric tonnes/);
  assert.match(copied, /\$190\.29/);
  await page.locator("[data-allowance]").fill("10");
  assert.equal(await result.textContent(), "1.6296");
  assert.match(
    (await page.locator("[data-secondary]").textContent()) ?? "",
    /44 ft³/,
  );
  await page.locator("[data-material]").selectOption("pea");
  assert.equal(await page.locator("[data-density]").inputValue(), "");
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.equal(await page.locator("[data-material-cost]").isHidden(), true);
  assert.equal(await page.locator("[data-weight]").isHidden(), true);
  await page.locator("[data-density]").fill("1600");
  await row.locator("[data-method]").selectOption("area-depth");
  await row.locator("[data-area-unit]").selectOption("m2");
  await row.locator("[data-area]").fill("10");
  await row.locator("[data-depth-unit]").selectOption("cm");
  await row.locator("[data-depth]").fill("5");
  assert.match(
    (await page.locator("[data-weight]").textContent()) ?? "",
    /0.88 metric tonnes/,
  );
  assert.match(
    (await page.locator("[data-weight-details]").textContent()) ?? "",
    /880 kg/,
  );
  await page.locator("[data-precision]").selectOption("2");
  assert.equal(await result.textContent(), "0.72");
  await page.locator("[data-density]").fill("0");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.equal(
    await page.locator("[data-density]").getAttribute("aria-invalid"),
    "true",
  );
  await page.locator("[data-density]").fill("1600");
  await page.locator("[data-allowance]").fill("101");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-allowance]").fill("10");
  await page.locator("[data-price]").fill("-1");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-price]").fill("0");
  assert.match(
    (await page.locator("[data-material-cost]").textContent()) ?? "",
    /\$0\.00/,
  );
  await page.locator("[data-price]").fill("");
  assert.equal(await page.locator("[data-copy]").isEnabled(), true);
  assert.equal(await page.locator("[data-material-cost]").isHidden(), true);
  await page.locator("[data-material]").selectOption("driveway");
  assert.equal(await result.textContent(), "—");
  await page.locator("[data-material]").selectOption("reference");
  assert.equal(await page.locator("[data-density]").inputValue(), "1680");
  assert.equal(await page.locator("[data-copy]").isEnabled(), true);
  await page.locator("[data-density]").fill("1500");
  assert.equal(await page.locator("[data-material]").inputValue(), "custom");
  await page.locator("[data-reset]").click();
  assert.equal(await result.textContent(), "1.4815");
  assert.equal(await page.locator("[data-material]").inputValue(), "reference");
  assert.equal(await page.locator("[data-density-unit]").inputValue(), "kg-m3");
  assert.equal(await page.locator("[data-density]").inputValue(), "1680");
  assert.equal(await page.locator("[data-price]").inputValue(), "");
  assert.equal(await page.locator("[data-allowance]").inputValue(), "0");
  assert.equal(await page.locator("[data-precision]").inputValue(), "4");
  await page.locator("[data-add]").click();
  assert.equal(await result.textContent(), "—");
  const second = page.locator("[data-sections] [data-section]").nth(1);
  await second.locator("[data-length]").fill("12");
  await second.locator("[data-width]").fill("10");
  await second.locator("[data-depth]").fill("4");
  assert.equal(await result.textContent(), "2.963");
  assert.match(
    (await page.locator("[data-weight-details]").textContent()) ?? "",
    /3,805\.7842 kg/,
  );
  await second.locator("[data-remove]").click();
  await row.locator("[data-depth]").fill("0");
  assert.equal(await result.textContent(), "0");
  assert.match(
    (await page.locator("[data-weight]").textContent()) ?? "",
    /0 US short tons · 0 metric tonnes/,
  );
  await page.locator("[data-reset]").click();
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await page.locator("[data-allowance]").fill("5");
  await page.locator("[data-price]").fill("60");
  await page.locator("[data-density-unit]").selectOption("lb-ft3");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await page.locator("[data-price]").blur();
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Gravel overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Reference table overflow ${width}`,
    );
    if (width === 375 || width === 1440)
      await page.screenshot({
        path: `/tmp/unitconverterbase-gravel-${width}.png`,
        fullPage: true,
      });
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: gravel density inputs and units, material selection, allowance, three cost bases, copy, validation, multi-section totals, reset, and responsive layout.",
  );
} finally {
  await browser.close();
}
