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
const rows = page.locator("[data-sections] [data-section]");
const first = (s: string) => rows.first().locator(s);
const result = page.locator("[data-result]");
const examples = page.locator("[data-wall-example]");
const poured = "/construction/concrete-wall-calculator/";
const block = "/construction/concrete-block-wall-calculator/";
try {
  await page.goto(base + poured);
  await examples.first().waitFor();
  assert.equal(await examples.count(), 2);
  assert.match(await page.locator("#planning-guide").innerText(), /thickness/);
  assert.match(
    await first("[data-wall-details]").innerText(),
    /160 ft² gross − 0 ft² openings = 160 ft² net/,
  );
  const requests: string[] = [];
  const listener = (r: { url(): string }) => requests.push(r.url());
  page.on("request", listener);
  await examples.nth(1).click();
  assert.equal(await first("[data-opening]").count(), 2);
  assert.equal(await first("[data-opening-quantity]").last().inputValue(), "2");
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "quikrete-60",
  );
  assert.equal(await page.locator("[data-slab-allowance]").inputValue(), "5");
  assert.equal(
    await page.locator("[data-slab-bags]").innerText(),
    "Estimated packaged mix: 179 bags",
  );
  assert.match(
    await first("[data-wall-details]").innerText(),
    /160 ft² gross − 45 ft² openings = 115 ft² net; with thickness = 76.6667 ft³/,
  );
  await first("[data-quantity]").fill("2");
  assert.match(
    await first("[data-wall-details]").innerText(),
    /Group quantity: 2. Before allowance/,
  );
  assert.match(await first("[data-subtotal]").innerText(), /5.679/);
  await page.locator("[data-copy]").click();
  let copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /115 ft² net/);
  assert.match(copied, /Opening positions and overlap are not checked/);
  await first("[data-opening-width]").first().fill("21");
  assert.equal(await result.innerText(), "—");
  assert.equal(await first("[data-wall-details]").isHidden(), true);
  assert.equal(await first("[data-wall-details]").textContent(), "");
  await examples.nth(1).click();
  await page.locator("[data-add]").click();
  assert.equal(await result.innerText(), "—");
  assert.equal(
    await rows.first().locator("[data-wall-details]").isHidden(),
    true,
  );
  await examples.first().click();
  assert.equal(await rows.count(), 1);
  assert.equal(await first("[data-opening]").count(), 0);
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "quikrete-80",
  );
  assert.equal(await page.locator("[data-slab-allowance]").inputValue(), "0");
  assert.equal(
    await page.locator("[data-slab-bags]").innerText(),
    "Estimated packaged mix: 178 bags",
  );
  await page.locator("[data-slab-supply]").selectOption("ready-mix");
  assert.match(await first("[data-wall-details]").innerText(), /106.6667 ft³/);
  await page.locator("[data-reset]").click();
  assert.equal(
    await page.locator("[data-slab-supply]").inputValue(),
    "ready-mix",
  );
  assert.equal(requests.length, 0);
  page.off("request", listener);
  await page.goto(base + block);
  await examples.nth(1).click();
  page.on("request", listener);
  requests.length = 0;
  assert.equal(await result.innerText(), "136");
  assert.equal(await page.locator("[data-block-basis]").inputValue(), "actual");
  assert.equal(await page.locator("[data-block-joint]").inputValue(), "0.375");
  assert.equal(await page.locator("[data-block-price]").inputValue(), "2.35");
  const details = page.locator("[data-block-details]");
  await details.locator("summary").click();
  const values = page.locator("[data-block-equations] dd");
  assert.match(
    await values.first().innerText(),
    /16 in × 8 in, joints included/,
  );
  assert.match(await values.nth(3).innerText(), /129.375 blocks/);
  assert.match(
    await values.last().innerText(),
    /136 blocks × 2.35 USD per block = \$319.60/,
  );
  await page.locator("[data-precision]").selectOption("6");
  assert.match(await values.nth(4).innerText(), /135.84375/);
  assert.equal(await result.innerText(), "136");
  await first("[data-quantity]").fill("2");
  assert.equal(await result.innerText(), "272");
  assert.match(
    await first("[data-wall-details]").innerText(),
    /115 ft² net. Group quantity: 2/,
  );
  await page.locator("[data-copy]").click();
  copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /Effective face module: 16 in × 8 in/);
  assert.match(copied, /129.375|258.75/);
  assert.match(copied, /Mortar, grout/);
  await first("[data-opening-width]").first().fill("21");
  assert.equal(await result.innerText(), "—");
  assert.equal(await details.isHidden(), true);
  assert.equal(await values.count(), 0);
  assert.equal(await first("[data-wall-details]").textContent(), "");
  await examples.first().click();
  assert.equal(await result.innerText(), "180");
  assert.equal(await page.locator("[data-block-price]").inputValue(), "");
  assert.equal(await page.locator("[data-block-basis]").inputValue(), "module");
  assert.equal(await first("[data-opening]").count(), 0);
  assert.match(await values.last().innerText(), /Not entered/);
  await first("[data-length]").fill("9.01");
  await first("[data-width]").fill("1");
  await page.locator("[data-block-unit]").selectOption("ft");
  await page.locator("[data-block-length]").fill("1");
  await page.locator("[data-block-height]").fill("1");
  await page.locator("[data-block-allowance]").fill("10");
  assert.equal(await result.innerText(), "10");
  assert.match(
    await values.nth(4).innerText(),
    /9.01 × \(1 \+ 10 ÷ 100\) = 9.911/,
  );
  await page.locator("[data-block-length]").fill("");
  assert.equal(await details.isHidden(), true);
  await examples.nth(1).click();
  assert.equal(
    await page.locator("[data-block-length]").getAttribute("aria-invalid"),
    null,
  );
  await page.locator("[data-reset]").click();
  assert.equal(await result.innerText(), "180");
  assert.equal(await first("[data-opening]").count(), 0);
  assert.equal(requests.length, 0);
  page.off("request", listener);
  for (const route of [poured, block]) {
    await page.goto(base + route);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      await examples.nth(1).click();
      await page
        .locator("[data-wall-guide]")
        .evaluate((node) => ((node as HTMLDetailsElement).open = true));
      if (route === block)
        await page
          .locator("[data-block-details]")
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
            path: `/tmp/unitconverterbase-wall-guide-${route === poured ? "poured" : "block"}-${theme}-${width}.png`,
            fullPage: true,
          });
      }
    }
  }
  const noJS = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 900 },
  });
  const fallback = await noJS.newPage();
  for (const route of [poured, block]) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-wall-example]").count(), 2);
    assert.equal(
      await fallback.locator("[data-wall-example]").first().isDisabled(),
      true,
    );
    assert.ok(
      (await fallback.locator("#planning-guide").innerText()).length > 200,
    );
    assert.equal(await fallback.locator("#examples .case-result").count(), 2);
  }
  await noJS.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: poured and block wall diagrams, opening schedules, per-wall deductions, coverage modules, unrounded allowance, explicit example settings, copy, invalid-detail clearing, reset, local calculations, static content and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
