# Mobile calculator controls

At viewport widths up to 600px, buttons and selects inside `.converter` have a
minimum 44 × 44 CSS pixel target. This covers the homepage calculator and all
49 tool calculators, including copy, swap, precision, unit menus and section
actions. Existing larger controls retain their size. Desktop rules remain in
place above the breakpoint.

Copy labels can wrap; footer labels can wrap around their menus on narrow
screens. Category tabs retain their intentional horizontal scrolling. These
rules affect presentation only; clipboard behavior and calculations use the
existing handlers. This is a calculator control improvement, not a claim that
every site link or collapsed helper control has been audited for accessibility.

Run `npm run build`, serve the built site with `npm run preview`, then run
`node --import tsx tests/mobile-controls.site.test.ts`. The check covers the
homepage and all 49 tool pages at 320px in both themes, representative pages
at 280, 375, 600, 601, 768, 1024 and 1440px, plus touch copy/swap/add/reset
and precision selection. It rejects undersized visible calculator buttons and
menus and viewport overflow, while allowing category tabs to scroll internally.
