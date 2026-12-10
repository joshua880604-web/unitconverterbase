# Limited GA4 calculator actions

The existing production GA4 stream remains G-WYD7CC2GRK. The integration adds
four fixed events alongside the existing sanitized page view:

| Event | Recorded condition |
| --- | --- |
| `tool_use` | Once per document, after a trusted user edit, unit/format selection or example load produces an enabled valid main or list result. |
| `result_copy` | Current, successful clipboard write of a main result or list CSV. |
| `csv_download` | A valid list's Blob link is created and its download is initiated. This does not prove that a file was saved. |
| `share_link_copy` | Current, successful clipboard write of the calculation link. Embed-code copies, native sharing and social links do not emit this event. |

Each custom event has exactly one application parameter, `tool_id`. The action
is the event name. IDs are rendered by the server from the existing route
registry: tool slugs, `unit-converter` for the homepage, and `length-converter`
etc. for the six category calculators. The browser does not derive an ID from
input, search text, query strings, fragments, copied text or selected units.
There are 56 calculator entry pages (49 tools, homepage and six categories).
Non-calculator pages have page views only.

Calculator `page_view` events also carry the same fixed `tool_id`, so an
event-scoped Tool dimension can place page-view and action counts on the same
tool row. Non-calculator page views omit it. It is an event parameter rather
than a global default or user property, preventing an ID from leaking into
other pages. This starts with the December 10 reporting update; earlier page
views did not have the identifier and must not be treated as zero traffic.
An action-count/page-view ratio is not a user conversion rate or a required
funnel: repeated copy/download actions can exceed page views.

Calculation clients mark a local revision on each update. Capture/bubble event
observation checks that a trusted interaction actually caused a valid update,
so an invalid list or rejected record cannot count its unchanged valid default
result. Initial calculations, synthetic events and automatic share restoration
are excluded. Reset, focus and page-navigation controls are not calculation-use triggers.
After the first valid use, later edits do not add `tool_use` events. Copying a
default result can record `result_copy` without `tool_use`; these are separate
signals, not a mandatory funnel. No event alone establishes a unique user or
all successful uses: readers of default results and blocked analytics may be
absent from the action data.

Clipboard instrumentation runs after the existing latest-request and revision
guards, so failures and obsolete resolutions do not report success. CSV events
run after the existing download initiation step. Analytics errors are caught
and must not change results, clipboard feedback, exports or sharing behavior.
The only local analytics bookkeeping is counters/flags in page memory, not a
history of measurements.

The production-host/HTTPS/standard-port restrictions, one-loader guard,
sanitized page location/referrer, disabled Google Signals and advertising
personalization settings remain. Local development, Cloudflare preview URLs,
nonstandard ports and the three embeds do not load/send the integration.
Privacy disclosure is effective December 10, 2026.

## Validation

Run `npm test` and `npm run build`, then `tests/analytics.site.test.ts` and
`tests/tool-analytics.site.test.ts` using tsx. The latter covers every calculator
route, valid-use deduplication, invalid lists/records, synthetic/restored states,
clipboard rejection/staleness, CSV start/failure, sharing-link versus embed-code
copying, strict payloads, excluded hosts/embeds, blocked/throwing analytics and
mobile touch. All external requests are intercepted; no test actions reach GA4.
Run the full existing browser suite because shared calculation clients changed.

## Viewing the data in GA4

Real production user actions are needed before these events appear. Use the
Events report for the four names. If per-tool reporting is needed, create an
event-scoped custom dimension with event parameter `tool_id` (for example,
name it Tool). Custom dimensions are configured in GA4, not by this repository.
The owner confirmed the Tool / event / tool_id definition with a GA4 settings
screenshot on December 10, 2026; that confirms the definition, not event ingestion.
Availability and processing delays depend on GA4 and browser privacy controls.
Do not mark every edit or page load as a key event. Search impressions and CTR
continue to come from Search Console; these actions describe on-site use.
