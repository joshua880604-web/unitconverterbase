import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { boardFootTool } from "../src/data/board-foot";
const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const route = "/construction/board-foot-calculator/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  headless: true,
});
const context = await browser.newContext({
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
const rows = page.locator("[data-board-row]");
const result = page.locator("[data-result]");
const cost = page.locator("[data-cost]");
const first = (s: string) => rows.first().locator(s);
try {
  await page.goto(base + route);
  await page.waitForFunction(
    () => document.querySelector("[data-result]")?.textContent === "4",
  );
  assert.equal(await page.locator("h1").textContent(), "Board Foot Calculator");
  assert.match(
    await first("[data-line-result]").innerText(),
    /4 BF per piece × 1 = 4 BF/,
  );
  assert.match(await cost.innerText(), /Cost not quoted/);
  assert.equal(await page.locator("[data-copy]").isEnabled(), true);
  const schema = JSON.parse(
    await page.locator('script[type="application/ld+json"]').innerText(),
  );
  assert.deepEqual(
    schema.mainEntity.map((q: { name: string }) => q.name),
    boardFootTool.faqs.map((f) => f.question),
  );
  assert.equal(await page.locator("#reference-table tbody tr").count(), 4);
  assert.equal(await page.locator("#formula .formula").count(), 3);
  assert.deepEqual(
    await page.locator("#examples .case-result").allTextContents(),
    ["4 BF · 1 piece", "32 BF · 7 pieces · $162.00 USD"],
  );
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await first("[data-price]").fill("4.5");
  assert.equal(await cost.textContent(), "Lumber cost: $18.00 USD");
  await first('[data-measure="thickness"]').fill("25.4");
  await first('[data-unit="thickness"]').selectOption("mm");
  await first('[data-measure="width"]').fill("20.32");
  await first('[data-unit="width"]').selectOption("cm");
  await first('[data-measure="length"]').fill("1.8288");
  await first('[data-unit="length"]').selectOption("m");
  assert.equal(await result.textContent(), "4");
  assert.equal(await cost.textContent(), "Lumber cost: $18.00 USD");
  await page.locator("[data-add]").click();
  assert.equal(await rows.count(), 2);
  assert.equal(await result.textContent(), "8");
  assert.equal(
    await cost.textContent(),
    "Priced rows subtotal: $18.00 USD · 1 unpriced row",
  );
  assert.match(
    await page.locator("[data-message]").innerText(),
    /not the cost of the entire list/,
  );
  await rows.nth(1).locator("[data-price]").fill("0");
  assert.equal(await cost.textContent(), "Lumber cost: $18.00 USD");
  await first("[data-price]").fill("");
  assert.match(await cost.innerText(), /Priced rows subtotal: \$0.00/);
  await page.locator("[data-copy]").click();
  let copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /25.4 mm × 20.32 cm × 1.8288 m/);
  assert.match(copied, /price not quoted/);
  assert.match(copied, /subtotal.*\$0.00/);
  assert.match(copied, /not the cost of the entire list/);
  await page.locator("[data-reset]").click();
  assert.equal(await rows.count(), 1);
  assert.equal(await first('[data-unit="thickness"]').inputValue(), "inch");
  assert.equal(await first("[data-price]").inputValue(), "");
  assert.equal(await result.textContent(), "4");
  assert.equal(await first("[data-remove]").isDisabled(), true);
  await page.locator("[data-board-example]").nth(1).click();
  assert.equal(await result.textContent(), "32");
  assert.equal(await cost.textContent(), "Lumber cost: $162.00 USD");
  assert.deepEqual(
    await rows
      .locator("[data-quantity]")
      .evaluateAll((inputs) =>
        inputs.map((input) => (input as HTMLInputElement).value),
      ),
    ["5", "2"],
  );
  await page.locator("[data-copy]").click();
  copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /quantity 5; 20 BF; 4.5 USD\/BF; \$90.00/);
  assert.match(copied, /Total: 32 BF/);
  await first('[data-measure="thickness"]').fill("");
  assert.equal(await result.textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.equal(
    await first('[data-measure="thickness"]').getAttribute("aria-invalid"),
    "true",
  );
  assert.equal(await cost.innerText(), "");
  assert.deepEqual(await rows.locator("[data-line-result]").allTextContents(), [
    "",
    "",
  ]);
  await first('[data-measure="thickness"]').fill("1");
  assert.equal(await result.textContent(), "32");
  assert.equal(
    await first('[data-measure="thickness"]').getAttribute("aria-invalid"),
    null,
  );
  for (const bad of ["0", "-1", ""]) {
    await first('[data-measure="width"]').fill(bad);
    assert.equal(await result.textContent(), "—");
  }
  await first('[data-measure="width"]').fill("6");
  await first("[data-quantity]").fill("1.5");
  assert.equal(await result.textContent(), "—");
  assert.match(
    await page.locator("[data-message]").innerText(),
    /positive whole number/,
  );
  await first("[data-quantity]").fill("5");
  await first("[data-price]").fill("-1");
  assert.equal(await result.textContent(), "—");
  assert.equal(
    await first("[data-price]").getAttribute("aria-invalid"),
    "true",
  );
  await first("[data-price]").fill("4.5");
  await rows.nth(1).locator("[data-remove]").click();
  assert.equal(await result.textContent(), "20");
  await page.locator("[data-reset]").click();
  await first('[data-measure="width"]').fill("12");
  await first('[data-measure="length"]').fill("1");
  await first("[data-price]").fill("1.005");
  await page.locator("[data-add]").click();
  await rows.nth(1).locator('[data-measure="width"]').fill("12");
  await rows.nth(1).locator('[data-measure="length"]').fill("1");
  await rows.nth(1).locator("[data-price]").fill("1.005");
  assert.equal(await cost.textContent(), "Lumber cost: $2.02 USD");
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await cost.textContent(), "Lumber cost: $2.02 USD");
  await first('[data-measure="width"]').fill("1");
  await first("[data-price]").fill("12");
  assert.match(
    await first("[data-line-result]").innerText(),
    /8e-2 BF.*\$1.00/,
  );
  assert.equal(await cost.textContent(), "Lumber cost: $2.01 USD");
  await page.locator("[data-precision]").selectOption("8");
  assert.equal(await result.textContent(), "1.08333333");
  assert.equal(await cost.textContent(), "Lumber cost: $2.01 USD");
  await first("[data-price]").fill("1e20");
  assert.equal(await result.textContent(), "—");
  assert.match(
    await page.locator("[data-message]").innerText(),
    /supported range/,
  );
  await page.locator("[data-board-example]").first().click();
  assert.equal(await result.textContent(), "4");
  assert.equal(await rows.count(), 1);
  for (let i = 1; i < 20; i++) await page.locator("[data-add]").click();
  assert.equal(await rows.count(), 20);
  assert.equal(await result.textContent(), "80");
  assert.equal(await page.locator("[data-add]").isDisabled(), true);
  assert.match(
    await page.locator("[data-status]").innerText(),
    /20 board sizes maximum/,
  );
  await rows.nth(10).locator("[data-remove]").click();
  assert.equal(await page.locator("[data-add]").isEnabled(), true);
  assert.equal(
    await rows.last().locator("[data-board-legend]").textContent(),
    "Board size 19",
  );
  await page.locator("[data-reset]").click();
  assert.equal(await rows.count(), 1);
  assert.equal(await page.locator("[data-precision]").inputValue(), "4");
  assert.equal(
    requests.length,
    0,
    "Calculations and example loading stay local",
  );
  await page.evaluate(
    String.raw`Object.defineProperty(navigator.clipboard, "writeText", { value: async () => { throw new Error("blocked"); } });`,
  );
  await page.locator("[data-copy]").click();
  assert.match(
    await page.locator("[data-message]").innerText(),
    /Copy is unavailable/,
  );
  // Dark and light layouts, including the filled list and diagram.
  for (const theme of ["day", "night"]) {
    await page.locator(`[data-theme-choice="${theme}"]`).click();
    await page.locator("[data-board-example]").nth(1).click();
    for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${theme} overflow at ${width}`,
      );
      assert.equal(await page.locator("[data-result]").textContent(), "32");
      await page.evaluate(() => window.scrollTo(0, 0));
      if (width === 375 || width === 1440)
        await page.screenshot({
          path: `/tmp/unitconverterbase-board-foot-${theme}-${width}.png`,
          fullPage: true,
        });
    }
  }
  const noJS = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 900 },
  });
  const fallback = await noJS.newPage();
  await fallback.goto(base + route);
  assert.equal(await fallback.locator("#examples .case-result").count(), 2);
  assert.equal(
    await fallback.locator("#faq summary").count(),
    boardFootTool.faqs.length,
  );
  assert.equal(await fallback.locator("[data-add]").isDisabled(), true);
  assert.equal(
    await fallback.locator("[data-board-example]").first().isDisabled(),
    true,
  );
  assert.match(
    await fallback.locator("noscript").innerText(),
    /Enable JavaScript/,
  );
  await noJS.close();
  await page.goto(base + "/");
  await page.locator("[data-search] input").fill("board foot price calculator");
  assert.equal(
    await page
      .locator("[data-search] .search-results a")
      .first()
      .getAttribute("href"),
    route,
  );
  await page.goto(base + "/construction/");
  assert.equal(
    await page.locator(`.category-card[href="${route}"]`).count(),
    1,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: board-foot mixed units, multi-size lumber lists, optional and partial quotes, exact line cents, precision, examples, clipboard, invalid inputs, row limits, reset, local calculations, no-JS content, search and Day/Night at seven widths.",
  );
} finally {
  await browser.close();
}
