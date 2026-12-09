# Calculation links, social sharing and embed pilots

The December 9 inch-format extension adds capability-gated fractional inch input/output and the optional ruler-step field `d` on the two existing inch/mm pages. Legacy decimal links remain valid; list rows and computed results remain outside the payload. See [inch formats](inch-format-workflow.md).

All 34 ordinary unit-conversion tool pages, including the two dedicated height formats, support a collapsed share panel. The home/category quick converters and the 15 construction calculators retain their existing flows. Copy link restores the main input, selected units, precision and supported compound input/result modes. Lists are deliberately outside this single-calculation payload. Optional system sharing uses `navigator.share`; WhatsApp, Facebook and X use ordinary encoded intent links and do not load a provider SDK or post automatically.

`calculation-share.ts` defines a versioned, bounded `#ucb=` payload. It validates the tool identity, category units, six supported UI precision choices, allowed input/result modes, plain finite number strings, absolute-zero bounds and valid output ranges before applying fields. Unknown keys, foreign-tool payloads, unsupported formats, erased nonzero numbers, overflow and overlong fragments are rejected. The serialized state carries original source fields, not the displayed result. Main calculations are recomputed locally; for example, sharing a 350 °F reading whose display rounds to 177 °C still restores 350 °F. Pounds/ounces and feet/inches retain both original fields. Height pages preserve their own presentation and source direction.

Links always use the production canonical tool path and do not inherit the current query string, tracking parameters or an unrelated anchor. Consumed calculation fragments are removed with `replaceState`; ordinary article anchors are left intact. Invalid owned fragments preserve current UI settings and produce a visible message. Hash changes within an open page are also handled. The adapters in Converter and HeightConverter connect the validator to their existing update routines; no unit definitions or arithmetic formulas change.

The share panel refreshes on calculation changes, clears unavailable links for invalid input and keeps its feedback independent of Copy result. Clipboard/native-share completions are revision-guarded so an old action cannot label a newer calculation as copied or shared. Clipboard errors leave a selectable link/code field. Native cancellation is a normal outcome; unsupported system sharing leaves the copy and social controls available. Explicit user actions are required to open a social service or native share sheet. First-party test code mocks native sharing and inspects intent URLs without sending a message or posting externally.

Normal page heads now have a 1200 × 630 PNG brand card plus Open Graph and X Card metadata. Titles/descriptions remain tool-specific, while the preview image contains the brand rather than a private result. The PNG is generated from the checked-in SVG source. Concrete numbers appear in the prepared share text and state link; social services control their own previews and may normalize link details. No numeric landing routes or query-string index pages are created.

## Three embed pilots

```text
/embed/length/cm-to-inches/
/embed/weight/lbs-to-kg/
/embed/temperature/fahrenheit-to-celsius/
```

These pages use the shared converter and state parser with a compact heading, Day/Night switch and visible full-tool/brand links. They omit the full navigation, articles, list panel and social panel, and contain no GA4 bootstrap. Full-tool links include the current valid state; attribution links use `nofollow noopener noreferrer`. Iframe code includes a descriptive title, responsive width, adjustable height, lazy loading, no-referrer policy, clipboard delegation and a script-capable sandbox. The calculators work in an actual cross-origin frame. Fixed iframe heights allow normal internal scrolling if host width, text or selected format needs more room; the parent page receives no resize/state messages.

Every embed page has `noindex,follow` in its HTML, a canonical to the full tool and an `X-Robots-Tag` rule in `public/_headers`. The embed-only CSP permits framing without introducing a site-wide header change. Astro sitemap filtering excludes `/embed/`; robots continues to allow fetching so crawlers can read noindex. The site remains at 49 tools and 60 canonical content pages. Build output now has 64 HTML documents: 60 content pages, the custom 404 and three non-indexable embed views.

The privacy page describes state-bearing links, clipboard/system/social actions and embed analytics isolation, effective December 8, 2026. Calculation inputs are not added to GA4 events; full pages keep sanitized page locations/referrers and production-only loading. Embed pages do not load GA4 even on the production domain. No custom share analytics or input storage is added in this release.

## Verification

`calculation-share.test.ts` tests all 34 default state round trips, original values, scientific notation, compound source/result formats, height, malformed and foreign payloads, bounds, social encoding and the three-tool embed allowlist. `calculation-share.site.test.ts` restores and copies all 34 pages, tests native success/cancel/error, clipboard failure/stale completion, invalid-input disabling, hash changes and ordinary anchors, compound modes, local-only preparation, responsive share/embed controls, a real cross-origin iframe, no-JavaScript fallback, social metadata and static embed/sitemap/header isolation. Existing analytics tests explicitly distinguish 61 full HTML documents from three analytics-free embeds. The full regression suite covers unchanged calculation, layout, source tables, privacy text and page inventories. Production checks verify content routes/assets, the card image and all three deployed embed documents/headers against the tested build.
