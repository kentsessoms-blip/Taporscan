# Tap or Scan

**Find. List. Promote. Be Trusted.**

Tap or Scan is a local business directory and AI-assisted business search engine. It combines verified profiles, first-party reviews, owner responses, a transparent TapScore ranking, digital business cards, QR/NFC scan tags, a branded merchandise store, subscriptions, and advertising in one self-hostable application.

This repository contains the complete frontend, backend, database schema, API routes, owner dashboard, administrator console, and Docker deployment for running Tap or Scan on your own VPS. No Manus hosting is required in production.

---

## What is included

| Area | Capabilities |
| --- | --- |
| Public directory | Homepage, keyword search, AI search, free visibility scan, category/city indexes, business profiles, trust and legal pages, sitemap, robots, branded 404 |
| Business profiles | Photos and gallery, description, hours, services, contact details, all business links, review headquarters, verification badge, review distribution, TapScore breakdown |
| Reviews | Star ratings, written reviews, optional photos, helpful votes, abuse reports, owner responses, review request kit, cross-platform reputation dashboard, moderation trail |
| Review headquarters | One review editor, copy-once buttons for Google/Facebook/Yelp/Bing/Yahoo/Tripadvisor/Trustpilot, Web Share, platform click tracking, and a public `/reviews` hub. External reviews are never invented or auto-posted without platform authorization. |
| Visibility scanner | Free `/scan` audit of website health, Google/Yelp signals when APIs are connected, linked-profile signals, prioritized recommendations, and shareable saved reports |
| AI search | Natural-language intent and service-category inference, city/category filters, relevant ranked recommendations with reasons, deterministic fallback when no AI key is configured |
| TapScore | Transparent 0–100 visibility score built from rating strength, review recency, completeness, verification, responsiveness, and engagement; weekly snapshots |
| Owner dashboard | Business switcher, onboarding, profile editor, review inbox with AI reply drafts, review-request kit, cross-platform reputation summary, verification submission, TapScore detail, AI promotion drafts, digital card editor, QR/NFC tags, ad campaigns, merchandise orders, billing |
| Admin console | Overview, business management, verification queue, review/report moderation, users, categories and cities, ads, orders/payments, site settings, audit log |
| Digital presence | Public digital card per business, vCard download, QR codes, scan redirect and scan analytics, NFC-ready tag URLs |
| Commerce | Product catalog, cart, Stripe Checkout (or built-in mock checkout), order history, inventory updates, subscription plans |
| Advertising | Campaign creation, budget, placement, impression/click tracking, Stripe payment or mock activation |
| SEO | Per-page metadata, canonical URLs, Open Graph, JSON-LD for businesses and breadcrumbs, city/category landing pages, sitemap |
| Accessibility | Semantic landmarks, labeled controls, keyboard focus states, reduced-motion support, responsive layouts from 375 px upward |

### Stack

- **Next.js 15** App Router, React 19, TypeScript
- **Tailwind CSS 3** with a custom design system, light mode default and dark mode
- **MySQL 8** with **Drizzle ORM** migrations
- **Custom authentication**: bcrypt password hashing, signed JWT session cookie (`jose`), role-based admin access, business membership ownership checks
- **Stripe** subscriptions, merchandise, and advertising checkout with signed webhooks
- **OpenAI-compatible** chat completions for AI search and promotion copy, with a deterministic local fallback
- **Local disk uploads** resized with sharp and served through an authenticated media route
- **Docker Compose** with MySQL, a one-shot migration/seed service, the Next.js standalone runtime, and optional Caddy HTTPS

---

## Quick start with Docker

### 1. Prerequisites

- A Linux VPS (Ubuntu 22.04/24.04 recommended) with Docker Engine 24+ and the Docker Compose plugin
- At least 2 GB RAM and 10 GB free disk (4 GB RAM recommended for comfortable MySQL + Next.js operation)
- A domain name if you want public HTTPS

### 2. Get the code and configure

