import { constructionTools, constructionUrl } from "../src/data/construction";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { informationPages, contactEmail } from "../src/data/site";
import { categories } from "../src/data/units";
import { tools, toolUrl } from "../src/data/tools";
import { toolContent } from "../src/data/tool-content";
import { formatToolNumber } from "../src/lib/tool-display";
import { convert, formatResult } from "../src/lib/conversion";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  headless: true,
});
const context = await browser.newContext({
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (error) => errors.push(error.message));
const routes = [
  "/",
  ...informationPages.map((page) => `/${page.slug}/`),
  ...categories.map((category) => `/${category.id}/`),
  ...tools.map(toolUrl),
  "/construction/",
  ...constructionTools.map(constructionUrl),
];
const projectLinks: Record<string, string[]> = {
  "square-footage": ["sand", "asphalt", "asphalt-millings", "concrete-slab-cost"],
  "cubic-yard": ["sand", "asphalt-millings"],
  "concrete-footing": ["concrete-slab-cost"],
  "concrete-slab-cost": ["gravel"],
};
const liveAnswers = new Map<string, string>();
const titles = new Set<string>();
const descriptions = new Set<string>();
try {
  for (const route of routes) {
    const response = await page.goto(base + route);
    assert.equal(response?.status(), 200, route);
    const isInformation = informationPages.some(
      (page) => route === `/${page.slug}/`,
    );
    const isDirectory = route === "/construction/";
    if (!isInformation && !isDirectory)
      await page.locator("[data-result]").waitFor();
    assert.equal(await page.locator("h1").count(), 1, route);
    const title = await page.title();
    assert.ok(title.length > 15 && !titles.has(title), `Unique title ${route}`);
    titles.add(title);
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    assert.ok(
      description && description.length > 60 && !descriptions.has(description),
      `Unique description ${route}`,
    );
    descriptions.add(description!);
    assert.equal(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
      `https://unitconverterbase.com${route}`,
    );
    const project = route.match(/^\/construction\/([a-z-]+)-calculator\/$/)?.[1];
    if (project && projectLinks[project]) {
      const links = await page.locator("#instructions .next-calculation a").evaluateAll(anchors =>
        anchors.map(anchor => {
          const before = anchor.previousSibling?.textContent ?? "";
          const after = anchor.nextSibling?.textContent ?? "";
          return {
            href: anchor.getAttribute("href"),
            spaced: /\s$/.test(before) && !/^[a-z]/i.test(after),
          };
        }),
      );
      assert.deepEqual(links, projectLinks[project].map(name => ({
        href: `/construction/${name}-calculator/`,
        spaced: true,
      })), route);
    }
    const trail = page.locator('nav.breadcrumbs[itemscope][itemtype="https://schema.org/BreadcrumbList"]');
    assert.equal(await trail.count(), route === "/" ? 0 : 1, route);
    if (route !== "/") {
      const items = await trail.locator('[itemprop="itemListElement"][itemscope][itemtype="https://schema.org/ListItem"]').evaluateAll(nodes =>
        nodes.map(node => ({
          name: node.querySelector('[itemprop="name"]')?.textContent?.trim(),
          href: node.querySelector('[itemprop="item"]')?.getAttribute("href"),
          position: node.querySelector('[itemprop="position"]')?.getAttribute("content"),
          current: node.getAttribute("aria-current"),
        })),
      );
      const parts = route.split("/").filter(Boolean);
      const expected = ["/", ...(parts.length === 2 ? [`/${parts[0]}/`] : []), `https://unitconverterbase.com${route}`];
      assert.deepEqual(items.map(item => item.href), expected, route);
      assert.equal(items[0].name, "Home");
      items.forEach((item, index) => {
        assert.ok(item.name, route);
        assert.equal(item.position, String(index + 1));
        assert.equal(item.current, index === items.length - 1 ? "page" : null);
      });
    }
    if (!isInformation && !isDirectory)
      assert.notEqual(await page.locator("[data-result]").textContent(), "");
    if (await page.locator("[data-converter], [data-height-converter]").count()) {
      const equation = await page.locator("[data-equation]").innerText();
      assert.match(equation, / [=≈] /, route);
      liveAnswers.set(route, equation);
      assert.equal(await page.locator("[data-from]").isEnabled(), true, route);
    }
    if (isDirectory) {
      const cards = await page.locator(".project-group .category-card").evaluateAll(
        links => links.map(link => link.getAttribute("href")),
      );
      assert.deepEqual(cards.sort(), constructionTools.map(constructionUrl).sort());
    }
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Overflow ${route} at ${width}`,
      );
    }
    const links = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        links.map((link) => link.getAttribute("href")!.split("#")[0] || "/"),
      );
    for (const link of links)
      assert.ok(routes.includes(link), `Internal link ${link} on ${route}`);
    if (tools.some((tool) => toolUrl(tool) === route)) {
      const tool = tools.find((item) => toolUrl(item) === route)!;
      const content = toolContent[tool.slug];
      assert.equal(
        await page.locator("#conversion-table tbody tr").count(),
        tool.tableValues.length,
      );
      assert.deepEqual(
        await page.locator("#conversion-table tbody tr td:first-child").allTextContents(),
        tool.tableValues.map((value) =>
          tool.presentation === "height" && tool.from === "ft"
            ? formatToolNumber(value, tool, tool.from, 6)
            : String(value),
        ),
      );
      const schema = JSON.parse(
        (await page
          .locator('script[type="application/ld+json"]')
          .textContent()) ?? "{}",
      );
      const faqs = [...tool.faq, ...content.extraFaq];
      assert.equal(schema.mainEntity.length, faqs.length);
      assert.deepEqual(
        schema.mainEntity.map((item: { name: string }) => item.name),
        await page.locator("#faq summary").allTextContents(),
      );
      assert.equal(
        await page.locator(".instruction-list li").count(),
        content.steps.length,
      );
      assert.equal(
        await page.locator(".case-study").count(),
        content.cases.length,
      );
      assert.match(
        await page.locator("#conversion-table caption").innerText(),
        /Common .+ to .+ values/,
      );
      for (const anchor of [
        "instructions",
        "formula",
        "examples",
        "conversion-table",
        "faq",
      ]) {
        assert.equal(await page.locator(`#${anchor}`).count(), 1);
      }
      const initialUrl = page.url();
      const quickValue = content.quickValues[0];
      await page.locator("[data-quick-value]").first().click();
      if (tool.presentation === "height") {
        if (tool.from === "cm")
          assert.equal(
            await page.locator("[data-cm]").inputValue(),
            String(quickValue),
          );
        else {
          assert.equal(
            await page.locator("[data-feet]").inputValue(),
            String(Math.floor(quickValue)),
          );
          assert.equal(
            await page.locator("[data-inches]").inputValue(),
            String((quickValue % 1) * 12),
          );
        }
        const converted = convert(
          quickValue,
          tool.category,
          tool.from,
          tool.to,
        );
        assert.equal(
          await page.locator("[data-result]").textContent(),
          `${formatToolNumber(converted, tool, tool.to, 4)}${tool.to === "cm" ? " cm" : ""}`,
        );
      } else {
        assert.equal(
          await page.locator("[data-value]").inputValue(),
          String(quickValue),
        );
        assert.equal(
          await page.locator("[data-result]").textContent(),
          formatResult(
            convert(quickValue, tool.category, tool.from, tool.to),
            4,
          ),
        );
      }
      assert.equal(page.url(), initialUrl);
      const reverse = tools.find(
        (item) =>
          item.category === tool.category &&
          item.from === tool.to &&
          item.to === tool.from &&
          item.presentation === tool.presentation,
      );
      assert.equal(
        await page.locator(".reverse-link").count(),
        reverse ? 1 : 0,
      );
      if (reverse)
        assert.equal(
          await page.locator(".reverse-link").getAttribute("href"),
          toolUrl(reverse),
        );
    }
  }
  await page.goto(base + "/length/cm-to-feet-and-inches/");
  await page.locator("[data-cm]").fill("180");
  assert.equal(
    await page.locator("[data-result]").textContent(),
    "5 ft 10.8661 in",
  );
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "5 ft 10.8661 in",
  );
  await page.locator("[data-cm]").fill("0");
  assert.equal(await page.locator("[data-result]").textContent(), "0 ft 0 in");
  await page.locator("[data-cm]").fill("180");
  await page.locator("[data-precision]").selectOption("0");
  assert.equal(await page.locator("[data-result]").textContent(), "5 ft 11 in");
  await page.locator("[data-cm]").fill("182.8799");
  assert.equal(await page.locator("[data-result]").textContent(), "6 ft 0 in");
  await page.locator("[data-cm]").fill("180");
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-from]").inputValue(), "ft");
  assert.equal(await page.locator("[data-result]").textContent(), "180 cm");
  await page.locator("[data-precision]").selectOption("4");
  await page.locator("[data-feet]").fill("5");
  await page.locator("[data-inches]").fill("15");
  assert.equal(await page.locator("[data-result]").textContent(), "190.5 cm");
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-result]").textContent(), "6 ft 3 in");
  await page.locator("[data-cm]").fill("-1");
  assert.equal(await page.locator("[data-result]").textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-cm]").fill("");
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-result]").textContent(), "—");
  await page.locator('[data-quick-value="180"]').click();
  assert.equal(await page.locator("[data-from]").inputValue(), "cm");
  assert.equal(
    await page.locator("[data-result]").textContent(),
    "5 ft 10.8661 in",
  );
  await page.goto(base + "/length/feet-and-inches-to-cm/");
  await page.locator("[data-feet]").fill("5");
  await page.locator("[data-inches]").fill("6.5");
  assert.equal(await page.locator("[data-result]").textContent(), "168.91 cm");
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "168.91 cm",
  );
  await page.locator("[data-feet]").fill("5.5");
  assert.match(
    (await page.locator("[data-equation]").textContent()) ?? "",
    /whole number of feet/,
  );
  await page.locator("[data-feet]").fill("5");
  await page.locator("[data-inches]").fill("");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator('[data-quick-value="5.5"]').click();
  assert.equal(await page.locator("[data-result]").textContent(), "167.64 cm");
  await page.locator("[data-to]").selectOption("ft");
  assert.equal(await page.locator("[data-from]").inputValue(), "cm");
  assert.equal(await page.locator("[data-result]").textContent(), "5 ft 6 in");
  await page.locator("[data-from]").selectOption("ft");
  assert.equal(await page.locator("[data-result]").textContent(), "167.64 cm");
  await page.goto(base + "/length/cm-to-inches/");
  await page.locator("[data-value]").fill("2.54");
  await page.waitForFunction(
    () => document.querySelector("[data-result]")?.textContent === "1",
  );
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "1 in",
  );
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-from]").inputValue(), "inch");
  assert.equal(await page.locator("[data-to]").inputValue(), "cm");
  assert.equal(await page.locator("[data-value]").inputValue(), "1");
  assert.equal(await page.locator("[data-result]").textContent(), "2.54");
  await page.locator("[data-precision]").selectOption("2");
  assert.equal(await page.locator("[data-result]").textContent(), "2.54");
  await page.locator("[data-value]").fill("");
  assert.equal(await page.locator("[data-result]").textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator('[data-quick-value="40"]').click();
  assert.equal(await page.locator("[data-from]").inputValue(), "cm");
  assert.equal(await page.locator("[data-to]").inputValue(), "inch");
  assert.equal(await page.locator("[data-result]").textContent(), "15.75");
  assert.match(
    (await page.locator("#value-hint").textContent()) ?? "",
    /centimeters/,
  );
  await page.goto(base + "/weight/kg-to-lbs/");
  await page.locator('[data-quick-value="60"]').click();
  assert.equal(await page.locator("[data-result]").textContent(), "132.2774");
  await page.goto(base + "/temperature/celsius-to-fahrenheit/");
  await page.locator("[data-value]").fill("-40");
  assert.equal(await page.locator("[data-result]").textContent(), "-40");
  await page.locator("[data-from]").selectOption("f");
  await page.locator("[data-to]").selectOption("k");
  await page.locator("[data-value]").fill("-459.67");
  assert.equal(await page.locator("[data-result]").textContent(), "0");
  await page.locator("[data-from]").selectOption("c");
  await page.locator("[data-value]").fill("-274");
  assert.match(
    (await page.locator("[data-equation]").textContent()) ?? "",
    /absolute zero/,
  );
  await page.goto(base + "/weight/grams-to-pounds/");
  await page.locator('[data-quick-value="500"]').click();
  assert.equal(await page.locator("[data-result]").textContent(), "1.1023");
  assert.equal(await page.locator("[data-result-unit]").textContent(), "lb");
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "1.1023 lb",
  );
  await page.locator("[data-precision]").selectOption("6");
  assert.equal(await page.locator("[data-result]").textContent(), "1.102311");
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-from]").inputValue(), "lb");
  assert.equal(await page.locator("[data-to]").inputValue(), "g");
  await page.locator("[data-value]").fill("1");
  assert.equal(await page.locator("[data-result]").textContent(), "453.59237");
  await page.locator('[data-quick-value="1000"]').click();
  assert.equal(await page.locator("[data-from]").inputValue(), "g");
  assert.equal(await page.locator("[data-to]").inputValue(), "lb");
  assert.equal(await page.locator("[data-result]").textContent(), "2.204623");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/weight/pounds-to-grams/");
  await page.locator('[data-quick-value="0.5"]').click();
  assert.equal(await page.locator("[data-result]").textContent(), "226.7962");
  assert.equal(await page.locator("[data-result-unit]").textContent(), "g");
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "226.7962 g",
  );
  await page.locator("[data-value]").fill("1.5");
  await page.locator("[data-precision]").selectOption("6");
  assert.equal(await page.locator("[data-result]").textContent(), "680.388555");
  await page.locator("[data-value]").fill("1.8");
  assert.equal(await page.locator("[data-result]").textContent(), "816.466266");
  await page.locator("[data-value]").fill("");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator('[data-quick-value="5"]').click();
  assert.equal(
    await page.locator("[data-result]").textContent(),
    "2,267.96185",
  );
  await page.goto(base + "/temperature/celsius-to-kelvin/");
  await page.locator('[data-quick-value="25"]').click();
  assert.equal(await page.locator("[data-result]").textContent(), "298.15");
  assert.equal(await page.locator("[data-result-unit]").textContent(), "K");
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "298.15 K",
  );
  await page.locator("[data-value]").fill("-273.15");
  assert.equal(await page.locator("[data-result]").textContent(), "0");
  await page.locator("[data-value]").fill("-273.150001");
  assert.equal(await page.locator("[data-result]").textContent(), "—");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  assert.equal(
    await page.locator("[data-value]").getAttribute("aria-invalid"),
    "true",
  );
  await page.locator("[data-value]").fill("-273.149");
  assert.equal(await page.locator("[data-result]").textContent(), "0.001");
  await page.locator("[data-precision]").selectOption("2");
  assert.equal(await page.locator("[data-result]").textContent(), "1.00e-3");
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-from]").inputValue(), "k");
  await page.locator("[data-value]").fill("300");
  assert.equal(await page.locator("[data-result]").textContent(), "26.85");
  await page.locator('[data-quick-value="-40"]').click();
  assert.equal(await page.locator("[data-from]").inputValue(), "c");
  assert.equal(await page.locator("[data-result]").textContent(), "233.15");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/temperature/kelvin-to-celsius/");
  await page.locator('[data-quick-value="77"]').click();
  assert.equal(await page.locator("[data-result]").textContent(), "-196.15");
  assert.equal(await page.locator("[data-result-unit]").textContent(), "°C");
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "-196.15 °C",
  );
  await page.locator("[data-value]").fill("0");
  assert.equal(await page.locator("[data-result]").textContent(), "-273.15");
  await page.locator("[data-value]").fill("-0.000001");
  assert.equal(await page.locator("[data-result]").textContent(), "—");
  assert.match(
    (await page.locator("[data-equation]").textContent()) ?? "",
    /absolute zero/,
  );
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator("[data-value]").fill("273.15");
  assert.equal(await page.locator("[data-result]").textContent(), "0");
  assert.equal(
    await page.locator("[data-value]").getAttribute("aria-invalid"),
    null,
  );
  await page.locator("[data-value]").fill("");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator('[data-quick-value="300"]').click();
  assert.equal(await page.locator("[data-result]").textContent(), "26.85");
  await page.goto(base + "/volume/ml-to-us-fl-oz/");
  await page.locator("[data-value]").fill("500");
  assert.equal(await page.locator("[data-result]").textContent(), "16.907");
  assert.equal(
    await page.locator("[data-result-unit]").textContent(),
    "US fl oz",
  );
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "16.907 US fl oz",
  );
  await page.locator("[data-precision]").selectOption("6");
  assert.equal(await page.locator("[data-result]").textContent(), "16.907011");
  await page.locator("[data-to]").selectOption("impfloz");
  assert.equal(await page.locator("[data-result]").textContent(), "17.59754");
  assert.equal(
    await page.locator("[data-result-unit]").textContent(),
    "Imp fl oz",
  );
  await page.locator('[data-quick-value="30"]').click();
  assert.equal(await page.locator("[data-to]").inputValue(), "floz");
  assert.equal(await page.locator("[data-result]").textContent(), "1.014421");
  await page.locator("[data-swap]").click();
  assert.equal(await page.locator("[data-from]").inputValue(), "floz");
  await page.locator("[data-value]").fill("1");
  assert.equal(await page.locator("[data-result]").textContent(), "29.57353");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/volume/us-fl-oz-to-ml/");
  await page.locator("[data-value]").fill("12");
  assert.equal(await page.locator("[data-result]").textContent(), "354.8824");
  await page.locator("[data-copy]").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "354.8824 mL",
  );
  await page.locator("[data-from]").selectOption("impfloz");
  await page.locator("[data-value]").fill("20");
  await page.locator("[data-precision]").selectOption("6");
  assert.equal(await page.locator("[data-result]").textContent(), "568.26125");
  assert.equal(await page.locator('[data-from] option[value="oz"]').count(), 0);
  await page.locator("[data-value]").fill("");
  assert.equal(await page.locator("[data-copy]").isDisabled(), true);
  await page.locator('[data-quick-value="8"]').click();
  await page.locator("[data-precision]").selectOption("4");
  assert.equal(await page.locator("[data-from]").inputValue(), "floz");
  assert.equal(await page.locator("[data-result]").textContent(), "236.5882");
  await page.goto(base + "/volume/liters-to-us-gallons/");
  await page.locator("[data-value]").fill("4.54609");
  await page.locator("[data-to]").selectOption("impgal");
  assert.equal(await page.locator("[data-result]").textContent(), "1");
  await page.goto(base);
  for (const category of categories) {
    await page.locator(`[data-category-tab="${category.id}"]`).click();
    assert.equal(
      await page.locator("[data-from]").inputValue(),
      category.defaults[0],
    );
  }
  await page.locator("#tool-search").fill("kg to lbs");
  assert.ok((await page.locator("#search-results li").count()) >= 1);
  assert.equal(
    await page.locator("#search-results li a").first().getAttribute("href"),
    "/weight/kg-to-lbs/",
  );
  await page.locator("#tool-search").press("Enter");
  await page.waitForURL("**/weight/kg-to-lbs/");
  for (const [query, destination] of [
    ["60 kg to lbs", "/weight/kg-to-lbs/"],
    ["how to convert lbs to kg", "/weight/lbs-to-kg/"],
    ["lb to kg", "/weight/lbs-to-kg/"],
    ["how to convert inches to cm", "/length/inches-to-cm/"],
    ["gallons to liters", "/volume/us-gallons-to-liters/"],
    ["milligrams", "/weight/"],
    [
      "concrete footing calculator",
      "/construction/concrete-footing-calculator/",
    ],
    ["strip footing calculator", "/construction/concrete-footing-calculator/"],
    [
      "rectangular perimeter footing calculator",
      "/construction/concrete-footing-calculator/",
    ],
    [
      "concrete slab cost calculator",
      "/construction/concrete-slab-cost-calculator/",
    ],
    [
      "concrete pad cost calculator",
      "/construction/concrete-slab-cost-calculator/",
    ],
    [
      "calculating concrete slab cost",
      "/construction/concrete-slab-cost-calculator/",
    ],
    [
      "concrete block wall calculator",
      "/construction/concrete-block-wall-calculator/",
    ],
    [
      "concrete block calculator",
      "/construction/concrete-block-wall-calculator/",
    ],
    [
      "cinder block calculator",
      "/construction/concrete-block-wall-calculator/",
    ],
    [
      "concrete block wall cost calculator",
      "/construction/concrete-block-wall-calculator/",
    ],
    ["concrete wall calculator", "/construction/concrete-wall-calculator/"],
    [
      "poured concrete wall calculator",
      "/construction/concrete-wall-calculator/",
    ],
    [
      "concrete calculator for walls",
      "/construction/concrete-wall-calculator/",
    ],
    [
      "post hole concrete calculator",
      "/construction/post-hole-concrete-calculator/",
    ],
    [
      "concrete post hole calculator",
      "/construction/post-hole-concrete-calculator/",
    ],
    [
      "fence post concrete calculator",
      "/construction/post-hole-concrete-calculator/",
    ],
    ["concrete step calculator", "/construction/concrete-steps-calculator/"],
    ["concrete stair calculator", "/construction/concrete-steps-calculator/"],
    [
      "concrete staircase calculator",
      "/construction/concrete-steps-calculator/",
    ],
    ["concrete tube calculator", "/construction/concrete-tube-calculator/"],
    ["concrete sonotube calculator", "/construction/concrete-tube-calculator/"],
    ["concrete pier calculator", "/construction/concrete-tube-calculator/"],
    ["concrete slab calculator", "/construction/concrete-slab-calculator/"],
    ["concrete pad calculator", "/construction/concrete-slab-calculator/"],
    [
      "10x10 concrete slab calculator",
      "/construction/concrete-slab-calculator/",
    ],
    ["pea gravel calculator", "/construction/gravel-calculator/"],
    ["gravel tonnage calculator", "/construction/gravel-calculator/"],
    ["gravel cost calculator", "/construction/gravel-calculator/"],
    ["square footage calculator", "/construction/square-footage-calculator/"],
    [
      "how to calculate square footage of a room",
      "/construction/square-footage-calculator/",
    ],
    [
      "square feet to cubic yards calculator",
      "/construction/cubic-yard-calculator/",
    ],
    ["construction calculators", "/construction/"],
    ["g to lbs", "/weight/grams-to-pounds/"],
    ["500 grams to pounds", "/weight/grams-to-pounds/"],
    ["lbs to grams", "/weight/pounds-to-grams/"],
    ["0.5 pounds to grams", "/weight/pounds-to-grams/"],
    ["How many grams are in one pound?", "/weight/pounds-to-grams/"],
    ["c to k", "/temperature/celsius-to-kelvin/"],
    ["25 celsius to kelvin", "/temperature/celsius-to-kelvin/"],
    ["k to c", "/temperature/kelvin-to-celsius/"],
    ["300 kelvin to celsius", "/temperature/kelvin-to-celsius/"],
    ["ml to oz", "/volume/ml-to-us-fl-oz/"],
    ["ml to ounces", "/volume/ml-to-us-fl-oz/"],
    ["oz to ml", "/volume/us-fl-oz-to-ml/"],
    ["12 us fl oz to ml", "/volume/us-fl-oz-to-ml/"],
    ["500 ml to us fl oz", "/volume/ml-to-us-fl-oz/"],
    ["meters to feet", "/length/meters-to-feet/"],
    ["psi to bar", "/pressure/psi-to-bar/"],
    ["kpa to psi", "/pressure/kpa-to-psi/"],
    ["psi to kpa", "/pressure/psi-to-kpa/"],
    ["km to miles", "/length/km-to-miles/"],
    ["miles to km", "/length/miles-to-km/"],
    ["cm to feet and inches", "/length/cm-to-feet-and-inches/"],
    ["feet and inches to cm", "/length/feet-and-inches-to-cm/"],
    ["5 ft 6 in to cm", "/length/feet-and-inches-to-cm/"],
    ["5 feet 6 inches to cm", "/length/feet-and-inches-to-cm/"],
    ["cubic yards to cubic feet", "/volume/cubic-yards-to-cubic-feet/"],
    [
      "Why are there 27 cubic feet in a cubic yard?",
      "/volume/cubic-yards-to-cubic-feet/",
    ],
    ["bar to psi", "/pressure/bar-to-psi/"],
    ["ounces to grams", "/weight/ounces-to-grams/"],
    ["How many grams are in an ounce?", "/weight/ounces-to-grams/"],
    ["inches to mm", "/length/inches-to-mm/"],
    ["square feet to square meters", "/area/square-feet-to-square-meters/"],
    ["square meters to square feet", "/area/square-meters-to-square-feet/"],
    ["acres to square feet", "/area/acres-to-square-feet/"],
    ["square feet to acres", "/area/square-feet-to-acres/"],
  ]) {
    await page.goto(base);
    await page.locator("#tool-search").fill(query);
    assert.equal(
      await page.locator("#search-results li a").first().getAttribute("href"),
      destination,
      query,
    );
  }
  for (const [route, input, expected] of [
    ["/length/km-to-miles/", "5", "3.1069"],
    ["/length/miles-to-km/", "3", "4.828"],
    ["/volume/cubic-yards-to-cubic-feet/", "0.5", "13.5"],
    ["/pressure/bar-to-psi/", "2.5", "36.2594"],
    ["/weight/ounces-to-grams/", "8", "226.7962"],
    ["/length/inches-to-mm/", "0.125", "3.175"],
  ]) {
    await page.goto(base + route);
    await page.locator("[data-value]").fill(input);
    assert.equal(
      await page.locator("[data-result]").textContent(),
      expected,
      route,
    );
  }
  await page.goto(base + "/length/km-to-miles/");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/length/miles-to-km/");
  await page.goto(base + "/volume/cubic-feet-to-cubic-yards/");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/volume/cubic-yards-to-cubic-feet/");
  await page.goto(base + "/weight/grams-to-ounces/");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/weight/ounces-to-grams/");
  await page.goto(base + "/length/mm-to-inches/");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/length/inches-to-mm/");
  for (const [route, input, expected] of [
    ["/area/square-feet-to-square-meters/", "100", "9.2903"],
    ["/area/square-meters-to-square-feet/", "20", "215.2782"],
    ["/area/acres-to-square-feet/", "0.25", "10,890"],
    ["/area/square-feet-to-acres/", "10890", "0.25"],
  ]) {
    await page.goto(base + route);
    await page.locator("[data-value]").fill(input);
    assert.equal(
      await page.locator("[data-result]").textContent(),
      expected,
      route,
    );
  }
  await page.locator("[data-value]").fill("1");
  assert.equal(await page.locator("[data-result]").textContent(), "2.2957e-5");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/area/acres-to-square-feet/");
  await page.goto(base + "/area/square-feet-to-square-meters/");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/area/square-meters-to-square-feet/");
  await page.goto(base + "/pressure/psi-to-bar/");
  await page.locator("[data-value]").fill("35");
  assert.equal(await page.locator("[data-result]").textContent(), "2.4132");
  await page.goto(base + "/pressure/kpa-to-psi/");
  await page.locator("[data-value]").fill("220");
  assert.equal(await page.locator("[data-result]").textContent(), "31.9083");
  await page.locator(".reverse-link").click();
  await page.waitForURL("**/pressure/psi-to-kpa/");
  await page.locator("[data-value]").fill("32");
  assert.equal(await page.locator("[data-result]").textContent(), "220.6322");
  await page.goto(base + "/length/meters-to-feet/");
  await page.locator("[data-value]").fill("1.8");
  assert.equal(await page.locator("[data-result]").textContent(), "5.9055");
  await page.waitForLoadState("networkidle");
  const conversionRequests: string[] = [];
  const recordRequest = (request: { url(): string }) =>
    conversionRequests.push(request.url());
  page.on("request", recordRequest);
  await page.locator("[data-value]").fill("2");
  await page.locator("[data-precision]").selectOption("6");
  await page.locator("[data-swap]").click();
  assert.deepEqual(conversionRequests, []);
  page.off("request", recordRequest);
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await page.goto(base + "/contact/");
  assert.equal(
    await page.locator(".contact-email").getAttribute("href"),
    `mailto:${contactEmail}`,
  );
  assert.equal(
    await page.locator(".contact-email").textContent(),
    contactEmail,
  );
  for (const information of informationPages) {
    assert.equal(
      await page
        .locator(`.footer-information a[href="/${information.slug}/"]`)
        .count(),
      1,
    );
  }
  await page.goto(base + "/privacy/");
  assert.equal(
    await page
      .locator('a[href="https://www.cloudflare.com/privacypolicy/"]')
      .count(),
    1,
  );
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJs.newPage();
  assert.equal(liveAnswers.size, tools.length + categories.length + 1);
  for (const [route, answer] of liveAnswers) {
    await staticPage.goto(base + route);
    assert.equal(await staticPage.locator("[data-equation]").innerText(), answer, route);
    assert.ok((await staticPage.locator("[data-result]").innerText()).trim(), route);
    assert.equal(await staticPage.locator("[data-copy]").isDisabled(), true, route);
    assert.equal(await staticPage.locator("[data-from]").isDisabled(), true, route);
    const tool = tools.find(item => toolUrl(item) === route);
    if (!tool) continue;
    assert.equal(
      await staticPage.locator("#examples .case-study").count(),
      toolContent[tool.slug].cases.length,
    );
    assert.ok(
      (await staticPage.locator("#formula .formula").textContent())?.trim(),
    );
    assert.equal(
      await staticPage.locator("noscript .notice").isVisible(),
      true,
    );
  }
  await noJs.close();
  await page.goto(base + "/weight/kg-to-lbs/?value=60");
  assert.equal(
    await page.locator('link[rel="canonical"]').getAttribute("href"),
    "https://unitconverterbase.com/weight/kg-to-lbs/",
  );
  await page.goto(base);
  await page.locator("#tool-search").fill("zzzzzzz");
  assert.match(
    (await page.locator("#search-results p").textContent()) ?? "",
    /No matching/,
  );
  await page.locator("#tool-search").fill("");
  assert.equal(await page.locator("#search-results").isHidden(), true);
  const sitemap = await context.request.get(`${base}/sitemap.xml`);
  assert.equal(sitemap.status(), 200);
  const locations = await page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const root = doc.documentElement;
    if (root.localName !== "urlset" || root.namespaceURI !== "http://www.sitemaps.org/schemas/sitemap/0.9")
      throw new Error("Expected a valid sitemap urlset");
    return Array.from(root.querySelectorAll("urlset > url > loc"), (loc) => loc.textContent);
  }, await sitemap.text());
  assert.deepEqual(
    locations.sort(),
    routes.map((route) => `https://unitconverterbase.com${route}`).sort(),
  );
  for (const oldMap of ["sitemap-0.xml", "sitemap-index.xml"])
    assert.equal((await context.request.get(`${base}/${oldMap}`)).status(), 404);
  const robots = await context.request.get(`${base}/robots.txt`);
  assert.equal(robots.status(), 200);
  assert.deepEqual(
    (await robots.text()).split(/\r?\n/).filter((line) => /^sitemap:/i.test(line)),
    ["Sitemap: https://unitconverterbase.com/sitemap.xml"],
  );
  const missing = await context.request.get(`${base}/nonexistent/`);
  assert.equal(missing.status(), 404);
  await page.locator("#tool-search").blur();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/length/cm-to-inches/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-tool-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-tool-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/pressure/psi-to-bar/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-pressure-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-pressure-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/contact/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-contact-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/weight/ounces-to-grams/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-ounces-grams-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/length/inches-to-mm/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-inches-mm-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + "/length/km-to-miles/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-km-miles-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/area/");
  for (const tool of tools.filter((tool) => tool.category === "area")) {
    assert.equal(
      await page.locator(`.popular-grid a[href="${toolUrl(tool)}"]`).count(),
      1,
    );
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(base + "/area/acres-to-square-feet/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-acre-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/area/square-feet-to-square-meters/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-area-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-area-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/length/miles-to-km/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-miles-km-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(base + "/volume/cubic-yards-to-cubic-feet/");
  await page.screenshot({
    path: "/tmp/unitconverterbase-cubic-yards-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/length/feet-and-inches-to-cm/");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-height-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/length/cm-to-feet-and-inches/");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-height-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/volume/ml-to-us-fl-oz/");
  await page.locator('[data-quick-value="500"]').click();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-fluid-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/volume/us-fl-oz-to-ml/");
  await page.locator('[data-quick-value="12"]').click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-fluid-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/temperature/celsius-to-kelvin/");
  await page.locator('[data-quick-value="25"]').click();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-kelvin-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/temperature/kelvin-to-celsius/");
  await page.locator('[data-quick-value="77"]').click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-kelvin-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/weight/grams-to-pounds/");
  await page.locator('[data-quick-value="500"]').click();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-gram-pound-mobile.png",
    fullPage: true,
  });
  await page.goto(base + "/weight/pounds-to-grams/");
  await page.locator('[data-quick-value="0.5"]').click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "/tmp/unitconverterbase-gram-pound-desktop.png",
    fullPage: true,
  });
  assert.deepEqual(errors, []);
  console.log(
    `PASS: ${routes.length} pages, 4 viewport widths, SEO, links, sitemap, search, calculator, clipboard, error states, and 404.`,
  );
} finally {
  await browser.close();
}
