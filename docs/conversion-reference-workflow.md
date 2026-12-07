# Conversion reference tables

The December 7, 2026 Search Console export covers December 1–4. Numeric queries include 4, 10, 12, 30, 40 and 150 pounds to kilograms, and 4, 6, 12 and 40 kilograms to pounds. Its query and page sheets are separate aggregates: they do not establish which page ranked for each query or prove cannibalization.

These numeric needs stay on the existing directional URLs. Missing values were added to their existing reference tables, generated at build time by the conversion engine. The square-feet-to-square-meters page keeps its existing area reference values and receives the same loading interaction; there is no evidence here to justify additional numeric area rows.

`ToolContent.interactiveTable` enables loading on those three pages. A table source-value button restores the page's original units, switches pounds input to decimal mode, clears stale swap/error state, preserves display precision, and focuses the calculator input. It does not replace list input. Copying continues through the calculator's existing result button.

The table remains a fixed reference at six decimal places, independently of calculator selections. This distinction is explained beside the table. Values remain visible in static HTML; buttons stay disabled without JavaScript. Existing keyword assignment derives numeric phrases from the tool's data, keeping one URL per directional intent. No routes, titles or canonical URLs are changed.

`tests/conversion-reference.site.test.ts` checks independent reference answers, keyboard loading after unit swaps and invalid compound input, precision, clipboard output, list preservation, repeated swaps, local execution, disabled-script fallback, touch targets and Day/Night layouts. Existing engine/content and full-site checks cover accuracy, keyword ownership and all published pages.
