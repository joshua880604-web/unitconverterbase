# Named running distances and rounded mile labels

The owner supplied SEMrush US research exported December 7, 2026. The question overview estimates `how many miles is a 5k` at 135,000 monthly searches and `how many miles is a half marathon` at 14,800; the broad-match export includes `13.1 miles to km` at 1,600 and `26.2 miles to km` at 2,900. Estimates are not website traffic predictions and are not added together. SERP features include direct/AI answers, so this round emphasizes useful named references and correct inputs rather than creating extra numeric URLs.

`/length/km-to-miles/` adds named 5K, 10K, half-marathon and marathon cards with full-value input loading. Relative bars share a common maximum of 42.195 km; their underlying figures remain readable without graphics or JavaScript. The mile references are fixed at six decimal places. Loading restores the page's kilometer-to-mile pair and retains precision and list text. Existing practical cases remain for route and road-distance use.

`/length/miles-to-km/` adds independent comparisons of 13.1 and 26.2 miles with standard event distances. The entered labels remain exactly 21.0824064 km and 42.1648128 km, respectively. Shortfalls are 15.0936 m and 30.1872 m, computed with the existing exact-decimal fraction helpers and shared mile definition. Buttons load either the rounded mile number or the full calculated mile value corresponding to the standard event. They do not load the rounded six-place reference text. Calculator selections do not mutate the static comparisons, and choosing a lower display precision does not replace an input.

On December 7, 2026, public HTTPS retrieval verified World Athletics' Book of Rules and its English Competition/Technical Rules PDF. The Road Races section lists 5 km, 10 km and the 42.195 km marathon among standard distances. The official half-marathon discipline page explicitly gives 21.0975 km. References are linked in both components:

- https://worldathletics.org/about-iaaf/documents/book-of-rules
- https://worldathletics.org/disciplines/road-running/half-marathon

Conversion uses the existing international statute mile, exactly 1.609344 km; the shared conversion engine is unchanged. The components do not calculate pace, time or routes, or treat a GPS reading as an official course measurement. Opposite directions and related questions retain distinct owners on the original two URLs. Page titles/canonicals and route count stay; descriptions and specific FAQs reflect the new content.

Core tests check independent mile answers, exact shortfalls, full-value reverse conversion and keyword ownership. `tests/race-distance.site.test.ts` covers load buttons after unit changes and swaps, current precision, list preservation, CSV and copy, fixed proportions/comparisons, source links, FAQ/search/SEO, disabled-script references, 44 px controls and Day/Night at seven widths. Global site and existing distance/list/swap regression checks cover published routes and converter state.
