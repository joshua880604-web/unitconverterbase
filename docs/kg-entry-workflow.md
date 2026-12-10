# Kilograms to pounds entry and measurement records

The existing kg-to-lbs page states the approximate pounds-per-kilogram value in
its summary and description. The title and H1 name kilograms to pounds, while
both decimal pounds and the existing pounds-plus-ounces result remain on the
same URL. The underlying definition is still exactly 0.45359237 kg per pound;
the displayed reciprocal uses an approximate sign.

The first-screen summary gives a concise format example above the calculator:
2.5 lb = 2 lb 8 oz. The existing measurement guide continues to explain the
base of 16, and the result guide retains its ounce-carry example and full-value
swap/share behavior. Lists and CSV continue to use a single-unit decimal result.
No extra FAQ or calculation mode was added.

The existing 23 kg bag case now compares a hypothetical stated 50 lb limit with
its exact equivalent, 22.6796185 kg. The 80 kg record explains which output
format to use for one-field and separate-field forms. A third case converts a
12 kg packed parcel and distinguishes packed mass from net contents and any
separate carrier billing or dimensional-weight calculation. Case loaders use
the existing handler and retain the user's precision and list text.

Verify with npm test and npm run build, then the existing site, kg-compound,
compound-mass, pounds-ounces, conversion-list, conversion-swap, list-download,
calculation-share, theme, search-keyboard and mobile-controls browser checks.
Inspect the summary, metadata, both result formats, packed-parcel case, decimal
precision, unchanged list text, mobile themes and static no-JavaScript content.
Search-result or CTR changes require later observation of complete GSC windows.
