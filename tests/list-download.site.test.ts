import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { tools } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ acceptDownloads: true, permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage(); const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const panel = page.locator("[data-conversion-list]"); const input = page.locator("[data-list-input]");
const button = page.locator("[data-list-download]"); const status = page.locator("[data-list-status]");
async function downloaded(filename: string, expectedCSV: string) {
  const event = page.waitForEvent("download"); await button.click(); const download = await event;
  assert.equal(download.suggestedFilename(), filename);
  assert.equal(await download.failure(), null);
  const path = await download.path(); assert.ok(path); const bytes = await readFile(path);
  assert.deepEqual([...bytes.subarray(0, 3)], [239, 187, 191]);
  assert.equal(bytes.toString("utf8"), "\uFEFF" + expectedCSV);
  assert.equal(await panel.locator("a[download]").count(), 0);
  return bytes;
}
try {
  await page.goto(base + "/length/inches-to-mm/"); await panel.locator("summary").click();
  assert.equal(await button.isDisabled(), true); await page.locator("[data-list-inch-fractions]").check();
  await page.locator("[data-precision]").selectOption("6"); await input.fill("1/8\n1 1/4\n½\n1/3");
  await page.locator("[data-calculation-share] > summary").click();
  const link = await page.locator("[data-share-url]").inputValue(); const main = await page.locator("[data-value]").inputValue();
  await page.evaluate(String.raw`window.__downloadURLs={created:[],revoked:[]};const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);URL.createObjectURL=blob=>{const url=create(blob);window.__downloadURLs.created.push(url);return url};URL.revokeObjectURL=url=>{window.__downloadURLs.revoked.push(url);revoke(url)};`);
  const requests: string[] = []; const watch = (r: {url():string}) => { if (!r.url().startsWith("blob:")) requests.push(r.url()); }; page.on("request", watch);
  const csv = '"Inches (in)","Millimeters (mm)"\r\n"1/8","3.175"\r\n"1 1/4","31.75"\r\n"½","12.7"\r\n"1/3","8.466667"';
  await downloaded("length-inch-to-mm.csv", csv); assert.equal(await status.innerText(), "CSV download started.");
  assert.equal(await page.locator("[data-share-url]").inputValue(), link); assert.equal(await page.locator("[data-value]").inputValue(), main);
  await page.locator("[data-list-copy]").click(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), csv);
  await page.locator("[data-precision]").selectOption("0");
  await downloaded("length-inch-to-mm.csv", '"Inches (in)","Millimeters (mm)"\r\n"1/8","3"\r\n"1 1/4","32"\r\n"½","13"\r\n"1/3","8"');
  await page.locator("[data-to]").selectOption("cm"); await page.locator("[data-precision]").selectOption("6"); await input.fill("1/8");
  await downloaded("length-inch-to-cm.csv", '"Inches (in)","Centimeters (cm)"\r\n"1/8","0.3175"');
  await page.locator("[data-swap]").click();
  await downloaded("length-cm-to-inch.csv", '"Centimeters (cm)","Inches (in)"\r\n"0.3175","0.125"');
  for (const invalid of ["", "0.3175\n1/0", Array(51).fill("1").join("\n"), "1e400"]) {
    await input.fill(invalid); assert.equal(await button.isDisabled(), true); assert.equal(await page.locator("[data-list-copy]").isDisabled(), true);
    assert.equal(await panel.locator("a[download]").count(), 0);
  }
  await page.locator("[data-from]").selectOption("inch"); await page.locator("[data-to]").selectOption("mm");
  await input.fill(Array(50).fill("1/8").join("\n"));
  await downloaded("length-inch-to-mm.csv", '"Inches (in)","Millimeters (mm)"\r\n' + Array(50).fill('"1/8","3.175"').join("\r\n"));
  await input.fill("1/8\n½");
  await page.evaluate(String.raw`Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:()=>Promise.reject(new Error('blocked'))});`);
  await page.locator("[data-list-copy]").click(); assert.match(await status.innerText(), /Copy unavailable.*Download CSV/);
  const small = '"Inches (in)","Millimeters (mm)"\r\n"1/8","3.175"\r\n"½","12.7"';
  await downloaded("length-inch-to-mm.csv", small);
  await page.evaluate(String.raw`window.__pendingListCopy=null;Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:()=>new Promise(resolve=>window.__pendingListCopy=resolve)});`);
  await page.locator("[data-list-copy]").click(); await downloaded("length-inch-to-mm.csv", small);
  await page.evaluate("window.__pendingListCopy()"); assert.equal(await status.innerText(), "CSV download started.");
  await page.waitForFunction("window.__downloadURLs.revoked.length===window.__downloadURLs.created.length", undefined, { timeout: 5000 });
  assert.deepEqual(requests, []); page.off("request", watch);
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    for (const width of [280, 320, 375, 601, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme} ${width}`);
      const box = await button.boundingBox(); assert.ok(box && box.height >= 44);
      if (width === 375) await panel.screenshot({ path: `/tmp/ucb-list-download-${theme}.png` });
    }
  }
  await page.evaluate("URL.createObjectURL=()=>{throw new Error('unsupported')}");
  await button.click(); assert.match(await status.innerText(), /Download unavailable.*Copy CSV/);
  assert.equal(await page.locator("[data-list-rows] strong").count(), 2); assert.equal(await button.isEnabled(), true);
  await page.goto(base + "/temperature/celsius-to-fahrenheit/"); await panel.locator("summary").click();
  await input.fill("-40\n0\n100"); await downloaded("temperature-c-to-f.csv", '"Celsius (°C)","Fahrenheit (°F)"\r\n"-40","-40"\r\n"0","32"\r\n"100","212"');
  await page.goto(base + "/length/cm-to-inches/"); await panel.locator("summary").click(); await input.fill("2540\n2.54e2");
  await downloaded("length-cm-to-inch.csv", '"Centimeters (cm)","Inches (in)"\r\n"2540","1,000"\r\n"2.54e2","100"');
  await page.locator("[data-value]").fill(""); assert.equal(await button.isEnabled(), true);
  await page.locator("[data-list-clear]").click(); assert.equal(await button.isDisabled(), true);
  const listTools = tools.filter(tool => toolContent[tool.slug].listValues); assert.equal(listTools.length, 30);
  for (const tool of listTools) {
    await page.goto(`${base}/${tool.category}/${tool.slug}/`); await panel.locator("summary").click();
    assert.equal(await button.isDisabled(), true); await page.locator("[data-list-example]").click(); assert.equal(await button.isEnabled(), true);
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false }); const fallback = await nojs.newPage();
  await fallback.goto(base + "/length/inches-to-mm/"); await fallback.locator("[data-conversion-list] summary").click();
  assert.equal(await fallback.locator("[data-list-download]").isDisabled(), true); await nojs.close();
  await page.goto(base + "/embed/length/cm-to-inches/"); assert.equal(await button.count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS: actual UTF-8 BOM CSV downloads, complete precision/raw-input/Unicode/50-row content, live unit filenames and swaps, invalid/empty suppression, clipboard independence, URL/anchor cleanup, stale copy guards and failures, main/share isolation, all 30 list routes, no-JS and Day/Night at seven widths.");
} finally { await browser.close(); }