```bash
git clone <your-repository-url> taporscan
cd taporscan
cp .env.example .env
```

Edit `.env`. At minimum:

```dotenv
AUTH_SECRET=<output of: openssl rand -base64 48>
NEXT_PUBLIC_SITE_URL=https://your-domain.com
COOKIE_SECURE=true
MYSQL_PASSWORD=<a URL-safe password: letters, digits, - and _>
MYSQL_ROOT_PASSWORD=<a long random password>
SEED_ON_START=true   # demo data; use false for a clean production install
```

`DATABASE_URL` in `.env.example` is for local development. Docker Compose overrides it with the `db` service hostname. If you change `MYSQL_USER`, `MYSQL_PASSWORD`, or `MYSQL_DATABASE`, keep the password URL-safe so it remains valid inside the connection URL.

### 3. Start the stack

For local/private access on the VPS:

```bash
docker compose up -d --build
```

This builds the application, starts MySQL, waits for the database to become healthy, applies migrations, seeds demo data if `SEED_ON_START=true`, and starts the app on `127.0.0.1:3000` (not exposed publicly).

Verify:

```bash
docker compose ps
curl http://127.0.0.1:3000/api/health
```

`/api/health` returns `{"status":"ok",...}` when the app and database are reachable.

To reach the app from your laptop without a public web server:

```bash
ssh -L 3000:127.0.0.1:3000 user@your-vps
# then open http://localhost:3000
```

### 4. Add HTTPS with Caddy

Point your domain's DNS `A`/`AAAA` records at the VPS, then set in `.env`:

```dotenv
SITE_ADDRESS=your-domain.com
ACME_EMAIL=you@example.com
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

Start the optional proxy profile:

```bash
docker compose --profile proxy up -d --build
```

Caddy obtains and renews a Let's Encrypt certificate automatically and proxies to the app. Ports 80 and 443 must be open in the VPS firewall. The app itself stays bound to `127.0.0.1:3000`.

To use plain HTTP for a quick test, leave `SITE_ADDRESS=http://localhost`; Caddy serves on port 80 without TLS.

### 5. First-run seed accounts

When `SEED_ON_START=true` and the database has no businesses, the seed creates a realistic Marin County demo directory and these accounts:

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@taporscan.app` | `Admin123!` |
| Business owner | `owner@sunridgesolar.com` | `Owner123!` |
| Customer | `demo@taporscan.app` | `Demo123!` |

**Change or remove these accounts before exposing a real production site.** After the first successful start, set `SEED_ON_START=false` in `.env` so restarts never attempt to seed again.

### Creating an administrator without demo data

For a clean production install, keep `SEED_ON_START=false` and create your administrator explicitly:

```bash
docker compose run --rm migrate pnpm admin:create \
  --email you@example.com \
  --password 'a-long-password' \
  --name 'Your Name'
