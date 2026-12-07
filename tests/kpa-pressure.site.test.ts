import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
const examples = [
  { route: "/pressure/kpa-to-psi/", source: "kpa", target: "psi", sourceName: "Kilopascals (kPa)", targetName: "Pounds per square inch (psi)", sourceSymbol: "kPa", targetSymbol: "psi", input: "-10\n0\n220", values: ["-1.450377", "0", "31.908302"], seed: "100\n200\n220\n250", seedValues: ["14.503774", "29.007548", "31.908302", "36.259434"], gauge: ["Gauge", "220 kPa (g)", "31.908302 psi (g)"], absolute: ["Absolute", "321.325 kPa (a)", "46.604251 psi (a)"], caseInputs: ["220", "100"], caseAnswers: ["31.908302", "14.503774"] },
  { route: "/pressure/psi-to-kpa/", source: "psi", target: "kpa", sourceName: "Pounds per square inch (psi)", targetName: "Kilopascals (kPa)", sourceSymbol: "psi", targetSymbol: "kPa", input: "-10\n0\n32", values: ["-68.947573", "0", "220.632233"], seed: "30\n32\n35\n40", seedValues: ["206.842719", "220.632233", "241.316505", "275.790292"], gauge: ["Gauge", "32 psi (g)", "220.632233 kPa (g)"], absolute: ["Absolute", "46.695949 psi (a)", "321.957233 kPa (a)"], caseInputs: ["35", "10"], caseAnswers: ["241.316505", "68.947573"] },
];
const guide = page.locator("#pressure-reference");
const main = page.locator("[data-value]");
const from = page.locator("[data-from]");
const to = page.locator("[data-to]");
const precision = page.locator("[data-precision]");
const list = page.locator("[data-list-input]");
const listRows = page.locator("[data-list-rows] strong");
const listCopy = page.locator("[data-list-copy]");
const listStatus = page.locator("[data-list-status]");
try {
  for (const item of examples) {
    await page.goto(base + item.route);
    assert.deepEqual(await guide.locator('[data-pressure-row="g"] th, [data-pressure-row="g"] td').allTextContents(), item.gauge);
    assert.deepEqual(await guide.locator('[data-pressure-row="a"] th, [data-pressure-row="a"] td').allTextContents(), item.absolute);
    assert.match(await guide.innerText(), /Actual atmospheric pressure varies/);
    assert.match(await guide.innerText(), /calculator above only converts units/);
    const fixedGuide = await guide.innerText();
    const fixedTable = await page.locator("#conversion-table table").innerText();
    await page.locator("[data-conversion-list] summary").click();
    await precision.selectOption("6");
    const requests: string[] = [];
    const record = (request: { url(): string }) => requests.push(request.url());
    page.on("request", record);
    await list.fill(item.input);
    assert.deepEqual(await listRows.allTextContents(), item.values.map(value => `${value} ${item.targetSymbol}`));
    await listCopy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `"${item.sourceName}","${item.targetName}"\r\n` + item.input.split("\n").map((value, index) => `"${value}","${item.values[index]}"`).join("\r\n"));
    await main.fill("");
    assert.equal(await page.locator("[data-copy]").isDisabled(), true);
    assert.equal(await listCopy.isEnabled(), true);
    await main.fill("0"); assert.equal(await page.locator("[data-result]").innerText(), "0");
    // The diagram's assumed ambient pressure is never applied to numeric conversion.
    await main.fill("-10"); assert.equal(await page.locator("[data-result]").innerText(), item.values[0]);
    await page.locator("[data-swap]").click();
    await precision.selectOption("0"); assert.equal(await page.locator("[data-result]").innerText(), "-10");
    await precision.selectOption("6");
    assert.deepEqual(await listRows.allTextContents(), item.input.split("\n").map(value => `${value} ${item.sourceSymbol}`));
    await list.fill("1\n\n2");
    for (const [index, button] of (await page.locator("[data-conversion-example]").all()).entries()) {
      await from.selectOption("pa"); await to.selectOption("atm"); await main.fill("");
      await button.focus(); await page.keyboard.press("Enter");
      assert.equal(await from.inputValue(), item.source);
      assert.equal(await to.inputValue(), item.target);
      assert.equal(await main.inputValue(), item.caseInputs[index]);
      assert.equal(await page.locator("[data-result]").innerText(), item.caseAnswers[index]);
      assert.equal(await main.evaluate(el => el === document.activeElement), true);
      assert.equal(await list.inputValue(), "1\n\n2");
      await page.locator("[data-copy]").click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${item.caseAnswers[index]} ${item.targetSymbol}`);
    }
    await list.fill("32\n35 psig");
    assert.equal(await listRows.count(), 0); assert.equal(await listCopy.isDisabled(), true);
    assert.match(await listStatus.innerText(), /Line 2.*unit labels/);
    for (const button of await page.locator("#conversion-table [data-reference-value]").all()) {
      await from.selectOption("pa"); await to.selectOption("atm"); await main.fill("");
      await button.click();
      assert.equal(await from.inputValue(), item.source); assert.equal(await to.inputValue(), item.target);
      assert.equal(await main.inputValue(), await button.getAttribute("data-case-value"));
      assert.equal(await precision.inputValue(), "6");
      assert.equal(await list.inputValue(), "32\n35 psig");
      assert.equal(await listCopy.isDisabled(), true);
    }
    await page.locator("[data-list-example]").click();
    assert.equal(await list.inputValue(), item.seed);
    assert.deepEqual(await listRows.allTextContents(), item.seedValues.map(value => `${value} ${item.targetSymbol}`));
    const seedInput = await list.inputValue();
    await precision.selectOption("2"); await listCopy.click();
    const csv = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(csv, new RegExp(item.targetSymbol));
    assert.equal(await list.inputValue(), seedInput);
    await precision.selectOption("6");
    assert.deepEqual(await listRows.allTextContents(), item.seedValues.map(value => `${value} ${item.targetSymbol}`));
    await list.fill("1,000"); assert.equal(await listCopy.isDisabled(), true); assert.match(await listStatus.innerText(), /grouping commas/);
    await list.fill("1\n1e309"); assert.equal(await listRows.count(), 0); assert.equal(await listCopy.isDisabled(), true);
    await page.locator("[data-list-clear]").click(); assert.equal(await list.inputValue(), "");
    assert.equal(await guide.innerText(), fixedGuide);
    assert.equal(await page.locator("#conversion-table table").innerText(), fixedTable);
    assert.deepEqual(requests, []); page.off("request", record);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + item.route);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    assert.deepEqual(schema.mainEntity.map((entry: { name: string }) => entry.name), await page.locator("#faq summary").allTextContents());
    assert.equal(await page.locator('#formula a[href="https://www.nist.gov/pml/special-publication-811"]').count(), 1);
  }
  // The shared figure must keep its proportions on the two older bar/psi pages too.
  for (const route of [...examples.map(item => item.route), "/pressure/psi-to-bar/", "/pressure/bar-to-psi/"]) {
    await page.goto(base + route);
    await page.locator("[data-conversion-list] summary").click();
    await page.locator("[data-list-example]").click();
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}`);
        assert.ok(await guide.locator("table").evaluate(el => el.scrollWidth <= el.clientWidth));
        const ambient = guide.locator('[data-pressure-part="ambient"]');
        const gauge = guide.locator('[data-pressure-part="gauge"]');
        const ambientValue = Number(await ambient.getAttribute("data-pressure-value"));
        const gaugeValue = Number(await gauge.getAttribute("data-pressure-value"));
        const ambientBox = await ambient.boundingBox(); const gaugeBox = await gauge.boundingBox();
        assert.ok(ambientBox && gaugeBox);
        assert.ok(Math.abs(ambientBox.width / (ambientBox.width + gaugeBox.width) - ambientValue / (ambientValue + gaugeValue)) < 0.005, "Pressure components share an honest scale");
        for (const button of await page.locator("[data-reference-value], [data-conversion-example], [data-list-copy]").all()) {
          const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
        }
        if (width === 375 && route.includes("kpa")) {
          await page.locator('a[href="#pressure-reference"]').click();
          await page.screenshot({ path: `/tmp/unitconverterbase-kpa-${route.includes("kpa-to") ? "forward" : "reverse"}-${theme}.png` });
        }
      }
    }
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const fallback = await nojs.newPage();
  for (const item of examples) {
    await fallback.goto(base + item.route);
    assert.equal(await fallback.locator("[data-list-input]").isDisabled(), true);
    assert.equal(await fallback.locator("[data-reference-value]:enabled, [data-conversion-example]:enabled").count(), 0);
    assert.match(await fallback.locator("#pressure-reference").innerText(), /Absolute pressure = gauge pressure/);
    assert.equal(await fallback.locator("[data-pressure-part]").count(), 2);
  }
  await nojs.close();
  await page.goto(base + "/");
  for (const [query, route] of [["Can I convert a list of kPa readings to psi?", examples[0].route], ["Does converting psig to kPa make the result absolute pressure?", examples[1].route]]) {
    await page.getByRole("searchbox").fill(query);
    assert.equal(await page.locator(".search-results a").first().getAttribute("href"), route);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: kPa/psi signed and zero lists without atmospheric offsets, exact CSV records and precision, raw swaps, case/table restoration and list isolation, invalid rows, standard-atmosphere examples, honest shared pressure figures on four pages, FAQ/search/canonicals/no-JS, local execution and Day/Night at seven widths.");
} finally { await browser.close(); }
