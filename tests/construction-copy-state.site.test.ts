import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { geometryConstructionTools } from "../src/data/construction";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", headless: true });
const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage(); const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
const affected = [...geometryConstructionTools.map(tool => tool.slug), "board-foot-calculator"];
const root = page.locator("[data-geometry], [data-board-foot], [data-slab-cost], [data-block-wall]");
const copy = root.locator("[data-copy]");
const snapshot = async () => ({
  result: await root.locator("[data-result]").innerText(), message: await root.locator("[data-message]").innerText(),
  status: await root.locator("[data-status]").innerText(), label: await copy.innerText(), disabled: await copy.isDisabled(),
});
async function pending(keyboard = false) {
  const count = await page.evaluate("window.__copyQueue.length") as number;
  if (keyboard) { await copy.focus(); await page.keyboard.press("Enter"); } else await copy.click();
  assert.equal(await page.evaluate("window.__copyQueue.length"), count + 1);
  return count;
}
async function settle(index: number, failed = false) {
  await page.evaluate(({ index, failed }) => {
    const queue = (window as unknown as { __copyQueue: { resolve: () => void; reject: (error: Error) => void }[] }).__copyQueue;
    failed ? queue[index].reject(new Error("blocked")) : queue[index].resolve();
  }, { index, failed });
}
async function stub() {
  await page.evaluate(String.raw`window.__copyQueue=[];Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:text=>new Promise((resolve,reject)=>window.__copyQueue.push({text,resolve,reject}))});`);
}
try {
  assert.equal(affected.length, 12);
  for (const slug of affected) {
    await page.goto(`${base}/construction/${slug}/`);
    if (slug === "concrete-slab-cost-calculator") await root.locator("[data-installed-rate]").fill("8");
    assert.equal(await copy.isEnabled(), true, slug); await stub();
    const field = slug === "concrete-slab-cost-calculator" ? root.locator("[data-installed-rate]") : root.locator('input[type="number"]:visible').first();
    const original = await field.inputValue();
    for (const failed of [false, true]) {
      const index = await pending(); await field.fill("");
      assert.equal(await copy.isDisabled(), true); assert.equal(await root.locator("[data-result]").innerText(), "—");
      const invalid = await snapshot(); assert.ok(invalid.message.length > 0);
      await settle(index, failed); assert.deepEqual(await snapshot(), invalid, `${slug}: stale ${failed ? "failure" : "success"} replaced validation`);
      const count = await page.evaluate("window.__copyQueue.length");
      await copy.evaluate(button => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
      assert.equal(await page.evaluate("window.__copyQueue.length"), count, "Disabled calculation cannot start a copy");
      await field.fill(original); assert.equal(await copy.isEnabled(), true);
    }
    const oldPrecision = await pending(); await root.locator("[data-precision]").selectOption("2");
    const precise = await snapshot(); await settle(oldPrecision); assert.deepEqual(await snapshot(), precise, `${slug}: stale precision feedback`);
    const unit = root.locator("select[data-unit]:visible").first();
    if (await unit.count()) {
      const originalUnit = await unit.inputValue();
      const oldUnit = await pending(); const nextUnit = await unit.evaluate(select => [...(select as HTMLSelectElement).options].find(option => option.value !== (select as HTMLSelectElement).value)!.value);
      await unit.selectOption(nextUnit); const changed = await snapshot(); await settle(oldUnit, true);
      assert.deepEqual(await snapshot(), changed, `${slug}: stale unit feedback`);
      await unit.selectOption(originalUnit); assert.equal(await copy.isEnabled(), true);
    }
    const older = await pending(true); const newer = await pending();
    await settle(newer); const newest = await snapshot(); assert.match(newest.label + newest.message + newest.status, /copied/i);
    await settle(older, true); assert.deepEqual(await snapshot(), newest, `${slug}: an older request replaced the latest copy`);
    const latest = await pending(); await settle(latest, true);
    const failure = await snapshot(); assert.match(failure.message + failure.status, /Copy.*unavailable/);
    assert.equal(await copy.isEnabled(), true);
    const reset = await pending(); await root.locator("[data-reset]").click(); const resetState = await snapshot(); await settle(reset);
    assert.deepEqual(await snapshot(), resetState, `${slug}: reset must invalidate clipboard feedback`);
  }
  await page.goto(base + "/construction/gravel-calculator/"); await stub();
  const stockRequest = await pending(); await root.locator("[data-gravel-task]").selectOption("weight");
  await root.locator("[data-gstock-density]").fill(""); assert.equal(await copy.isDisabled(), true);
  const stockState = await snapshot(); await settle(stockRequest); assert.deepEqual(await snapshot(), stockState);
  // The block-wall label timer must belong to the same request and calculation revision.
  await page.clock.install(); await page.goto(base + "/construction/concrete-block-wall-calculator/"); await stub();
  const first = await pending(); await settle(first); assert.equal(await root.locator("[data-copy-label]").innerText(), "Copied");
  await page.clock.fastForward(1000);
  const second = await pending(); await settle(second); await page.clock.fastForward(500);
  assert.equal(await root.locator("[data-copy-label]").innerText(), "Copied", "Old reset timer must not reset a newer Copied label");
  await page.clock.fastForward(900); assert.equal(await root.locator("[data-copy-label]").innerText(), "Copy total");
  const third = await pending(); await settle(third); await root.locator('input[type="number"]:visible').first().fill("");
  assert.equal(await root.locator("[data-copy-label]").innerText(), "Copy total"); const invalid = await snapshot();
  await page.clock.fastForward(1400); assert.deepEqual(await snapshot(), invalid);
  assert.equal(await copy.locator('[aria-hidden="true"]').count(), 1, "Copy icon survives success and label reset");
  await root.locator("[data-reset]").click(); await page.setViewportSize({ width: 375, height: 1000 });
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await root.locator(".result-box").screenshot({ path: `/tmp/ucb-construction-copy-${theme}.png` });
  }
  assert.deepEqual(errors, []);
  console.log(`PASS: ${affected.length} construction pages preserve invalid/recovered/reset/precision/unit states during pending clipboard success/failure, block invalid programmatic copies, honor latest requests, and retain block-wall labels/icons with revision-safe timers and mobile themes.`);
} finally { await browser.close(); }
