# Xavkit

A content-driven Next.js website for browsing and comparing AI tools, prompt templates, model updates, curated collections, and decision guides.

## Stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn-style UI components, and Vercel Analytics.

## Local setup

1. Install the Node.js version supported by Next.js 16 (Node 20.9 or later is required).
2. Run `npm ci`.
3. Copy `.env.example` to `.env.local` and replace its sample `NEXT_PUBLIC_SITE_URL` with your actual canonical origin.
4. Run `npm run dev` and visit `http://localhost:3000`.

## Validation

- `npm run lint` checks ESLint.
- `npx tsc --noEmit` checks TypeScript.
- `npm run validate-data` checks content relationships and required fields.
- `npm run validate-seo` runs the existing SEO source checks.
- `npm run build` runs validation and builds Next.js.

Before deploying, use [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md). Production builds require `NEXT_PUBLIC_SITE_URL` set to the canonical HTTPS origin.

## Content

Search-demand-driven how-to guides live in `lib/content/search-demand-guides.ts` and render at `/guides` and `/guides/[slug]`. Each article has a distinct task, dated editorial review, answer-first steps, primary references, and links to existing content. The opportunity backlog and its evidence limits are in `research/search-demand/2026-11-07/`.


Content currently lives under `lib/content/`; the central `lib/data.ts` provides typed access to tools, prompts, updates, collections, comparisons, and best pages. Preserve published slugs and IDs when editing existing entries. The `app/` directory owns routes and SEO metadata.

Updates should include publisher announcements or other primary sources and precise event dates where possible. An editorial update date must represent a meaningful revision rather than an automated crawl.

## Product limitations

The site has historically used browser storage for saves, recent items, and engagement signals. Trending scores derived from browser storage are **device-specific**, not global metrics. A previous newsletter UI stored contact details locally without registering an actual mailing-list subscription; the interface has been changed to avoid implying email delivery.

## Organic growth measurement and indexing

1. Verify the production domain in **Google Search Console** (DNS verification is preferred), or set `GOOGLE_SITE_VERIFICATION` to the HTML-tag verification token in Vercel, then redeploy.
2. Submit `https://xavkit.com/sitemap.xml` in Search Console. Test a few representative URLs with URL Inspection and ensure the canonical URL and robots directives are correct.
3. Use Vercel Analytics to measure visitors and referral channels. To prioritize SEO work, also inspect Google Search Console's page and query reports; use actual clicks, impressions, CTR, and indexing status rather than guessed keyword volumes.
4. Run the existing quality gates (`npm run lint`, `npm run typecheck`, `npm run validate-data`, `npm run validate-seo`, `npm test`, `npm run build`) before deployment. Verify the deployed `/prompts`, `/prompts/topics`, `/robots.txt` and `/sitemap.xml` endpoints after deployment.
5. For each monthly content review, prioritize refreshing useful pages with existing impressions, then publish original, sourced comparisons and examples where people have unmet questions. Do not mass-generate near-duplicate pages or manufacture backlinks.

Growth depends on real users and search demand; this implementation does not guarantee rankings or traffic.

## Deployment

The intended deployment target is Vercel. Verify `/robots.txt`, `/sitemap.xml`, canonical tags, redirects, content links, and representative detail pages on the deployed host.

## Ownership and licensing

The GitHub repository is publicly visible, but this does not by itself grant permission to reuse its source code. No license is declared; do not assume an open-source license without the owner's explicit decision.

## Content discovery

Run `npm run discover-content` to read stable releases from selected official GitHub repositories into `content-review/github-releases.json`. Only candidate metadata and publisher URLs are recorded. The scheduled review workflow can open a draft content-candidate pull request once merged into the default branch; it **never publishes articles automatically**. The repository's Actions settings must allow pull-request creation for this workflow to work.

## Cost calculators and partnerships

The directory at `/calculators` links to seven pre-rendered calculators and the local token counter at `/labs/llm-cost-calculator`. The counter loads its o200k_base tokenizer on demand. Only the count goes into a comparison link. The other calculators can share numeric inputs in the URL fragment and download the estimate as CSV.