```

The command uses the builder image (which includes the migration tooling) and the same database connection as the app. It creates the account if it does not exist, or promotes an existing user to `ADMIN`. Use `--reset-password` to replace an existing account's password. The password must be at least 12 characters.

### 6. Stop, restart, and logs

```bash
docker compose logs -f app          # application logs
docker compose logs -f migrate      # migration/seed logs
docker compose restart app          # restart the app
docker compose down                 # stop containers (data volumes remain)
docker compose down -v              # DESTROYS database and uploads — do not use casually
```

---

## Configuration reference

All values live in `.env` (gitignored). `.env.example` is the safe template.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MySQL connection string. Compose builds it from the `MYSQL_*` values; local development can point at localhost. |
| `AUTH_SECRET` | Yes | Long random secret used to sign session JWTs. Changing it logs everyone out. |
| `COOKIE_SECURE` | Yes | `true` for HTTPS/production, `false` for plain HTTP local development. |
| `NEXT_PUBLIC_SITE_URL` | Production | Public origin for canonical URLs, Open Graph, sitemap, Stripe return URLs, and QR codes. No trailing slash. |
| `UPLOAD_DIR` | Yes | Writable directory for uploaded media. Compose mounts `/data/uploads` as a named volume. |
| `MAX_UPLOAD_MB` | No | Maximum upload size in MB (default 8). |
| `OPENAI_API_KEY` | No | Enables live AI answers and promotion drafts. Without it, deterministic fallbacks are used. |
| `OPENAI_BASE_URL` | No | OpenAI-compatible base URL (OpenAI, Azure OpenAI, OpenRouter, Ollama, vLLM, etc.). |
| `OPENAI_MODEL` | No | Model name, default `gpt-4o-mini`. |
| `STRIPE_SECRET_KEY` | No | Enables real Stripe Checkout when `STRIPE_MOCK=false`. |
| `STRIPE_WEBHOOK_SECRET` | With Stripe | Signing secret for `/api/stripe/webhook`. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | With Stripe | Browser publishable key. |
| `STRIPE_PRICE_PRO` | With Stripe | Stripe Price ID for the $79/month Pro plan. |
| `STRIPE_PRICE_BUSINESS` | With Stripe | Stripe Price ID for the $199/month Business plan. |
| `STRIPE_MOCK` | Yes | `true` uses the built-in mock checkout and plan upgrades; `false` uses Stripe. |
| `SEED_ON_START` | Docker | Seeds demo data only when the database is empty. Use `true` for a demo install; keep `false` for production. |
| `MYSQL_*` | Docker | Database name, user, user password, and root password for the MySQL container. |
| `SITE_ADDRESS` | Caddy | Caddy site address. Use `your-domain.com` for automatic HTTPS or `http://localhost` for plain HTTP. |
| `ACME_EMAIL` | Caddy | Let's Encrypt account email. |

### Security notes

- Never commit `.env` or real API keys. The included `.gitignore` and `.dockerignore` exclude them.
- Use a unique, long `AUTH_SECRET`; do not reuse the example value.
- Keep MySQL unexposed. The Compose stack does not publish port 3306.
- The app binds to `127.0.0.1:3000`; expose it through Caddy or an SSH tunnel, not a public port.
- Review the seeded demo accounts and remove/disable them for a real deployment.
- Put the VPS behind a firewall allowing only SSH, HTTP, and HTTPS.

---

## Local development without Docker

### Requirements

- Node.js 22+
- pnpm 11 (`corepack enable` or `npm i -g pnpm@11.25.0`)
- MySQL 8 reachable from your machine

### Steps

```bash
pnpm install
cp .env.example .env.local
# edit .env.local with your local MySQL URL and secrets
pnpm db:migrate
pnpm db:seed          # optional demo directory
pnpm dev
```

Open `http://localhost:3000`.

Useful commands:

```bash
pnpm typecheck        # TypeScript, no emit
pnpm test             # TapScore unit tests
pnpm build            # production build
pnpm start            # start the built app (next start)
pnpm db:generate      # generate a migration from schema changes
pnpm db:migrate       # apply pending migrations
pnpm db:seed          # seed only when the database has no businesses
pnpm admin:create     # create/promote an administrator without demo data
pnpm db:seed -- --force   # reseed demo data (destructive to existing demo content)
pnpm db:studio        # Drizzle Studio
```

### Database migrations

The schema lives in `lib/db/schema.ts`. After changing it:

```bash
pnpm db:generate
pnpm db:migrate
```

Commit the generated SQL files in `drizzle/`. The Docker `migrate` service runs `pnpm db:migrate` on every stack start, so migrations are applied before the new app container starts.

### Uploads

Development defaults to `./data/uploads`; Docker uses `/data/uploads` backed by the `uploads` named volume. Uploaded files are served through `/api/media/[...key]`, which validates the key and applies resizing with sharp. Back up the uploads volume together with the database.

---

## Stripe setup

The app ships with `STRIPE_MOCK=true`, so subscriptions, merchandise checkout, and ad purchases work end-to-end without Stripe keys. Use mock mode for demos and acceptance testing.

To enable live payments:

