# Unit Converter Base

Every Conversion. Made Simple.

English-language unit converters built with Astro, TypeScript, and Tailwind CSS. All pages are statically generated. The conversion engine and search run in the browser without a backend.

## Development

Use Node.js 22.12+ (Node 24 LTS recommended) and npm.

```sh
npm ci
npm run dev
```

The development server listens on port 3000. On a local machine, open `http://localhost:3000`. In Codex Cloud, expose port 3000 through HTTP Previews to obtain an authenticated preview URL.

If a restricted environment cannot write npm's default cache, use `npm ci --cache /tmp/unitconverterbase-npm-cache`.

## Validation

```sh
npm test
npm run build
npm run preview
```

With the preview running in another terminal, run:

```sh
npm run test:site
```

Browser checks use `/usr/bin/chromium` by default. Set `CHROMIUM_PATH` to another compatible Chromium executable if needed. `TEST_BASE_URL` overrides the default `http://localhost:3000`. The suite checks all 60 content pages at 320, 375, 768, and 1440 pixels, plus calculator interactions, search, clipboard, metadata, internal links, sitemap, robots, and the 404 response. Screenshots are written to `/tmp/unitconverterbase-*.png`.

## Structure

- `src/data/units.ts` defines six categories and standard unit factors and offsets.
- `src/data/tools.ts` contains the thirty-four dedicated conversions, formulas, reference values, and FAQs.
- `src/data/tool-content.ts` supplies intent-specific instructions, quick values, practical cases, and additional FAQs.
- `src/data/search-intents.ts` assigns homepage, category, and tool keywords to their canonical URLs. Search uses the same assignments.
- `src/lib/conversion.ts` handles conversion, validation, and display rounding.
- `src/components/` contains reusable calculator and search interfaces.
- `src/pages/` generates the homepage, category pages, dedicated tool pages, sitemap, and 404.
- `src/layouts/` and `src/styles/` contain shared SEO metadata, navigation, and responsive styles.
- `tests/` contains calculation and browser validation.

Add units to their category and add a tool entry to publish a dedicated conversion route. Content should address the specific measurement and include useful examples. Each dedicated page receives its own title, description, canonical, formula, reference table, FAQ, and related links.

The engine uses IEEE 754 double precision with full conversion factors before display rounding. Decimal-place controls affect display only. Very small and large values use scientific notation. Temperature inputs are absolute readings and cannot be below absolute zero. Gallons are explicitly US liquid or Imperial. Weight ounces use the avoirdupois definition. US fluid ounces and Imperial fluid ounces have separate volume definitions and unit labels.

## Cloudflare Pages

The project produces a static `dist/` directory and needs no runtime adapter or API credentials. When deployment is approved, Cloudflare Pages can use build command `npm run build`, output directory `dist`, and Node 24. The canonical site is configured as `https://unitconverterbase.com`.

Cloudflare Pages is connected to GitHub main. The user has authorized automatic publishing after successful validation. AdSense integration still requires separate approval.

## Keyword ownership and tool content

Each directional conversion has one canonical URL. Its synonyms, numerical queries, formula explanations, tutorials, and FAQs belong to that page. Category pages own broader unit-selection queries. Numerical shortcuts change calculator state locally and retain the page URL. A shortcut restores the tool’s original unit pair so its value always has the labeled meaning. Existing reverse-direction pages are linked explicitly.

Run `npm test` to check exact normalized keyword ownership alongside the calculation tests. These checks detect duplicate explicit assignments. Search intent overlap and organic performance also require editorial review and, after launch, Search Console data.

Export the current keyword-to-URL map for review with:

```sh
npm run --silent keywords > /tmp/unitconverterbase-keyword-map.csv
```

When editing a tool, update its own `tool-content.ts` entry, reference values, and FAQs together. Keep formulas and examples on the assigned tool URL. Add a separate tool when the task needs different inputs or produces a different kind of result. Case-study results are generated with the shared conversion engine to keep displayed numbers consistent.

## Site information and canonical host

Public contact details and the About, Contact, and Privacy page metadata live in `src/data/site.ts`. Keep privacy statements aligned with the implemented hosting, email, analytics, and advertising behavior whenever those services change.

Canonical URLs use `https://unitconverterbase.com`. Configure a Cloudflare zone-level redirect rule for the www hostname to the HTTPS apex hostname, preserving the request path and query string. Pages `_redirects` supports path matching. Hostname conditions belong in Cloudflare Redirect Rules or Bulk Redirects. Verify both a root request and a tool-page request after applying that rule.

## Compound height measurements

The two height tools use `presentation: "height"` to display centimeters and separate feet/inches inputs. Editorial values for the feet source are stored as decimal feet. `src/lib/height.ts` validates whole feet and nonnegative decimal inches, decomposes centimeters into normalized feet/inches, and carries rounded 12-inch results into a whole foot. Display formatting is shared between the calculator and static examples through `src/lib/tool-display.ts`.

Height-unit swapping preserves the current measurement from the inputs, independently of display rounding. The compound tools support nonnegative heights. Extra inches of 12 or more are accepted and normalized when converted back to a combination.


## Construction calculators

`src/lib/geometry.ts` calculates rectangle, triangle and circle areas and rectangular volumes from dimensions or known area plus depth. `src/data/geometry-units.ts` reuses the standard unit registry. `src/data/construction.ts` supplies the construction calculator pages, formulas, examples, FAQ and keyword assignments. The construction directory and calculator routes are statically generated under `/construction/`.

Each calculator supports up to 20 sections, positive whole quantities, per-section units, display precision, copy and reset. Depth units are independent from footprint units. Basic geometry measurements must be finite and nonnegative; zero is valid there. Material tools can require positive active measurements, including asphalt. An incomplete section prevents publishing a partial total. Geometry totals describe measured area or volume. Material waste, density, compaction and ordering allowances require separate information.

The site contains 34 conversion tools and 15 construction calculators, with 60 content pages including the construction directory. Browser checks cover the construction interactions and static content in addition to all existing routes.


## Gravel estimates

The Gravel Calculator reuses the volume input component and `src/lib/gravel.ts` adds bulk density, a 0–100% volume allowance, explicit US short tons and metric tonnes, and optional USD material cost. `src/data/gravel.ts` records the density units, material choices and the cited Fick Supply starting-density example (1,680 kg/m³, checked 2026-12-03). Pea gravel, driveway aggregate and custom selections require an entered supplier density. Reference selection restores the documented example. Changing density units preserves the density measurement. All sections use one selected material density, so estimate different products in separate batches.

