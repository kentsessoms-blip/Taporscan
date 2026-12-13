# Tap or Scan requirements

## Public directory

- White mode by default with an optional dark mode toggle that persists across visits.
- Responsive layouts for desktop, tablet, and mobile, including a mobile menu and profile action bar.
- Brand is "Tap or Scan" with no domain extension. The signal-arc mark and wordmark are used in the header, footer, favicon, and OG image.
- Homepage: AI search, category grid, featured businesses, city grid, trust explanation, latest reviews, business-owner CTA, and merchandise promotion.
- Search results: keyword search, city, category, ZIP-code, minimum rating, and verified-only filters; sort by relevance/rating/reviews; browser voice search; and empty states.
- Business profile: cover, logo, name, category, city, rating, review count, verified badge, open status, phone, website, directions, share, save, services, hours, photos, reviews, business responses, TapScore, verification evidence, and "claim this business" for unclaimed profiles.
- Reviews: star rating, title, body, job type, photos, visit date, verified-visit marker, helpful votes, report action, and owner response. One review per logged-in user per business.
- City pages, category pages, and their index pages are server-rendered with unique copy, stats, and internal links.
- Digital card page: public vCard with photo, title, contact details, social links, save-contact download, review link, and QR code.
- Scan tag route `/s/[code]` resolves to a profile, review form, or digital card and records a scan.
- Review headquarters on every profile/card: write a first-party review, copy it once, open Google/Facebook/Yelp/Bing/Yahoo/Tripadvisor/Trustpilot, use Web Share/Facebook/X share links, and track outbound review-platform clicks.
- Public `/reviews` hub with latest reviews, rating distribution, platform strip, and a review CTA.
- Free `/scan` visibility scanner: website crawl (HTTPS, SEO, mobile, phone, address, LocalBusiness schema, canonical), internal profile discovery, optional live Google Places/Yelp checks, linked-platform signals, prioritized recommendations, and shareable saved reports.

## Business owner

- Free registration creates a user account; onboarding creates a draft business that the owner can complete and publish.
- Dashboard overview: profile views, rating, review count, TapScore, verification status, response rate, recent reviews, and quick actions.
- Profile editor: identity, category, city, address, contact, description, hours, services, social links, directory links, logo, cover, gallery.
- Reviews inbox: read, reply, edit reply, use AI reply drafting, see response-time metrics, filter reviews, paginate the list, and open a review-request kit with copyable invitation text and QR-studio link.
- Cross-platform reputation summary: owner-supplied platform ratings/counts, combined rating, review-hub click counts, and links to update review links.
- Visibility history: signed-in scans are matched to the selected business by website hostname or name; the private dashboard shows latest score, change, best score, 30-day scan count, a 12-scan trend chart, saved reports, and prefilled rescan links. Public scans run while signed out are not attached to an account.
- Verification: submit identity, license, insurance, and address evidence; see status and expiry.
- TapScore: score ring, component breakdown, and specific improvement actions.
- AI tools: generate a promotional post, review reply draft, SEO description, and social caption.
- Digital card: edit card fields, preview, download QR, and copy the scan URL.
- Tags: create QR/NFC tags, choose destination, download QR, see scan counts.
- Ads: create a campaign with headline, body, budget, dates, and see impressions, clicks, CTR, and spend.
- Billing: current plan, upgrade to Pro or Business through Stripe Checkout, manage subscription.
- Orders: merchandise order history.

## Administrator

- Admin dashboard: counts, pending verifications, recent reviews, revenue, and recent orders.
- Businesses: search, filter by status, feature/unfeature, verify/unverify, suspend/reactivate.
- Verifications: approve or reject with notes; approval updates the business trust record.
- Reviews: publish, hide, remove, and resolve reports.
- Users: search, change role, suspend.
- Categories and cities: create, edit, delete when unused.
- Ads and orders: inspect campaigns and fulfillment.
- Settings: site name, tagline, support email, AI model, Stripe mode, and feature flags.

## Commerce and integrations

- Merchandise store with product grid, product detail, variant selection, cart, and Stripe Checkout.
- Subscription plans currently displayed: Free, Business Pro ($9.99/month), AI Visibility & Reputation ($39.99/month). Prices come from environment variables or default Stripe price IDs. A future four-tier audit proposal (Free, Promote $19.99, AI Marketing $49.99, Business Elite $99.99) is documented but not implemented because it requires new plan enum values and Stripe price IDs.
- Advertising: self-serve campaign creation and a payment step.
- Stripe webhooks handle checkout completion, subscription updates, and cancellation idempotently. A mock mode lets the app demo checkout without keys.
- AI search uses an OpenAI-compatible endpoint when configured and falls back to deterministic keyword search. Results include an answer, recommended businesses with reasons, follow-up suggestions, and optional cited live web sources (Brave/Serper/Tavily). Without a provider key, the UI explicitly says live web search is not connected.
- External links: website, social profiles, Google/Yelp/Facebook/Bing/Yahoo/Tripadvisor/Trustpilot directory links, each shown as a link with the platform name and an optional direct review URL. No third-party review text is copied.
- Visibility scanner: Google/Yelp live checks require `GOOGLE_PLACES_API_KEY`/`YELP_API_KEY`; without them the report says "API not connected." Other platforms are "Linked" only when found on the website/profile, otherwise "Check required." No listing is marked verified without a connected source.
- Review publishing boundary: Tap or Scan does not auto-post reviews to external platforms. The reviewer copies their review and posts through the platform's own authorized account. External ratings/counts in the dashboard are owner-supplied metadata unless a supported platform connection is added.

## Non-goals for this version

- Native iOS/Android apps. The web app is responsive and installable-looking, but no native binary is produced.
- Real NFC tag programming. The dashboard generates the URL and QR that the owner writes to an NFC tag.
- Automated state license-board lookups. Verification is a document-and-admin workflow with fields ready for an API integration.
- Transactional email delivery. Password reset and notifications are represented in the data model and UI but require an SMTP provider to send.
- Real-time chat or booking calendars. "Request a quote" and contact links are used instead.
- Automated external review publishing or scraping. These require each platform's authorization and API/policy compliance.
- Live competitor intelligence, social scheduling, email/SMS review invitations, and nationwide listing coverage. The current release has the review-request kit and scanner foundation, but not those integrations.

## Seed accounts

- Admin: `admin@taporscan.app` / `Admin123!`
- Business owner: `owner@sunridgesolar.com` / `Owner123!`
- Customer: `demo@taporscan.app` / `Demo123!`

## Acceptance checks

- `pnpm build` succeeds with no type errors.
- `pnpm db:migrate` and `pnpm db:seed` run cleanly against MySQL.
- Public pages render meaningful HTML with metadata and return 404 for missing slugs.
- Login, review submission, owner reply, verification approval, AI search fallback, tag redirect, and mock checkout work end to end.
- Docker Compose starts MySQL and the app, runs migrations, seeds on first boot, and serves the health endpoint.
- `pnpm test` covers the TapScore formula and search-intent inference; `pnpm typecheck` passes.
- README documents local setup, VPS deployment, HTTPS, Stripe, AI, visibility scanner integrations, uploads, backups, and troubleshooting.
