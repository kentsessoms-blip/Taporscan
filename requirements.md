# TapOrScan requirements

## Brand and product direction

TapOrScan is a premium, self-hostable AI business directory, review headquarters, reputation-management platform, link hub, and marketing product. The public brand is **TapOrScan** with no domain extension. The main slogan is **All Your Business Reviews. One Powerful Platform.** and the secondary line is **Get Found. Get Reviewed. Get Customers.**

The visual system is white by default with royal-blue accents, a premium responsive layout, a large AI business search on the homepage, and an optional dark mode. Free registration is prominent.

The physical illuminated acrylic NFC + QR review stand is a first-class product, not a decorative graphic. It is **$79**, appears on the homepage, and connects a tap or scan to the business's Review HQ. The public storefront, cart, product pages, and merchandise checkout are intentionally removed; the stand is available by inquiry through the contact page.

## Pricing

| Plan | Price | Notes |
| --- | --- | --- |
| Free business listing | $0 | Public |
| Business Pro | $39.99/month | No setup fee; cancel anytime |
| Enterprise (legacy) | $99.99/month | Retained for existing customers; not promoted |

Optional advertising is a one-time purchase. The physical review stand is available by direct inquiry. Production billing requires live Stripe keys and price IDs. Mock checkout is allowed only with explicit `STRIPE_MOCK=true`.

## Public directory

- White mode by default with an optional persistent dark-mode toggle.
- Responsive desktop, tablet, and mobile layouts, including mobile navigation and a compact search/header experience.
- Premium homepage with AI search, category grid, featured businesses, city grid, trust explanation, latest reviews, business-owner CTA, digital-card/QR feature section, and the $79 review-stand feature section.
- Search supports keyword, searchable city selection, category, country, ZIP/postal code, minimum rating, and verified-only filters; sorting by relevance/rating/reviews; browser voice search; empty states. Country/region labels and international addresses remain readable on profiles, directions, cards, vCards, comparisons and the review hub.
- Business profile includes cover, logo, name, category, city, rating, review count, verified badge, open status, phone, website, directions, share, save, services, hours, photos, reviews, owner responses, TapScore, verification evidence, claim-business CTA, active coupons, lead form, location siblings, and demo-listing label when applicable.
- Reviews include star rating, title, body, job type, photos, visit date, verified-visit marker, helpful votes, report action, and owner response. One review per logged-in user per business.
- City, category, and index pages are server-rendered with unique copy, stats, and internal links.
- City records include country, country code, ZIP/postal code, latitude, and longitude so administrators can publish nationwide and international pages.
- The shared category icon allowlist supports 35 verified Lucide symbols, including 20 additional travel, rental, retail, home, healthcare, and trade icons. Existing category assignments remain unchanged; unsupported names continue to use the Building2 fallback.
- `docs/category-icon-mapping.json` is a review configuration only: it does not create categories. The mapping covers the 12 seeded categories plus 20 proposed additions. The separate reviewed 502-city discovery catalog is implemented and imported by the protected city importer.
- A business that registers in an unlisted city creates a normalized `PENDING` city request, reuses an exact existing city instead of creating a duplicate, and links the business to it. Pending cities are absent from public city pages, the city index, search, and the sitemap until approved.
- Approving a city publishes its public page, city index entry, search eligibility, and sitemap URL automatically. Rejection keeps it hidden; reopening restores pending review.
- Digital card page includes public vCard with photo, title, contact details, social links, save-contact download, review link, and QR code.
- `/s/[code]` resolves to a profile, review form, or digital card and records a scan.
- Review HQ appears on every profile/card: write a first-party review, copy it once, open Google/Facebook/Yelp/Bing/Yahoo/Tripadvisor/Trustpilot/BBB/YellowPages/Angi/Foursquare, use Web Share/Facebook/X share links, and track outbound review-platform clicks.
- Public `/reviews` hub shows latest reviews, rating distribution, platform strip, and a review CTA.
- Free `/scan` visibility scanner crawls the website for HTTPS, SEO, mobile, phone, address, LocalBusiness schema, and canonical signals; discovers the TapOrScan profile; optionally checks Google Places/Yelp; labels other platforms honestly; and saves shareable reports.

## Business owner

