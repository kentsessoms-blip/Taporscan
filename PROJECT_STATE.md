# TapOrScan build state

## Project

- Directory: `/home/ubuntu/taporscan`
- Webdev resource: `wdp_d16938bc8691463dcedcf3c3`
- Preview origin: `https://8328-iil85npsn7677d9pabb47-45744018.us5.manus.computer`
- Runtime port: 3000
- Stack: Next.js 15.5.29 App Router, React 19.1.10, TypeScript 5.9.3, Tailwind 3.4.19, Drizzle 0.45.4, mysql2 3.26.6, MySQL.
- Auth: custom bcrypt + jose JWT, HttpOnly `tos_session`; `SameSite=None; Secure` with `COOKIE_SECURE=true`, otherwise Lax for local HTTP.
- Payments: Stripe SDK; `STRIPE_MOCK=true` is the only mock path. Production checkout fails closed without keys/prices.
- AI: OpenAI-compatible fetch with deterministic keyword fallback; AI search entry points preserved.
- Notifications: Resend email and Twilio SMS adapters; failed/absent delivery is recorded truthfully.
- Uploads: local `UPLOAD_DIR`, authenticated `/api/media/[...key]`, sharp resizing.
- Schema: **39 tables** after migrations `0001` review clicks, `0002` visibility scans, `0003` growth/operations tables, `0004` international city fields, `0005` city approval/ZIP and business coordinates, `0006` ownership claims and Google connections/cache, `0007` durable claim business locks.
- Demo database: 12 businesses, 385 reviews, 309 responses, 3 demo users, 12 categories, 8 active US cities, and representative growth/operations records. Legacy product/order rows are retained; the public storefront is retired.
- Clean production build: 118 route entries (57 page files, 61 API handlers), 53 statically generated pages.
- Dev server is running on port 3000 via Webdev. Auto-publish is disabled.

## Brand and pricing

- Brand: TapOrScan.
- Main slogan: **All Your Business Reviews. One Powerful Platform.**
- Secondary slogan: **Get Found. Get Reviewed. Get Customers.**
- Premium white/royal-blue design with optional dark mode; existing AI search, free registration, ZIP/geolocation, automatic city onboarding, Review HQ, and digital-card behavior preserved.
- Free listing; Business Pro **$39.99/month**, no setup fee, cancel anytime; legacy Enterprise $99.99/month retained for existing customers only.
- Physical illuminated acrylic NFC + QR review stand: **$79**, homepage feature and contact inquiry. Public storefront/cart/product pages intentionally removed; old `/store` URLs redirect to the homepage review-stand section.

## Implemented modules

### Existing foundation

Public homepage, AI/keyword search, categories/cities with international country and location fields, business profiles, first-party reviews and owner responses, Review HQ/copy-once sharing, free visibility scanner, sitemap/robots/metadata, review invitations, lead inbox, competitor monitoring, multiple locations, promotions, monthly reports, team access, digital cards, QR/NFC tags, advertising, billing, owner/admin dashboards, and operations view remain in the application.

Automatic city creation creates/reuses a normalized `PENDING` city, with ZIP and coordinates, and links the registering business. Pending/rejected cities remain absent from public pages, search, and sitemap. Admin approval publishes the city page/sitemap automatically; the business cannot publish until the city is active. Existing behavior and E2E coverage were preserved.

### Business ownership claiming and verification

- Public profile **Own this business?** CTA links to `/claim/[slug]`; signed-out access redirects to login with safe return path.
- Published business email/SMS or website DNS TXT proof; normalized published contacts, DNS-only resolution, no owner URL fetch or redirect following.
- One-time 128-bit codes expire after 30 minutes, allow five attempts, and are stored only as SHA-256 hashes. Original DNS codes are session-transient and never re-exposed by reload; **Refresh DNS code** rotates the proof.
- Durable singleton `claim_business_locks` serializes claim creation; transactional locking prevents concurrent double ownership. Expiry is effective and expiry-aware eligibility, cancellation, token rotation, and manual approval guards are enforced.
- Claim submission alone never grants membership. Admin independent evidence review at `/admin/claims`; approval/rejection requires appropriate state and notes. Manual approval requires recorded evidence, cannot bypass another user's unverified competing claim, and does not automatically approve expired proof.
- Approval assigns exactly one OWNER, claim timestamp, BASIC verification badge, linked verification record, and audit evidence. Duplicate/managed/demo protections; cancellation/rejection/expiry never grant access.
- Claimant tracker `/dashboard/claims`; owner membership and claim history become available only after approval.
- Email/SMS provider failure leaves the claim unverified and routes the applicant to support/manual evidence review or DNS proof. No claim of real delivery without providers.
- Business ownership proof is separate from identity/license/insurance/address-credential verification.

### Google Business Profile review synchronization

