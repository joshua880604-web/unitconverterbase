# Homepage and conversion entry copy

The homepage owns the broad unit-converter intent. Its H1 names the tool,
while the existing brand slogan stays visible above it. The title names the
converter and representative categories; the description explains the actual
unit selection, decimal-place and copy controls. This does not establish which
URL Google displays for any particular query.

The existing `/weight/lbs-to-kg/` and `/length/miles-to-km/` pages retain their
URLs, canonical targets, conversion definitions, calculators and FAQ content.
Their visible summaries state the exact forward conversion factor. The mile
page names kilometers in the title and H1 while keeping `miles to km` as its
primary keyword. Descriptions include existing mixed-unit or list/CSV
capabilities instead of introducing new claims or duplicate FAQ sections.

The pound quick inputs now include 8 and 10 lb alongside 12, 50, 100 and 150.
The 200 lb value remains in the reference table and can still be typed. The mile
quick inputs include 6 miles; 5 miles remains in its table, and a 6-mile row uses
the same conversion engine as the rest of the table. Every value stays on the
original directional tool page. The change does not add indexed URLs.

Verify with `npm test` and `npm run build`, then the existing site, theme,
search-keyboard, lbs-layout, pounds-ounces, compound-mass, distance-conversion,
race-distance, list-download, calculation-share and mobile-controls browser
checks against the built site. Inspect the homepage and both conversion pages
in Day and Night at mobile and desktop widths, including titles, descriptions,
H1, canonical, social metadata, quick inputs and reference rows.

For follow-up, record the release date and wait for a complete post-release
Search Console window. Use the same country, device, path and date length for
comparisons, and inspect the actual query/URL association when needed. Google
may rewrite titles or snippets; this copy update alone does not prove a CTR or
ranking improvement.
