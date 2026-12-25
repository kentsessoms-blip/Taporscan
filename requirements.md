# TapOrScan requirements

## Brand and product direction

TapOrScan is a premium, self-hostable AI business directory, review headquarters, reputation-management platform, link hub, and marketing product. The public brand is **TapOrScan** with no domain extension. The main slogan is **All Your Business Reviews. One Powerful Platform.** and the secondary line is **Get Found. Get Reviewed. Get Customers.**

The visual system is white by default with royal-blue accents, a premium responsive layout, an AI business search on every public page, and an optional dark mode. Free registration is prominent. Preserve the existing premium foundation rather than rebuilding the application.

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
- Premium homepage with AI search, category grid, featured businesses, city grid, trust explanation, latest reviews, business-owner CTA, digital-card/QR feature section, and the $79 review-stand feature section. Preserve AI search entry points on every public page.
- Search supports keyword, city, category, ZIP code, minimum rating, and verified-only filters; sorting by relevance/rating/reviews; browser voice search; empty states.
- Business profile includes cover, logo, name, category, city, rating, review count, verified badge, open status, phone, website, directions, share, save, services, hours, photos, reviews, owner responses, TapScore, verification evidence, an ownership-claim CTA, active coupons, lead form, location siblings, and a demo-listing label when applicable.
- The public profile claim CTA explains that claiming requires control of a published business contact plus administrator approval. Signed-out claimants are sent to login with a safe return path. A Google panel must explain temporary, authorized, read-only synchronization and must not imply that Google reviews are imported into TapOrScan or TapScore.
- Reviews include star rating, title, body, job type, photos, visit date, verified-visit marker, helpful votes, report action, and owner response. One first-party review per logged-in user per business.
- City, category, and index pages are server-rendered with unique copy, stats, and internal links.
- City records include country, country code, ZIP/postal code, latitude, and longitude so administrators can publish nationwide and international pages.
- A business that registers in an unlisted city creates a normalized `PENDING` city request, reuses an exact existing city instead of creating a duplicate, and links the business to it. Pending cities are absent from public city pages, the city index, search, and the sitemap until approved.
- Approving a city publishes its public page, city index entry, search eligibility, and sitemap URL automatically. Rejection keeps it hidden; reopening restores pending review.
- Digital card page includes public vCard with photo, title, contact details, social links, save-contact download, review link, and QR code.
- `/s/[code]` resolves to a profile, review form, or digital card and records a scan.
- Review HQ appears on every profile/card: write a first-party review, copy it once, open Google/Facebook/Yelp/Bing/Yahoo/Tripadvisor/Trustpilot/BBB/YellowPages/Angi/Foursquare, use Web Share/Facebook/X share links, and track outbound review-platform clicks. Copy-once sharing is not automatic cross-platform publishing.
- Public `/reviews` hub shows latest reviews, rating distribution, platform strip, and a review CTA.
- Free `/scan` visibility scanner crawls the website for HTTPS, SEO, mobile, phone, address, LocalBusiness schema, and canonical signals; discovers the TapOrScan profile; optionally checks Google Places/Yelp; labels other platforms honestly; and saves shareable reports.

## Business ownership claiming and verification

- A business owner can claim a published, non-demo listing at `/claim/[slug]`; they cannot change the proof recipient to an arbitrary contact.
- Supported proof methods are a one-time code sent to the business email already on the listing, a one-time SMS code sent to the published business phone, or a DNS TXT record on the published business website's domain.
- Codes have 128-bit entropy, expire after 30 minutes, allow five verification attempts, and are stored only as one-way SHA-256 hashes. The original DNS value is displayed only in the session that generated or refreshed it; a reload cannot re-expose it from a new session.
- Claim creation, verification, cancellation, and token rotation require the claimant's session. A competing claimant cannot read, verify, or cancel another claimant's request.
- Expired pending requests cannot be approved as automatically verified; they release eligibility so a fresh proof can be generated. A durable per-business lock table serializes claim creation and prevents two simultaneous owners even under concurrent requests.
- Already-owned, managed, and demonstration listings are protected. Claim submission never grants dashboard membership; even successful contact-control proof leaves the request pending administrator approval.
- An administrator reviews the request at `/admin/claims`, approves or rejects it with recorded notes, and can use an explicit manual evidence review when automatic proof is unavailable. Manual approval requires at least ten characters of evidence notes and must not be used for an unverified competing claim or the admin's own claim.
- Transactional approval assigns exactly one owner, records audit and verification evidence, and sets the claim timestamp and `BASIC` verification badge. Approval is the only path to the dashboard membership.
- The claimant tracks the request at `/dashboard/claims`. Rejection, cancellation, and expiry do not grant access. Additional access is managed through Team access, not by repeating claims.
- Email/SMS delivery must be truthful: a provider failure leaves the request unverified and directs the owner to support/manual review or the DNS method. Proof transport and provider delivery are not marked successful without evidence.
- Ownership proof is separate from identity, license, insurance, and address credential verification. A business ownership claim is not a claim that the business is licensed, insured, or otherwise credentialed.