- OAuth 2.0 in `/dashboard/settings`; approved owner only, real non-demo listing only. Signed ten-minute state/nonce cookie, validated callback user/business ownership, AES-256-GCM access/refresh token storage.
- Scopes `openid email business.manage`, offline access and consent. Management permission is broader than read-only permission; the implementation only uses reads and never modifies Google reviews, replies, or listing content.
- Accessible account discovery, verified location selection, stable v4 review list API with page size 50, bounded pagination, unique resources, max 250 reviews per sync, timeout/retry/backoff, and token refresh.
- Original Google text, ratings, timestamps, attribution, and existing replies remain unchanged. Partial/failed sync is not reported as complete; safe temporary views can remain with honest error state.
- Encrypted, owner-scoped temporary cache expires after 29 days, less than Google's 30-calendar-day policy limit. It does not enter first-party review storage, public profiles, SEO, review counts, or TapScore. Settings view is private, explicitly labeled temporary/not TapScore.
- Protected `POST /api/cron/google-reviews` requires `CRON_SECRET`; purges expiry regardless of sync flag, processes at most eight eligible connections when enabled. Run hourly. Disconnect deletes tokens and temporary copies.
- `GOOGLE_REVIEW_SYNC_ENABLED=false` by default. Unconfigured/disconnected/error states are honest; OAuth alone does not imply API approval. `GOOGLE_REVIEW_SYNC_REPORT.md` documents prerequisites, API application/approval, Cloud callback, VPS configuration, quota, retention, and no-Google-endorsement requirements.

## Verification completed — December 25, 2026

- Final `pnpm typecheck` passed; final normal `pnpm test` passed **37/37**, with the 1 opt-in database integration suite skipped. The isolated `RUN_DATABASE_TESTS=true pnpm test` run passed **38/38** including ownership/concurrency coverage.
- The isolated DB suite includes six concurrent-claim rounds and expiry recovery, confirming no two owners under racing inserts.
- Empty-database replay applied migrations `0001`–`0007`: **39 application tables** plus Drizzle's migration journal. Required claim/Google tables were present, duplicate business lock inserts were rejected, and the temporary database was removed.
- Clean standalone production build succeeded from source with no stale `.next` cache. Public assets/static files copied into the runtime. New routes and claim CTA confirmed present in compiled source.
- Production browser/API acceptance passed **76/76** using real browser login/logout/role switching, real authenticated HTTP sessions, and an isolated DB. Tests covered signed-out protections, claimant/admin authorization, published proof options, hashed DNS code, secure transient/rotation behavior, wrong-proof feedback/attempts, safe onboarding without membership, admin required evidence notes, approval, one owner assignment, BASIC badge/verification/audit, tracker, duplicate/cancel/reject protection, expiry/new-proof recovery, Google unconfigured/ownership/fail-closed/cron checks, and responsive layouts.
- Fixture cleanup confirmed zero residual test users, businesses, claims, or locks. The managed demo seed was not modified by test fixtures.
- Reviewed claim proof, tracker, admin approval, and hydrated Google Settings screenshots at desktop and 390px mobile; no horizontal overflow. Settings checks use visible text, not streamed RSC source. The headless clipboard boundary was stubbed for deterministic copy-value verification because OS clipboard reads hung/returned empty in the sandbox.
- README, requirements, architecture, environment template, and sourced Google report updated for the new tables, workflows, activation requirements, test counts, and policy boundary.

## Not configured / not executed here

- No real Google Cloud OAuth credentials or Business Profile API approval; no live Google account/location discovery or review sync. All live sync paths fail closed pending operator activation. Google contracts are mock-tested; production E2E confirms unconfigured/security states.
- No real email/SMS claim delivery or real-domain DNS challenge completed in acceptance. DNS logic has controlled-resolver coverage; provider absence is correctly surfaced and production DNS uses real resolution.
- Resend/Twilio credentials are absent for real messages; live Stripe checkout/webhooks not executed; only explicit mock checkout was tested in earlier verification.
- Google Places/Yelp scanner API keys not configured; scanner labels unavailable checks honestly.
- Facebook/Yelp/Tripadvisor/Trustpilot review API sync remains unimplemented; manual links are available.
- Docker Compose build/runtime not executed because Docker is unavailable in this sandbox. Validate on the target VPS.
- No intended files are automatically published by this build workflow; publishing is separate operator authorization.

## Remaining before a live launch

1. Run Docker Compose on the target VPS, verify HTTPS, MySQL persistence, uploads, backups/restores, reverse-proxy OAuth callback, and the health endpoint.
2. Apply migrations, configure real Stripe keys/prices/webhook signing, test checkout and webhook delivery before switching live mode.
3. Configure Resend/Twilio and test real delivery; validate DNS proof on a real business-owned domain before encouraging claims.
4. Remove/replace demo directory/users/legal placeholders and set `SEED_ON_START=false`, `DEMO_MODE=false` for a real directory.
5. Complete Google Business Profile Basic API Access approval, enable required APIs, configure OAuth/encryption secrets, register the exact callback, select the verified location, test sync, then enable the feature and hourly cron.
6. Review the Google policy boundary before any public SEO, aggregation, analytics, or automated-reply feature. Keep the temporary view private and expiring.

## Seed accounts

All demo accounts are marked `isDemo` and blocked in production unless `DEMO_MODE=true`:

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
- `RUN_DATABASE_TESTS=true pnpm test`
- `pnpm build`
- `pnpm start`
- Docker: `docker compose up -d --build`, `docker compose --profile proxy up -d --build`
- Backups: `./scripts/backup.sh`, `CONFIRM_RESTORE=YES ./scripts/restore.sh <dir>`

## Notes

- `.env.local` is gitignored and contains local development values; never print or commit credentials.
- `STRIPE_MOCK=true` is local-only; keep false in production.
- Keep `INTEGRATION_ENCRYPTION_KEY`, `AUTH_SECRET`, and `CRON_SECRET` backed up securely. Re-encrypt/migrate tokens before rotating the encryption key.
- External review platforms are not scraped or auto-posted; reviewers use their own authorized accounts.
- Google API reviews are not permanently imported or publicly republished; the private owner performance copy expires after 29 days.
- Production build validation uses an isolated source/runtime copy because the dev server owns `.next`.