The default allowance is zero. Weight is an estimate using the selected density basis. The allowance increases volume and mass without inferring a compaction model. Price is user supplied per cubic yard, US short ton, or metric tonne. Cost excludes delivery, labor, tax and supplier rounding. Examples and weight tables use the same estimate engine as the live calculator.


## Concrete slab estimates

`/construction/concrete-slab-calculator/` owns slab and rectangular-pad quantity searches. The generic concrete-calculator keyword is not assigned to this page. The tool reuses multi-section volume inputs with a slab-thickness label. It supports a 0–100% volume allowance and ready-mix volume-only mode. Packaged premix uses the product's nominal mixed yield per bag, with cubic-foot, liter and cubic-meter inputs. Examples for QUIKRETE Concrete Mix No. 1101 (80 lb at approximately 0.60 ft³ and 60 lb at approximately 0.45 ft³) cite the manufacturer technical data checked 2026-12-03. They do not establish yield for every bag of those weights.

The slab engine uses the existing numeric geometry engine for volume displays. Bag ceilings additionally use exact decimal fractions of the input numbers and standard unit factors. This avoids binary arithmetic residue creating an extra bag at an exact integer boundary. Counts above the safe-integer range are rejected. Display precision does not change bag counts. Switching yield units clears the field for the package value in that unit, while choosing a documented preset restores its ft³ example. Slab thickness, reinforcement and structural suitability are project inputs, not design outputs. Delivery increments and project cost are excluded.


## Concrete tubes and round piers

`/construction/concrete-tube-calculator/` owns cylindrical fill, Sonotube-related quantity, round pier and round column searches. It uses inside diameter, independently selected filled-height units, quantity and multiple size groups. Generic footing design and rectangular slab searches retain separate scopes. The calculator estimates a solid fill and does not subtract hollow cores or add bell-shaped bases automatically.

`src/lib/concrete.ts` is the shared quantity engine. `src/lib/concrete-slab.ts` preserves the slab API as compatibility exports. Decimal inputs and standard factors are combined as exact rational coefficients. Cylindrical bag counts use lower and upper bounds for pi at 60 decimal places, accepting a ceiling only when both bounds establish the same whole-bag count. Ambiguous or unsafe-integer counts are rejected. Volume display uses the existing double-precision geometry engine, and display rounding never controls bag quantities. All concrete pages reuse the same cited nominal product yields and ready-mix mode.


## Strip and perimeter concrete footings

`/construction/concrete-footing-calculator/` owns concrete strip and continuous-footing quantity searches. Straight runs use length, band width and thickness with independent units. Closed rectangular perimeters use outside length and outside width, subtract the central opening, and count each corner once. The uniform band must be less than half both outside dimensions. Exact decimal comparisons validate that limit across mixed units, and exact rational footprint arithmetic feeds bag ceilings. Display volume uses the stable equivalent band-area formula. The common decimal-fraction helper is shared with the concrete engine.

Use non-overlapping straight groups for other layouts and assign intersections once. The tool does not choose footing dimensions, reinforcement, embedment or bearing capacity. Round piers link to the Tube Calculator; slabs and pads link to the Slab Calculator. Allowance, documented product-yield examples, custom yield and ready-mix mode retain the shared behavior.


## Solid concrete steps

`/construction/concrete-steps-calculator/` owns concrete step/stair quantity searches. Each flight has a positive whole count of equal-depth filled treads, a uniform width and rise, and a solid fill down to one flat base. The top tread is included in that count. Its run is `n × tread depth`, its top height is `n × rise`, and its volume is `width × tread depth × rise × n(n + 1)/2`. The UI includes an accessible side-profile illustration to make the counting convention explicit. Width, tread depth and rise have separate unit selectors. Identical flight quantities and different flight groups combine before bag rounding.

The shared concrete engine combines the arithmetic-series coefficient with exact decimal fractions for bag ceilings. Existing allowance, ready-mix and documented yield behavior is reused. Added landings, base slabs, footings, hollow units and suspended stairs are outside this solid-fill model. The page describes these boundaries and links to the applicable existing tools. Dimensions and structural details follow the project design.


## Concrete around posts

`/construction/post-hole-concrete-calculator/` owns post-hole and fence-post concrete quantity searches. It models a cylindrical concrete fill and subtracts a round or rectangular post over only its overlap with that fill. The concrete fill depth excludes gravel. Actual outside post dimensions and post overlap depth have separate units from hole size and fill depth. Geometric fit uses exact decimal comparisons, including the diagonal of rectangular posts. Fit checks do not establish installation clearance or structural suitability. A shorter post overlap leaves concrete below its end; no pad is added automatically.

`src/lib/post-hole.ts` resolves the per-hole volume as a rational term plus a rational coefficient of pi. That preserves circular subtraction before display conversion and feeds the existing bounded-pi bag ceilings. The decimal fraction helper converts rational results after arithmetic to keep small positive gaps through unit changes. Existing allowance, ready-mix, nominal/custom product yields and combined whole-bag rounding are reused. Use a sealed outside profile for hollow posts; irregular holes and concrete entering a hollow interior require separate quantities.


## Poured concrete walls

`/construction/concrete-wall-calculator/` owns poured-wall volume searches. Each rectangular wall group uses length, height and independent thickness units. Up to 20 rectangular through-opening groups per wall have their own units and positive whole quantities. Their dimensions must fit the face and their combined area cannot exceed it. The user supplies a non-overlapping opening layout; positions are not modeled. Wall Quantity repeats the complete wall and its openings. Wall segments must also avoid double-counting corners and intersections. Footings, slabs, partial recesses, tapers and masonry blocks retain separate scopes.

`src/lib/concrete-wall.ts` subtracts opening areas using exact fractions before multiplying thickness. Exact net quantities feed shared bag ceilings and the final display conversion. `src/lib/geometry-fractions.ts` holds shared exact length validation and volume conversion for walls and post holes. The wall UI starts and resets in ready-mix mode, while bagged mix remains available with the same documented yield presets and custom yield units.


## Concrete masonry block counts

`/construction/concrete-block-wall-calculator/` owns concrete/cinder block quantity and block material-cost queries. `src/lib/block-wall.ts` uses net face areas from the shared wall-opening engine, positive module dimensions, optional actual face plus joint, allowance and an optional entered USD unit price. Nominal modules already include joints. The area estimate is for a single layer; wall quantity repeats the whole face and openings. Fractions combine areas and apply allowance before whole-block rounding, independently of displayed area precision.

