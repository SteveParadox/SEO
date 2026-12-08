# Content audit and original experiments — 2026-12-08

Baseline commit: dac13bcd7c11f8c359aca61d8c82588e0dd73a83. Inventory: `docs/content-audit-2026-12-08.json`.

## Scope and findings
Static source inventory across 409 catalog/guide records (119 tools, 142 prompts, 48 updates, 44 collections, 26 comparisons, 26 best lists, 4 guides). Baseline: 119 tools have legacy ratings/popularity, 115 lack official URLs; 36 updates lack linked sources and recorded event/publication dates. No exact normalized duplicate prompt bodies or summaries were identified by the literal-record inventory. This is not a semantic duplicate review, live crawl, complete factual audit or Google indexing report.

## Changes
- Rewrote six historical update records with primary documentation and practical evaluation procedures; removed unsupported cross-model, engagement, SEO and agent debugging statistics. Retained IDs and paths, updated editorial revision dates without inventing announcement or publication dates.
- Conservatively withheld the remaining 30 unsourced historical update bodies from the public catalog. Existing URLs and references remain, with a noindex,follow archive page, no article schema, and exclusion from the sitemap. The original records remain in source control for individual review and restoration. This is a deliberate review policy, not a claim that all 30 are false; some previously indexed URLs may drop out of Google. Restore only after verifying primary evidence and updating content. No other bulk noindex changes.
- Added missing official product URLs for linear, jira, asana, obs, streamlabs, plane, vscode-copilot, jetbrains-ai based on provider websites/documentation. Remaining tool links and all historical pricing, ratings, product details, comparisons and prompt effectiveness still need individual verification.
- Added Xavkit Labs, two reproducible synthetic experiments with raw results and interactive tools. No external model calls, measured commercial model claims, fabricated performance figures or paid dependencies. Re-run `npm run labs`; test against committed results. The exact phrase baseline is a deliberately difficult rewording fixture; results do not generalize.
- Sitemap, guide hub and footer link the experiments. Preview metadata noindex.

## Review gate
Run npm ci, npm test, npm run audit:quality, npm run validate-seo, npm run validate-data, npm run typecheck, and NEXT_PUBLIC_SITE_URL=https://xavkit.com npm run build followed by validate-seo:built. Check live routes and browser interactions before merging. Keep AdSense off until approval and actual consent setup. Search Console URL exports remain necessary to diagnose the 32 crawled-but-not-indexed URLs and 4 404s. No claim of approval.

## Executed verification
Node.js 22.16.0: all four isolated Labs regression tests passed, including exhaustive small-fixture coverage and token-boundary behavior. The generated raw result file matched the staged Git blob exactly. Full repository build, lint, typecheck, editorial archive integration tests and browser tests remain unverified locally (repository checkout unavailable in this environment).

## Follow-up review
Archive records remain addressable but are excluded from public discovery, related updates, search, home feed, collection picks and tag counts. Empty collections are noindex and omitted from the sitemap. Existing saved-item identity is retained. Preview-only noindex for Labs is recognized by the built SEO validator; production still requires indexable Lab pages. Invalid/duplicate retrieval inputs fail explicitly; positive/negative controls are separate from the original fixture. The original results are unchanged. New tests require execution; no full CI success claimed.

Follow-up verification: all six Labs regression cases passed against the exact staged JavaScript source in a V8 assertion harness, with the committed raw results matching exactly. This was not an execution of the Node test runner. Archive integration tests, full lint/typecheck/build and browser behavior remain unverified. The previous quality check failed; its detailed steps were unavailable. Do not infer CI success from the isolated results.
