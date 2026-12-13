# Tap or Scan requirements

## Public directory

- White mode by default with an optional dark mode toggle that persists across visits.
- Responsive layouts for desktop, tablet, and mobile, including a mobile menu and profile action bar.
- Brand is "Tap or Scan" with no domain extension. The signal-arc mark and wordmark are used in the header, footer, favicon, and OG image.
- Homepage: AI search, category grid, featured businesses, city grid, trust explanation, latest reviews, business-owner CTA, and merchandise promotion.
- Search results: keyword search, city and category filters, minimum rating, verified-only filter, sort by relevance/rating/reviews, and empty states.
- Business profile: cover, logo, name, category, city, rating, review count, verified badge, open status, phone, website, directions, share, save, services, hours, photos, reviews, business responses, TapScore, verification evidence, and "claim this business" for unclaimed profiles.
- Reviews: star rating, title, body, job type, photos, visit date, verified-visit marker, helpful votes, report action, and owner response. One review per logged-in user per business.
- City pages, category pages, and their index pages are server-rendered with unique copy, stats, and internal links.
- Digital card page: public vCard with photo, title, contact details, social links, save-contact download, review link, and QR code.
- Scan tag route `/s/[code]` resolves to a profile, review form, or digital card and records a scan.

## Business owner

- Free registration creates a user account; onboarding creates a draft business that the owner can complete and publish.
- Dashboard overview: profile views, rating, review count, TapScore, verification status, response rate, recent reviews, and quick actions.
- Profile editor: identity, category, city, address, contact, description, hours, services, social links, directory links, logo, cover, gallery.
- Reviews inbox: read, reply, edit reply, and see response-time metrics.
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
- Subscription plans: Free, Pro ($79/month), Business ($199/month). Prices come from environment variables or default Stripe price IDs.
- Advertising: self-serve campaign creation and a payment step.
- Stripe webhooks handle checkout completion, subscription updates, and cancellation idempotently. A mock mode lets the app demo checkout without keys.
- AI search uses an OpenAI-compatible endpoint when configured and falls back to deterministic keyword search. Results include an answer, recommended businesses with reasons, and follow-up suggestions.
- External links: website, social profiles, Google/Yelp/Facebook/Bing directory links, each shown as a link with the platform name. No third-party review text is copied.

## Non-goals for this version

- Native iOS/Android apps. The web app is responsive and installable-looking, but no native binary is produced.
- Real NFC tag programming. The dashboard generates the URL and QR that the owner writes to an NFC tag.
- Automated state license-board lookups. Verification is a document-and-admin workflow with fields ready for an API integration.
- Transactional email delivery. Password reset and notifications are represented in the data model and UI but require an SMTP provider to send.
- Real-time chat or booking calendars. "Request a quote" and contact links are used instead.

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
- `pnpm test` covers the TapScore formula, and `pnpm typecheck` passes.
- README documents local setup, VPS deployment, HTTPS, Stripe, AI, uploads, backups, and troubleshooting.
