# TapOrScan required upgrade — working plan

## Latest user direction (2026-12-14)

Brand: TapOrScan
Main slogan: All Your Business Reviews. One Powerful Platform.
Secondary: Get Found. Get Reviewed. Get Customers.

Design: premium white background, royal-blue accents, large AI search on homepage, responsive, prominent free registration, promote $39.99/month Business Pro.

Pricing: Free business listing; Business Pro $39.99/month; no setup fees; cancel anytime; optional paid advertising and physical NFC products.

Required functionality:
1. Unified multi-platform review dashboard with authorized integrations.
2. Review monitoring and AI-generated responses.
3. TapScore reputation analysis.
4. SMS and email review invitations and alerts.
5. Business listing and online visibility management.
6. Competitor reputation monitoring.
7. Customer inbox and lead management.
8. Customizable digital business profiles.
9. NFC cards and dynamic QR codes.
10. Business advertising, coupons and promotions.
11. Multiple business locations.
12. Nationwide and international business directory.
13. SEO pages for every supported location and business category.
14. Production Stripe subscriptions.
15. Complete administrator dashboard.
16. Automated monthly business performance reports.
17. Secure data storage, backups and account permissions.

Launch requirements: remove or clearly label all demonstration data; disable public demo accounts in production; verify every button/API/payment/notification/dashboard feature works; do not mark features complete unless functional and tested; portable VPS deployment.

## Implemented this turn so far

- Platform brand system: `lib/platform-brands.ts`, `components/platform-mark.tsx` with Google/Facebook/Yelp red/Instagram gradient/LinkedIn/TikTok/YouTube/WhatsApp/Tripadvisor/Trustpilot/Bing/Yahoo/Apple/BBB/ChatGPT/X/Pinterest/Nextdoor colors.
- Branded platform marks applied to business links hub, Review HQ platform buttons, visibility report platform cards, dashboard reviews platform cards, business form platform presets.
- Premium phone mockup rebuilt on homepage: realistic frame, status bar/dynamic island, brand-colored platform tiles, review HQ, TapScore pill. External TapScore card hidden on mobile to avoid covering content.
- Mobile polish: slimmer 60px site header, tighter hero spacing/typography, compact 2-column search controls, new hero copy.
- Brand string globally changed from "Tap or Scan" to "TapOrScan" in app/components/lib/scripts.
- SITE_TAGLINE/SITE_DESCRIPTION updated to review-first slogans.
- Homepage H1 changed to "All your business reviews. One powerful platform." and secondary "Get found. Get reviewed. Get customers."
- Public pricing now displays Free + Business Pro $39.99 only; comparison table 2 columns.
- Billing action now offers only Business Pro $39.99; legacy Enterprise is retained for existing customers.
- Stripe mock still needs fail-closed production change (see below).

## Remaining work / priorities

- Fix any type errors after pricing/billing changes.
- Update billing page labels for legacy plans.
- Stripe: `mockStripe()` currently falls back to mock whenever keys are absent. Change to explicit `STRIPE_MOCK=true` only, so production fails closed.
- Demo data: label seeded businesses and disable demo accounts in production. Add `isDemo` field or equivalent; seed guard; login guard.
- Implement required modules in order: review invitations (email/SMS adapters), customer inbox/leads, competitor monitoring, multiple locations, monthly reports, authorized integration framework, coupons/promotions, permissions/backups docs.
- Add UI navigation for new dashboard pages.
- Tests, typecheck, production build, mobile browser checks.
- Update README/PROJECT_STATE/requirements.
- Commit/push.

## Technical notes

- Project: `/home/ubuntu/taporscan`; Next.js 15 App Router; Drizzle MySQL; dev server port 3000 supervised.
- Current schema 28 tables; migrations 0001 review_clicks, 0002 visibility_scans.
- Existing dashboard pages: overview, reviews, visibility, ai-tools, card, tags, ads, orders, billing, profile, verification, tapscore.
- Existing email/SMS providers are not configured; must implement adapters and clearly report not configured.
- Stripe local `.env.local` has `STRIPE_MOCK` key; do not print values.
- Build must be tested in isolated copy because dev server rewrites `.next`.

## Progress update — modules built and visually checked

- Migration `0003_lush_beast.sql` applied (35 tables). Added review_invitations, leads, competitors, platform_integrations, coupons, monthly_reports, notifications; users/businesses isDemo; businesses parentBusinessId/locationLabel.
- Premium review-stand homepage section added and visually verified desktop/mobile; the $79 stand remains featured with an inquiry CTA. Optimized image `public/images/products/taporscan-review-stand.webp`.
- Review invitations: API, unique links, Resend/Twilio delivery with honest failures, dashboard, public `/review/[token]`, completion tracking, owner review alerts.
- Leads: public profile form, API, owner alert, dashboard pipeline with notes/status/search.
- Competitors: CRUD + live visibility snapshot via existing scanner, dashboard.
- Locations: Pro-only child business creation, separate SEO profiles/reviews, location labels, dashboard, public location cards.
- Promotions: coupon API + dashboard manager + public profile offers.
- Reports: live monthly metrics, email delivery, dashboard, protected cron `/api/cron/monthly-reports`.
- Settings: manual platform links, encrypted-token framework (AES-256-GCM), provider status, delivery logs.
- Team: owner/staff permissions, add existing users, role updates, last-owner protection.
- Admin: operations page with leads/invitations/integrations/delivery/report queues.
- Stripe fails closed; amounts updated to 3999/9999; cancellation guards included/legacy-without-Stripe.
- Demo labels: seeded accounts and businesses isDemo; badges on cards/profile; production demo login blocked unless DEMO_MODE=true; seed guard.
- All new dashboard pages render with no client errors. Homepage mobile width 390 no overflow. Visual scripts `/tmp/visual/new-pages.js`.