The UI reuses wall rows and opening fields, supports up to 20 walls and 20 opening groups per wall, and clears face/joint dimensions when the size basis changes. The initial 16 × 8 inch nominal module is based on CMHA CMU-TEC-001; actual product and specified joint dimensions still control the estimate. Counts do not resolve courses, cut reuse, bond patterns, special units, supplier pack sizes, mortar, grout or reinforcement. `shape: "wall"` adds exact opening deductions to the area engine without using concrete wall thickness.


## Concrete slab quote budgets

`/construction/concrete-slab-cost-calculator/` owns slab/pad cost queries separately from slab material quantities. It uses entered USD quotes only. Installed mode prices measured area and ignores material/labor fields. Itemized mode prices allowed ready-mix volume or exact whole-bag counts plus optional labor/finishing per measured area. Other quoted costs must exclude items already in those rates. Optional added tax applies to the entire displayed subtotal; zero is the starting rate. The tool does not choose local tax rules or market prices.

`src/lib/slab-cost.ts` combines rectangular slab faces, thicknesses and quantities as exact fractions. Monetary lines round half up to cents, subtotal sums those lines, and added tax rounds from that subtotal. Display precision never controls prices or bag counts. Supplier minimum loads, delivery increments, bag packs and unquoted project items are not inferred. Shared concrete yield controls accept a supply default while retaining prior defaults on every existing tool.


## Day and Night themes

Day retains the original palette and remains the default, including on devices with a dark system preference. `src/styles/themes.css` centralizes the matching Day values and the black Night palette. The header offers explicit Day and Night buttons on every page, including the custom 404. Native form colors, browser theme color, tables, results, search menus and the step diagram follow the selected theme.

A small inline head script applies the validated saved choice before stylesheet rendering. `ThemeSwitch.astro` updates pressed states and stores only `unitconverterbase-theme` in local storage; storage failures leave the current-page controls usable. Storage changes synchronize open tabs. With JavaScript disabled the Day page remains readable and theme controls are disabled. The privacy policy documents this display preference.

## Lumber board feet

`src/data/board-foot.ts` defines the single Board Foot Calculator page, lumber examples, reference table and keyword ownership. `src/lib/board-foot.ts` uses exact decimal fractions with the shared dimension registry (1 BF = 144 in³ = 1/12 ft³). All dimensions and quantities must be positive; up to 20 board sizes may use independent thickness, width and length units. No nominal-size substitution or supplier tally rounding is applied.

Per-row USD prices are optional. Missing prices remain unquoted; a partial priced subtotal is explicitly separate from the entire-list cost. Each row is priced using unrounded board feet, rounded half up to cents, and those displayed line charges are summed. Volume precision never changes cost. Costs over $9,999,999,999.99 and unsafe volume/piece totals are rejected. The list can be copied, reset or filled from static worked examples; it is not persisted or submitted. Log recovery, standing timber and spray foam remain separate, unpublished intents.

The construction catalog distinguishes geometry calculators from the board-foot tool; they share navigation, search and static paths while retaining their own typed calculation/content models. `ConstructionToolPage.astro` renders existing geometry tools; `BoardFootPage.astro` renders lumber content.

## Slab quantity-to-cost workflow

The slab quantity and cost pages share `ConcreteSlabDiagram.astro`, have data-driven planning guidance in `src/data/slab-guidance.ts`, and provide example buttons using the same sections and quote options as their static worked results. Example quote rates are explicitly illustrative. Other construction tools retain their existing content and inputs.

`src/lib/slab-plan.ts` validates and whitelists up to 20 rectangular slab sections, original numeric inputs and units, allowance, optional bag yield and an explicitly selected product example or custom designation. A matching yield alone never establishes product identity. A valid quantity result enables the cost handoff. The plan travels in a URL fragment, not query parameters, storage or a calculation request. The cost page validates it, fills itemized pricing without prices/extras/tax, and removes the plan fragment from the current address. Reload returns to starting inputs; ordinary article anchors are preserved. Invalid plans leave starting values with a clear notice. Browser history is browser-controlled.

`src/lib/slab-form.ts` fills the forms from validated plans without firing unit-change handlers that would clear the carried values. Before a quote is entered, itemized mode still shows adjusted volume and bag quantity. Currency arithmetic and keyword ownership remain unchanged: quantity belongs to the slab calculator, entered-quote budgets to slab cost.

## Footing and post-hole measurement guides

The footing and post-hole pages add `FoundationMeasurementGuide.astro`, page-specific guidance/FAQ in `src/data/foundation-guidance.ts`, and example buttons that fill the same section data used to generate static case results. Footing examples cover strip and perimeter modes; post-hole examples cover a measured square post and partial round-post overlap. Product identity is explicit, and example loads restore material settings, quantity and display precision. Inputs stay in page memory and do not create additional URLs.

`src/lib/foundation-details.ts` derives explanatory per-footing footprints and inner openings or per-hole fill, displaced post and net concrete volumes. These values exclude group quantity and allowance; the main result applies both using the existing concrete engine. Fraction arithmetic avoids cancellation in explanatory dimensions and displacement. Unrepresentable gross components can be omitted while a representable net total remains usable. Breakdown values are display-only and never determine bag counts. Invalid inputs clear the detail along with the result, and copied totals include each group's detail. `src/lib/foundation-example.ts` validates matching material/modes before replacing form rows; bag ceilings and structural-input validation are unchanged.

## Gravel supplier-quote guidance

The gravel page includes an added-layer measurement diagram, data-driven procurement guidance, and worked example buttons. Example loads validate the full rectangular section list and material settings before replacing the form, restore density units and the matching conversion baseline, and restore price/price basis/allowance/precision. The pea-gravel example uses an explicitly illustrative $50 per metric tonne quote; the reference example has no price. No current market rate or compaction factor is inferred.

The live calculation detail shows measured volume, allowance added once, adjusted volume, normalized bulk density, weight and the exact selected selling unit for the entered quote. Display precision does not control mass or cost. Invalid inputs hide and clear these details. Copied totals include original active section measurements, material, density and quote basis, with excluded costs stated. All gravel aliases remain on the existing URL; page and tool counts are unchanged.

## Poured and masonry wall guides

The poured-wall and block-wall pages share a schematic measurement guide, explicit per-wall gross/opening/net face deductions and validated example buttons. Opening schedules are repeated by wall group quantity; their positions and overlaps are not modeled. The poured example loads explicit product yields and a stated allowance, while the block example restores nominal/actual basis, joint, allowance and optional illustrative unit price. Nothing is stored or sent to a calculation service.