1. Create a Stripe account and two recurring monthly prices:
   - Pro: **$79/month**
   - Business: **$199/month**
2. Put the secret key, publishable key, and both price IDs in `.env`:
   ```dotenv
   STRIPE_SECRET_KEY=sk_live_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_PRICE_PRO=price_...
   STRIPE_PRICE_BUSINESS=price_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_MOCK=false
   ```
3. Add a webhook endpoint in Stripe:
   - URL: `https://your-domain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
4. Restart the app after changing environment values:
   ```bash
   docker compose up -d --build
   ```

The webhook is idempotent: event IDs are stored in `stripe_events`, duplicates are ignored, and failed processing removes the event row so Stripe can retry. Subscription upgrades set the business plan and status; cancellations return the business to Free.

For local webhook testing, use the Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### Ad and merchandise checkout

The same Stripe account powers merchandise and ad purchases. Orders are marked paid and inventory is decremented by the webhook. In mock mode, orders are marked paid immediately and inventory is adjusted without contacting Stripe.

---

## AI setup

Tap or Scan uses an OpenAI-compatible chat completions endpoint. Configure one of:

- **OpenAI**: `OPENAI_API_KEY=sk-...`, `OPENAI_BASE_URL=https://api.openai.com/v1`
- **Azure OpenAI / OpenRouter / other gateway**: set the compatible base URL and model name
- **Local Ollama or vLLM**: point `OPENAI_BASE_URL` at your local endpoint and set the served model name

Without a key, AI search returns a deterministic, keyword-backed answer and recommendations. The UI labels this state clearly rather than failing. Promotion tools also produce template-based copy in fallback mode. No AI key is required to run the directory, reviews, cards, tags, store, or dashboards.

AI answers are generated from published profile data only. They are not a guarantee of availability, price, or quality; the UI tells users to confirm details with the business.

### Optional live web search citations

AI search can also display cited live web sources alongside the directory shortlist. Configure one of these providers in `.env`:

```bash
WEB_SEARCH_PROVIDER=brave   # brave | serper | tavily
BRAVE_SEARCH_API_KEY=
# or
SERPER_API_KEY=
# or
TAVILY_API_KEY=
```

The AI answer still recommends only published Tap or Scan profiles; live web results are rendered in a separate "Live web context" block with title, domain, snippet, and outbound link. Without a provider key, the UI says "Live web search is not connected" and does not invent citations. Provider usage may incur charges.

---

## Visibility scanner and listing integrations

The public `/scan` page runs a free business visibility scan and saves a shareable report at `/scan/<id>`. It combines three sources:

1. **Live website crawl** — reachability, HTTPS, title, meta description, H1 count, click-to-call phone, street address, LocalBusiness JSON-LD, mobile viewport, canonical URL, and social/listing links found in the homepage HTML.
2. **Tap or Scan profile data** — whether a matching published profile exists, its verified status, TapScore, review summary, and owner-supplied directory links.
3. **Optional listing APIs** — Google Places API (New) and Yelp Fusion are checked live only when their keys are configured. A zero-result API response is shown as **Not located**. Without a key, the platform is shown as **API not connected**, never as verified.

Other platforms (Facebook, Instagram, LinkedIn, Tripadvisor, Trustpilot, Bing, Apple Maps, BBB) are shown as **Linked** only when a link is found on the website or the Tap or Scan profile. Everything else is **Check required**. The report is directional, not a guarantee of ranking or review placement.

Configure live Google/Yelp checks in `.env`:

```bash
GOOGLE_PLACES_API_KEY=your-google-places-api-key
YELP_API_KEY=your-yelp-fusion-api-key
```

The Google key needs the Places API (New) enabled and billing configured. The Yelp key needs access to the Fusion Business Search endpoint. API usage may incur provider charges; the app does not call either provider unless the key is present. Public scans are limited to 6 per hour per IP and saved in the `visibility_scans` table. Run `pnpm db:migrate` after deploying this version.