- Free registration creates a user account; onboarding creates a draft business the owner completes and publishes.
- Dashboard overview shows profile views, rating, review count, TapScore, verification status, response rate, recent reviews, and quick actions.
- Profile editor covers identity, category, existing-city selection or new-city request, address, ZIP/postal code, latitude/longitude with browser location capture, contact, description, hours, services, social links, directory links, logo, cover, and gallery.
- Reviews inbox supports reading, replying, editing replies, AI reply drafting, response-time metrics, filtering, pagination, and a review-request kit.
- Cross-platform reputation summary combines owner-supplied platform ratings/counts with TapOrScan reviews and review-hub click counts. External metadata is labeled and never presented as imported review records.
- Visibility history matches signed-in scans to the selected business and shows latest score, change, best score, 30-day activity, a 12-scan trend, saved reports, and prefilled rescan links.
- Verification supports identity, license, insurance, and address evidence with status and expiry.
- TapScore shows score ring, component breakdown, and specific improvement actions.
- AI tools generate promotional posts, review-reply drafts, SEO descriptions, and social captions with deterministic fallback.
- Digital card editor supports fields, preview, QR download, and copyable scan URL.
- Tags support QR/NFC creation, destination choice, QR download, and scan counts.
- Review invitations support customer name, email, phone, channel, unique link, delivery status, completion tracking, and copyable links. Email uses Resend; SMS uses Twilio. Without providers, delivery is recorded as failed and the link remains usable.
- Lead inbox supports public inquiries, consent, owner alerts, statuses, notes, search, and pipeline metrics.
- Competitor monitoring supports add, visibility check, snapshot history, and delete.
- Multiple locations are available to paid plans; child profiles inherit brand details, have their own reviews/SEO/QR destinations, and display as included with the primary subscription.
- Promotions support coupon creation, percent/fixed discounts, terms, active windows, redemption caps, activation, deletion, and public display.
- Monthly reports generate live metrics, persist history, send owner email through Resend, and are queued through a protected cron endpoint.
- Integrations support manual platform listing links, provider readiness, encrypted API-token storage, and notification logs.
- Team access supports adding existing accounts, owner/staff roles, role updates, removal, and last-owner protection.
- Ads support campaign creation with headline, body, budget, dates, impressions, clicks, CTR, and spend.
- Billing shows the current plan, upgrade to Business Pro through Stripe Checkout, payment history, and guarded cancellation. Included locations cannot cancel the primary subscription.
- The public storefront, cart, product pages, and merchandise checkout are removed. No store links appear in navigation, footers, dashboards, or public content.

## Administrator

- Admin overview shows counts, pending verifications, recent reviews, revenue, and legacy order/payment records.
- Business management supports search, status filters, feature/unfeature, verify/unverify, suspend/reactivate.
- Verification queue supports approve/reject with notes and trust-record updates.
- Review moderation supports publish, hide, remove, and report resolution.
- User management supports search, role changes, and suspension.
- Categories and cities support create, edit, feature, and delete when unused. City creation includes country, country-code, ZIP, latitude, and longitude fields.
- The Cities admin tab shows pending review counts, `PENDING`/`ACTIVE`/`REJECTED` badges, ZIP and coordinates, and Approve & publish, Reject, Reopen, and Edit actions. An admin cannot publish a business while its city is not active.
- Ads show campaigns and fulfillment; legacy merchandise orders remain visible to administrators for recordkeeping.
- Settings cover site name, tagline, support email, AI model, Stripe mode, and feature flags.
- Operations page surfaces leads, invitations, platform links, notification failures, and report queue.

## Advertising and integrations

- The public storefront is retired by owner request. The $79 TapOrScan review stand remains part of the homepage product story and is available by inquiry.
- Advertising includes self-serve campaign creation and payment.
- Stripe webhooks handle checkout completion, subscription updates, and cancellation idempotently. Production checkout fails closed when keys/prices are missing.
- AI search uses an OpenAI-compatible endpoint when configured and deterministic keyword search otherwise. Results include an answer, recommended businesses with reasons, follow-up suggestions, and optional cited live web sources (Brave/Serper/Tavily). Without a key, the UI says live web search is not connected.
- External links include website, social profiles, and Google/Yelp/Facebook/Bing/Yahoo/Tripadvisor/Trustpilot/BBB/YellowPages/Angi/Foursquare directory links with optional direct review URLs. No third-party review text is copied.
- Visibility scanner Google/Yelp checks require `GOOGLE_PLACES_API_KEY`/`YELP_API_KEY`; without them the report says "API not connected." Other platforms are "Linked" only when found, otherwise "Check required."
- Review publishing boundary: TapOrScan does not auto-post reviews to external platforms. The reviewer copies their review and posts through the platform's own authorized account. External ratings/counts in the dashboard are owner-supplied metadata unless a supported platform connection is added.
- Platform OAuth API sync is not implemented. Manual listing links are the honest working option; Google/Facebook/Yelp/Tripadvisor/Trustpilot APIs require developer approval and OAuth credentials.

