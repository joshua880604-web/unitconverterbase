import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const configurations = [
  { slug: "fahrenheit-to-celsius", from: "f", to: "c", fromName: "Fahrenheit (°F)", toName: "Celsius (°C)", symbol: "°C", seed: "32\n77\n98.6\n350", answers: ["0", "25", "37", "176.666667"], raw: "350", converted: 176.66666666666669, rounded: "177", below: "-459.6700001", minimum: "-459.67", boundaryResult: "-273.15", difference: "Rise: 18 °F = 10 °C", question: "Can I convert a list of Fahrenheit readings to Celsius and copy CSV?" },
  { slug: "kelvin-to-celsius", from: "k", to: "c", fromName: "Kelvin (K)", toName: "Celsius (°C)", symbol: "°C", seed: "0\n77\n273\n273.15\n300", answers: ["-273.15", "-196.15", "-0.15", "0", "26.85"], raw: "300", converted: 26.85, rounded: "27", below: "-0.0000001", minimum: "0", boundaryResult: "-273.15", difference: "Rise: 10 K = 10 °C", question: "Can I convert a Kelvin data list to Celsius and export CSV?" },
  { slug: "celsius-to-kelvin", from: "c", to: "k", fromName: "Celsius (°C)", toName: "Kelvin (K)", symbol: "K", seed: "0\n20\n25\n100", answers: ["273.15", "293.15", "298.15", "373.15"], raw: "25", converted: 298.15, rounded: "298", below: "-273.1500001", minimum: "-273.15", boundaryResult: "0", difference: "Rise: 10 °C = 10 K", question: "Can I convert several Celsius readings to Kelvin together?" },
];
const main = page.locator("[data-value]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const result = page.locator("[data-result]");
const input = page.locator("[data-list-input]");
const rows = page.locator("[data-list-rows] strong");
const copy = page.locator("[data-list-copy]");
const guide = page.locator("#temperature-records");
try {
  for (const item of configurations) {
    const route = `/temperature/${item.slug}/`;
    await page.goto(base + route);
    const fixedGuide = await guide.innerText();
    const fixedTable = await page.locator("#conversion-table table").innerText();
    assert.ok(fixedGuide.includes(item.difference));
    assert.equal(await guide.locator("tbody tr").count(), 2);
    assert.equal(await guide.locator("thead th[scope=col]").count(), 3);
    assert.equal(await guide.locator('a[href="https://www.nist.gov/pml/special-publication-811"]').count(), 1);
    await page.locator("[data-conversion-list] summary").click();
    await precision.selectOption("6");
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    await page.locator("[data-list-example]").click();
    assert.equal(await input.inputValue(), item.seed);
    assert.deepEqual(await rows.allTextContents(), item.answers.map(answer => `${answer} ${item.symbol}`));
    await copy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `"${item.fromName}","${item.toName}"\r\n` + item.seed.split("\n").map((value, i) => `"${value}","${item.answers[i]}"`).join("\r\n"));
    await main.fill(item.below); assert.equal(await result.innerText(), "—"); assert.equal(await copy.isEnabled(), true);
    await main.fill(item.minimum); assert.equal(await result.innerText(), item.boundaryResult);
    await main.fill(item.raw); await precision.selectOption("0"); assert.equal(await result.innerText(), item.rounded);
    await page.locator("[data-swap]").click();
    assert.ok(Math.abs(Number(await main.inputValue()) - item.converted) < 1e-12);
    await precision.selectOption("10"); assert.equal(await result.innerText(), item.raw);
    await page.locator("[data-swap]").click(); assert.equal(await main.inputValue(), item.raw);
    const invalid = `0\n\n${item.below}`;
    await input.fill(invalid); assert.equal(await rows.count(), 0); assert.equal(await copy.isDisabled(), true);
    for (const p of ["0", "2", "10"]) {
      await precision.selectOption(p);
      assert.match(await page.locator("[data-list-status]").innerText(), /Line 3.*absolute zero/);
      assert.equal(await copy.isDisabled(), true);
    }
    for (const button of await page.locator("#temperature-records [data-reference-value], #conversion-table [data-reference-value], [data-conversion-example]").all()) {
      await from.selectOption("k"); await to.selectOption("f"); await main.fill("");
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), item.from); assert.equal(await to.inputValue(), item.to);
      assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      assert.equal(await precision.inputValue(), "10"); assert.equal(await input.inputValue(), invalid);
      assert.equal(await copy.isDisabled(), true);
      assert.equal(await main.evaluate(element => element === document.activeElement), true);
      assert.notEqual(await result.innerText(), "—");
      await page.locator("[data-copy]").click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${await result.innerText()} ${item.symbol}`);
    }
    await guide.locator("[data-temp-boundary]").click(); assert.equal(await result.innerText(), item.boundaryResult);
    if (item.from === "k") {
      await guide.locator('[data-temp-record="273"] button').click(); assert.equal(await result.innerText(), "-0.15");
      await guide.locator('[data-temp-record="273.15"] button').click(); assert.equal(await result.innerText(), "0");
    } else if (item.from === "c") {
      await guide.locator('[data-temp-record="25"] button').click(); assert.equal(await result.innerText(), "298.15");
      await guide.locator('[data-temp-record="24.85"] button').click(); assert.equal(await result.innerText(), "298");
    }
    for (const [source, target, values, expected] of [
      ["k", "c", "0\n273.15", ["-273.15 °C", "0 °C"]],
      ["f", "c", "-459.67\n32", ["-273.15 °C", "0 °C"]],
      ["c", "k", "-273.15\n0", ["0 K", "273.15 K"]],
    ] as const) {
      await from.selectOption(source); await to.selectOption(target); await input.fill(values);
      assert.deepEqual(await rows.allTextContents(), expected);
    }
    for (const invalidValue of ["1\n10 ΔK", "1\n98.6 °F", "1,000", "1\n1e309"]) {
      await input.fill(invalidValue); assert.equal(await rows.count(), 0); assert.equal(await copy.isDisabled(), true);
    }
    await guide.locator('[data-temp-endpoint="start"]').click();
    await page.locator("[data-list-example]").click(); await precision.selectOption("6");
    assert.deepEqual(await rows.allTextContents(), item.answers.map(answer => `${answer} ${item.symbol}`));
    await page.locator("[data-list-clear]").click(); assert.equal(await input.inputValue(), "");
    assert.equal(await guide.innerText(), fixedGuide); assert.equal(await page.locator("#conversion-table table").innerText(), fixedTable);
    assert.deepEqual(requests, []); page.off("request", record);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + route);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}`);
        assert.ok(await guide.locator("table").evaluate(element => element.scrollWidth <= element.clientWidth));
        for (const button of await page.locator("#temperature-records button, #conversion-table button, [data-conversion-example], [data-list-copy]").all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (width === 375) {
          await page.locator('a[href="#temperature-records"]').click();
          await page.screenshot({ path: `/tmp/unitconverterbase-temperature-${item.from}-${theme}.png` });
        }
      }
    }
  }
  await page.goto(base + "/temperature/celsius-to-kelvin/");
  await guide.locator('a[href="/temperature/kelvin-to-celsius/"]').click();
  await page.waitForURL("**/temperature/kelvin-to-celsius/");
  await main.fill("273.15"); assert.equal(await result.innerText(), "0");
  await guide.locator('a[href="/temperature/fahrenheit-to-celsius/"]').click();
  await page.waitForURL("**/temperature/fahrenheit-to-celsius/");
  await main.fill("32"); assert.equal(await result.innerText(), "0");
  await guide.locator('a[href="/temperature/celsius-to-fahrenheit/"]').click();
  await page.waitForURL("**/temperature/celsius-to-fahrenheit/");
  await main.fill("0"); assert.equal(await result.innerText(), "32");
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } });
  const fallback = await nojs.newPage();
  for (const item of configurations) {
    await fallback.goto(base + `/temperature/${item.slug}/`);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-reference-value]:enabled, [data-conversion-example]:enabled").count(), 0);
    assert.ok((await fallback.locator("#temperature-records").innerText()).includes(item.difference));
    assert.equal(await fallback.locator("#temperature-records tbody tr").count(), 2);
  }
  await nojs.close();
  await page.goto(base + "/");
  for (const item of configurations) {
    await page.getByRole("searchbox").fill(item.question);
    assert.equal(await page.locator(".search-results a").first().getAttribute("href"), `/temperature/${item.slug}/`);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: three directional temperature lists and CSV, zero/negative readings and exact absolute-zero boundaries before rounding, invalid-line isolation, raw swaps, every reference/case restoration, 273/273.15 and reading/change comparisons, source/FAQ/canonical/search and internal handoffs, no-JS, local execution, Day/Night at seven widths.");
} finally { await browser.close(); }
