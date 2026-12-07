import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const cases = [
  { path: "/weight/grams-to-pounds/", from: "g", to: "lb", sample: "100\n250\n500\n1000", results: ["0.220462 lb", "0.551156 lb", "1.102311 lb", "2.204623 lb"], raw: "+100\n\n5e2", swappedFirst: 0.2204622621848776,
    csv: '"Grams (g)","Pounds (lb)"\r\n"+100","0.220462"\r\n"5e2","1.102311"', example: "500", exampleResult: "1.102311", tableValue: "113.3980925", tableResult: "0.25", search: "grams to lbs", guide: /packed parcel/ },
  { path: "/weight/pounds-to-grams/", from: "lb", to: "g", sample: "0.25\n0.5\n1\n1.5", results: ["113.398093 g", "226.796185 g", "453.59237 g", "680.388555 g"], raw: "0.25\n\n1.5", swappedFirst: 113.3980925,
    csv: '"Pounds (lb)","Grams (g)"\r\n"0.25","113.398093"\r\n"1.5","680.388555"', example: "0.5", exampleResult: "226.796185", tableValue: "0.75", tableResult: "340.194278", search: "lbs to grams", guide: /1 lb 8 oz/ },
];
const panel = page.locator("[data-conversion-list]");
const list = page.locator("[data-list-input]");
const rows = page.locator("[data-list-rows] strong");
const copy = page.locator("[data-list-copy]");
const main = page.locator("[data-value]");
const precision = page.locator("[data-precision]");
const swap = page.locator("[data-swap]");
const status = page.locator("[data-list-status]");
try {
  for (const item of cases) {
    await page.goto(base + item.path);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + item.path);
    assert.match(await page.locator('meta[name="description"]').getAttribute("content") ?? "", /CSV/);
    assert.match(await page.locator("#measurement-guide").innerText(), item.guide);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    await panel.locator("summary").click();
    await precision.selectOption("6");
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    await page.locator("[data-list-example]").click();
    assert.equal(await list.inputValue(), item.sample);
    assert.deepEqual(await rows.allTextContents(), item.results);
    await list.fill(item.raw);
    await main.fill("");
    assert.equal(await page.locator("[data-result]").innerText(), "—");
    await copy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), item.csv);
    await precision.selectOption("0");
    await swap.click();
    assert.ok(Math.abs(Number((await list.inputValue()).split("\n")[0]) - item.swappedFirst) < 1e-12);
    await swap.click();
    assert.equal(await list.inputValue(), item.raw);
    await precision.selectOption("6");
    await page.locator("[data-to]").selectOption("oz");
    assert.equal(await list.inputValue(), item.raw);
    await page.locator("[data-conversion-example]").first().click();
    assert.equal(await main.inputValue(), item.example);
    assert.equal(await page.locator("[data-from]").inputValue(), item.from);
    assert.equal(await page.locator("[data-to]").inputValue(), item.to);
    assert.equal(await page.locator("[data-result]").innerText(), item.exampleResult);
    const reference = page.locator(`#conversion-table [data-reference-value][data-case-value="${item.tableValue}"]`);
    assert.equal(await reference.locator("xpath=ancestor::tr").locator("td").last().innerText(), item.tableResult);
    await swap.click();
    const rawAfterSwap = await list.inputValue();
    await reference.click();
    assert.equal(await main.inputValue(), item.tableValue);
    assert.equal(await page.locator("[data-result]").innerText(), item.tableResult);
    assert.equal(await list.inputValue(), rawAfterSwap);
    await list.fill("1\n\n1/4");
    assert.equal(await rows.count(), 0);
    assert.equal(await copy.isDisabled(), true);
    assert.match(await status.innerText(), /Line 3.*plain number/);
    await swap.click();
    assert.match(await status.innerText(), /List was not swapped/);
    await page.locator("[data-conversion-example]").first().click();
    assert.equal(await rows.count(), 0);
    await page.locator("[data-list-example]").click();
    assert.deepEqual(await rows.allTextContents(), item.results);
    await list.fill(Array(51).fill("1").join("\n"));
    assert.equal(await copy.isDisabled(), true);
    assert.match(await status.innerText(), /50 values/);
    await list.fill(Array(50).fill("1").join("\n"));
    assert.equal(await rows.count(), 50);
    await page.locator("[data-list-clear]").click();
    assert.equal(await list.inputValue(), "");
    assert.equal(await copy.isDisabled(), true);
    await page.locator("[data-list-example]").click();
    if (item.from === "lb") {
      const guide = page.locator("#pound-fractions");
      assert.equal(await guide.locator("[data-pound-fraction]").count(), 4);
      const fixed = await guide.innerText();
      await precision.selectOption("0");
      await page.locator("[data-from]").selectOption("g");
      await main.fill("");
      await list.fill("1/4");
      await guide.locator('[data-case-value="0.25"]').click();
      assert.equal(await page.locator("[data-result]").innerText(), "113");
      assert.equal(await precision.inputValue(), "0");
      assert.equal(await guide.innerText(), fixed);
      await precision.selectOption("8");
      for (const [value, expected] of [["0.25", "113.3980925"], ["0.5", "226.796185"], ["0.75", "340.1942775"], ["1.5", "680.388555"]]) {
        const button = guide.locator(`[data-case-value="${value}"]`);
        await button.focus(); await page.keyboard.press("Enter");
        assert.equal(await page.locator("[data-from]").inputValue(), "lb");
        assert.equal(await page.locator("[data-to]").inputValue(), "g");
        assert.equal(await main.inputValue(), value);
        assert.equal(await main.evaluate(el => el === document.activeElement), true);
        assert.equal(await page.locator("[data-result]").innerText(), expected);
        await page.locator("[data-copy]").click();
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${expected} g`);
        assert.equal(await list.inputValue(), "1/4");
        assert.equal(await copy.isDisabled(), true);
      }
      assert.equal(await guide.innerText(), fixed);
      await page.locator("[data-list-example]").click();
    } else assert.equal(await page.locator("#pound-fractions").count(), 0);
    assert.deepEqual(requests, [], "Mass conversions and copying must stay local");
    page.off("request", record);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${item.path} ${theme} ${width}`);
        const box = await reference.boundingBox(); assert.ok(box && box.height >= 44);
        for (const button of await page.locator("#pound-fractions button").all()) {
          const bounds = await button.boundingBox(); assert.ok(bounds && bounds.height >= 44);
        }
        if (width === 375) {
          await panel.screenshot({ path: `/tmp/unitconverterbase-gram-pound-${item.from}-${theme}.png` });
          if (item.from === "lb") await page.locator("#pound-fractions").screenshot({ path: `/tmp/unitconverterbase-pound-fractions-${theme}.png` });
        }
      }
    }
    await page.evaluate(String.raw`Object.defineProperty(navigator.clipboard,"writeText",{value:async()=>{throw new Error("blocked");}});`);
    await copy.click();
    assert.match(await status.innerText(), /Copy unavailable/);
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await nojs.newPage();
  for (const item of cases) {
    await fallback.goto(base + item.path);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-reference-value]:enabled").count(), 0);
    assert.equal(await fallback.locator("[data-conversion-example]:enabled").count(), 0);
    assert.match(await fallback.locator("#measurement-guide").innerText(), item.guide);
    if (item.from === "lb") assert.match(await fallback.locator('[data-pound-fraction="0.25"]').innerText(), /113\.3980925 g/);
  }
  await nojs.close();
  await page.goto(base + "/");
  for (const item of cases) {
    await page.getByRole("searchbox").fill(item.search);
    assert.equal(await page.locator(".search-results a").first().getAttribute("href"), item.path);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: gram/pound lists and CSV answers, full-value swaps, decimal/fraction distinction, all four exact fraction cards and keyboard loading, independent lists, case/reference restoration, validation/limits, clipboard fallback, local calculations, SEO/FAQ/search/no-JS and Day/Night at seven widths.");
} finally { await browser.close(); }
