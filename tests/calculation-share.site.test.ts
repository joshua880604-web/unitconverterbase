import assert from "node:assert/strict";
import { createServer } from "node:http";
import { chromium } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { shareConfig, embedSlugs } from "../src/data/sharing";
import { calculationFragment, readCalculationFragment, describeCalculation, type CalculationState } from "../src/lib/calculation-share";
import { formatResult } from "../src/lib/conversion";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
await context.addInitScript(String.raw`
  window.__shares = []; window.__shareMode = 'success';
  Object.defineProperty(navigator, 'share', {configurable:true, value:async function(data) {
    if(window.__shareMode==='cancel') throw new DOMException('Cancelled','AbortError');
    if(window.__shareMode==='fail') throw new Error('Unavailable');
    window.__shares.push(data);
  }});
`);
const page = await context.newPage();
const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const settings = (slug: string) => { const tool = tools.find(row => row.slug === slug)!; return shareConfig(tool, toolContent[slug]); };
const sharePanel = page.locator("[data-calculation-share]");
const linkInput = page.locator("[data-share-url]");
const status = page.locator("[data-share-status]");
const main = page.locator("[data-value]");
const result = page.locator("[data-result]");
const host = createServer((_request, response) => {
  response.setHeader("Content-Type", "text/html");
  response.end(`<html><body style="margin:0"><iframe title="test" src="${base}/embed/weight/lbs-to-kg/" style="width:100%;height:900px;border:0" allow="clipboard-write" sandbox="allow-scripts allow-same-origin allow-popups"></iframe></body></html>`);
});
try {
  for (const tool of tools) {
    const config = settings(tool.slug);
    const state: CalculationState = { v: 1, tool: tool.slug, from: tool.from, to: tool.to, p: 6,
      mode: config.height ? (tool.from === "cm" ? "cm" : "height-feet") : "decimal",
      ...(config.height && tool.from === "ft" ? { whole: "5", part: "6.5" } : { value: config.height ? "180" : tool.category === "temperature" ? "32" : "10.125" }), out: "decimal" };
    const hash = calculationFragment(state, config);
    const response = await page.goto(base + config.path + "?utm_source=private-token" + hash);
    assert.equal(response?.status(), 200);
    await sharePanel.locator(":scope > summary").click();
    assert.equal(new URL(page.url()).hash, "");
    assert.match(await status.innerText(), /Shared calculation loaded/);
    const expected = describeCalculation(state, config);
    assert.equal(await result.innerText(), config.height ? expected.resultLabel : formatResult(expected.result, state.p));
    const url = await linkInput.inputValue();
    assert.equal(new URL(url).origin, "https://unitconverterbase.com"); assert.equal(new URL(url).search, "");
    assert.deepEqual(readCalculationFragment(new URL(url).hash, config), state);
    await page.locator("[data-share-copy]").click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), url);
    assert.equal(await status.innerText(), "Link copied.");
    for (const network of ["facebook", "whatsapp", "x"]) {
      const target = new URL((await page.locator(`[data-social="${network}"]`).getAttribute("href"))!);
      if (network === "facebook") assert.equal(target.searchParams.get("u"), url);
      else if (network === "x") assert.equal(target.searchParams.get("url"), url);
      else assert.ok(target.searchParams.get("text")!.includes(url));
    }
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + config.path);
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute("content"), "https://unitconverterbase.com/social-card.png");
    assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute("content"), "summary_large_image");
    assert.equal(await page.locator("[data-embed-code]").count(), config.embedPath ? 1 : 0);
  }

  for (const [slug, mode, whole, part, value, out, expected] of [
    ["lbs-to-kg", "pounds", "7", "8", undefined, "decimal", "3.4019"],
    ["feet-to-meters", "feet", "5", "6.5", undefined, "decimal", "1.6891"],
    ["meters-to-feet", "decimal", undefined, undefined, "1.8", "feet", "5 ft 11 in"],
    ["grams-to-pounds", "decimal", undefined, undefined, "500", "pounds", "1 lb 2 oz"],
  ] as const) {
    const config = settings(slug); const tool = tools.find(row => row.slug === slug)!;
    const state: CalculationState = { v: 1, tool: slug, from: tool.from, to: tool.to, p: out === "decimal" ? 4 : 0, mode, out, ...(value === undefined ? { whole, part } : { value }) };
    await page.goto(base + config.path + calculationFragment(state, config));
    assert.equal(await result.innerText(), expected);
    if (whole !== undefined) {
      assert.equal(await page.locator(mode === "pounds" ? "[data-whole-pounds]" : "[data-whole-feet]").inputValue(), whole);
      assert.equal(await page.locator(mode === "pounds" ? "[data-extra-ounces]" : "[data-extra-inches]").inputValue(), part);
    }
    const prepared = new URL(await linkInput.inputValue());
    assert.deepEqual(readCalculationFragment(prepared.hash, config), state);
  }

  const config = settings("fahrenheit-to-celsius");
  const state: CalculationState = { v: 1, tool: config.slug, from: "f", to: "c", p: 0, mode: "decimal", value: "350", out: "decimal" };
  await page.goto(base + config.path + calculationFragment(state, config));
  await sharePanel.locator(":scope > summary").click();
  assert.equal(await result.innerText(), "177");
  await page.locator("[data-share-native]").click();
  const shared = await page.evaluate("window.__shares[0]") as { url: string; text: string; title: string };
  assert.equal(readCalculationFragment(new URL(shared.url).hash, config)!.value, "350");
  assert.match(shared.text, /350 °F ≈ 177 °C/); assert.match(shared.title, /Fahrenheit to Celsius/);
  await page.evaluate("window.__shareMode='cancel'"); await page.locator("[data-share-native]").click(); assert.equal(await status.innerText(), "Share cancelled.");
  await page.evaluate("window.__shareMode='fail'"); await page.locator("[data-share-native]").click(); assert.match(await status.innerText(), /Copy the link/);
  await page.locator("[data-conversion-list] > summary").click(); await page.locator("[data-list-input]").fill("77\n98.6");
  assert.doesNotMatch(decodeURIComponent(new URL(await linkInput.inputValue()).hash), /98\.6/);
  const external: string[] = []; const requestListener = (request: { url(): string }) => { if (!request.url().startsWith(base)) external.push(request.url()); };
  page.on("request", requestListener);
  await main.fill(""); assert.equal(await page.locator("[data-share-copy]").isDisabled(), true); assert.equal(await linkInput.inputValue(), "");
  assert.equal(await page.locator('[data-social="facebook"]').getAttribute("href"), null);
  await main.fill("80"); await page.locator("[data-precision]").selectOption("2");
  assert.match(new URL((await page.locator('[data-social="x"]').getAttribute("href"))!).searchParams.get("text")!, /80 °F ≈ 26\.67 °C/);
  await page.evaluate(String.raw`Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async function(){throw new Error('blocked')}});`);
  await page.locator("[data-share-copy]").click(); assert.match(await status.innerText(), /Select the calculation link/);
  await page.evaluate("window.__pending=[];Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:text=>new Promise(resolve=>window.__pending.push({text,resolve}))});");
  await page.locator("[data-share-copy]").click(); await main.fill("90"); await page.evaluate("window.__pending[0].resolve()");
  assert.equal(await status.innerText(), "Ready to share this calculation.");
  assert.deepEqual(external, []); page.off("request", requestListener);

  for (const hash of ["#ucb=%", "#ucb=null", "#ucb=" + encodeURIComponent(JSON.stringify({ ...state, tool: "cm-to-inches" })), "#ucb=" + encodeURIComponent(JSON.stringify({ ...state, value: "-500" }))]) {
    await page.goto(base + "/");
    await page.goto(base + config.path + hash);
    assert.equal(await main.inputValue(), "1"); assert.equal(new URL(page.url()).hash, "");
    assert.match(await page.locator("[data-status]").innerText(), /Current settings were kept/);
  }
  await page.goto(base + config.path + "#faq"); assert.equal(new URL(page.url()).hash, "#faq");
  await page.goto(base + config.path); await main.fill("99");
  await page.evaluate(hash => { location.hash = hash; }, calculationFragment(state, config));
  await page.waitForFunction(() => location.hash === ""); assert.equal(await main.inputValue(), "350");

  for (const slug of embedSlugs) {
    const config = settings(slug);
    await page.goto(base + config.path);
    await sharePanel.locator(":scope > summary").click();
    await page.locator(".embed-options > summary").click();
    const code = await page.locator("[data-embed-code]").inputValue();
    assert.ok(code.includes('src="https://unitconverterbase.com' + config.embedPath + '#ucb='));
    await page.locator("[data-embed-copy]").click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), code);
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Share ${slug} ${theme} ${width}`);
        for (const button of await page.locator("[data-share-copy], [data-share-native], [data-embed-copy], [data-social]").all()) { const box = await button.boundingBox(); assert.ok(box && box.height >= 44); }
      }
    }
    const hash = new URL(await linkInput.inputValue()).hash;
    await page.goto(base + config.embedPath! + hash);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex,follow");
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://unitconverterbase.com" + config.path);
    assert.equal(await sharePanel.count(), 0); assert.equal(await page.locator(".site-header,.site-footer,[data-ga4]").count(), 0);
    assert.notEqual(await result.innerText(), "—");
    await main.fill("8");
    const full = await page.locator("[data-open-tool]").first().getAttribute("href"); assert.equal(readCalculationFragment(new URL(full!).hash, config)!.value, "8");
    for (const theme of ["day", "night"]) {
      await page.locator(`[data-theme-choice="${theme}"]`).click();
      for (const width of [280, 320, 375, 768]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Embed ${slug} ${theme} ${width}`);
        if (width === 375) await page.screenshot({ path: `/tmp/ucb-embed-${slug}-${theme}.png` });
      }
    }
  }

  // Render a real cross-origin iframe without visiting a third-party service.
  await new Promise<void>(resolve => host.listen(0, "127.0.0.1", resolve));
  await page.goto(`http://127.0.0.1:${(host.address() as {port:number}).port}/`);
  const frame = page.frameLocator("iframe");
  await frame.locator('[data-pound-mode][value="compound"]').check(); await frame.locator("[data-whole-pounds]").fill("7"); await frame.locator("[data-extra-ounces]").fill("8");
  await frame.locator("[data-precision]").selectOption("10"); assert.equal(await frame.locator("[data-result]").innerText(), "3.401942775");

  const plainContext = await browser.newContext(); await plainContext.addInitScript(() => Object.defineProperty(navigator, "share", { configurable: true, value: undefined })); const plain = await plainContext.newPage();
  await plain.goto(base + "/length/cm-to-inches/"); assert.equal(await plain.locator("[data-share-native]").isVisible(), false); await plainContext.close();
  const nojs = await browser.newContext({ javaScriptEnabled: false }); const fallback = await nojs.newPage();
  await fallback.goto(base + "/length/cm-to-inches/"); assert.equal(await fallback.locator("[data-share-copy]").isDisabled(), true); assert.equal(await fallback.locator('[data-social="x"]').getAttribute("href"), null); await nojs.close();

  const sitemap = await (await context.request.get(base + "/sitemap-0.xml")).text(); assert.doesNotMatch(sitemap, /\/embed\//);
  const headers = await readFile(resolve("public/_headers"), "utf8"); assert.match(headers, /\/embed\/\*/); assert.match(headers, /X-Robots-Tag: noindex, follow/);
  for (const category of await readdir(resolve("dist/embed"))) for (const slug of await readdir(resolve("dist/embed", category))) {
    const html = await readFile(resolve("dist/embed", category, slug, "index.html"), "utf8"); assert.doesNotMatch(html, /googletagmanager|data-ga4=/);
  }
  const png = await context.request.get(base + "/social-card.png"); assert.equal(png.status(), 200); assert.ok((await png.body()).length > 10000);
  assert.deepEqual(errors, []);
  console.log("PASS: all 34 converter share round trips, original values and compound formats, version/route/range errors, hash restoration and ordinary anchors, native share/cancel/failure, stale and blocked clipboard, encoded social links without provider requests, three responsive iframe pilots and real cross-origin calculation, noindex/canonical/sitemap/analytics isolation, social cards, no-JS and Day/Night.");
} finally { await browser.close(); host.close(); }