`wallFacePartsM2` keeps gross, opening and net face fractions under the existing validation. Per-wall display helpers apply thickness only for poured concrete and omit components that cannot be represented numerically. The existing engines still apply repetition, allowances and final bag/block rounding. Block results additionally expose display-only effective module dimensions, coverage area and unrounded/adjusted equivalents; allowance continues to precede a single whole-block ceiling. Copy includes these details and excluded cost items. Invalid states clear the details. Keyword owners and page counts are unchanged.

## Solid steps and round-form measurement details

The step page adds per-flight run, top filled height, rectangular-layer factor and volume. The tube page adds a clear-inside-diameter diagram plus per-form radius, circular cross-section, actual filled height and volume. Repetition and allowance still belong to the existing main engine. These explanatory fields cannot determine bag counts; displayed π is approximate, while the existing cylinder bag ceiling continues to use its π bounds. Components outside numeric display range are labeled unavailable without replacing a valid main result.

Both pages use their existing keyword owners and add planning guidance and example-fill buttons. Examples explicitly restore product identity, dimensions, independent units, quantity, allowance and precision. `concrete-example.ts` shares that workflow with footing and post-hole pages; `foundation-example.ts` retains compatibility exports. Invalid inputs clear the detail and disable copying. Copied totals include the per-group calculation. No additional URL, stored input or calculation request is created.

## Area and cubic-yard measurement guides

The Square Footage and Cubic Yard pages add shape/depth diagrams, specific measurement guidance, validated worked-example loading and per-section calculation strings. Area explains rectangle, triangle perpendicular-height and circle full-diameter inputs. Volume converts the active footprint and independent depth to feet, shows repeated cubic feet, then divides by 27 for cubic yards. These explanations use the existing engine and never replace its full-input totals with displayed strings. No waste, density, compaction, price or purchase rounding is inferred.

`geometry-example.ts` whitelists only active area shapes or rectangular volume modes, checks the complete example before form replacement and restores quantity, units and precision. Example inputs remain in page memory. Invalid sections clear every detail and disable copying; copied totals include all section explanations. The same two canonical pages retain their keyword ownership and static no-JavaScript examples.

## Lists on selected conversion pages

The cm-to-inches, kg-to-lbs, lbs-to-kg, mm-to-inches, Celsius-to-Fahrenheit, liters-to-US-gallons, US-gallons-to-liters, psi-to-bar, bar-to-psi, cubic-feet-to-cubic-yards, cubic-yards-to-cubic-feet, square-feet-to-square-meters and square-meters-to-square-feet landing pages add optional Convert a list panels and case buttons. A list accepts up to 50 plain numeric lines and 5,000 characters, ignores blank lines and reports original line numbers for invalid values. Unit labels, grouping commas, non-decimal literals and unrepresentable values are rejected before any result is exposed. The existing conversion engine supplies all factors and display precision. CSV quotes every cell, preserves the original valid input notation and includes displayed rounded results with unit headers.

Lists use the current converter units and precision, notified by a local `conversionchange` event; their values are independent from the main numeric input. Case buttons restore the page’s original pair and set the main input without replacing list text. No input is persisted, encoded in URLs or sent to a calculation service. Invalid lists clear results and disable CSV copying. Other tool pages retain their existing interface. New guidance and list FAQs remain on their existing canonical URLs; counts are unchanged.

The millimeter guide explains display resolution, decimal versus fractional sizes and tolerance comparisons. Temperature lists are explicitly absolute readings, not temperature changes; they reuse the shared affine conversion and absolute-zero boundaries in all selected source units. Limits are validated before formatting, so display rounding cannot make an invalid reading valid. Nonnegative sample values work in Celsius, Fahrenheit or Kelvin. Guidance and FAQs remain on each existing canonical URL.

## US liquid and Imperial gallon references

The two directional liter/gallon pages add distinct measurement guides and same-page list FAQs. `GallonComparison.astro` renders fixed, accessible reference tables during the static build with the shared conversion engine. One table expresses the same liter volume in both gallon systems; the other compares the liters represented by the same gallon number. Captions and headers state the distinction, and an explicit note separates these fixed six-decimal references from the live calculator selections. No US dry gallon is assumed or added.

Lists follow the currently selected unit pair, with explicit US liquid or Imperial labels in results and CSV headers. Each list uses one unit pair throughout. Case buttons restore the page’s original US liquid pair without overwriting list inputs or display precision. Guidance distinguishes a unit conversion from actual container fill, density, prices and fuel economy. Existing URLs, primary keyword ownership and page counts stay unchanged.

## Pressure references on psi/bar pages

The psi-to-bar and bar-to-psi pages add directional measurement guides, list FAQs and case buttons on their existing URLs. Pressure lists preserve signs and zero, use the selected unit pair and do not apply an atmospheric offset. The interface explains that bare numeric inputs cannot identify gauge, absolute or differential pressure; users must keep the reference with their records. CSV headers contain unit names only.

`PressureReference.astro` renders a static example of the same physical pressure expressed as gauge and absolute readings, with a clearly stated assumption of one standard atmosphere (101,325 Pa). It gets the atmospheric conversion and both table columns from the shared engine, adds the atmospheric pressure before formatting and labels (g)/(a) explicitly. The example is independent of calculator selections, and its note distinguishes unit conversion from changing a pressure reference. Bar and standard-atmosphere values remain distinct. No new gauge-to-absolute calculator or URL is created.

## Cubic-foot and cubic-yard conversion guides

The two directional cubic-volume converters add list conversions, example loading and separate measurement guidance on their existing canonical URLs. `CubicVolumeGuide.astro` renders an accessible static cube with three one-foot sections along each three-foot edge, illustrating 3 × 3 × 3 = 27. Its caption and description explain the volume relationship independently of JavaScript. Both pages link to the existing Cubic Yard Calculator for dimensions rather than duplicating its geometry form.

Lists reuse the conversion engine, follow the current unit pair and precision, and export explicit cubic-unit headers. They preserve individual volume records without summing, inferring bag counts or applying material allowances. Guidance distinguishes area from volume, explains inch-depth conversion and separates loose or compacted volume, labeled bag quantities, whole-bag purchase rounding and density. Case buttons restore the original cubic pair without replacing list text or precision. No new URL or stored measurement is created.

## Square-foot and square-meter conversion guides