Scans run while a business owner is signed in are linked to their matching business by website hostname or business name. Owners can review their latest score, score change, best score, 30-day activity, a 12-scan trend chart, and the full report list at `/dashboard/visibility`. The page supports prefilled rescan links, and public scans run while signed out are deliberately not attached to any account. Dashboard visibility is private and excluded from the sitemap.

### Review headquarters boundaries

Tap or Scan can publish first-party reviews and can copy a customer's review text so they can paste it into another platform. It does **not** auto-submit reviews to Google, Facebook, Yelp, Bing, Yahoo, Tripadvisor, Trustpilot, or ChatGPT. Those platforms require the reviewer to post through their own authorized account/API, and each has its own policies. The UI states this explicitly. External platform ratings and review counts in the owner dashboard are owner-supplied directory-link metadata unless a supported platform connection is added later; they are not imported review records.

---

## QR codes, NFC tags, and digital cards

Each business can create:

- A public digital card at `/card/<slug>` with contact actions, vCard download, social links, and a QR code
- Scan tags at `/s/<code>` that record a scan event and redirect to the business profile or card
- Downloadable QR images generated server-side with the `qrcode` package

For NFC, write the tag URL (`https://your-domain.com/s/<code>`) to an NTAG213/215/216 sticker or card using any NDEF writer app. The app does not require a hardware integration; any URL-writing NFC tool works. QR standees and NFC cards can be ordered through the store or produced locally.

---

## SEO

- `NEXT_PUBLIC_SITE_URL` must be set to the canonical public origin in production so metadata, sitemap entries, Open Graph images, and JSON-LD use absolute URLs.
- `/sitemap.xml` is generated from published businesses, categories, cities, and static pages.
- `/robots.txt` allows public pages and excludes authenticated dashboards/admin routes.
- Business profiles emit `LocalBusiness` JSON-LD; city and category pages emit breadcrumb metadata.
- Every public page has a canonical URL when the site origin is configured.

After launch, submit `https://your-domain.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Tests

The repository includes focused unit tests for the TapScore formula:

```bash
pnpm test
```

Type checking and a production build are the other required checks before deploying:

```bash
pnpm typecheck
pnpm build
```

---

## Backups and upgrades

### Backup

```bash
# Database
docker compose exec -T db sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines --triggers "$MYSQL_DATABASE"' > backup-$(date +%F).sql

# Uploads
docker run --rm -v taporscan_uploads:/data -v "$PWD":/backup alpine tar czf /backup/uploads-$(date +%F).tar.gz -C /data .
```

Store backups off the VPS. Test a restore on a staging database before relying on it.

### Upgrade

```bash
git pull
docker compose up -d --build
```

The `migrate` service applies new migrations before the app starts. Uploads and database data live in named volumes and survive rebuilds.

### Restore

```bash
docker compose stop app
docker compose exec -T db sh -c 'mysql -u root -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < backup.sql
docker compose start app
```

---

## Project structure

```text
app/
  (public)/                 public pages: home, search, business, city, category,
                            scan, reviews, pricing, store, cart, trust/legal pages
  card/[slug]/              digital business card + vCard endpoint
  s/[code]/                 QR/NFC scan redirect and scan logging
  dashboard/                owner dashboard (profile, reviews, verification,
                            TapScore, AI tools, card, tags, ads, orders, billing)
  admin/                    administrator console
  api/                      REST API routes (auth, reviews, AI, uploads, cards,
                            tags, ads, checkout, webhooks, admin, health)
components/                 shared UI, dashboard and admin components
lib/
  db/schema.ts              28-table Drizzle schema
  db/index.ts               lazy MySQL pool and Drizzle client
  auth.ts                   bcrypt/JWT sessions, roles, ownership
  queries.ts                public/dashboard/admin data access
  tapscore.ts               ranking formula
  ai.ts                     AI search and promotion service with fallback
  stripe.ts                 Stripe helpers and mock mode
  uploads.ts                sharp upload pipeline
  seo.ts                    metadata and JSON-LD
