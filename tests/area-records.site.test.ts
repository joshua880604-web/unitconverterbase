import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const cases = [
  { route: "/area/square-feet-to-square-meters/", source: "ft2", target: "m2", symbol: "m²", area: "120", answer: "11.1483648", total: "0.18580608", rounded: "0.19", early: "0.18" },
  { route: "/area/square-meters-to-square-feet/", source: "m2", target: "ft2", symbol: "ft²", area: "20", answer: "215.27820833", total: "21.52782083", rounded: "21.53", early: "21.52" },
];
const guide = page.locator("#area-records");
const main = page.locator("[data-value]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const result = page.locator("[data-result]");
const list = page.locator("[data-list-input]");
try {
  for (const item of cases) {
    await page.goto(base + item.route);
    assert.equal(await guide.locator("[data-area-shape]").count(), 2);
    const rectangles = guide.locator("[data-area-rectangle]");
    const pixels: number[] = [];
    let commonScale: number | undefined;
    for (const rectangle of await rectangles.all()) {
      const width = Number(await rectangle.getAttribute("width"));
      const height = Number(await rectangle.getAttribute("height"));
      const sourceWidth = Number(await rectangle.getAttribute("data-width"));
      const sourceHeight = Number(await rectangle.getAttribute("data-height"));
      pixels.push(width * height);
      const scale = width / sourceWidth;
      assert.ok(Math.abs(scale - height / sourceHeight) < 1e-12);
      if (commonScale !== undefined) assert.ok(Math.abs(scale - commonScale) < 1e-12);
      commonScale = scale;
    }
    assert.equal(pixels[0], pixels[1]);
    assert.match(await guide.locator("svg desc").first().textContent() ?? "", /same length scale/);
    assert.match(await guide.locator(".rounding-comparison").innerText(), new RegExp(item.early.replace(".", "\\.")));
    assert.match(await guide.locator(".rounding-comparison").innerText(), new RegExp(item.rounded.replace(".", "\\.")));
    const fixedGuide = await guide.innerText();
    const fixedTable = await page.locator("#conversion-table table").innerText();
    await page.locator("[data-conversion-list] summary").click();
    await list.fill("1\n\n2");
    await precision.selectOption("8");
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    for (const [kind, value, answer] of [["shape", item.area, item.answer], ["total", "2", item.total]]) {
      await from.selectOption("ha"); await to.selectOption("in2"); await main.fill("");
      const button = guide.locator(`[data-area-load="${kind}"]`);
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), item.source);
      assert.equal(await to.inputValue(), item.target);
      assert.equal(await precision.inputValue(), "8");
      assert.equal(await main.inputValue(), value);
      assert.equal(await result.innerText(), answer);
      assert.equal(await main.evaluate(el => el === document.activeElement), true);
      assert.equal(await list.inputValue(), "1\n\n2");
      await page.locator("[data-copy]").click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${answer} ${item.symbol}`);
    }
    await precision.selectOption("2");
    assert.equal(await result.innerText(), item.rounded);
    await page.locator("[data-swap]").click();
    assert.notEqual(await main.inputValue(), item.rounded, "Swap retains the unrounded converted total");
    await precision.selectOption("8"); assert.equal(await result.innerText(), "2");
    const listAfterSwap = await list.inputValue();
    await guide.locator('[data-area-load="total"]').click();
    assert.equal(await list.inputValue(), listAfterSwap);
    // A reference remains usable without silently repairing or replacing invalid list records.
    await list.fill("1 ft²");
    for (const button of await page.locator("#conversion-table [data-reference-value]").all()) {
      await from.selectOption("ha"); await to.selectOption("in2");
      await button.click();
      assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      assert.equal(await from.inputValue(), item.source);
      assert.equal(await to.inputValue(), item.target);
      assert.equal(await list.inputValue(), "1 ft²");
      assert.equal(await page.locator("[data-list-copy]").isDisabled(), true);
    }
    assert.equal(await guide.innerText(), fixedGuide);
    assert.equal(await page.locator("#conversion-table table").innerText(), fixedTable);
    assert.deepEqual(requests, []);
    page.off("request", record);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + item.route);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${item.route} ${theme} ${width}`);
        for (const button of await page.locator("#area-records button, #conversion-table button").all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        const renderedAreas: number[] = [];
        for (const rectangle of await rectangles.all()) {
          // Measure the fill, excluding the two different perimeter lengths.
          renderedAreas.push(await rectangle.evaluate(element => {
            const graphic = element as SVGGraphicsElement;
            const box = graphic.getBBox();
            const transform = graphic.getScreenCTM()!;
            return box.width * box.height * Math.abs(transform.a * transform.d - transform.b * transform.c);
          }));
        }
        // Fractional grid widths may differ by a browser layout subpixel.
        assert.ok(Math.abs(renderedAreas[0] - renderedAreas[1]) <= Math.max(1, renderedAreas[0] * 0.001), `Equal rendered fill areas: ${item.source} ${theme} ${width}`);
        for (const svg of await guide.locator("svg").all()) {
          const box = await svg.boundingBox(); assert.ok(box && box.width >= 225, "Diagram labels retain a readable scale");
        }
        if (width === 375) {
          await page.locator('a[href="#area-records"]').click();
          await page.screenshot({ path: `/tmp/unitconverterbase-area-${item.source}-${theme}.png` });
        }
      }
    }
    await guide.locator('a[href="/construction/square-footage-calculator/"]').click();
    assert.equal(new URL(page.url()).pathname, "/construction/square-footage-calculator/");
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await nojs.newPage();
  for (const item of cases) {
    await fallback.goto(base + item.route);
    assert.equal(await fallback.locator("#area-records button:enabled, #conversion-table button:enabled").count(), 0);
    assert.equal(await fallback.locator("#area-records svg rect").count(), 2);
    assert.match(await fallback.locator("#area-records .rounding-comparison").innerText(), new RegExp(item.rounded.replace(".", "\\.")));
  }
  await nojs.close();
  await page.goto(base + "/area/acres-to-square-feet/");
  assert.equal(await guide.count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS: equal-area shapes at an honest shared scale, complete source/target dimension records, late-rounding totals, full-value example loads and swaps, both interactive area tables, invalid-list isolation, precision/copy, static FAQ/canonical/no-JS, dimension-tool link, local execution and Day/Night at seven widths.");
} finally { await browser.close(); }