The two directional area converters add list conversions, example loading and distinct measurement guidance on their existing URLs. `AreaUnitGuide.astro` illustrates a square foot nested inside a square meter at the same length scale. The shared length engine determines the small square’s side, and the area engine supplies the displayed reference factors. Accessible SVG title/description, caption and formula remain available without JavaScript. Both pages link to the existing Square Footage Calculator for room dimensions.

Lists use area units only and preserve independent recorded areas, with no total, measurement-convention adjustment or flooring allowance. Guidance distinguishes lengths from areas, gross from usable floor area, and measured area from purchasing or price-per-area calculations. CSV reflects current display precision and explicit unit headers. Case buttons restore the original area pair without replacing list text or precision. Existing canonical URLs, keyword ownership and page counts are retained.

## Decimal pounds and pounds-plus-ounces input

The existing `/weight/lbs-to-kg/` URL adds an optional pound input mode to the shared Converter. Decimal pounds remains the default. Pounds + ounces accepts nonnegative safe-integer whole pounds and nonnegative decimal ounces; 16 oz or more contribute to the total. `pounds-ounces.ts` validates the parts, prevents zeroed or fully absorbed ounce contributions and oversized compound amounts, and splits decimal pounds without using display-rounded results. Floating residue is tidied only when recombination returns the identical numeric value.

Format changes carry valid unrounded values. A manual source change away from Pounds returns to decimal input with the old numeric pound total. Swap instead converts the full active measurement into the new source unit before returning to decimal input. Invalid compound values clear the carried decimal input. Quick values, table references and decimal cases restore the original lb→kg pair in decimal mode and preserve display precision. The labelled 10 lb + 8 oz case instead loads both original parts in compound input mode. Errors clear copied output and set field-specific invalid states. Values outside compound range remain available in the existing decimal mode where representable; a supported-page conversion underflow is reported instead of silently showing zero.

The single input and list remain independent. List rows always use plain numbers in the selected source unit and never parse compound labels; choosing pounds-plus-ounces for the main input does not reinterpret a row such as 10.8. Lists and CSV reuse the shared conversion engine and displayed precision. No input is stored or transmitted.

Page content adds directional aliases, observed numeric examples, an exact-factor guide and a static mixed-unit formula with examples. Title/H1 overrides remain content data, FAQ markup matches visible FAQ, and the canonical URL and page count are unchanged. Without JavaScript the compound controls, example buttons and list are disabled while formulas, examples and the reference table remain readable. Unit tests and scripted browser checks cover valid and invalid input, boundaries, switching, copy/CSV, keyboard and Day/Night at seven widths.

## Focused pound converter layout

The lbs-to-kg page uses a brief visible lead while retaining its full SEO description, title, canonical and article content. Its quick values follow the result and precision controls in DOM order. Input tips remain available in a native details element, and the pound-mode availability note appears only when the selected source makes the compound mode unavailable. Other converters retain their original quick-value position.

At mobile widths, the pound page has compact input-format controls, full-width numeric fields and a compact unit row. At the narrowest widths the swap control uses a separate row so unit names remain readable. Copy has a 44 px minimum target and a full-width mobile button. In scripted checks at 375×812, the default result starts near 528 px (formerly 941 px), and the compound result near 555 px (formerly 1019 px), with the copy action visible. This measures the closed-keyboard layout, not every device or keyboard state.

Visible copy feedback shows success or failure beside the result, while the button keeps its stable accessible name and the existing status announces the outcome. Input changes clear the feedback. Clipboard requests capture the text and current result revision, so an old completion or an earlier concurrent request cannot label a different result copied. Failure retains the manual-copy guidance. The layout suite checks first-screen positions, target sizes, DOM order, both themes, seven widths, keyboard copy, blocked/delayed clipboard, no-JavaScript tips and the existing other-converter layout. This layout change leaves conversion factors unchanged.


## Swap units without changing the measurement

`src/lib/conversion-swap.ts` computes new input from the full conversion result, independently of selected display precision. A 150 lb input becomes 68.0388555 kg on Swap, even if the displayed result was rounded to 68. Arithmetic residue is shortened only when the shortened number converts back to the identical source value. An in-memory reverse-pair record restores the original input on repeated swaps; editing a value or selecting units directly clears that record. No measurements are persisted.

Compound pound input follows the same rule and returns to decimal mode. Invalid main input clears instead of being relabeled. Valid bulk lists convert every row, retaining blank lines; reversing an unchanged list restores its original numeric notation. Invalid lists keep their text, clear results and CSV, and require an edit or an explicit unit selection before calculating again. Main and bulk inputs remain independent. Tests cover all category pairs, repeated swaps, temperature offsets and bounds, overflow/underflow, compound input, copy and CSV.


## Asphalt quantities and entered material quotes

`/construction/asphalt-calculator/` owns asphalt tonnage, quantity, driveway quantity and hot-mix calculator searches on one URL. `src/data/asphalt.ts` provides its instructions, formulas, density/compaction guidance, examples, reference table and FAQ. `src/lib/asphalt.ts` validates up to 20 positive rectangular or known-area sections and uses the shared volume engine and density-unit helpers. `AsphaltCalculator.astro` reuses `GeometryRow.astro`; the independent page component keeps paving content separate from concrete and gravel.

Inputs use finished compacted thickness and compatible mix density. The starting 145 lb/ft³ is a clearly labeled illustrative assumption, not a universal density or supplier specification. Density unit changes carry the full value. All sections share that density, so different mixes require separate calculations. The default extra material allowance is zero; an entered 0–100% allowance increases measured volume and mass once. Measured and extra mass remain visible separately. There is no automatic compaction factor, structural design or truckload rounding.

Outputs distinguish US short tons (2,000 lb) from metric tonnes (1,000 kg). Optional USD material quotes use the matching full mass including allowance. A blank quote stays unquoted; zero is an explicit zero price. Only currency display rounds to cents, and quantity precision never controls cost. Copy includes the active measurements, density, allowance, selling unit and exclusions. Invalid active values clear all outputs and disable copy. Data is neither saved nor sent to a service.

Static cases and tables use the live engine. Calculation and headless browser tests cover mixed units, known area, repeated sections, density-unit carry, allowance, distinct mass and price bases, inactive fields, invalid ranges, examples, local computation, copy, limits/reset, no-JavaScript content, search, SEO and Day/Night at seven widths.


## Asphalt millings quantities, volume/weight and coverage