## Google Business Profile review synchronization

- Preserve manual Google listing links and the reviewer's own-account sharing workflow. Google synchronization is a separate, explicitly authorized integration, not automatic cross-platform review publishing.
- Only an approved owner of a real, non-demo listing may start OAuth or read connection state. Use signed, short-lived OAuth state, a nonce cookie, validated callback redirect, and encrypted access/refresh tokens with AES-256-GCM.
- Request Google's `business.manage` scope, `openid`, and `email`, with offline access and consent; never request Gmail, Drive, or Calendar access. The management scope is not read-only permission, although TapOrScan only uses read APIs and never writes reviews or replies to Google.
- Discover authorized accounts and locations, let the owner select the matching verified location, and use the stable v4 Reviews list API with bounded pagination, stable resource deduplication, request timeouts, rate-limit/error handling, retry backoff, and token refresh.
- Read review content, ratings, timestamps, and existing Google owner replies without altering them. Keep original Google attribution and labels; never invent review text, ratings, or completion state.
- A partial or failed synchronization must not be represented as complete. Preserve the last safe temporary view when possible and display an honest error or partial result. Never fabricate missing reviews or confuse Google ratings with first-party TapScore.
- **Google policy boundary:** Google's developer policies prohibit permanent storage, indexing, or public republishing of API review content outside the Business Profile project, subject to the limited policy exceptions. Do not permanently ingest Google reviews into TapOrScan reviews, public profile review lists, review counts, TapScore, or public SEO.
- The implemented temporary view is owner-scoped, encrypted at rest, limited to 250 reviews per sync, and stored for less than 30 calendar days (the implementation uses a 29-day expiry). Expired data must be purged even when synchronization is disabled. Disconnecting deletes encrypted tokens and temporary copies.
- `/api/cron/google-reviews` requires `Authorization: Bearer CRON_SECRET`, purges expired copies regardless of feature activation, and processes at most eight eligible connections per run when enabled. Run it hourly on the VPS.
- `GOOGLE_REVIEW_SYNC_ENABLED` defaults to false and requires configured OAuth and encryption. Without OAuth, the UI shows server configuration required; without approval, quota zero fails closed. No live API approval or credentials are supplied by this repository.
- Activation requires Google Business Profile API approval and active API enablement on the Cloud project, as well as verified/active listing prerequisites. Follow the sourced setup and policy report rather than treating OAuth registration as approval.
- Google is not a partner, endorser, or validator of TapOrScore or any ranking claim. Provide easy disconnection and do not silently change a listing based on a Google connection.

## Business owner

- Free registration creates a user account; onboarding creates a draft business the owner completes and publishes.
- Dashboard overview shows profile views, rating, review count, TapScore, verification status, response rate, recent reviews, and quick actions.
- Profile editor covers identity, category, existing-city selection or new-city request, address, ZIP/postal code, latitude/longitude with browser location capture, contact, description, hours, services, social links, directory links, logo, cover, and gallery.
- Reviews inbox supports reading, replying, editing replies, AI reply drafting, response-time metrics, filtering, pagination, and a review-request kit.
- Cross-platform reputation summary combines owner-supplied platform ratings/counts with TapOrScan reviews and review-hub click counts. External metadata is labeled and never presented as imported review records. Google temporary reviews remain separate.
- Visibility history matches signed-in scans to the selected business and shows latest score, change, best score, 30-day activity, a 12-scan trend, saved reports, and prefilled rescan links.
- Verification supports identity, license, insurance, and address evidence with status and expiry. Business ownership is shown separately from credential verification.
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
- Settings includes manual platform listing links, provider readiness, notification logs, and the Google OAuth/temporary-view controls described above.
- Team access supports adding existing accounts, owner/staff roles, role updates, removal, and last-owner protection.
- Ads support campaign creation with headline, body, budget, dates, impressions, clicks, CTR, and spend.
- Billing shows the current plan, upgrade to Business Pro through Stripe Checkout, payment history, and guarded cancellation. Included locations cannot cancel the primary subscription.
- The public storefront, cart, product pages, and merchandise checkout are removed. No store links appear in navigation, footers, dashboards, or public content.

## Administrator

