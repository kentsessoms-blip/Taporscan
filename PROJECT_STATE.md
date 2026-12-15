# TapOrScan build state

## Project

- Directory: `/home/ubuntu/taporscan`
- Webdev resource: `wdp_d16938bc8691463dcedcf3c3`
- Preview origin: `https://8328-iil85npsn7677d9pabb47-45744018.us5.manus.computer`
- Runtime port: 3000
- Stack: Next.js 15.5.29 App Router, React 19.1.10, TypeScript 5.9.3, Tailwind 3.4.19, Drizzle 0.45.4, mysql2 3.26.6, MySQL.
- Auth: custom bcrypt + jose JWT, cookie `tos_session`, `SameSite=None; Secure` when `COOKIE_SECURE=true`.
- Payments: Stripe SDK; `STRIPE_MOCK=true` is the only mock path. Production fails closed without keys/prices.
- AI: OpenAI-compatible fetch with deterministic fallback.
- Notifications: Resend email and Twilio SMS adapters; delivery is recorded as failed when providers are absent.
- Uploads: local `UPLOAD_DIR` served by `/api/media/[...key]`, sharp resizing.
- Database: clean demo data seeded (12 businesses, 385 reviews, 309 responses, 3 demo users, 12 categories, 8 US cities, legacy product/order rows retained for recordkeeping, ads, cards, tags, payments, settings, plus 3 leads, 2 offers, 2 competitors, 1 invitation, 1 monthly report, and 1 notification-log entry). The public storefront is retired; no product or cart page is served.
- Schema: 35 tables after migrations `0001` review clicks, `0002` visibility scans, `0003` new growth/operations tables, `0004` international city fields, and `0005` city approval status/ZIP plus business coordinates.
- Dev server is running on port 3000 via Webdev runtime.

## Brand and pricing

- Brand: TapOrScan.
- Main slogan: **All Your Business Reviews. One Powerful Platform.**
- Secondary slogan: **Get Found. Get Reviewed. Get Customers.**
- Premium white/royal-blue design with optional dark mode.
- Free listing; Business Pro **$39.99/month**; legacy Enterprise $99.99/month retained for existing customers.
- Physical product: illuminated acrylic NFC + QR review stand, **$79**, featured on the homepage and available by inquiry. The public storefront and product detail page are retired.

## Complete modules

- Public site: homepage with AI search and premium phone mockup, business profiles, city/category index/detail, pricing, digital card, scan redirect, reviews hub, trust/legal pages, sitemap, robots, branded 404. Store, cart, and product pages are removed; old `/store` URLs permanently redirect to the homepage review-stand section.
- Review headquarters: first-party review editor, platform copy/open buttons, Web Share, review click tracking, public `/reviews`.
- Visibility scanner: website crawl, optional Google/Yelp checks, profile discovery, prioritized recommendations, saved reports, owner history.
- Review invitations: `/api/invitations`, unique tokens, Resend/Twilio delivery attempts, copy-link fallback, public `/review/[token]`, invitation completion on review submission, owner review alert.
- Lead inbox: public profile inquiry form, owner alert, `/dashboard/leads`, statuses, notes, search, pipeline metrics.
- Competitors: `/dashboard/competitors`, add/check/delete, visibility scanner snapshot.
- Multiple locations: Pro/legacy child location creation, inherited brand details, separate profile/reviews/SEO, included billing status, public location cards.
- Promotions: coupon CRUD, active windows, public profile offers, dashboard manager.
- Monthly reports: generated metrics, dashboard, email delivery via Resend, protected cron endpoint.
- Integrations/settings: manual platform listing links, provider readiness, encrypted credential framework, notification log.
- Team access: owner/staff roles, add existing users, role changes, last-owner protection.
- Admin operations: dedicated `/admin/operations` for leads, invitations, platform links, notification failures, report queue.
- International directory: country/countryCode fields, ZIP/postal codes, city coordinates, admin form, country-aware metadata and Place JSON-LD.
- Automatic city onboarding: a business registering in a new city creates a normalized `PENDING` city request with ZIP and coordinates, reuses exact existing locations, and links the business. Public city pages, city index, search, and sitemap only include `ACTIVE` cities. Admin approval publishes the city page and sitemap entry automatically; rejection hides it; reopening restores pending review. Business publishing is blocked until its city is active.
- Demo safety: seeded users/businesses marked `isDemo`; demo badges on public cards/profiles; production demo login blocked unless `DEMO_MODE=true`; seed guard.
- Stripe hardening: fail-closed mock mode, $39.99/$99.99 amounts, cancellation guards for included/legacy plans.
- Billing UI: cancel control hidden for included locations.

## Verification completed

- `pnpm typecheck` passes after the latest changes.
- `pnpm test`: 20/20 passing, covering city normalization, country-aware slugs, coordinate validation, zero-degree coordinates, distance sorting, duplicate-key handling, TapScore, search intent, and web-search configuration.
- Full API flow: 26/26 checks passed:
  - public lead capture → status update → inbox read
  - coupon creation/public read/public profile display
  - competitor create → visibility check → snapshot saved
  - multiple location create → included billing guard (409)
  - team add and duplicate protection
  - manual YellowPages link/list/disconnect
  - monthly report generate/list/send honest 503 without Resend
  - public invitation page render