drizzle/                    SQL migrations
scripts/                    migrate.ts, seed.ts
public/                     brand assets, product images, route manifest
Dockerfile                  multi-stage standalone image
docker-compose.yml          MySQL + migrate + app + optional Caddy
Caddyfile                   HTTPS reverse proxy
```

### Key API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Sign out |
| `GET` | `/api/auth/me` | Current session |
| `GET/POST` | `/api/businesses` | List/create businesses |
| `PATCH` | `/api/businesses/[id]` | Update owned business |
| `POST` | `/api/reviews` | Submit review |
| `POST` | `/api/reviews/[id]/helpful` | Mark helpful |
| `POST` | `/api/reviews/[id]/report` | Report review |
| `POST` | `/api/reviews/[id]/response` | Owner reply |
| `POST` | `/api/reviews/track` | Record a review-platform click |
| `POST` | `/api/ai/search` | AI business search |
| `POST` | `/api/ai/promote` | Generate promotion copy |
| `POST` | `/api/visibility/scan` | Run and save a free visibility scan |
| `POST` | `/api/upload` | Upload/resize image |
| `GET` | `/api/media/[...key]` | Serve uploaded media |
| `POST` | `/api/cards` | Save digital card |
| `POST` | `/api/tags` | Create scan tag |
| `GET` | `/api/tags/[id]/qr` | QR image |
| `POST` | `/api/checkout/subscription` | Start plan checkout |
| `POST` | `/api/checkout/merch` | Start merchandise checkout |
| `POST` | `/api/checkout/ad` | Start ad checkout |
| `POST` | `/api/stripe/webhook` | Signed Stripe events |
| `GET` | `/api/health` | Liveness/readiness |
| `GET` | `/api/ads/impression` | Ad impression pixel |
| `GET` | `/api/ads/click` | Ad click redirect |
| `POST` | `/api/track/view` | Business profile view |
| `POST` | `/api/track/card` | Digital card view |

Admin mutations live under `/api/admin/*` and require the `ADMIN` role. Owner routes verify business membership; they never trust a business ID from the client without an ownership check.

---

## Health checks and monitoring

- Application: `GET /api/health` returns 200 when the database responds; 503 otherwise.
- Compose uses this endpoint for the app healthcheck and for Caddy startup ordering.
- Container logs: `docker compose logs -f app`.
- Recommended external checks: Uptime Kuma, Healthchecks.io, or your VPS provider's monitor against `https://your-domain.com/api/health`.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `DATABASE_URL is not configured` | `.env` missing or app started outside Compose | Copy `.env.example` to `.env`, or export `DATABASE_URL` |
| App exits at startup | MySQL not ready | Check `docker compose ps` and `docker compose logs db`; the migrate service waits for health |
| `Access denied for user` | Password mismatch or special characters | Keep `MYSQL_PASSWORD` URL-safe and recreate the database volume if credentials changed |
| Login succeeds but session drops | `COOKIE_SECURE=true` on plain HTTP | Set `COOKIE_SECURE=false` for local HTTP |
| Stripe checkout returns 503 | `STRIPE_MOCK=false` without keys/prices | Fill Stripe variables or set `STRIPE_MOCK=true` |
| AI search says fallback | No `OPENAI_API_KEY` or gateway unreachable | Configure a compatible endpoint; fallback is intentional |
| Uploads disappear after rebuild | `UPLOAD_DIR` not mounted | Keep the `uploads:/data/uploads` volume mapping |
| Images 404 in production | `public/` missing from image | Rebuild with the included Dockerfile; it copies `public/` and `.next/static` |
| Caddy cannot get a certificate | DNS not pointing at VPS or ports 80/443 closed | Fix DNS/firewall; check `docker compose logs caddy` |

---

## License and ownership

This is a complete application scaffold delivered for the Tap or Scan project. Replace the demo business data, seeded accounts, legal copy, and placeholder product photography with your own before a public launch. The code is yours to deploy and modify on infrastructure you control.
