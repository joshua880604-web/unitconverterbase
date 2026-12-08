import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const feetRoute = "/length/feet-to-meters/";
const meterRoute = "/length/meters-to-feet/";
const main = page.locator("[data-value]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const result = page.locator("[data-result]");
const copy = page.locator("[data-copy]");
const status = page.locator("[data-status]");
const swap = page.locator("[data-swap]");
const compoundInput = page.locator('[data-foot-mode][value="compound"]');
const decimalInput = page.locator('[data-foot-mode][value="decimal"]');
const compoundResult = page.locator('[data-foot-result-mode][value="compound"]');
const decimalResult = page.locator('[data-foot-result-mode][value="decimal"]');
const feet = page.locator("[data-whole-feet]");
const inches = page.locator("[data-extra-inches]");
const list = page.locator("[data-list-input]");
const listRows = page.locator("[data-list-rows] strong");
const listCopy = page.locator("[data-list-copy]");
const guide = page.locator("#feet-meter-formats");
try {
  await page.goto(base + feetRoute);
  assert.equal(await decimalInput.isChecked(), true);
  assert.equal(await page.locator("[data-foot-result-modes]").isVisible(), false);
  await main.fill("5.5"); await compoundInput.check();
  assert.equal(await feet.inputValue(), "5"); assert.equal(await inches.inputValue(), "6");
  assert.equal(await main.isDisabled(), true);
  await precision.selectOption("6"); assert.equal(await result.innerText(), "1.6764");
  await inches.fill("6.5"); assert.equal(await result.innerText(), "1.6891");
  await inches.fill("15"); assert.equal(await result.innerText(), "1.905");
  await copy.click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "1.905 m");
  await feet.fill("5.5"); assert.equal(await copy.isDisabled(), true); assert.equal(await feet.getAttribute("aria-invalid"), "true");
  await feet.fill("5"); await inches.fill("-1"); assert.equal(await copy.isDisabled(), true); assert.equal(await inches.getAttribute("aria-invalid"), "true");
  await inches.fill(""); assert.equal(await copy.isDisabled(), true);
  await inches.fill("1e-324"); assert.equal(await copy.isDisabled(), true);
  await feet.fill("0"); await inches.fill("0"); assert.equal(await result.innerText(), "0");
  await feet.fill("5"); await inches.fill("10"); await decimalInput.check();
  assert.ok(Math.abs(Number(await main.inputValue()) - (5 + 10/12)) < 1e-14);
  await compoundInput.check(); assert.equal(await feet.inputValue(), "5"); assert.equal(Number(await inches.inputValue()), 10);
  await from.selectOption("inch");
  assert.equal(await page.locator("[data-foot-modes]").isVisible(), false);
  assert.equal(await feet.isDisabled(), true);
  assert.equal(await inches.isDisabled(), true);
  assert.equal(await decimalInput.isChecked(), true);
  await main.fill("12"); assert.equal(await result.innerText(), "0.3048");
  await from.selectOption("ft"); await main.fill("5.5"); await compoundInput.check();
  await inches.fill("10"); await swap.click();
  assert.equal(await from.inputValue(), "m"); assert.equal(await to.inputValue(), "ft");
  assert.equal(await main.inputValue(), "1.778");
  await compoundResult.check(); assert.equal(await result.innerText(), "5 ft 10 in");
  await swap.click(); await compoundInput.check();
  assert.equal(await feet.inputValue(), "5"); assert.equal(Number(await inches.inputValue()), 10);
  await feet.fill(""); await swap.click();
  assert.equal(await main.inputValue(), ""); assert.equal(await copy.isDisabled(), true);
  await main.fill("-1"); await decimalResult.check();
  assert.equal(await result.innerText(), "-3.28084");
  await compoundResult.check(); assert.equal(await copy.isDisabled(), true);
  await decimalResult.check(); assert.equal(await copy.isEnabled(), true);

  await page.goto(base + meterRoute);
  assert.equal(await page.locator("[data-foot-modes]").isVisible(), false);
  assert.equal(await decimalResult.isChecked(), true);
  await precision.selectOption("6"); await main.fill("1.75");
  assert.equal(await result.innerText(), "5.74147");
  await compoundResult.check(); assert.equal(await result.innerText(), "5 ft 8.897638 in");
  assert.equal(await page.locator("[data-result-unit]").innerText(), "");
  await copy.click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "5 ft 8.897638 in");
  await main.fill("1.828799"); await precision.selectOption("2"); assert.equal(await result.innerText(), "6 ft 0 in");
  await main.fill("1e-20"); assert.match(await result.innerText(), /^0 ft [1-9].*e-\d+ in$/);
  await main.fill("1e16"); assert.equal(await copy.isDisabled(), true);
  await decimalResult.check(); assert.match(await result.innerText(), /e\+/);
  await main.fill("1.8"); await compoundResult.check(); await precision.selectOption("0");
  assert.equal(await result.innerText(), "5 ft 11 in");
  await swap.click(); assert.notEqual(await main.inputValue(), "6");
  await precision.selectOption("10"); assert.equal(await result.innerText(), "1.8");
  await swap.click(); await compoundResult.check(); assert.equal(await result.innerText(), "5 ft 10.8661417323 in");
  await to.selectOption("cm"); assert.equal(await page.locator("[data-foot-result-modes]").isVisible(), false);
  assert.equal(await decimalResult.isChecked(), true); assert.equal(await result.innerText(), "180");
  await to.selectOption("ft"); assert.equal(await decimalResult.isChecked(), true);

  const configurations = [
    { route: feetRoute, source: "ft", target: "m", sourceName: "Feet (ft)", targetName: "Meters (m)", symbol: "m", seed: "1\n5.5\n6\n10", outputs: ["0.3048", "1.6764", "1.8288", "3.048"], cases: ["1.8288", "1.6764"] },
    { route: meterRoute, source: "m", target: "ft", sourceName: "Meters (m)", targetName: "Feet (ft)", symbol: "ft", seed: "1\n1.75\n1.8\n2", outputs: ["3.28084", "5.74147", "5.905512", "6.56168"], cases: ["5.905512", "9.84252"] },
  ];
  for (const item of configurations) {
    await page.goto(base + item.route); await precision.selectOption("6");
    const fixedGuide = await guide.innerText(); const fixedTable = await page.locator("#conversion-table table").innerText();
    await page.locator("[data-conversion-list] summary").click();
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    await page.locator("[data-list-example]").click(); assert.equal(await list.inputValue(), item.seed);
    assert.deepEqual(await listRows.allTextContents(), item.outputs.map(value => `${value} ${item.symbol}`));
    if (item.source === "ft") {
      await main.fill("5.5"); await compoundInput.check(); await feet.fill("");
      assert.equal(await copy.isDisabled(), true); assert.equal(await listCopy.isEnabled(), true);
    } else {
      await compoundResult.check(); await main.fill("-1");
      assert.equal(await copy.isDisabled(), true); assert.equal(await listCopy.isEnabled(), true);
    }
    await listCopy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `"${item.sourceName}","${item.targetName}"\r\n` + item.seed.split("\n").map((value, index) => `"${value}","${item.outputs[index]}"`).join("\r\n"));
    for (const [index, button] of (await page.locator("[data-conversion-example]").all()).entries()) {
      await from.selectOption("inch"); await to.selectOption("cm"); await main.fill("");
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await decimalInput.isChecked(), true);
      if (item.target === "ft") await decimalResult.check();
      assert.equal(await result.innerText(), item.cases[index]);
      assert.equal(await main.evaluate(element => element === document.activeElement), true);
      assert.equal(await list.inputValue(), item.seed);
    }
    await list.fill("5 ft 10 in"); assert.equal(await listCopy.isDisabled(), true);
    for (const button of await page.locator("#conversion-table [data-reference-value]").all()) {
      await from.selectOption("inch"); await to.selectOption("cm"); await main.fill(""); await button.click();
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      assert.equal(await decimalInput.isChecked(), true);
      assert.equal(await list.inputValue(), "5 ft 10 in"); assert.equal(await listCopy.isDisabled(), true);
    }
    for (const button of await guide.locator("[data-reference-value]").all()) {
      await from.selectOption("inch"); await to.selectOption("cm"); await main.fill(""); await button.click();
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      if (item.source === "ft") {
        assert.equal(await compoundInput.isChecked(), true);
        assert.equal(await feet.inputValue(), await button.getAttribute("data-case-feet"));
        assert.equal(await inches.inputValue(), await button.getAttribute("data-case-inches"));
        assert.equal(await feet.evaluate(element => element === document.activeElement), true);
      } else {
        assert.equal(await compoundResult.isChecked(), true);
        assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      }
      assert.equal(await precision.inputValue(), "6");
      assert.equal(await list.inputValue(), "5 ft 10 in"); assert.equal(await listCopy.isDisabled(), true);
      await copy.click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), item.source === "ft" ? `${await result.innerText()} m` : await result.innerText());
    }
    await list.fill("-1\n0\n1"); assert.equal(await listRows.count(), 3);
    const originalList = await list.inputValue();
    await swap.click(); await swap.click(); assert.equal(await list.inputValue(), originalList);
    assert.equal(await guide.innerText(), fixedGuide); assert.equal(await page.locator("#conversion-table table").innerText(), fixedTable);
    assert.deepEqual(requests, []); page.off("request", record);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + item.route);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    assert.equal(await guide.locator('a[href="https://www.nist.gov/pml/special-publication-811"]').count(), 1);
    assert.equal(await guide.locator('a[href="/construction/square-footage-calculator/"]').count(), 1);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await precision.selectOption("10");
        if (item.source === "ft") {
          await from.selectOption("ft"); await to.selectOption("m"); await decimalInput.check(); await main.fill("5.5");
          await compoundInput.check(); await inches.fill("6.5");
        } else {
          await from.selectOption("m"); await to.selectOption("ft"); await main.fill("1.75"); await compoundResult.check();
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${item.route} ${theme} ${width}`);
        for (const control of await page.locator('[data-converter] select, [data-converter] input:not([type="radio"]), [data-converter] button, .feet-modes label').all()) {
          if (!await control.isVisible()) continue;
          const box = await control.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (width === 375) {
          await page.locator("[data-converter]").evaluate(element => element.scrollIntoView({ block: "start" }));
          await page.screenshot({ path: `/tmp/unitconverterbase-feet-meter-${item.source}-${theme}.png` });
        }
      }
    }
  }
  await page.goto(base + meterRoute); await main.fill("1.8"); await compoundResult.check();
  await page.evaluate(`window.pendingFootCopies=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:text=>new Promise((resolve,reject)=>window.pendingFootCopies.push({resolve,reject,text}))}});`);
  await copy.click(); await main.fill("2");
  await page.evaluate(() => (window as any).pendingFootCopies[0].resolve());
  assert.equal(await status.innerText(), "Results update as you type");
  await copy.click(); await page.evaluate(() => (window as any).pendingFootCopies[1].reject(new Error("blocked")));
  assert.match(await status.innerText(), /Copy unavailable/); assert.equal(await copy.getAttribute("data-copy-state"), "failed");
  await main.fill("1.75"); assert.equal(await copy.getAttribute("data-copy-state"), null);

  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await nojs.newPage();
  for (const route of [feetRoute, meterRoute]) {
    await fallback.goto(base + route);
    assert.equal(await fallback.locator("[data-foot-mode]:enabled, [data-foot-result-mode]:enabled, [data-reference-value]:enabled, [data-conversion-example]:enabled").count(), 0);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.ok((await fallback.locator("#feet-meter-formats").innerText()).length > 600);
  }
  await nojs.close();
  await page.goto(base + "/");
  for (const [query, route] of [["feet and inches to meters", feetRoute], ["how many meters in a foot", feetRoute], ["meters to feet and inches", meterRoute], ["1.75 m in feet", meterRoute], ["how many feet in a meter", meterRoute]]) {
    await page.getByRole("searchbox").fill(query); assert.equal(await page.locator(".search-results a").first().getAttribute("href"), route);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: feet/inch input and output formats, partial/invalid/signed/zero/range handling, decimal inches and extra-inch carry, full-value transitions/swaps, independent lists and CSV, case/table/compound reference loading, stale clipboard guards, research keyword ownership and FAQ/canonical/source/no-JS, local execution and Day/Night at seven widths.");
} finally { await browser.close(); }