- Review invitation flow verified: link invitation `CREATED` → public review submitted → invitation `COMPLETED` with review ID.
- International city creation verified: Toronto, Ontario, Canada created via admin API; `/cities/toronto-ca` returned 200 with country metadata.
- Automatic city workflow verified end to end in development: new-city business registration created a `PENDING` city with ZIP `90210` and coordinates; the city page returned 404 and was absent from `/cities` and the sitemap; publishing the business returned 409; admin approval made the city page 200 with ZIP and added it to the sitemap; the business then published with 200.
- City rejection/reopening verified through the admin UI buttons: reject returned 200 and kept the page 404; Reopen returned the city to `PENDING`; Approve & publish made the page 200. Browser geolocation filled `37.774900, -122.419400`; authenticated mobile `/dashboard/new` had zero horizontal overflow after the hours-row fix.
- ZIP and geolocation verified on seeded city pages: `/cities/san-rafael` returned 200 with ZIP `94901`, coordinates `37.9735, -122.5311`, and a sitemap entry. Nearby cities were distance-sorted.
- Admin duplicate guard verified: renaming a test city to another city's name, region, and country returned HTTP 409; test rows were removed.
- Browser UI flow: 11/11 checks passed across invitation creation, lead editing, coupon publishing, competitor add/check, report generation, team add/remove, platform link/unlink, and mobile overflow. Zero console or page errors after a clean dev-runtime restart.
- Dashboard pages visually checked at 1440×1100: leads, invitations, competitors, locations, promotions, reports, team, and settings. Authenticated mobile dashboard checked at 390×844.
- Homepage review-stand section verified desktop and mobile; mobile width 390 with no horizontal overflow.
- Store retirement verified: `/store`, `/store/cart`, `/store/success`, `/store/taporscan-nfc-review-stand`, and arbitrary `/store/*` paths return 308 to `/#review-stand`; `/dashboard/orders` is 404; the homepage, pricing, reviews, cities, categories, contact, sitemap, and route manifest contain no `/store` links or merchandise sales copy.
- Targeted production browser check: 20/20 passed for desktop and mobile store-link removal, review-stand image and contact CTA, redirect landing section, and zero console/page errors. No horizontal overflow at 390px.
- Forced reseed verified clean: new module tables are deleted first; integrity check found zero orphaned leads, offers, competitors, invitations, reports, notifications, integrations, or reviews.
- Isolated production build: 109 routes total (58 pages and 51 API handlers); 47 pages were statically generated. Standalone runtime returns 200 for the homepage, business profile, active city with ZIP/coordinates, category, search, pricing, sitemap, robots, and health; signed-out dashboards/admin return 307; demo login returns 403 in production. A pending production test city returned 404 and was absent from the city index and sitemap; after approval it returned 200 with ZIP `90211` and appeared once in both.

## Not configured / not tested here

- Resend/Twilio credentials are absent, so real email/SMS delivery was not executed. Failure behavior is correct.
- Live Stripe checkout/webhooks were not executed; only explicit mock checkout was tested.
- Google Places/Yelp listing APIs are not configured; scanner labels them "API not connected".
- Platform OAuth review sync is not implemented; manual listing links are the honest working option. APIs require platform approval.
- Docker Compose build/runtime was not executed because Docker is unavailable in this sandbox.

## Remaining before a live launch

- Run the included Docker Compose stack on the target VPS; Docker is unavailable in this sandbox, so the files are built and reviewed but not executed here.
- Configure live Stripe keys/prices/webhook signing and complete a real test-mode checkout before switching to live mode.
- Configure Resend and Twilio credentials and send a real invitation, lead alert, review alert, and monthly report.
- Replace or remove the seeded demo directory, demo product photography, legal copy, and demo accounts; set `SEED_ON_START=false` and `DEMO_MODE=false`.
- Platform OAuth review sync remains intentionally unimplemented until each platform approves API access. Manual listing links are the honest working path.

## Seed accounts

All demo accounts are marked `isDemo`:

- Admin: `admin@taporscan.app` / `Admin123!`
- Owner: `owner@sunridgesolar.com` / `Owner123!`
- Customer: `demo@taporscan.app` / `Demo123!`

## Commands

- `pnpm dev`
- `pnpm db:migrate`
- `pnpm db:seed`
- `pnpm db:seed -- --force`
- `pnpm admin:create --email ... --password ...`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `pnpm start`
- Docker: `docker compose up -d --build`, `docker compose --profile proxy up -d --build`
- Backups: `./scripts/backup.sh`, `CONFIRM_RESTORE=YES ./scripts/restore.sh <dir>`

## Notes

- `.env.local` is gitignored and contains local development values; never print credentials.
- `STRIPE_MOCK=true` in local `.env.local`; keep false in production.
- External review platforms cannot be auto-posted without each platform's authorization. The app copies text and opens the platform; it does not scrape or invent reviews.
- Live listing APIs are optional. Keep "API not connected" labels when keys are absent.
- Production build must be tested in an isolated copy because the dev server owns `.next`.