## International directory

- `cities.country` and `cities.countryCode` are part of the schema.
- `cities.postalCode`, `cities.status`, `businesses.lat`, and `businesses.lng` are part of migration `0005`.
- The reviewed catalog `2026-12-30-2` contains 502 ACTIVE discovery cities: 250 US, 252 international, 170 countries and territories, all 50 states and DC. The original eight Marin slugs, descriptions, ZIPs and featured flags are preserved. New catalog postal codes are null. It is a discovery list, not verified business inventory.
- New owner-requested cities are `PENDING` by default; catalog imports never activate pending/rejected city records.
- A searchable city selector is used in public search, AI search, the profile editor and location management. The public directory provides US, worldwide and all-city views; homepage Marin promotion remains preserved.
- GeoNames source attribution and CC BY 4.0 licensing are retained in `catalog/ATTRIBUTION.md`. The reproducible builder and protected importer are included; Docker imports missing cities after migration by default and supports opt-out.
- Duplicate detection normalizes city name, region code, and country code; rejected requests can be reopened for another review.
- Admin city creation and renaming reject a duplicate name/region/country with HTTP 409.
- Slug generation is country-aware and collision-safe; active city slugs are stable when an admin edits the display name.
- City pages show the primary ZIP, city-center coordinates, a map link, and nearby cities sorted by distance.
- Admin city creation accepts country and country code and generates a country-aware slug.
- City page metadata and Place/LocalBusiness JSON-LD use the city's country, ZIP, and coordinates.
- The seeded demo remains US/Marin-focused; operators can add cities in other countries through the admin console.

## Non-goals for this version

- Native iOS/Android apps. The web app is responsive, but no native binary is produced.
- Real NFC tag programming. The dashboard generates the URL and QR that the owner writes to an NFC tag.
- Automated state license-board lookups. Verification is a document-and-admin workflow with fields ready for an API integration.
- Real-time chat or booking calendars. "Request a quote" and contact links are used instead.
- Automated external review publishing or scraping. These require each platform's authorization and API/policy compliance.
- Fully automated platform OAuth review sync. The encrypted framework and manual links are in place; platform approval and OAuth flows are future work.
- Docker Compose runtime validation in this sandbox. Docker is unavailable here; validate on the target VPS.

## Seed accounts

All seeded accounts are demonstration data and marked `isDemo`. Demo login is blocked in production unless `DEMO_MODE=true`.

- Admin: `admin@taporscan.app` / `Admin123!`
- Business owner: `owner@sunridgesolar.com` / `Owner123!`
- Customer: `demo@taporscan.app` / `Demo123!`

## Acceptance checks

- `pnpm build` succeeds with no type errors.
- `pnpm db:migrate` and `pnpm db:seed` run cleanly against MySQL.
- Public pages render meaningful HTML with metadata and return 404 for missing slugs.
- Login, review submission, owner reply, verification approval, AI search fallback, tag redirect, and explicit mock checkout work end to end.
- Review invitation link creation and completion update the invitation to `COMPLETED`.
- Lead capture and status/notes update persist.
- Coupon creation appears on the public profile; duplicate codes return 409.
- Competitor check stores a visibility score and timestamp.
- Included location cannot cancel the primary subscription.
- Monthly report generation persists; email without Resend returns 503 and is not marked sent.
- International city creation returns a working country-aware city page.
- A business created in a new city leaves that city `PENDING`; the city page is 404 and absent from the city index and sitemap. Admin approval makes the page and sitemap entry live, and the business can then be published.
- Reject and Reopen actions keep rejected cities hidden and return reopened cities to pending review.
- ZIP and coordinate fields persist on city and business records, and browser geolocation fills the business coordinates.
- Demo accounts are blocked in production unless `DEMO_MODE=true`.
- Docker Compose starts MySQL and the app, runs migrations, seeds only when configured, and serves the health endpoint.
- `pnpm test` covers city normalization, country-aware slugs, coordinate validation, zero-degree coordinates, distance sorting, TapScore, search-intent inference, and web-search configuration; `pnpm typecheck` passes.
- README documents local setup, VPS deployment, HTTPS, Stripe, AI, visibility integrations, Resend/Twilio, encryption, cron, backups, demo safety, and troubleshooting.
