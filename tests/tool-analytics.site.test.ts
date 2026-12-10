import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { chromium, type Page } from "@playwright/test";
import { tools } from "../src/data/tools";
import { categories } from "../src/data/units";
import { constructionTools } from "../src/data/construction";
import { toolContent } from "../src/data/tool-content";
import { shareConfig } from "../src/data/sharing";
import { calculationFragment } from "../src/lib/calculation-share";

const dist = resolve("dist");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const errors: string[] = [];
const privateText = /13987654|private|sensitive|hidden|secret|email|iframe/;
const eventNames = ["tool_use", "result_copy", "csv_download", "share_link_copy"];
async function mock(block = false, touch = false) {
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], hasTouch: touch });
  const tags: string[] = [];
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.hostname === "www.googletagmanager.com") {
      tags.push(url.href);
      if (block) await route.abort("blockedbyclient");
      else await route.fulfill({ contentType: "text/javascript", body: "window.__tagReady=true;" });
      return;
    }
    if (!["unitconverterbase.com", "www.unitconverterbase.com", "unitconverterbase.pages.dev", "localhost"].includes(url.hostname)) { await route.abort(); return; }
    const file = resolve(dist, "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""));
    assert.ok(file.startsWith(dist + "/"));
    try { await route.fulfill({ body: await readFile(file), contentType: ({ ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".svg": "image/svg+xml", ".png": "image/png" }[extname(file)] ?? "application/octet-stream") }); }
    catch { await route.fulfill({ status: 404, body: "Not found" }); }
  });
  const page = await context.newPage(); page.on("pageerror", e => errors.push(e.message));
  return { context, page, tags };
}
async function actions(page: Page) {
  return await page.evaluate("(window.dataLayer || []).filter(args => args[0] === 'event' && args[1] !== 'page_view').map(args => [args[1],args[2]])") as [string, { tool_id: string }][];
}
async function count(page: Page, name: string) { return (await actions(page)).filter(row => row[0] === name).length; }
async function clipboard(page: Page, mode: "success" | "failure" | "pending" = "success") {
  await page.evaluate(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:${mode === "success" ? "async()=>{}" : mode === "failure" ? "async()=>{throw new Error('blocked')}" : "()=>new Promise(resolve=>window.__resolveCopy=resolve)"}}});`);
}
async function clean(page: Page, tool: string) {
  for (const [name, params] of await actions(page)) {
    assert.ok(eventNames.includes(name)); assert.deepEqual(Object.keys(params), ["tool_id"]); assert.equal(params.tool_id, tool);
  }
  assert.doesNotMatch(await page.evaluate("JSON.stringify(window.dataLayer || [])"), privateText);
}
const routes = [
  ["/", "unit-converter"], ...categories.map(c => [`/${c.id}/`, `${c.id}-converter`]),
  ...tools.map(t => [`/${t.category}/${t.slug}/`, t.slug]),
  ...constructionTools.map(t => [`/construction/${t.slug}/`, t.slug]),
];
const cm = "/length/cm-to-inches/";
try {
  assert.equal(routes.length, 56);
  const c = await mock();
  for (const [path, tool] of routes) {
    await c.page.goto("https://unitconverterbase.com" + path);
    assert.equal(await c.page.locator("script[data-ga4]").getAttribute("data-tool-id"), tool);
    const views = await c.page.evaluate("(window.dataLayer || []).filter(args => args[0] === 'event' && args[1] === 'page_view').map(args => args[2])") as Record<string, string>[];
    assert.equal(views.length, 1, `${path}: one page view`);
    assert.deepEqual(Object.keys(views[0]).sort(), ["page_location", "page_referrer", "page_title", "tool_id"]);
    assert.equal(views[0].tool_id, tool, `${path}: page view and actions use the same tool ID`);
    assert.deepEqual(await actions(c.page), [], `${path}: default result counted`);
    const field = tool === "concrete-slab-cost-calculator" ? c.page.locator("[data-installed-rate]") : c.page.locator('.converter [data-value]:visible, .converter input[type="number"]:visible').first();
    const original = Number(await field.inputValue()); const value = Number.isFinite(original) && original > 0 ? original + 1 : 8;
    await clipboard(c.page); await field.fill(String(value));
    if (tool === "asphalt-millings-calculator") {
      assert.equal(await count(c.page, "tool_use"), 0, "A density alone without its required material state is not a valid estimate");
      await c.page.locator("[data-millings-demo]").click();
    }
    assert.equal(await count(c.page, "tool_use"), 1, `${path}: first valid edit`);
    await field.fill(String(value + 1)); await field.fill(""); await field.fill(String(value));
    assert.equal(await count(c.page, "tool_use"), 1, `${path}: repeated use was not deduplicated`);
    await c.page.locator(".converter [data-copy]").click();
    assert.equal(await count(c.page, "result_copy"), 1, `${path}: successful copy`);
    await clean(c.page, tool);
  }
  await c.page.goto("https://unitconverterbase.com" + cm);
  await c.page.locator("[data-from]").focus(); await c.page.keyboard.press("ArrowDown"); await c.page.keyboard.press("Enter");
  assert.equal(await count(c.page, "tool_use"), 1, "A native unit selection produces one use event");
  await c.page.goto("https://unitconverterbase.com/weight/kg-to-lbs/");
  await c.page.locator('[data-pound-result-mode][value="compound"]').check();
  assert.equal(await count(c.page, "tool_use"), 1, "A trusted result-format change produces one use event");
  await c.page.goto("https://unitconverterbase.com/construction/sand-calculator/");
  await c.page.locator("[data-sand-reference]").first().click();
  assert.equal(await count(c.page, "tool_use"), 1, "A reference example is a trusted calculation action");
  await c.page.goto("https://unitconverterbase.com" + cm); await clipboard(c.page);
  await c.page.locator("[data-copy]").focus(); await c.page.keyboard.press("Enter");
  assert.equal(await count(c.page, "result_copy"), 1); assert.equal(await count(c.page, "tool_use"), 0, "Copying a default result is a separate action signal");
  // Invalid operations must not count the still-valid default main result.
  await c.page.goto("https://unitconverterbase.com" + cm); await c.page.locator("[data-conversion-list] summary").click();
  await c.page.locator("[data-list-input]").fill("13987654\nbad"); assert.deepEqual(await actions(c.page), []);
  await c.page.locator("[data-list-input]").fill("13987654\n2"); assert.equal(await count(c.page, "tool_use"), 1);
  await clipboard(c.page); await c.page.locator("[data-list-copy]").click(); assert.equal(await count(c.page, "result_copy"), 1);
  const download = c.page.waitForEvent("download"); await c.page.locator("[data-list-download]").click(); await download;
  assert.equal(await count(c.page, "csv_download"), 1);
  await c.page.evaluate("URL.createObjectURL=()=>{throw new Error('blocked')}"); await c.page.locator("[data-list-download]").click();
  assert.equal(await count(c.page, "csv_download"), 1, "Failed download counted"); await clean(c.page, "cm-to-inches");

  await c.page.goto("https://unitconverterbase.com/weight/lbs-to-kg/"); await c.page.locator("[data-pound-record] summary").click();
  await c.page.locator("[data-pound-record-input]").fill("bad record"); await c.page.locator("[data-pound-record-input]").press("Enter");
  assert.deepEqual(await actions(c.page), [], "Invalid record reused a valid previous result");
  await c.page.locator("[data-pound-record-input]").fill("7 lb 13 oz"); assert.deepEqual(await actions(c.page), []);
  await c.page.locator("[data-pound-record-input]").press("Enter"); assert.equal(await count(c.page, "tool_use"), 1);

  // Only a current successful clipboard operation counts, not rejection or late resolution.
  await c.page.goto("https://unitconverterbase.com" + cm); await clipboard(c.page, "failure"); await c.page.locator("[data-copy]").click(); assert.deepEqual(await actions(c.page), []);
  await clipboard(c.page, "pending"); await c.page.locator("[data-copy]").click(); await c.page.locator("[data-value]").fill(""); await c.page.evaluate("window.__resolveCopy()"); assert.deepEqual(await actions(c.page), []);
  await c.page.locator("[data-value]").fill("13987654.321"); await clipboard(c.page); await c.page.locator("[data-calculation-share] > summary").click();
  await c.page.locator("[data-share-copy]").click(); assert.equal(await count(c.page, "share_link_copy"), 1);
  await c.page.locator(".embed-options > summary").click(); await c.page.locator("[data-embed-copy]").click(); assert.equal(await count(c.page, "share_link_copy"), 1, "Embed code counted as a sharing-link copy");
  await clipboard(c.page, "failure"); await c.page.locator("[data-share-copy]").click(); assert.equal(await count(c.page, "share_link_copy"), 1); await clean(c.page, "cm-to-inches");

  const config = shareConfig(tools.find(t => t.slug === "cm-to-inches")!, toolContent["cm-to-inches"]);
  const fragment = calculationFragment({ v: 1, tool: "cm-to-inches", from: "cm", to: "inch", mode: "decimal", out: "decimal", value: "13987654.321", p: 4 }, config);
  await c.page.goto("https://unitconverterbase.com" + cm + "?email=private%40example.test" + fragment, { referer: "https://referrer.example/sensitive?secret=hidden" });
  assert.equal(await c.page.locator("[data-value]").inputValue(), "13987654.321"); assert.deepEqual(await actions(c.page), [], "Restored share counted as manual use");
  await c.page.locator("[data-value]").evaluate(input => { (input as HTMLInputElement).value = "2"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await clipboard(c.page); await c.page.locator("[data-copy]").evaluate(button => (button as HTMLButtonElement).click()); assert.deepEqual(await actions(c.page), [], "Synthetic input/click counted"); await clean(c.page, "cm-to-inches");

  // A reporting exception must not affect the calculator or copy success UI.
  await c.page.evaluate("window.gtag=()=>{throw new Error('analytics unavailable')}"); await c.page.locator("[data-value]").fill("25.4");
  assert.equal(await c.page.locator("[data-result]").innerText(), "10"); await c.page.locator("[data-copy]").click(); assert.match(await c.page.locator("[data-status]").innerText(), /copied/i);
  await c.context.close();

  for (const origin of ["http://localhost:3000", "https://unitconverterbase.pages.dev", "http://unitconverterbase.com", "https://unitconverterbase.com:8443"]) {
    const x = await mock(); await x.page.goto(origin + cm); await x.page.locator("[data-value]").fill("25.4"); await clipboard(x.page); await x.page.locator("[data-copy]").click();
    assert.equal(x.tags.length, 0); assert.equal(await x.page.evaluate("typeof window.dataLayer"), "undefined"); await x.context.close();
  }
  const embeds = await mock();
  for (const path of ["/embed/length/cm-to-inches/", "/embed/weight/lbs-to-kg/", "/embed/temperature/fahrenheit-to-celsius/"]) {
    await embeds.page.goto("https://unitconverterbase.com" + path); await embeds.page.locator("[data-value]").fill("25.4"); await clipboard(embeds.page); await embeds.page.locator("[data-copy]").click();
    assert.equal(embeds.tags.length, 0); assert.equal(await embeds.page.evaluate("typeof window.dataLayer"), "undefined");
  }
  await embeds.context.close();
  const blocked = await mock(true); await blocked.page.goto("https://unitconverterbase.com" + cm); await blocked.page.locator("[data-value]").fill("25.4");
  assert.equal(await blocked.page.locator("[data-result]").innerText(), "10"); await blocked.context.close();
  const mobile = await mock(false, true); await mobile.page.setViewportSize({ width: 375, height: 812 }); await mobile.page.goto("https://unitconverterbase.com" + cm); await clipboard(mobile.page);
  await mobile.page.locator("[data-value]").fill("25.4"); await mobile.page.locator("[data-copy]").tap(); assert.equal(await count(mobile.page, "tool_use"), 1); assert.equal(await count(mobile.page, "result_copy"), 1); await mobile.context.close();
  assert.deepEqual(errors, []);
  console.log(`PASS: ${routes.length} calculator routes have no default-use event, one first-valid trusted-use event and successful-copy events; invalid/list/record/synthetic/restored/stale/failure states excluded, CSV start and share-link success recorded, payloads contain only fixed tool IDs, local/preview/embeds excluded, blocked/throwing analytics harmless, and mobile touch works. All requests were intercepted; no test analytics traffic sent.`);
} finally { await browser.close(); }