### Reviewing prices

Run `npm run check:pricing` or `npm run check:pricing -- --json` from the repository root. The checker compares the published sources with the five sets of provider presets. The production budget calculator reuses the video presets. Storage fees and custom plan prices come from visitors. The checker exits with 0 for a match, 1 for changed prices or a review due after 30 days, or 2 for an incomplete check. A fetch error, ambiguous quote or localized offer calls for a manual review. Check geography, units, model variant, introductory offers and payment interval before accepting a change.

Keep `lib/calculators/video.ts`, `compute.ts`, `subscriptions.ts`, examples and tests consistent. Update `pricingReviewDate` in `links.ts` after a complete price review. A new review date invalidates older estimate links to keep them from mixing inputs and prices. Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` and `npm run validate-seo:built` with the production canonical origin before release.

### Referrals

Only use a parameter issued to Xavkit for the precise destination and channel. Set `NEXT_PUBLIC_XAVKIT_REFERRALS` to a JSON object mapping a provider hostname without www to its public parameter, then rebuild. An illustrative value is `{"example.com":"ref=example"}`. A value of false disables attribution for that host. Avoid secrets. Prices, rankings and source citations remain independent of these links.

For Higgsfield, set `NEXT_PUBLIC_HIGGSFIELD_HOMEPAGE` to the exact primary link assigned through the [partner dashboard](https://higgsfield.ai/affiliate). The calculator retains the direct pricing button and displays a separate disclosed referral. Unrecognized formats stay hidden. The generic parameter map excludes Higgsfield and ElevenLabs. ElevenLabs requires personal enrollment, its issued URL and program-specific disclosures before activation. Unverified legacy tags have been removed.

### Sponsorships and payments

Set `NEXT_PUBLIC_XAVKIT_CONTACT_EMAIL` to a verified public business inbox and rebuild. Otherwise `/contact` prepares a public GitHub request and asks for a company contact page. Discuss dates and budgets privately. Agree on the placement, exact dates, price and currency before requesting payment.

For a confirmed booking set the server variable `XAVKIT_BOOKINGS_JSON` to an array. Each entry has a unique, unpredictable `reference` (32 to 64 letters, numbers, hyphens or underscores), an `expires` date (YYYY-MM-DD, inclusive UTC), and a `paystackUrl` for an owner-created fixed-amount page under https://paystack.com/pay/. Never commit real values. Supply the reference to the customer privately. The form at `/contact#booking` appears only with an active booking at build time. Its server action verifies the reference and expiry before redirecting. Confirm the payment in the merchant dashboard, deactivate the payment link and remove its booking. A redirect cannot confirm payment.

For a paid, approved placement set `XAVKIT_SPONSORS_JSON` to an array with these fields per entry. Only include material approved for public display, including future campaigns. Rebuild after changing settings.

| Field | Meaning |
| --- | --- |
| slug | Calculator slug from `lib/calculators/links.ts` |
| name, copy | Sponsor name up to 60 characters and message up to 140 characters |
| host, url | Exact hostname and public HTTPS destination on that host |
| start, end | Inclusive UTC dates in YYYY-MM-DD format |

The page shows one labelled sponsor below the result during the agreed dates. If dates overlap, conflicting placements stay hidden. Submissions never change editorial rankings or calculation results.

### Reporting

Check the Vercel Web Analytics configuration and [custom event availability](https://vercel.com/docs/analytics/custom-events). Events include `api_preview_open`, `token_count`, `token_cost_comparison`, `calculator_edit`, `calculator_export`, `calculator_copy`, `calculator_provider`, `tool_outbound_click`, `affiliate_visit`, `sponsor_click` and the two enquiry link events. No pasted text or custom rates are included. Count sales from provider reports and payments from actual receipts. Treat an unconnected source as unknown. Use Search Console URL Inspection for indexing and compare finalized search data across equal periods.
