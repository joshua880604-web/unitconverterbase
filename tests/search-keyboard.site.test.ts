import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext(); const page = await context.newPage();
const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const input = page.locator("#tool-search"); const popup = page.locator("#search-results");
const links = popup.locator("a");
const focused = async () => page.evaluate(() => document.activeElement?.getAttribute("href") ?? document.activeElement?.id);
async function noNavigation(action: () => Promise<unknown>) {
  const navigation = page.waitForURL(url => url.pathname !== "/", { timeout: 300 }).then(() => true).catch(error => {
    if (error.name !== "TimeoutError") throw error;
    return false;
  });
  await action(); assert.equal(await navigation, false); assert.equal(new URL(page.url()).pathname, "/");
}
try {
  await page.goto(base + "/"); await input.focus();
  const status = page.locator('[data-search] [role="status"]');
  assert.equal(await links.count(), 0);
  assert.equal(await input.getAttribute("aria-expanded"), null);
  assert.equal(await input.getAttribute("aria-controls"), "search-results");
  assert.equal(await popup.isHidden(), true);
  assert.equal(await status.textContent(), "");
  await noNavigation(() => input.press("Enter"));
  await input.fill("   "); await noNavigation(() => input.press("Enter")); assert.equal(await links.count(), 0);
  for (const [query, href] of [
    ["2 lbs to kg", "/weight/lbs-to-kg/"],
    ["lbs in kg", "/weight/lbs-to-kg/"],
    ["0.8lb to kg", "/weight/lbs-to-kg/"],
    ["lb to kg converter", "/weight/lbs-to-kg/"],
    ["7lbs13oz to kg", "/weight/lbs-to-kg/"],
    ["convert 40kg to pounds", "/weight/kg-to-lbs/"],
    ["100 g to lbs", "/weight/grams-to-pounds/"],
    ["6lb in grams", "/weight/pounds-to-grams/"],
    ["0.125in to mm", "/length/inches-to-mm/"],
    ["1/8inch to mm", "/length/inches-to-mm/"],
    ["5ft 6.5 inches in cm", "/length/feet-and-inches-to-cm/"],
    ["5km to miles", "/length/km-to-miles/"],
    ["2 miles to km", "/length/miles-to-km/"],
    ["35psi to kpa", "/pressure/psi-to-kpa/"],
    ["2.8 bar in psi", "/pressure/bar-to-psi/"],
    ["unit converter", "/#categories"],
  ]) {
    await input.fill(query);
    assert.equal(await links.first().getAttribute("href", { timeout: 2000 }), href, query);
  }
  await input.press("Enter");
  await page.waitForURL("**/#categories");
  assert.equal(await popup.isHidden(), true);
  await page.goto(base + "/");
  await input.fill("kg to lbs"); assert.equal(await links.first().getAttribute("href"), "/weight/kg-to-lbs/");
  assert.match(await status.textContent() ?? "", /^\d+ matching tool/);
  assert.equal(await status.textContent(), await popup.locator("p").textContent());
  assert.equal(await input.getAttribute("aria-expanded"), null);
  await input.press("Escape"); assert.equal(await input.inputValue(), "kg to lbs"); assert.equal(await popup.isHidden(), true);
  assert.equal(await status.textContent(), "");
  await noNavigation(() => input.press("Enter"));
  await input.press("ArrowDown"); assert.equal(await popup.isVisible(), true); assert.equal(await focused(), "/weight/kg-to-lbs/");
  await page.keyboard.press("Escape"); assert.equal(await focused(), "tool-search"); assert.equal(await popup.isHidden(), true);
  await noNavigation(() => input.press("Enter"));
  await input.click(); assert.equal(await popup.isVisible(), true);
  await input.fill("to"); assert.equal(await links.count(), 8);
  const destinations = await links.evaluateAll(items => items.map(item => item.getAttribute("href")));
  await input.press("ArrowDown"); assert.equal(await focused(), destinations[0]);
  await page.keyboard.press("ArrowDown"); assert.equal(await focused(), destinations[1]);
  await page.keyboard.press("ArrowUp"); assert.equal(await focused(), destinations[0]);
  await page.keyboard.press("ArrowUp"); assert.equal(await focused(), "tool-search");
  await input.press("ArrowUp"); assert.equal(await focused(), destinations.at(-1));
  await page.keyboard.press("ArrowDown"); assert.equal(await focused(), destinations[0]);
  await page.keyboard.press("End"); assert.equal(await focused(), destinations.at(-1));
  await page.keyboard.press("Home"); assert.equal(await focused(), destinations[0]);
  await page.keyboard.press("Tab"); assert.equal(await focused(), destinations[1]); assert.equal(await popup.isVisible(), true);
  await page.keyboard.press("End"); await page.keyboard.press("Tab");
  assert.equal(await page.locator("[data-search]").evaluate(root => root.contains(document.activeElement)), false);
  assert.equal(await popup.isHidden(), true); assert.equal(await input.inputValue(), "to");
  await input.click(); await page.locator(".hero h1").click(); assert.equal(await popup.isHidden(), true);
  await input.click(); assert.equal(await popup.isVisible(), true);
  await page.locator(".site-header .brand").focus(); assert.equal(await popup.isHidden(), true);
  await input.fill("zzzzzzzzz"); assert.equal(await links.count(), 0); assert.match(await status.innerText(), /No matching/);
  await noNavigation(() => input.press("Enter")); await input.press("ArrowDown"); assert.equal(await focused(), "tool-search");
  await input.fill("kg to lbs");
  await noNavigation(() => input.dispatchEvent("keydown", { key: "Enter", code: "Enter", isComposing: true, bubbles: true, cancelable: true }));
  await input.dispatchEvent("compositionstart", { bubbles: true });
  await noNavigation(() => input.dispatchEvent("keydown", { key: "Enter", code: "Enter", isComposing: false, bubbles: true, cancelable: true }));
  await noNavigation(() => input.evaluate(field => {
    field.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", isComposing: false, bubbles: true, cancelable: true }));
  }));
  await input.press("Enter"); await page.waitForURL("**/weight/kg-to-lbs/");
  await page.goto(base + "/"); await input.fill("to"); await input.press("ArrowDown"); await page.keyboard.press("ArrowDown");
  const chosen = await focused(); assert.equal(typeof chosen, "string");
  await page.keyboard.press("Enter"); await page.waitForURL(new URL(chosen!, base).href);
  await page.goto(base + "/");
  const requests: string[] = []; const watch = (r: {url():string}) => { if (r.url() !== new URL("/favicon.svg", base).href) requests.push(r.url()); }; page.on("request", watch);
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    for (const width of [280, 320, 375, 601, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 812 }); await input.fill("to"); await input.press("ArrowDown");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme} ${width}`);
      for (const link of await links.all()) { const box = await link.boundingBox(); assert.ok(box && box.height >= 44); }
      assert.ok(await links.first().evaluate(link => parseFloat(getComputedStyle(link).outlineWidth) >= 2));
      if (width === 375) await popup.screenshot({ path: `/tmp/ucb-search-${theme}.png` });
    }
  }
  await page.setViewportSize({ width: 375, height: 480 }); await input.fill("to"); await input.press("ArrowDown"); await page.keyboard.press("End");
  assert.ok(await popup.evaluate(element => element.scrollHeight > element.clientHeight && element.scrollTop > 0));
  assert.equal(await focused(), await links.last().getAttribute("href"));
  assert.deepEqual(requests, []); page.off("request", watch);
  const mobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  const touch = await mobile.newPage(); await touch.goto(base + "/");
  await touch.locator("#tool-search").fill("inches to mm"); await touch.locator("#search-results a").first().tap();
  await touch.waitForURL("**/length/inches-to-mm/"); await mobile.close();
  const nojs = await browser.newContext({ javaScriptEnabled: false }); const fallback = await nojs.newPage();
  await fallback.goto(base + "/"); assert.equal(await fallback.locator("#search-results").isHidden(), true);
  await fallback.locator('.search-fallback a[href="#categories"]').click(); assert.equal(new URL(fallback.url()).hash, "#categories");
  await nojs.close();
  assert.deepEqual(errors, []);
  console.log("PASS: no navigation for empty/dismissed/no-match/IME search, native selected-link Enter, arrows/Home/End, Escape focus/query retention, untrapped Tab/outside dismissal, click reopening, accessible focus/44px targets/scrolling, touch navigation, no-JS categories and local search in Day/Night at seven widths.");
} finally { await browser.close(); }
