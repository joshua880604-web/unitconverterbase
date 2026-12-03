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
const rows = page.locator("[data-sections] [data-section]");
const result = page.locator("[data-result]");
const bags = page.locator("[data-slab-bags]");
const first = (selector: string) => rows.first().locator(selector);
try {
  await page.goto(base + "/construction/post-hole-concrete-calculator/");
  assert.equal(
    await page.locator("h1").textContent(),
    "Post Hole Concrete Calculator",
  );
  assert.equal(await result.textContent(), "0.0648");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 3 bags");
  assert.equal(
    await rows
      .first()
      .getByLabel("Hole diameter", { exact: true })
      .inputValue(),
    "12",
  );
  assert.equal(
    await rows
      .first()
      .getByLabel("Concrete fill depth", { exact: true })
      .inputValue(),
    "30",
  );
  assert.equal(
    await rows
      .first()
      .getByLabel("Actual post width", { exact: true })
      .inputValue(),
    "3.5",
  );
  assert.equal(
    await rows
      .first()
      .getByLabel("Post depth in concrete", { exact: true })
      .inputValue(),
    "30",
  );
  assert.equal(await first("[data-post-round]").isHidden(), true);
  assert.equal(await first("[data-dimensions]").isHidden(), true);
  await first("[data-quantity]").fill("10");
  assert.equal(await result.textContent(), "0.6485");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 30 bags");
  await page.locator("[data-slab-allowance]").fill("5");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 31 bags");
  await page.locator("[data-copy]").click();
  const copy = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copy, /31 bags/);
  assert.match(copy, /Measured post hole volume/);
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 31 bags");
  await page.locator("[data-reset]").click();
  await first("[data-diameter]").fill("4");
  assert.equal(await result.textContent(), "—");
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /diagonal/,
  );
  assert.equal(await bags.isHidden(), true);
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await first("[data-diameter]").fill("12");
  await first("[data-post-depth]").fill("31");
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /cannot exceed/,
  );
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await first("[data-post-depth-unit]").selectOption("ft");
  await first("[data-post-depth]").fill("2.5");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 3 bags");
  await first("[data-unit]").selectOption("cm");
  await first("[data-diameter]").fill("30.48");
  await first("[data-depth-unit]").selectOption("m");
  await first("[data-depth]").fill("0.762");
  await first("[data-post-unit]").selectOption("mm");
  await first("[data-post-width]").fill("88.9");
  await first("[data-post-thickness]").fill("88.9");
  assert.equal(await result.textContent(), "0.0648");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 3 bags");
  await page.locator("[data-reset]").click();
  await first("[data-post-shape]").selectOption("round");
  assert.equal(await first("[data-post-rectangle]").isHidden(), true);
  assert.equal(await first("[data-post-round]").isVisible(), true);
  await first("[data-post-diameter]").fill("12");
  assert.match(
    (await page.locator("[data-message]").textContent()) ?? "",
    /smaller/,
  );
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await first("[data-post-diameter]").fill("4");
  await first("[data-post-depth]").fill("24");
  await first("[data-diameter]").fill("10");
  await first("[data-quantity]").fill("8");
  await page.locator("[data-slab-allowance]").fill("5");
  await page.locator("[data-slab-product]").selectOption("quikrete-60");
  assert.equal(await result.textContent(), "0.3699");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 23 bags");
  await page.locator("[data-reset]").click();
  await first("[data-post-width]").fill("");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await first("[data-post-shape]").selectOption("none");
  assert.equal(await first("[data-post-fields]").isHidden(), true);
  assert.equal(await result.textContent(), "0.0727");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 4 bags");
  await first("[data-depth]").fill("0");
  assert.equal(await result.textContent(), "0");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 0 bags");
  await page.locator("[data-reset]").click();
  await first("[data-post-width]").fill("-1");
  assert.equal(
    await first("[data-post-width]").getAttribute("aria-invalid"),
    "true",
  );
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-reset]").click();
  await first("[data-quantity]").fill("1.5");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-reset]").click();
  await page.locator("[data-add]").click();
  assert.equal(await result.textContent(), "—");
  assert.equal(await bags.isHidden(), true);
  await rows.nth(1).locator("[data-diameter]").fill("10");
  await rows.nth(1).locator("[data-depth]").fill("30");
  await rows.nth(1).locator("[data-post-width]").fill("3.5");
  await rows.nth(1).locator("[data-post-thickness]").fill("3.5");
  await rows.nth(1).locator("[data-post-depth]").fill("30");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 5 bags");
  await first("[data-remove]").click();
  assert.equal(await first("legend").textContent(), "Hole group 1");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 2 bags");
  await page.locator("[data-reset]").click();
  await page.locator("[data-slab-product]").selectOption("custom");
  await page.locator("[data-slab-yield]").fill("1.750821797382509");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 2 bags");
  await page.locator("[data-slab-yield]").fill("1.750821797382511");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 1 bag");
  await page.locator("[data-slab-yield-unit]").selectOption("l");
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "");
  await page.locator("[data-slab-yield]").fill("10");
  assert.equal(await bags.textContent(), "Estimated packaged mix: 5 bags");
  await page.locator("[data-slab-yield]").fill("0");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-slab-supply]").selectOption("ready-mix");
  assert.equal(await page.locator("[data-slab-bag-fields]").isHidden(), true);
  assert.equal(
    await bags.textContent(),
    "Ready-mix: use the estimated volume above.",
  );
  assert.equal(await page.locator("[data-copy]").isEnabled(), true);
  await page.locator("[data-reset]").click();
  assert.equal(await first("[data-post-shape]").inputValue(), "rectangle");
  assert.equal(await first("[data-post-width]").inputValue(), "3.5");
  assert.equal(await first("[data-post-depth]").inputValue(), "30");
  assert.equal(await page.locator("[data-slab-yield]").inputValue(), "0.6");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (request: { url(): string }) => requests.push(request.url());
  page.on("request", record);
  await first("[data-post-shape]").selectOption("round");
  await first("[data-post-depth]").fill("24");
  assert.deepEqual(requests, []);
  page.off("request", record);
  await page.locator("[data-reset]").click();
  await first("[data-diameter]").blur();
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Post hole page overflow ${width}`,
    );
    assert.ok(
      await page
        .locator("#reference-table")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
      `Post hole table clipped ${width}`,
    );
    if (width === 375 || width === 1440) {
      await page.screenshot({
        path: `/tmp/unitconverterbase-post-hole-${width}.png`,
        fullPage: true,
      });
      await page
        .locator("[data-geometry]")
        .screenshot({
          path: `/tmp/unitconverterbase-post-hole-form-${width}.png`,
        });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: round-hole post displacement, rectangular diagonal fit, partial overlap, mixed units, exact bag boundaries, inactive fields, groups, ready-mix, copy, reset, local calculations and seven viewport widths.",
  );
} finally {
  await browser.close();
}