- Admin overview shows counts, pending verifications, recent reviews, revenue, and legacy order/payment records.
- Business management supports search, status filters, feature/unfeature, verify/unverify, suspend/reactivate.
- Verification queue supports approve/reject with notes and trust-record updates.
- Ownership claims queue supports independent evidence review, manual verification with required notes, approve/reject actions, and recent decisions. Admin actions never reveal original one-time codes or publish private evidence.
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
- External links include website, social profiles, and Google/Yelp/Facebook/Bing/Yahoo/Tripadvisor/Trustpilot/BBB/YellowPages/Angi/Foursquare directory links with optional direct review URLs. The customer's first-party review text is not automatically republished as third-party review records.
- Visibility scanner Google/Yelp checks require `GOOGLE_PLACES_API_KEY`/`YELP_API_KEY`; without them the report says "API not connected." Other platforms are "Linked" only when found, otherwise "Check required." These Places keys are separate from Business Profile OAuth credentials.
- Review publishing boundary: TapOrScan does not auto-post reviews to external platforms. The reviewer copies their review and posts through the platform's own authorized account. External ratings/counts in the dashboard are owner-supplied metadata unless a supported platform connection is added.
- Google Business Profile read-only OAuth/v4 synchronization is implemented but requires external OAuth configuration and API approval to run live. Facebook/Yelp/Tripadvisor/Trustpilot API synchronization is not implemented; manual listing links remain the honest working option.

## International directory

- `cities.country` and `cities.countryCode` are part of the schema.
- `cities.postalCode`, `cities.status`, `businesses.lat`, and `businesses.lng` are part of migration `0005`.
- Migration `0006` adds claim requests, Google connections, and the encrypted temporary review cache; migration `0007` adds the durable claim lock table. The complete schema has 39 tables.
- New cities are `PENDING` by default; existing seeded cities remain `ACTIVE`.
- Duplicate detection normalizes city name, region code, and country code; rejected requests can be reopened for another review.
- Admin city creation and renaming reject a duplicate name/region/country with HTTP 409.
- Slug generation is country-aware and collision-safe; active city slugs are stable when an admin edits the display name.
- City pages show the primary ZIP, city-center coordinates, a map link, and nearby cities sorted by distance.
- City page metadata and Place/LocalBusiness JSON-LD use the city's country, ZIP, and coordinates.
- The seeded demo remains US/Marin-focused; operators can add cities in other countries through the admin console.

## Non-goals for this version

- Native iOS/Android apps. The web app is responsive, but no native binary is produced.
- Real NFC tag programming. The dashboard generates the URL and QR that the owner writes to an NFC tag.
- Automated state license-board lookups. Credential verification remains a document-and-admin workflow.
- Real-time chat or booking calendars. "Request a quote" and contact links are used instead.
- Automated external review publishing or scraping. These require each platform's authorization and policy compliance.
- Permanent import or public republishing of Google API reviews. The implemented Google view is temporary, private, and policy-compliant in scope.
- Docker Compose runtime validation in this sandbox. Docker is unavailable here; validate on the target VPS.
- A live Google OAuth/API approval or real review sync performed in this build environment. Credentials and approval must be configured by the operator.

## Seed accounts

All seeded accounts are demonstration data and marked `isDemo`. Demo login is blocked in production unless `DEMO_MODE=true`.

- Admin: `admin@taporscan.app` / `Admin123!`
- Business owner: `owner@sunridgesolar.com` / `Owner123!`
- Customer: `demo@taporscan.app` / `Demo123!`

## Acceptance checks

- `pnpm build` succeeds with no type errors; the standalone runtime serves the new claim and integration routes.
- `pnpm db:migrate` and `pnpm db:seed` run cleanly against MySQL; migrations replay on an empty database and seed preserves demo safety.
- Public pages render meaningful HTML with metadata and return 404 for missing slugs.
- Login, review submission, owner reply, verification approval, AI search fallback, tag redirect, and explicit mock checkout work end to end.
- The public claim CTA is present, signed-out claim access redirects safely, a claimant gets no business dashboard membership before approval, and another user cannot read or verify their proof.
- DNS proofs are hashed at rest, use the documented one-time format, are not re-exposed on reload, can be securely refreshed, and respect the attempt limit and expiry.
- An admin cannot approve unverified proof automatically or manually approve without evidence notes. Transactional approval creates exactly one owner and a BASIC verification record, and managed/demo listings cannot be claimed.
- Cancellation, rejection, and expiry release eligibility without granting access; concurrent claims cannot produce two owners.
- Google state is honest when unconfigured, manual sync/connect fails closed, unauthorized owners are blocked, and the protected cron requires the bearer secret and purges expired temporary copies when disabled.
- Google Settings visibly discloses the missing server configuration, disconnected state, and 30-day/no-permanent-public-import boundary.
- Real invitation link creation and completion update the invitation to `COMPLETED`.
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
- `pnpm test` covers claim proof, Google API contracts, and the opt-in isolated ownership/database workflow; `pnpm typecheck` passes.
- README documents local setup, VPS deployment, HTTPS, Stripe, AI, visibility integrations, Resend/Twilio, encryption, both cron endpoints, backups, demo safety, and troubleshooting. The Google setup report is sourced and honest about external approval and policy limits.
