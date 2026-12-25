# TapOrScan architecture

## Product

TapOrScan is a self-hosted business directory, review platform, ownership-verification layer, and AI business search engine. The public product helps people find trusted local businesses, compare them, and leave first-party reviews. Business owners get a profile, review inbox, verification record, TapScore, AI promotion tools, digital card, QR/NFC tags, promotions, and billing. Administrators moderate the marketplace and review business ownership requests.

The application is a single Next.js 15 deployment with a MySQL 8 database. It runs on any VPS through Docker Compose and does not depend on Manus hosting at runtime. The managed development database uses the same schema and migrations as the MySQL service in Docker.

## Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 App Router, React 19, TypeScript | Server rendering for SEO, route handlers for the API, one deployable unit. |
| Styling | Tailwind CSS 3.4, CSS variables, `next-themes` | Responsive UI, white default, class-based dark mode, existing royal-blue brand system. |
| Database | MySQL 8, Drizzle ORM, mysql2 | Portable SQL database, typed schema, SQL migrations, pool control for the managed database's idle timeout. |
| Auth | Custom email/password, bcryptjs, jose JWT, HttpOnly cookie | No external identity provider, roles for user/owner/admin, portable VPS deployment. |
| Files | Local upload directory, authenticated media route, sharp resizing | No object-storage vendor required; Docker volume persists uploads. |
| AI | OpenAI-compatible chat completions over `fetch` | OpenAI, Azure OpenAI, OpenRouter, Ollama, or another compatible gateway; deterministic keyword fallback. |
| Payments | Stripe Checkout, Billing, and webhooks | Subscriptions and ads; explicit local mock mode. |
| QR | `qrcode` package | QR generation for tags, cards, and print assets. |
| Maps | Outbound directions links; stored ZIP and coordinates | No map API or tile dependency in the core app. |
| Google | OAuth 2.0, stable Business Profile v4 read-only Reviews API | Owner-authorized account/location discovery, temporary performance copies, no permanent review import. |
| Deployment | Multi-stage Dockerfile, Docker Compose, optional Caddy | App, MySQL, persistent volume, and reverse proxy with automatic HTTPS. |

## Directory structure

```text
app/                      pages, layouts, metadata, API route handlers
  (public)/               public directory pages
  claim/[slug]/           business ownership proof flow
  dashboard/              owner workspace and claim tracker
  admin/claims/           ownership review queue
  api/claims/             claimant request and proof APIs
  api/admin/claims/       administrator decision APIs
  api/integrations/google/ OAuth, account/location, status, sync, disconnect
  api/cron/google-reviews/ protected expiry purge and optional sync job
components/claim/         claim UI
components/dashboard/     Google connection manager and workspace UI
components/admin/         claim review UI
lib/                      auth, claims, Google provider/sync, AI, Stripe, SEO, TapScore
drizzle/                  generated SQL migrations
scripts/                  migrate, seed and administrator creation
public/images/            seeded business photography
public/brand/             logo and favicon source assets
Dockerfile
docker-compose.yml
Caddyfile
.env.example
```

## Data model

The complete schema has **39 tables** (migrations `0001`–`0007`). Core entities are `users`, `businesses`, `business_members`, `categories`, `cities`, `reviews`, `review_responses`, `review_helpful`, `review_reports`, `verification_records`, `tap_score_snapshots`, `business_views`, `scan_tags`, `scan_events`, `digital_cards`, `ad_campaigns`, `ad_events`, `products`, `orders`, `order_items`, `payments`, `stripe_events`, `ai_searches`, `media`, `audit_logs`, and `settings`.

Migration `0006` adds `claim_requests`, `google_business_connections`, and `google_review_cache`. Migration `0007` adds `claim_business_locks`, a portable singleton business-ID lock table. Legacy merchandise/order tables are retained for recordkeeping even though the public storefront is retired.

Business rows carry denormalized `ratingAvg`, `reviewCount`, `tapScore`, `responseRate`, and `views`. First-party reviews and public SEO counts remain separate from Google's authorized temporary view. External directory/social fields are links, not imported review archives. Ownership approval sets `claimedAt` and the BASIC verification badge.