`/construction/asphalt-millings-calculator/` owns reclaimed granular material calculation queries, including recycled/crushed asphalt calculator aliases. It uses its own data and page components and `src/lib/millings.ts`, reusing the common geometry/unit registry and density helpers. The existing hot-mix Asphalt page has a reciprocal related link and retains its keyword owner. The Millings tool publishes one URL, not synonym, numeric, cost-guide or thickness-guide pages.

The three tasks are multiple measured sections to quantity, a known net volume or weight to the other quantity, and fixed available weight to coverage at an entered thickness. Density starts blank and requires a loose/compacted measurement basis. Dimensions and density must use that same state. Changing state clears density, while switching density units carries its full value. No automatic compaction model or default hot-mix density is applied. Static worked examples deliberately use a hypothetical 1.4 US short tons/yd³, visibly labeled as arithmetic examples rather than specifications.

A 0–100% extra material allowance increases net requirement by `(1 + percent/100)` in quantity modes. Coverage mode divides the fixed available load by that factor to reserve the extra amount before computing area; the original load is unchanged. The UI and copied result distinguish this reserve from added order quantity. Coverage and planned-area workflows are inverse under the same density, thickness and allowance.

USD quotes can be per US short ton, metric tonne, cubic yard or cubic meter of the selected state. Quotes use full total material quantities; coverage-mode quotes price the whole available load including reserve. Blank means unquoted; zero is an explicit zero price. Costs exclude installation, base work, equipment, delivery, taxes and disposal. Precision controls affect displayed quantities only. Invalid active fields clear outputs and copy, while inactive task fields do not block calculation. Up to 20 measured sections, examples, reset and clipboard fallback are supported. No measurements are persisted or sent to a calculation service.

Unit and browser tests cover all modes, compatible metric/US geometry, density units, explicit ton definitions, inverse reserve calculations, price bases, inactive fields, row/quantity/range validation, static examples and table, keyword ownership, no-JavaScript content, search and seven widths in both Day and Night. The global site checks include all routes, SEO, links, robots, sitemap and 404.


## Millings examples, density provenance and mobile navigation

The calculator now exposes a task-specific illustrative example at its top. It uses the same validated input data as the article examples, explicitly explains which active inputs and shared settings will be replaced, preserves display precision, and focuses the live result after loading. View result and Back to inputs provide keyboard-accessible navigation without recording measurements or changing the URL. The inline density help explains how to request matching product, unit, moisture and loose/compacted information from a supplier.

Example density is marked in the input feedback, result and copied estimate. Editing other measurements, changing display precision or converting density units retains that provenance. Explicit density input switches the label to an entered value; changing material state clears the value and explains why. Reset returns to blank density and basis. Invalid calculations clear the result's source label as well as copied output. The workflow suite covers all three tasks, example validation, clipboard provenance and stale feedback, keyboard focus and result visibility, unchanged URLs, no-JavaScript help and seven viewport widths in Day/Night.


## Millings calculation and quote explanation

`src/lib/millings-details.ts` explains a validated Millings result without changing its calculation. The collapsible detail component shows each repeated section's volume, combined volume and density-based weight; known volume/weight in either direction; or a fixed load divided by the allowance factor before coverage. It also shows explicit US short-ton/metric-tonne definitions and a quote using the full order or entire available load. Volume quotes retain the loose/compacted basis. A blank quote remains different from an entered zero.

Details use up to six decimal places or scientific notation and approximation signs, independently of the main quantity display precision. They are explanatory values, never operands for the estimate or quote. Copied estimates include the active equations even when the detail panel is closed, along with existing original measurements, density provenance, state and exclusions. Input errors and reset hide and clear the details to avoid stale explanations. Unit and browser checks cover inverse reserve logic, group repetition, mixed units, nonzero small operands, quote scope and units, no input/result mutation, precision separation, invalid clearing and responsive Day/Night rendering.


## Sand volume, supplier weight and exact whole bags

`/construction/sand-calculator/` owns generic sand quantity, volume and tonnage searches. Data and content live in `src/data/sand.ts`, unit choices in `sand-units.ts`, calculation in `src/lib/sand.ts`, the form/page in dedicated components, and browser behavior in `src/scripts/sand-calculator.ts`. It reuses the shared section component, unit registry, geometry length fractions and decimal-fraction arithmetic. The new Sand section labels and 2-inch illustrative starting depth are scoped to the Sand form.

Volume from up to 20 rectangular/known-area sections or a known volume works without density. Weight, weight bags and an entered weight quote require matching supplier density. Loose/compacted state and as-supplied/dry/wet moisture record assumptions; no density or compaction factor is inferred. Changing state, moisture or density units clears density. Bag type or unit changes clear its quantity so a printed label value is not silently reinterpreted.

Bags use net weight or usable volume for the selected material state. Exact decimal fractions of input values and standard unit factors are retained through aggregation, allowance, density and the single final bag ceiling. Multiple sections are not rounded individually; exact volume or weight boundaries cannot add a bag from binary residue. Counts above the safe-integer range and unsupported numeric ranges are rejected. Bag quotes price whole bags; bulk quotes use the full adjusted volume or mass. Display precision affects neither bag count nor quote arithmetic. Blank price remains unquoted and an entered zero remains zero.

The top and article examples are explicit hypothetical product/density/price inputs. Remaining example assumptions are labeled in the result and copied text; entering actual density, bag quantity or price clears that assumption's example flag. Copy includes raw active section measurements, basis, moisture/density, allowance, bag quantity and quote unit, with extra charges excluded. No measurements are persisted or sent to a calculation service.

Static examples and the volume-bag table use the live engine. Formula, guide and FAQ distinguish generic layer fill from polymeric joint coverage, pool-filter equipment requirements and structural depth selection. No paver-joint keyword or alias URL is created. Tests cover exact bag boundaries, mixed units, missing/invalid density, all bag and quote bases, allowance order, state/unit resets, example provenance, local calculation, copy, limits/reset, SEO/FAQ/search, no-JavaScript content and Day/Night at seven widths.


## Sand calculation and exact bag-ceiling details

`src/lib/sand-details.ts` describes the validated Sand result, using the reusable `CalculationDetails.astro` panel. It explains per-section measurements, aggregation, allowance, optional density and mass, bag equivalents, the final ceiling, and whole-bag versus bulk quotes. The copied estimate includes all active steps even when the panel is closed. Missing density remains a volume-only calculation; it does not produce an assumed weight.

