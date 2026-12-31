# Tap or Scan architecture

## Product

Tap or Scan is a self-hosted business directory, review platform, verification layer, and AI business search engine. The public product helps people find trusted local businesses, compare them, and leave verified reviews. The business product gives owners a profile, review inbox, verification record, TapScore, AI promotion tools, digital card, QR/NFC tags, ads, and billing. The admin product moderates the marketplace.

The application is a single Next.js 15 deployment with a MySQL 8 database. It runs on any VPS through Docker Compose and does not depend on Manus hosting at runtime. The Manus project database is used for the live preview; the same schema and migrations run against the MySQL service in Docker.

## Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 App Router, React 19, TypeScript | Server rendering for SEO, route handlers for the API, one deployable unit. |
| Styling | Tailwind CSS 3.4, CSS variables, `next-themes` | Fast responsive UI, white default, class-based dark mode. |
| Database | MySQL 8, Drizzle ORM, mysql2 | Portable SQL database, typed schema, SQL migrations, pool control for the managed database's idle timeout. |
| Auth | Custom email/password, bcryptjs, jose JWT, HttpOnly cookie | No external identity provider, works on any VPS, roles for user/owner/admin. |
| Files | Local upload directory, served through an authenticated media route, sharp for image resizing | No object-storage vendor required. Docker volume persists uploads. |
| AI | OpenAI-compatible chat completions over `fetch` | Works with OpenAI, Azure OpenAI, OpenRouter, Ollama, or any compatible gateway. Deterministic keyword fallback when no key is configured. |
| Payments | Stripe Checkout, Billing, and webhooks via the Stripe Node SDK | Subscriptions, ads, and merchandise. Mock mode for local demos without keys. |
| QR | `qrcode` package | QR generation for tags, cards, and print assets. |
| Maps | Outbound directions links | No map API key or tile dependency in the core app. |
| Deployment | Multi-stage Dockerfile, Docker Compose, optional Caddy | App + MySQL + volume + reverse proxy with automatic HTTPS. |

## Directory structure

```
app/                      routes, layouts, metadata, API route handlers
  (public)/               public directory pages
  dashboard/              business owner area
  admin/                  administrator area
  api/                    auth, AI, reviews, uploads, Stripe, tracking
components/               shared UI, forms, cards, dashboard shells
lib/                      db, auth, AI, Stripe, SEO, TapScore, validation
drizzle/                  generated SQL migrations
scripts/                  migrate and seed scripts
public/images/            seeded business and product photography
public/brand/             logo and favicon source assets
Dockerfile
docker-compose.yml
Caddyfile
.env.example
```

## Data model

Core entities (26 tables): `users`, `businesses`, `business_members`, `categories`, `cities`, `reviews`, `review_responses`, `review_helpful`, `review_reports`, `verification_records`, `tap_score_snapshots`, `business_views`, `scan_tags`, `scan_events`, `digital_cards`, `ad_campaigns`, `ad_events`, `products`, `orders`, `order_items`, `payments`, `stripe_events`, `ai_searches`, `media`, `audit_logs`, `settings`.

The business row carries denormalized `ratingAvg`, `reviewCount`, `tapScore`, `responseRate`, and `views` so listing and profile pages stay fast. Reviews are first-party and carry a `source` field for seeded or imported review provenance. External directory and social links are JSON arrays on the business; they are links, not copied review archives.

## Rendering and SEO

Public business, city, and category pages are server components with `generateMetadata`, canonical URLs from `NEXT_PUBLIC_SITE_URL`, JSON-LD, and real 404s. `sitemap.ts` and `robots.ts` are generated from the database. Listing pages support server-side filtering through search params. Authenticated dashboards are dynamic and `noindex`.

## Category icons and taxonomy review

`lib/category-icons.ts` owns a shared allowlist of 35 explicitly imported Lucide icons, consumed by `CategoryIcon`. The original 15 symbols remain supported, and 20 additional symbols cover travel, rentals, retail, home goods, healthcare, and trades. Unknown database icon names render the Building2 fallback without modifying stored data. No new dependency or database migration is needed.

`docs/CATEGORY_ICON_MAPPING.md` and its JSON counterpart are review-only configuration artifacts. They contain 12 existing categories and 20 proposed additions; they are not imported by the seed script, an API route, or application startup. The reviewed 502-city discovery catalog is implemented separately below. Category configuration remains review-only; this upgrade does not change the managed demo taxonomy.

## Nationwide and worldwide city discovery

