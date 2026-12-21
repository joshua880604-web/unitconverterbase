import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { tools, toolUrl } from "../src/data/tools";
import { categories } from "../src/data/units";
import { constructionTools, constructionUrl } from "../src/data/construction";
import { informationPages } from "../src/data/site";
const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  headless: true,
});
const context = await browser.newContext({
  colorScheme: "dark",
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
const key = "unitconverterbase-theme";
const routes = [
  "/",
  ...informationPages.map((p) => `/${p.slug}/`),
  ...categories.map((c) => `/${c.id}/`),
  ...tools.map(toolUrl),
  "/construction/",
  ...constructionTools.map(constructionUrl),
  "/404.html",
];
const night = () => page.getByRole("button", { name: "Night", exact: true });
const day = () => page.getByRole("button", { name: "Day", exact: true });
async function theme(value: "day" | "night") {
  await page
    .getByRole("button", {
      name: value === "day" ? "Day" : "Night",
      exact: true,
    })
    .click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), value);
}
async function readable() {
  // Raw browser code avoids transform helpers being captured in Playwright serialization.
  return page.evaluate<string[]>(String.raw`(() => {
    const rgba = (value) => {
      const v = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
      return [v[0], v[1], v[2], v[3] ?? 1];
    };
    const blend = (fg, bg) =>
      fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
    const luminance = (rgb) =>
      rgb
        .slice(0, 3)
        .map((v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        })
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const background = (element) => {
      if (!element) return [8, 9, 11];
      const c = rgba(getComputedStyle(element).backgroundColor);
      return c[3] === 1
        ? c.slice(0, 3)
        : blend(c, background(element.parentElement));
    };
    const issues = [];
    const selectors =
      "h1,h2,h3,.prose p,.prose summary,.formula,.table-card th,.table-card td,.breadcrumbs,.field label,.geometry-calculator label,.geometry-section legend,.input-hint,.geometry-help,.result-box p,.result-line output,.definition-source a,.local-label,.calculator-footer,.theme-switch button,.site-header nav a,.search-results a,.result-box .eyebrow,.target-label,.footer-bottom,.category-icon";
    document.querySelectorAll(selectors).forEach((element) => {
      if (
        !element.innerText.trim() ||
        !element.getClientRects().length ||
        element.closest("[hidden]") ||
        getComputedStyle(element).opacity !== "1"
      )
        return;
      if (element instanceof HTMLButtonElement && element.disabled) return;
      const bg = background(element);
      const fg = blend(rgba(getComputedStyle(element).color), bg);
      const a = luminance(fg),
        b = luminance(bg);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (ratio < 4.5)
        issues.push(
          element.tagName + "." + element.className + ": " + ratio.toFixed(2) + " " + element.innerText.slice(0, 55),
        );
    });
    if (document.documentElement.dataset.theme !== "night") return issues;
    document
      .querySelectorAll(
        ".converter,.formula,.table-card th,input,select,.site-header,.site-footer",
      )
      .forEach((element) => {
        if (!element.getClientRects().length || element.closest("[hidden]"))
          return;
        const color = rgba(getComputedStyle(element).backgroundColor);
        if (color[3] === 1 && luminance(color) > 0.2)
          issues.push(
            "Bright Night surface: " + element.tagName + "." + element.className,
          );
      });
    return issues;
  })()`);
}
try {
  await page.goto(base);
  assert.equal(await page.locator("html").getAttribute("data-theme"), "day");
  assert.equal(await day().getAttribute("aria-pressed"), "true");
  assert.deepEqual(await readable(), [], "Day contrast on homepage");
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    ),
    "rgb(255, 255, 255)",
  );
  assert.equal(
    await page.evaluate(() => getComputedStyle(document.body).color),
    "rgb(23, 36, 60)",
  );
  assert.equal(
    await page
      .locator(".result-box")
      .evaluate((e) => getComputedStyle(e).backgroundColor),
    "rgb(238, 245, 255)",
  );
  assert.equal(
    await page
      .locator(".result-box")
      .evaluate((e) => getComputedStyle(e).color),
    "rgb(25, 76, 169)",
  );
  assert.equal(
    await page
      .locator(".site-footer")
      .evaluate((e) => getComputedStyle(e).backgroundColor),
    "rgb(248, 250, 252)",
  );
  await page.locator("[data-value]").fill("100");
  await page.locator("[data-precision]").selectOption("2");
  const before = await page.locator("[data-result]").textContent();
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  const record = (r: { url(): string }) => requests.push(r.url());
  page.on("request", record);
  await night().focus();
  await page.keyboard.press("Space");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "night");
  assert.equal(await page.locator("[data-result]").textContent(), before);
  assert.deepEqual(requests, []);
  page.off("request", record);
  assert.equal(
    await page.evaluate((k) => localStorage.getItem(k), key),
    "night",
  );
  assert.equal(
    await page.locator('meta[name="theme-color"]').getAttribute("content"),
    "#08090b",
  );
  assert.equal(await night().getAttribute("aria-pressed"), "true");
  assert.deepEqual(await readable(), []);
  await page.locator("#tool-search").fill("kg to lbs");
  assert.equal(await page.locator("#search-results").isVisible(), true);
  assert.equal(
    await page
      .locator("#search-results")
      .evaluate((e) => getComputedStyle(e).backgroundColor),
    "rgb(17, 19, 24)",
  );
  await page.locator("#search-results a").first().hover();
  assert.deepEqual(await readable(), []);
  await page.locator("#search-results a").first().click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "night");
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "night");
  await page.goto(base + "/length/cm-to-inches/");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "night");
  await page.locator("[data-value]").fill("2.54");
  assert.equal(await page.locator("[data-result]").textContent(), "1");
  await day().focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "day");
  assert.equal(await page.locator("[data-result]").textContent(), "1");
  // The inline head bootstrap works even when all deferred module scripts are blocked.
  await theme("night");
  const bootstrap = await context.newPage();
  await bootstrap.route(
    "**/construction/concrete-steps-calculator/",
    async (route) => {
      const response = await route.fetch();
      const html = (await response.text()).replace(
        /<script type="module"[^>]*>[\s\S]*?<\/script>/g,
        "",
      );
      await route.fulfill({ response, body: html });
    },
  );
  await bootstrap.goto(base + "/construction/concrete-steps-calculator/");
  assert.equal(
    await bootstrap.locator("html").getAttribute("data-theme"),
    "night",
  );
  assert.equal(
    await bootstrap.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    ),
    "rgb(8, 9, 11)",
  );
  assert.equal(
    await bootstrap
      .getByRole("button", { name: "Night", exact: true })
      .isDisabled(),
    true,
  );
  await bootstrap.close();
  const peer = await context.newPage();
  await peer.goto(base + "/about/");
  await peer.getByRole("button", { name: "Day", exact: true }).click();
  await page.waitForFunction(
    () => document.documentElement.dataset.theme === "day",
  );
  await theme("night");
  await peer.waitForFunction(
    () => document.documentElement.dataset.theme === "night",
  );
  await peer.evaluate((k) => localStorage.removeItem(k), key);
  await page.waitForFunction(
    () => document.documentElement.dataset.theme === "day",
  );
  await peer.close();
  await page.evaluate((k) => localStorage.setItem(k, "unknown-theme"), key);
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "day");
  const blocked = await browser.newContext();
  await blocked.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage blocked for test");
      },
    });
  });
  const blockedPage = await blocked.newPage();
  const blockedErrors: string[] = [];
  blockedPage.on("pageerror", (e) => blockedErrors.push(e.message));
  await blockedPage.goto(base);
  await blockedPage.getByRole("button", { name: "Night", exact: true }).click();
  assert.equal(
    await blockedPage.locator("html").getAttribute("data-theme"),
    "night",
  );
  await blockedPage.goto(base + "/about/");
  assert.equal(
    await blockedPage.locator("html").getAttribute("data-theme"),
    "day",
  );
  assert.deepEqual(blockedErrors, []);
  await blocked.close();
  const noJs = await browser.newContext({
    javaScriptEnabled: false,
    colorScheme: "dark",
  });
  const staticPage = await noJs.newPage();
  await staticPage.goto(base + "/construction/concrete-steps-calculator/");
  assert.equal(
    await staticPage.locator("html").getAttribute("data-theme"),
    "day",
  );
  assert.equal(
    await staticPage
      .getByRole("button", { name: "Night", exact: true })
      .isDisabled(),
    true,
  );
  assert.equal(await staticPage.locator("#examples .case-study").count(), 2);
  await noJs.close();
  await page.goto(base);
  for (const value of ["day", "night"] as const) {
    await theme(value);
    for (const width of [320, 375, 601, 768, 900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${value} header overflow ${width}`,
      );
      assert.ok(await night().isVisible());
    }
  }
  await theme("night");
  const capture = new Set([
    "/",
    "/length/cm-to-inches/",
    "/construction/concrete-steps-calculator/",
    "/construction/concrete-slab-cost-calculator/",
  ]);
  for (const route of routes) {
    await page.goto(base + route);
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "night",
      route,
    );
    assert.equal(
      await page
        .locator("html")
        .evaluate((e) => getComputedStyle(e).colorScheme),
      "dark",
      route,
    );
    assert.deepEqual(await readable(), [], route);
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Night overflow ${route} ${width}`,
      );
    }
    if (capture.has(route))
      for (const width of [375, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.screenshot({
          path: `/tmp/unitconverterbase-night-${route.replaceAll("/", "_") || "home"}-${width}.png`,
          fullPage: true,
        });
      }
  }
  await page.goto(base + "/construction/concrete-steps-calculator/");
  assert.equal(
    await page
      .locator(".steps-diagram path")
      .first()
      .evaluate((e) => getComputedStyle(e).fill),
    "rgb(22, 37, 59)",
  );
  await theme("day");
  assert.equal(
    await page
      .locator(".steps-diagram path")
      .first()
      .evaluate((e) => getComputedStyle(e).fill),
    "rgb(233, 241, 255)",
  );
  await page.goto(base + "/length/cm-to-inches/");
  assert.equal(
    await page
      .locator(".table-card th")
      .first()
      .evaluate((e) => getComputedStyle(e).backgroundColor),
    "rgb(240, 245, 253)",
  );
  assert.equal(
    await page
      .locator(".field label")
      .first()
      .evaluate((e) => getComputedStyle(e).color),
    "rgb(77, 94, 117)",
  );
  await page.goto(base);
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({
      path: `/tmp/unitconverterbase-day-home-${width}.png`,
      fullPage: true,
    });
  }
  assert.deepEqual(errors, []);
  console.log(
    `PASS: Day palette, Night colors and contrast across ${routes.length} routes, native controls, keyboard toggles, saved choice, cross-page reload, pre-render bootstrap, cross-tab sync, blocked storage, no-JS fallback and seven header widths.`,
  );
} finally {
  await browser.close();
}