The Sand engine exposes whether the exact bag quotient has a fractional remainder. The detail uses that fact and the exact count rather than applying a ceiling to a rounded displayed quotient. A quotient just above three can display approximately three but correctly require four bags; the panel explicitly explains the exact bounds. Detail equations use six decimal places or scientific notation and never drive purchase counts or quotes. Raw section units are retained in explanatory formulas to avoid normalization overflow for otherwise valid exact estimates.

Changing loose/compacted basis now also clears the usable volume per bag when volume bags are selected, since a loose bag yield cannot be carried silently into compacted work. Weight bags still require a freshly entered matching density. Invalid active inputs hide and clear all old detail rows; reset rebuilds the valid default volume-only explanation. Calculation, browser, clipboard, exact-boundary and responsive tests cover these behaviors.

## Sand available-stock coverage and known weight

Sand keeps one canonical URL with four calculation tasks: dimensions/area to volume, known volume, known net weight to volume, and available stock to area covered. Known weight supports explicitly labeled US short tons, metric tonnes, lb and kg, and requires a matching bulk density. Its exact source mass is retained through the purchasing allowance and bag ceiling, so a repeating weight-to-volume quotient cannot add a spurious bag when converted back to mass.

Available-stock coverage divides usable volume by entered depth, or divides known stock weight by matching density and depth. It returns ft² and m² with available volume and optional mass. This mode hides purchasing allowance, packaging and quotes and does not parse their inactive values; the core rejects those settings when supplied to a coverage calculation. Coverage assumes all entered stock is usable at the recorded material state and applies no compaction, loss or recommended depth. Changing state, moisture or density unit requires a fresh density for weight-based tasks.

Six engine-backed static examples include a conditional 50 lb bag volume and coverage from a cubic yard or US short ton. The same examples load into the browser tool. Formulas and FAQs explain cubic-yard weight, tons-to-yards conversion and layer coverage, using hypothetical density where needed. Calculation steps and copied results retain original input units and distinguish existing stock from order quantities. The new tests cover exact unit equivalence, inverse depth behavior, weight-source bag boundaries, required density, explicit ton definitions, inactive purchasing values, errors/reset, copy, examples, local calculation, no-JavaScript content, and Day/Night at seven widths. Research provenance and keyword ownership are recorded in `docs/sand-keyword-plan.md`.

## Sand reference tables and sandbox measurement

The existing Sand URL now includes rectangular, known-area and round sandbox sections. Round sections use inside diameter, an independent depth unit and quantity. Hidden rectangle/area fields are ignored when a round section is active. Different section methods can be combined before allowance and a single whole-bag ceiling. The calculation details and clipboard name the original inside diameter explicitly. A seventh worked example loads a 4 ft inside-diameter space at an illustrative 6-inch depth with hypothetical 0.5 ft³ volume bags (13 whole bags).

Circular geometry uses strict decimal lower/upper bounds for π from `src/lib/pi-bounds.ts`. Both bounds pass through section aggregation, allowance, density and bag division. If they cannot determine the same safe whole-bag ceiling, calculation fails explicitly instead of silently choosing a count. Noncircular sections retain exact rational boundaries. Rounded `Math.PI`, intermediate area, displayed volume or quantity precision never determines the circular bag count.

`src/data/sand-reference.ts` generates the weight and coverage reference scenarios through the same Sand engine. Weight scenarios show 1 yd³ at hypothetical densities of 80, 100 and 120 lb/ft³. Coverage rows compare 1 yd³ with 1 US short ton at a hypothetical 100 lb/ft³ across entered depth examples. Every scenario can load its full inputs, state, packaging and density into the existing calculator; illustrative density is labeled in the result and clipboard. Static tables, captions, formulas, measurement instructions and FAQs remain readable without JavaScript. Narrow screens scroll only the table region; keyboard focus and 44 px controls are supported.

The sandbox guide distinguishes inside from outside dimensions, diameter from radius, intended fill depth from wall height, and non-overlapping usable area from obstructions. Material suitability, toy-model capacity and recommended fill depths are left to product instructions. Sandbox/play-sand searches are assigned to the existing Sand page, with no new synonym URL. Tests cover circular scaling and mixed units, inactive fields, mixed sections, π-sensitive volume/weight-bag boundaries, reference values and loading, example provenance, precision/copy/reset, search/FAQ, no-JavaScript content and Day/Night at seven widths.

## Gravel known weight and available-stock coverage

Gravel adds two tasks within its original page and calculator: known net weight to volume/quote, and available volume or weight to covered area. `src/lib/gravel-stock.ts` uses exact decimal fractions, explicit mass units and matching density to reverse weight into volume. Purchasing allowance and selected quote basis apply only to an order requirement. Coverage divides usable stock volume by entered depth, without adding purchase allowance or pricing. Its volume-only calculation can leave density blank.

New-task density, loose/compacted state and moisture are separate from the original dimensions form; the supplier density starts blank. Changing state, moisture or density units clears it. Hidden purchasing and original geometry inputs cannot contaminate stock coverage. The dimensions task keeps its original reference density, material choices, density-unit carry and procurement examples. Stock and original examples select their appropriate task; reset restores all fields. The calculator's copy button and gravel detail summary have a 44 px minimum touch target.

Four data-driven examples and dedicated stock guidance explain mass-unit differences, coverage and an illustrative material quote. All cases use the same engine for static and live results. Calculation rows and copied estimates retain raw quantities and units, state and density, allowance or depth, quote basis, and illustrative-value provenance. No stock inputs are persisted or sent to a backend. See `docs/gravel-stock-workflow.md` for ownership and implementation scope. Core and browser checks cover conversion, coverage, density validation, exact quote values, errors and under/overflow, inactive inputs, example loading, legacy restoration, precision/copy/reset, no-JavaScript, search and Day/Night at seven widths.

## Google Analytics 4

The shared Layout integrates the owner's public GA4 Measurement ID `G-WYD7CC2GRK` from `src/data/analytics.ts`. The async Google tag activates only on standard-port HTTPS production domains, excluding local development and Cloudflare previews. A single explicit page view is queued per document. Global defaults and event parameters omit URL query strings/fragments and limit referrers to their origins; query-string campaign parameters are not forwarded. The application does not add calculator inputs, results, copied contents or on-site search text to analytics events. Google Signals and advertising-personalization signals are disabled. Calculators work when the Google script is blocked.