The reviewed offline catalog (`catalog/city-catalog.json`, version `2026-12-30-2`) contains 502 discovery cities: 250 US, 252 international, 170 countries and territories, all 50 US states and DC. Eight original Marin records retain their descriptions, slugs, postal codes and featured status. GeoNames CC BY 4.0 attribution is retained; representative coordinates are not verified business locations. Catalog pages are not an inventory of verified businesses.

`lib/location.ts` owns client-safe country-aware labels and `lib/city-catalog.ts` loads the offline typed catalog. Shared `CitySelect` and `CityDirectory` components provide searchable picker and US/world/all directory filters. Public search and dashboard editors use these components. The homepage preserves Marin-first promotion while search includes all active cities. City metadata, structured data, directions, cards, comparisons, reviews and vCards use full regions and the business's actual country code.

`scripts/build-city-catalog.mjs` regenerates reviewed source-derived data. `scripts/import-city-catalog.ts` is advisory-locked and batched, dry-runs by default, and never overwrites or activates existing cities. Docker startup imports missing catalog cities by default after migration; `CITY_CATALOG_ON_START=false` disables it. Owner-requested cities remain PENDING until administrator approval. No schema migration or runtime Manus dependency is introduced.

## Design system

The reference is a clean, white, blue-accented directory with compact cards and clear trust signals. The implementation keeps that clarity but uses a stronger typographic hierarchy and a consistent 8px spacing scale.

- Brand color: `#0B5CFF` electric blue. Hover `#0847C7`.
- Trust green: `#0E9F6E`. Warning amber: `#F5A524`. Danger red: `#E5484D`.
- Light surfaces: page `#F6F8FC`, card `#FFFFFF`, border `#E3E8F0`, ink `#0B1220`, muted `#5B6475`.
- Dark surfaces: page `#080D17`, card `#0F1726`, elevated `#162134`, border `#233047`, ink `#F4F7FB`, muted `#9AA7BC`.
- Type: Plus Jakarta Sans for display and headings, Inter for body and UI. Headings tight tracking; body 15-16px with 1.55 line height.
- Shape: 16px cards, 12px controls, pill filters, 1px borders, low-spread shadows.
- Signature: the signal-arc mark, the green verified check, and the TapScore ring. The arc motif appears in section dividers and empty states, never as decoration on every card.
- Interaction: fast, quiet, and obvious. Buttons have one primary action per surface. Hover lifts cards by 2px. Focus rings use the brand color with a 2px offset.
- Motion: 180ms ease-out for color and transform, 300ms for panels. No scroll-jacking. Respect `prefers-reduced-motion`.
- Mobile: single-column cards, sticky bottom action bar on profiles, bottom navigation for the public app, drawer for the full menu.

## Security

Passwords are hashed with bcrypt. Sessions are signed JWTs in an HttpOnly cookie, `SameSite=None; Secure` when `COOKIE_SECURE=true` for the embedded HTTPS preview, `SameSite=Lax` for plain HTTP local use. All mutations validate input with Zod and check ownership or admin role. Uploads are size- and MIME-limited, renamed with random keys, and served through a route that sets safe content types. Stripe webhooks verify the raw request body. Login and AI endpoints use an in-memory rate limiter.

## Owner dashboard and admin console

The owner dashboard is a server-rendered area under `/dashboard`, guarded by a session check and a `business_members` ownership check. A business switcher scopes every page to the selected business; direct IDs from the client are always re-verified. It covers onboarding, profile editing with image/gallery upload, review inbox and replies, verification submission, TapScore history, AI promotion drafts, digital card editing, QR/NFC tag management, ad campaigns, merchandise orders, and billing.

The admin console under `/admin` requires `role = ADMIN`. It covers directory metrics, business publishing/suspension, the verification queue, review and report moderation, user management, category/city taxonomy, ad campaigns, orders and payments, site settings, and an audit log. Admin mutations are isolated under `/api/admin/*` and write audit records.

## Deployment

The Dockerfile has a shared Alpine/Node 22 base, a `deps` stage, a `builder` stage that compiles the Next.js standalone output, and a minimal non-root `runner` stage. The `migrate` Compose service uses the builder image to run Drizzle migrations and, when `SEED_ON_START=true`, the idempotent seed before the app starts. The app listens on `0.0.0.0:3000` inside the container, is published only on `127.0.0.1:3000`, and is fronted by an optional Caddy profile that obtains Let's Encrypt certificates. MySQL data, uploads, and Caddy state are named volumes. The app reads all configuration from environment variables; no Manus-specific runtime value is required.

The production image runs `node server.js` from `.next/standalone`, with `public/` and `.next/static` copied into the runtime image. `/api/health` is the unauthenticated readiness endpoint used by Compose and Caddy.
