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
const examples = page.locator("[data-form-example]");
const bags = page.locator("[data-slab-bags]");
const stairs = "/construction/concrete-steps-calculator/";
const round = "/construction/concrete-tube-calculator/";
try {
  await page.goto(base + stairs);
  await examples.first().waitFor();
  assert.equal(await examples.count(), 2);
  assert.match(
    await page.locator("#planning-guide").innerText(),
    /triangular wedge/,
  );
  assert.match(
    await first("[data-form-details]").innerText(),
    /total run 3 ft; top filled height 1.5 ft/,
  );
  assert.match(
    await first("[data-form-details]").innerText(),
    /4 ft × 1 ft × 0.5 ft × 6 = 12 ft³/,
  );
  const requests: string[] = [];
  const listener = (r: { url(): string }) => requests.push(r.url());
  page.on("request", listener);
  await examples.nth(1).click();
  assert.equal(await first("[data-tread-count]").inputValue(), "4");
  assert.equal(await first("[data-unit]").inputValue(), "m");
  assert.equal(await first("[data-tread-unit]").inputValue(), "mm");
  assert.equal(await first("[data-depth-unit]").inputValue(), "mm");
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "quikrete-60",
  );
  assert.equal(await page.locator("[data-slab-allowance]").inputValue(), "5");
  assert.equal(await bags.innerText(), "Estimated packaged mix: 45 bags");
  assert.match(
    await first("[data-form-details]").innerText(),
    /4 filled treads including the top/,
  );
  assert.match(
    await first("[data-form-details]").innerText(),
    /top filled height 1.9685 ft/,
  );
  await first("[data-quantity]").fill("2");
  assert.match(
    await first("[data-form-details]").innerText(),
    /Group quantity: 2. Before allowance/,
  );
  assert.equal(await bags.innerText(), "Estimated packaged mix: 89 bags");
  await page.locator("[data-copy]").click();
  let copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /Per flight:/);
  assert.match(copy, /Layer factor n × \(n \+ 1\) ÷ 2/);
  await first("[data-tread-count]").fill("1.5");
  assert.equal(await result.innerText(), "—");
  assert.equal(await first("[data-form-details]").textContent(), "");
  assert.equal(await first("[data-form-details]").isHidden(), true);
  await examples.first().click();
  assert.equal(
    await first("[data-tread-count]").getAttribute("aria-invalid"),
    null,
  );
  assert.equal(await bags.innerText(), "Estimated packaged mix: 20 bags");
  assert.equal(await first("[data-tread-count]").inputValue(), "3");
  await page.locator("[data-add]").click();
  assert.equal(await result.innerText(), "—");
  assert.equal(
    await rows.first().locator("[data-form-details]").isHidden(),
    true,
  );
  await examples.nth(1).click();
  assert.equal(await rows.count(), 1);
  await page.locator("[data-slab-supply]").selectOption("ready-mix");
  assert.match(await bags.innerText(), /Ready-mix/);
  assert.equal(await first("[data-form-details]").isVisible(), true);
  await page.locator("[data-reset]").click();
  assert.equal(await bags.innerText(), "Estimated packaged mix: 20 bags");
  assert.match(
    await first("[data-form-details]").innerText(),
    /3 filled treads/,
  );
  assert.equal(requests.length, 0);
  page.off("request", listener);
  await page.goto(base + round);
  await examples.nth(1).click();
  requests.length = 0;
  page.on("request", listener);
  assert.equal(await first("[data-diameter]").inputValue(), "24");
  assert.equal(await first("[data-depth]").inputValue(), "3");
  assert.equal(await first("[data-quantity]").inputValue(), "2");
  assert.equal(await bags.innerText(), "Estimated packaged mix: 44 bags");
  assert.match(
    await first("[data-form-details]").innerText(),
    /Per form: radius 1 ft/,
  );
  assert.match(
    await first("[data-form-details]").innerText(),
    /volume 9.4248 ft³/,
  );
  assert.match(
    await first("[data-form-details]").innerText(),
    /Group quantity: 2/,
  );
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await bags.innerText(), "Estimated packaged mix: 44 bags");
  await page.locator("[data-copy]").click();
  copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /π is approximate for display/);
  await first("[data-diameter]").fill("-1");
  assert.equal(await result.innerText(), "—");
  assert.equal(await first("[data-form-details]").textContent(), "");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await examples.first().click();
  assert.equal(await first("[data-quantity]").inputValue(), "4");
  assert.equal(await first("[data-depth]").inputValue(), "4");
  assert.equal(
    await page.locator("[data-slab-product]").inputValue(),
    "quikrete-80",
  );
  assert.equal(await bags.innerText(), "Estimated packaged mix: 21 bags");
  await first("[data-unit]").selectOption("mm");
  await first("[data-diameter]").fill("304.8");
  await first("[data-depth-unit]").selectOption("m");
  await first("[data-depth]").fill("1.2192");
  assert.equal(await bags.innerText(), "Estimated packaged mix: 21 bags");
  assert.match(await first("[data-form-details]").innerText(), /radius 0.5 ft/);
  await first("[data-depth]").fill("0");
  assert.equal(await result.innerText(), "0");
  assert.equal(await bags.innerText(), "Estimated packaged mix: 0 bags");
  assert.match(await first("[data-form-details]").innerText(), /volume 0 ft³/);
  await page.locator("[data-reset]").click();
  assert.equal(await first("[data-quantity]").inputValue(), "1");
  assert.equal(await first("[data-diameter]").inputValue(), "12");
  assert.equal(await first("[data-depth-unit]").inputValue(), "ft");
  assert.equal(requests.length, 0);
  page.off("request", listener);
  for (const route of [stairs, round]) {
    await page.goto(base + route);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      await examples.nth(1).click();
      if (route === round)
        await page
          .locator("[data-tube-guide]")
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
            path: `/tmp/unitconverterbase-form-${route === stairs ? "steps" : "tube"}-${theme}-${width}.png`,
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
  for (const route of [stairs, round]) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-form-example]").count(), 2);
    assert.equal(
      await fallback.locator("[data-form-example]").first().isDisabled(),
      true,
    );
    assert.ok(
      (await fallback.locator("#planning-guide").innerText()).length > 200,
    );
    assert.equal(await fallback.locator("#examples .case-result").count(), 2);
    assert.equal(
      await fallback.locator("[data-form-details]").isHidden(),
      true,
    );
  }
  await fallbackContext.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: step layer sums, total run/height, cylinder radius/area/volume, per-group scope, mixed units, explicit example settings, unchanged bag ceilings, copy, invalid-detail clearing, reset, local calculations, no-JS and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