The privacy policy documents GA4 cookies and usage information, excluded application data, and Google's privacy/opt-out information. No advertising integration is added. See `docs/analytics.md` for scope and verification. Analytics browser tests check 61 built routes, initialization and duplicate protection, host/protocol/port exclusions, URL/referrer defaults and blocked-tag behavior with all collection mocked. Actual Google-library payload and production collection acceptance are checked separately; viewing events inside GA4 requires the owner's account.

## Compound mass formats

Grams to pounds adds an optional whole-pounds-plus-remaining-ounces result; pounds to grams adds separate lb and oz inputs. Displayed ounce rounding carries 16 oz into the next pound, while Swap retains the unrounded mass. Lists and CSV remain independent single-unit records. The shared input guide adapts to grams or kilograms, and static compound-result examples use the same formatter as live results. See `docs/compound-mass-workflow.md` for keyword ownership, supported ranges and verification.

## Named running-distance references

Kilometers to miles includes named 5K, 10K, half-marathon and marathon references with proportional bars and input loading. Miles to kilometers compares rounded 13.1/26.2-mile labels with the standard distances, retaining full mile inputs for standard-distance buttons. References remain static while calculator precision and list text stay independent. World Athletics sources and the shared mile definition support the figures. See `docs/race-distance-workflow.md` for evidence, page ownership and checks.

## Height formats and loadable references

Both compound-height pages include loadable cases and height tables, a twelve-inch notation comparison, and original-versus-rounded measurement examples. Decimal-foot table values appear as whole feet plus remaining inches. Loading restores the page direction and retains precision; Swap retains the original height, while copy feedback ignores stale requests. Static guidance and NIST definition links remain readable without JavaScript. See `docs/height-reference-workflow.md` for scope and verification.

## Area records and final rounding

The two square-foot/square-meter pages compare different rectangles with equal areas at a shared diagram scale. Full source-area buttons and both reference tables load the existing calculator. A two-section example shows why rounding after adding original areas differs from adding rounded converted rows; lists remain independent records. The existing dimensions calculator keeps that task through an internal link. See `docs/area-record-workflow.md` for the data, page ownership and verification.

## kPa and psi pressure records

Both kPa/psi pages add list conversion, CSV, loadable cases and reference tables, plus guidance on Pa versus kPa and gauge/absolute/differential records. A shared proportional diagram illustrates ambient plus gauge pressure under an explicit standard-atmosphere assumption, including the original bar/psi pages. The main converter applies no atmospheric offset; CSV keeps units and leaves reference context with the user's records. See `docs/kpa-pressure-workflow.md` for scope, examples and checks.

## Inch dimensions and ounce records

Inches to mm adds loadable fraction/mixed-number references and a worked nominal-dimension/tolerance interval. Ounces to Grams distinguishes avoirdupois and troy mass from US/Imperial fluid-ounce volume, and links combined package labels to the existing pounds-and-ounces input. Both pages add decimal lists, CSV and loadable tables, preserving original values through display rounding. See `docs/inch-ounce-workflow.md` for data, supported inputs and checks.

## Centimeter lengths and total-ounce records

Inches to cm reuses the fractional-inch and tolerance guide with centimeter values and links to the millimeter counterpart. Grams to Ounces adds total-ounce mass references, a full-value versus whole-ounce rounding example and a link to the existing compound-pound result format. Both pages support numeric lists, CSV and loadable tables while retaining original measurements through display rounding. See `docs/reverse-record-workflow.md` for data, ownership and verification.

## Feet and meters with compound length formats

The existing Feet to Meters and Meters to Feet pages add separate feet/inches input and compound-foot results, with base-twelve rounding carry and full-value swaps. Lists/CSV remain independent single-unit decimal records. Research-backed guide examples, height references, FAQs and interactive tables stay on the original directional URLs. See `docs/feet-meter-workflow.md` for supported ranges, state transitions, source data and verification.

## Milliliters and fluid-ounce records

Both mL/US fluid-ounce pages add lists, explicit-unit CSV, loadable tables and original-versus-rounded label examples. Directional comparisons keep US and Imperial definitions separate and link volume records to the existing mass-ounce and gallon guides. Decimal-fraction arithmetic preserves volume definitions through the base-unit calculation, fixing a ten-place display tie for 1.5 US fl oz. See `docs/fluid-ounce-workflow.md` for scope, input rules and verification.

## Pounds-to-kilograms reference follow-up

Page-filtered GSC signals inform three additional loadable pound references and direct loading of the existing 10 lb 8 oz parcel case into separate fields. The original page retains its keyword ownership, while precision, list text and full-value swaps remain independent of the selected input format. See `docs/lbs-gsc-followup-workflow.md` for research limits, behavior and checks.

## Temperature records and offset comparisons

Fahrenheit to Celsius and both Celsius/Kelvin directions add lists, CSV and loadable references/cases. A shared guide distinguishes endpoint readings from changes and compares 273 K with 273.15 K or an original 298.15 K record with a rounded 298 K label. It uses the existing source-boundary validation and unrounded swaps. See `docs/temperature-record-workflow.md` for ownership, reference data, supported inputs and verification.

## Calculation links, social sharing and embedded tools

All 34 unit-conversion pages can copy a link to their original main input, units, precision and compound format, with optional system sharing and WhatsApp/Facebook/X links. Normal pages include a brand image for Open Graph and X Cards. The cm-to-inches, lbs-to-kg and Fahrenheit-to-Celsius tools also offer responsive iframe code. Their three dedicated embed views are excluded from the sitemap, use noindex and the full-tool canonical, and omit GA4. There are still 60 canonical content pages and 49 tools; static output adds three embed documents beside the custom 404. See `docs/calculation-sharing-workflow.md` for the payload contract, privacy, controls and checks.

## Fractional inch workflows

The existing mm to inches and inches to mm pages support ruler fractions and direct fractional measurements. See [the inch format workflow](docs/inch-format-workflow.md) for grammar, rounding/error definitions, list isolation, swap/share behavior and verification.

## Kilograms to pounds and ounces

The existing kg to lbs page offers Decimal pounds and Pounds + ounces results. A source-aware guide provides loadable kilogram examples and a two-decimal carry comparison; swaps and sharing retain the original mass, while lists/CSV remain decimal records. See [the kilogram compound workflow](docs/kg-compound-workflow.md).

## Labelled pound records

The full lbs to kg page can load a labelled record such as `7 lb 13 oz` into its existing two input fields. Validation completes before changing the calculation, precision/list text stay in place, and sharing uses the original numeric parts. Compact embeds keep their existing controls. See [the pound record workflow](docs/pound-record-workflow.md).