Remaining: env example/docs/backups, tests, isolated production build/runtime, review dashboard CTA, hide cancel for included plans, optional international city country fields, commit/push.

## Latest session status (post-compaction checkpoint)

- 26/26 API flow checks passed before reseed.
- Production isolated build passed (49 routes); standalone runtime on 3001: public routes 200, dashboards/admin 307, health 200, demo login 403 in production.
- Unit tests: 15/15 pass, including new duplicate-key tests.
- International city fields + migration 0004 applied; Toronto page verified in dev before reseed.
- Docs rewritten: README, PROJECT_STATE, requirements; backup/restore scripts added.
- BUG FOUND: seed `--force` clears old tables but not review_invitations, leads, competitors, platform_integrations, coupons, monthly_reports, notifications. Old test rows survive and point to deleted business IDs. Fix seed cleanup and add demo records for the new modules.
- UI flow failed because seeded leads were orphaned; fix seed, reseed, rerun UI flow.

## Final verification checkpoint

- Seed cleanup fixed for notifications, monthly reports, review invitations, leads, competitors, platform integrations, and coupons.
- Clean demo seed now includes 3 leads, 2 offers, 2 competitors, 1 invitation, 1 previous-month report, and 1 notification entry.
- Forced reseed integrity check: zero orphaned module rows.
- Browser UI flow: 11/11 checks, zero console/page errors.
- API flow: 26/26 checks.
- Unit tests: 15/15.
- Typecheck: pass.
- Isolated production build: 49 routes; standalone runtime public pages 200, protected routes 307, demo logins 403.
- Final demo state reseeded after test data.
- Remaining external work: Docker/VPS execution, live Stripe, Resend/Twilio delivery, real platform OAuth approvals, production content replacement.

## Storefront removal — latest owner request

- Removed the public `/store`, `/store/[slug]`, `/store/cart`, and `/store/success` routes.
- Removed Store and Merchandise links from the header, footer, 404 page, homepage, dashboard tags, dashboard orders, sitemap, robots, and route manifest.
- Removed the cart/product components, merchandise checkout API, merchandise checkout schema, customer order-history page, and product/order query helpers.
- Old `/store` URLs permanently redirect to the homepage review-stand section.
- The $79 illuminated review stand remains in the homepage story and is available by inquiry through `/contact`.
- Verification after removal: typecheck pass, 15/15 unit tests, isolated production build with 109 routes (58 pages, 51 API handlers), `/store` and all `/store/*` paths 308 to `/#review-stand`, `/dashboard/orders` 404, demo logins 403 in production.
- Targeted production browser pass: 20/20 checks on desktop and mobile, including no store links, review-stand image and contact CTA, redirect landing section, no horizontal overflow at 390px, and zero console/page errors.

## Automatic city creation + ZIP/geolocation — owner request

- Migration `0005_sparkling_outlaw_kid.sql`: `cities.postalCode`, `cities.status` (`PENDING`/`ACTIVE`/`REJECTED`, default `ACTIVE`), `cities_status_idx`; `businesses.lat`, `businesses.lng`, `businesses_geo_idx`.
- `lib/cities.ts`: normalized city requests, duplicate lookup by lowercased name + region code + country code, country-aware collision-safe slugs, rejected-request reopening, coordinate validation, haversine distance, and nearby-city sorting.
- Business create/update APIs resolve an existing active city or auto-create a pending city, persist ZIP and coordinates, and record city request/reopen audit entries.
- Public city page, city index, search, AI search, related businesses, featured listings, and sitemap only include active cities.
- Business form: existing/new-city modes, ZIP, latitude/longitude, browser “Use my current location,” map preview, pending-city guidance, and a reliable full navigation after first business creation.
- Dashboard overview/profile show pending/rejected city banners. Admin business publishing is blocked until the city is active.
- Admin Cities tab: pending review badge, Approve & publish, Reject, Reopen, and inline editing for name/region/country/ZIP/coordinates/description.
- City page: ZIP badge/stat, city-center coordinates and map link, distance-sorted nearby cities, Place JSON-LD. Business pages use business coordinates for map/directions and include ZIP in copyable addresses.
- Seed cities now carry primary ZIP codes and coordinates.
- Verification: typecheck pass; unit tests 20/20; browser workflow passed creation → pending 404/hidden → publish blocked 409 → approval 200/sitemap → business publish 200; rejection/reopening/approval UI passed; browser geolocation passed; authenticated mobile form 390px no overflow; isolated production build 109 routes and pending/approved production city state passed.