## Ownership claiming and verification

`claim_requests` records the claimant, business, channel, published proof recipient/domain, hashed one-time code, expiry, attempts, status, delivery status, and review evidence. No original code is stored. The proof channel is DNS TXT, business email, or business SMS; an arbitrary recipient is not accepted.

The durable `claim_business_locks` row prevents concurrent active claims for the same business. Claim creation performs `INSERT ... ON DUPLICATE KEY UPDATE` against that singleton lock, then locking reads of the business, owner membership, and active claims inside a transaction. The per-business lock does not rely on generated columns or database-specific partial indexes, so the workflow can be replayed on the portable MySQL schema. Duplicate-key errors become safe ownership conflicts rather than two successful claims. Expired requests are effective `EXPIRED` even if their stored status was pending; their eligibility can be released safely and a fresh proof can rotate the code/hash.

A successful contact-control proof moves the request to `VERIFIED`, still without a dashboard membership. Only an administrator can approve the request. Transactional approval rechecks ownership, assigns one OWNER membership, writes `verification_records`, sets the claim timestamp/basic badge, and records audit history. Manual evidence approval requires notes and is available only as an explicit exception to proof. Cancellation and rejection never grant access. Claims on demo or already-managed listings are blocked. Ownership proof is separate from identity/license/insurance/address credential verification.

Claimant APIs are `/api/claims` and `/api/claims/[id]`; admin decisions are `/api/admin/claims` and `/api/admin/claims/[id]`. Owner tracker UI is `/dashboard/claims`; admin queue UI is `/admin/claims`; the public profile links to `/claim/[slug]`. Email/SMS use the existing delivery adapters and record provider failure honestly. When delivery is unavailable, DNS proof and an explicitly evidenced manual admin review remain the paths forward.

## Google Business Profile integration

Google Business Profile integration is configured in `lib/google-provider.ts` and `lib/google-sync.ts`. The stable v4 flow uses:

- `https://mybusinessaccountmanagement.googleapis.com/v1/accounts` for account discovery.
- `https://mybusinessbusinessinformation.googleapis.com/v1/{account}/locations` with a limited read mask for location discovery.
- `https://mybusiness.googleapis.com/v4/accounts/{accountId}/locations/{locationId}/reviews` with bounded page size, update-time descending order, and at most 250 unique reviews per sync.

OAuth requests `openid email https://www.googleapis.com/auth/business.manage`, offline access, and consent. State is a signed ten-minute JWT scoped to user/business and bound to a nonce cookie. Callback state and user ownership are validated before tokens are saved. Access and refresh tokens are encrypted with AES-256-GCM, using the configured integration key; token metadata and scopes are stored separately. Reconnect/refresh failure is surfaced honestly. Disconnect deletes encrypted credentials and temporary review copies. The management scope grants write capability even though this implementation uses read-only operations; it never modifies Google reviews, replies, or listing content.

Only an approved owner of a real, non-demo listing can connect. Google accounts/locations are discovered live, and the owner selects a verified location. The v4 review adapter supports bounded pagination, timeout/retry/backoff, stable resource deduplication, refreshed access tokens, and truthful partial/error states. Google remains the source of truth, with original text, ratings, timestamps, and existing replies unchanged. A connection alone does not guarantee API approval or quota; zero QPM/unapproved projects fail closed.

### Policy-compliant storage boundary

Google's policy prohibits permanent storage/indexing/public republishing of Business Profile API content outside the project, subject to limited policy exceptions. This implementation does **not** import Google reviews into first-party reviews, public review lists, review counts, TapScore, or public SEO. It keeps an encrypted, owner-scoped temporary view, with review payloads expiring after 29 days (less than the 30-calendar-day policy limit). At most 250 reviews are copied for this performance view. Expiry purges also run when synchronization is disabled. Public pages keep Google attribution and manual outbound links only; the private owner view is clearly labeled as not TapScore and not a complete import.

