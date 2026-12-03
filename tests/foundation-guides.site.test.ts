import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { geometryConstructionTools } from "../src/data/construction";
import { calculateConcrete, defaultConcreteOptions } from "../src/lib/concrete";
import { formatResult } from "../src/lib/conversion";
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
const detail = page.locator("[data-foundation-details]");
const examples = page.locator("[data-foundation-example]");
try {
  for (const material of ["concrete-footing", "concrete-post-hole"] as const) {
    const tool = geometryConstructionTools.find(
      (t) => t.estimator === material,
    )!;
    const path = `/construction/${tool.slug}/`;
    await page.goto(base + path);
    assert.equal(await examples.count(), 2);
    assert.ok(await page.locator("#planning-guide").innerText());
    assert.equal(
      await page.locator("[data-foundation-guide]").getAttribute("open"),
      null,
    );
    await page.locator("[data-foundation-guide] summary").click();
    assert.equal(
      await page.locator("[data-foundation-guide] svg").first().isVisible(),
      true,
    );
    assert.equal(
      await page.locator("[data-foundation-guide] svg").count(),
      material === "concrete-footing" ? 2 : 1,
    );
    const requests: string[] = [];
    const track = (request: { url(): string }) => requests.push(request.url());
    page.on("request", track);
    for (let index = 0; index < 2; index++) {
      await page.locator("[data-add]").click();
      await page.locator("[data-slab-product]").selectOption("custom");
      await page.locator("[data-precision]").selectOption("0");
      await examples.nth(index).click();
      const c = tool.cases[index],
        expected = calculateConcrete(
          c.sections,
          c.concrete ?? defaultConcreteOptions,
        );
      assert.equal(await rows.count(), c.sections.length);
      assert.equal(
        await result.textContent(),
        formatResult(expected.estimatedYards, 4),
      );
      assert.equal(
        await page.locator("[data-slab-bags]").textContent(),
        `Estimated packaged mix: ${expected.bags!.toLocaleString("en-US")} bags`,
      );
      assert.equal(
        await page.locator("[data-slab-product]").inputValue(),
        c.slabProduct,
      );
      assert.equal(
        await page.locator("[data-slab-allowance]").inputValue(),
        index === 1 ? "5" : "0",
      );
      assert.equal(await page.locator("[data-precision]").inputValue(), "4");
      assert.equal(await detail.isVisible(), true);
    }
    if (material === "concrete-footing") {
      assert.equal(await first("[data-method]").inputValue(), "perimeter");
      assert.equal(await first("[data-width]").inputValue(), "20");
      assert.match(await detail.innerText(), /126.2222 ft²/);
      assert.match(
        await detail.innerText(),
        /27.3333 ft × 17.3333 ft; corners counted once/,
      );
      await first("[data-unit]").selectOption("m");
      await first("[data-length]").fill("9.144");
      await first("[data-width]").fill("6.096");
      await first("[data-footing-width-unit]").selectOption("mm");
      await first("[data-footing-width]").fill("406.4");
      assert.match(await detail.innerText(), /126.2222 ft²/);
      await first("[data-quantity]").fill("2");
      assert.match(await detail.innerText(), /126.2222 ft².*Group quantity: 2/);
      await first("[data-footing-width]").fill("4000");
      assert.equal(await result.textContent(), "—");
      assert.equal(await detail.isHidden(), true);
      await examples.first().click();
      assert.match(
        await detail.innerText(),
        /Per footing footprint: 26.6667 ft²/,
      );
      assert.doesNotMatch(await detail.innerText(), /Inner opening/);
      assert.equal(await first("[data-width]").isHidden(), true);
    } else {
      assert.equal(await first("[data-post-shape]").inputValue(), "round");
      assert.equal(await first("[data-post-depth]").inputValue(), "24");
      assert.equal(await first("[data-quantity]").inputValue(), "8");
      assert.match(
        await detail.innerText(),
        /Per hole: fill .* − post .* = concrete .* Group quantity: 8/,
      );
      await examples.first().click();
      assert.match(
        await detail.innerText(),
        /fill 1.9635 ft³ − post 0.2127 ft³ = concrete 1.7508 ft³/,
      );
      await first("[data-post-depth]").fill("24");
      assert.match(await detail.innerText(), /post 0.1701 ft³/);
      await first("[data-post-depth]").fill("31");
      assert.equal(await result.textContent(), "—");
      assert.equal(await detail.isHidden(), true);
      await examples.first().click();
      await first("[data-post-width]").fill("9");
      await first("[data-post-thickness]").fill("9");
      assert.equal(await result.textContent(), "—");
      assert.equal(await detail.isHidden(), true);
      await first("[data-post-shape]").selectOption("none");
      assert.match(await detail.innerText(), /post 0 ft³/);
      await examples.first().click();
    }
    await page.locator("[data-copy]").click();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(
      clipboard,
      material === "concrete-footing"
        ? /Per footing footprint:/
        : /Per hole: fill/,
    );
    assert.match(clipboard, /Before allowance/);
    await first("[data-depth]").fill("");
    assert.equal(await detail.isHidden(), true);
    assert.equal(await page.locator("[data-copy]").isDisabled(), true);
    await page.locator("[data-reset]").click();
    assert.equal(await detail.isVisible(), true);
    assert.equal(
      await page.locator("[data-slab-product]").inputValue(),
      "quikrete-80",
    );
    assert.equal(await first("[data-quantity]").inputValue(), "1");
    assert.equal(
      requests.length,
      0,
      "Examples and detail calculations stay local",
    );
    page.off("request", track);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      await examples.nth(1).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${path} ${theme} ${width}`,
        );
      }
      await page.setViewportSize({ width: 375, height: 1000 });
      await page.locator("[data-foundation-guide]").screenshot({
        path: `/tmp/unitconverterbase-${material}-${theme}-guide.png`,
      });
      await detail.screenshot({
        path: `/tmp/unitconverterbase-${material}-${theme}-detail.png`,
      });
    }
    const schema = JSON.parse(
      await page.locator('script[type="application/ld+json"]').innerText(),
    );
    assert.deepEqual(
      schema.mainEntity.map((q: { name: string }) => q.name),
      tool.faqs.map((f) => f.question),
    );
    assert.equal(new URL(page.url()).pathname, path);
  }
  const noJScontext = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 900 },
  });
  const noJS = await noJScontext.newPage();
  for (const slug of [
    "concrete-footing-calculator",
    "post-hole-concrete-calculator",
  ]) {
    await noJS.goto(base + `/construction/${slug}/`);
    assert.equal(
      await noJS.locator("[data-foundation-example]").first().isDisabled(),
      true,
    );
    assert.equal(await noJS.locator("#examples .case-result").count(), 2);
    assert.ok(await noJS.locator("#planning-guide").innerText());
    await noJS.locator("[data-foundation-guide] summary").click();
    assert.equal(
      await noJS.locator("[data-foundation-guide] svg").first().isVisible(),
      true,
    );
  }
  await noJScontext.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: footing and post-hole diagrams, live per-group breakdowns, exact example settings, unit changes, quantity scope, fit errors, stale-detail clearing, copy, reset, local calculations, static content, FAQ and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