The `/dashboard/settings` server component reads only the owner's fresh cache and renders it through the Google manager when the owner opts to view it. The protected `POST /api/cron/google-reviews` endpoint requires `Authorization: Bearer CRON_SECRET`, always purges expired copies, and, when enabled, processes at most eight eligible connections per run. The VPS should invoke it hourly. `GOOGLE_REVIEW_SYNC_ENABLED` defaults to false; OAuth credentials, the encryption key, Google Cloud/API approval, and API enablement must be configured before a live sync is claimed. See `GOOGLE_REVIEW_SYNC_REPORT.md` for sources and activation steps.

## Rendering and SEO

Public business, city, and category pages are server components with `generateMetadata`, canonical URLs from `NEXT_PUBLIC_SITE_URL`, JSON-LD, and real 404s. `sitemap.ts` and `robots.ts` are generated from the database. Pending/rejected cities are excluded until approval. Listing pages support server-side filtering. Authenticated dashboards and Google private review content are dynamic and `noindex`; Google reviews are not published in SEO markup.

## Design system

The existing premium visual reference is a clean white directory with royal-blue accents, compact cards, and strong trust signals. The implementation retains that foundation with consistent typography and an 8px spacing scale. Ownership proof cards, the owner tracker, admin review queue, and Google controls use the same Card, Button, Input, Badge, and dashboard primitives.

Brand blue is `#0B5CFF` (hover `#0847C7`), trust green `#0E9F6E`, warning amber `#F5A524`, danger red `#E5484D`. Light surfaces are page `#F6F8FC`, card `#FFFFFF`, border `#E3E8F0`, ink `#0B1220`, muted `#5B6475`. Dark surfaces use page `#080D17`, card `#0F1726`, elevated `#162134`, border `#233047`. Plus Jakarta Sans is used for display/headings and Inter for body/UI. Cards use 16px radii, controls 12px, restrained shadows, and brand-colored focus rings. The signal-arc mark and verified check carry the trust identity.

The layouts are responsive: single-column claim proof cards and mobile dashboard navigation at 390px, two-column desktop review/admin views, scroll-safe code blocks with break-all, and mobile buttons that wrap rather than overflow. Motion is quiet and respects reduced-motion preferences. Existing AI search, free registration, ZIP/geolocation, city creation, Review HQ, and digital-card behavior are preserved.

## Security

Passwords are hashed with bcrypt. Sessions are signed JWTs in an HttpOnly cookie (`SameSite=None; Secure` when `COOKIE_SECURE=true`; `SameSite=Lax` for plain HTTP local use). Every claim/Google mutation validates Zod input, checks session/ownership/admin access, and does not trust a client business ID. Claim creation/verification is rate-limited; one-time codes are hashed, bounded by attempts and expiry, and never returned to another claimant.

Uploads are size/MIME-limited, random-key named, and served with safe content types. Stripe webhooks verify the raw request body. Login and AI endpoints use the existing in-memory rate limiter. Google tokens use authenticated encryption, owner-scoped cache access, signed OAuth state, nonce validation, and redirect allowlisting through configured origins. Secrets remain server-side and are excluded from git/Docker build context. Back up the database and uploads; test restores before launch.

## Deployment

The Dockerfile uses a shared Alpine/Node 22 base, a `deps` stage, a `builder` stage for the Next.js standalone output, and a minimal non-root `runner`. The `migrate` Compose service applies Drizzle migrations and optionally the guarded seed before the app starts. The app listens on `0.0.0.0:3000` inside the container, is published on `127.0.0.1:3000`, and can be fronted by Caddy for HTTPS. MySQL data, uploads, and Caddy state are named volumes. Runtime configuration comes from environment variables; no Manus-specific runtime value is required.

The production image runs `node server.js` from `.next/standalone` with `public/` and `.next/static` copied in. `/api/health` is the unauthenticated readiness endpoint. Docker is unavailable in this build sandbox, so Compose is documented and reviewed but must be validated on the target VPS. Google credentials/API approval are external operator steps; Docker availability alone does not enable live review synchronization.
