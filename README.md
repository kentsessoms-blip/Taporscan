# TapOrScan

See [TapOrScan.app deployment](PILOT.md) for the domain, Ecosystem access, Google setup and Stripe test steps.

**All Your Business Reviews. One Powerful Platform.**

**Get Found. Get Reviewed. Get Customers.**

TapOrScan is a self-hostable AI business directory, review headquarters, reputation-management platform, link hub, and marketing product. It combines a premium public directory with verified business profiles, first-party reviews and owner responses, review invitations, a customer lead inbox, competitor tracking, multiple locations, promotions, digital cards, QR/NFC destinations, Stripe subscriptions, monthly reports, and complete owner/admin dashboards.

This repository contains the frontend, backend, MySQL schema, API routes, background-job endpoints, and Docker deployment files needed to run the platform on your own VPS. Production does not depend on Manus hosting.

---

## Product direction

The public brand is **TapOrScan** with no domain extension. The main message is **All Your Business Reviews. One Powerful Platform.** and the supporting line is **Get Found. Get Reviewed. Get Customers.**

The physical product is part of the platform story, not a decorative graphic. The **TapOrScan illuminated acrylic NFC + QR review stand** is featured on the homepage at **$79** and is available by inquiry through the contact page. Customers tap an NFC phone or scan the printed QR code, land on the business's Review HQ, leave a TapOrScan review, and then copy the same review to Google, Yelp, Facebook, Tripadvisor, Trustpilot, BBB, YellowPages, Angi, or Foursquare through each platform's own authorized page. The public storefront, cart, product pages, and merchandise checkout were removed by owner request; there is no `/store` page.

Current subscription pricing:

| Plan | Price | Status |
| --- | --- | --- |
| Free business listing | $0 | Public |
| Business Pro | **$39.99/month**, no setup fee, cancel anytime | Public |
| Enterprise (legacy) | $99.99/month | Retained for existing customers; not promoted |

Optional advertising is a one-time purchase. The physical review stand is available by direct inquiry.

---

## What is included

| Area | Capabilities |
| --- | --- |
| Public directory | Premium homepage, keyword and AI search, free visibility scan, category/city indexes, business profiles, review HQ, trust/legal pages, sitemap, robots, branded 404 |
| International directory | City records carry `country`, `countryCode`, ZIP/postal code, latitude, and longitude. A business can request a new city during registration; new cities stay `PENDING` for admin review and publish automatically when approved. City pages, metadata, LocalBusiness JSON-LD, nearby-city distances, and admin forms use the location fields. |
| Business profiles | Photos, gallery, description, hours, services, contact details, platform links, review HQ, verification badge, review distribution, TapScore breakdown, location siblings |
| Business claiming | Published-business claim CTA, one-time business email/SMS/DNS TXT proof, hashed codes, expiry and attempt limits, durable concurrent-claim protection, claimant tracker, admin evidence review/approval/rejection, transactional one-owner assignment and BASIC verification badge |
| Reviews | Ratings, written reviews, photos, helpful votes, abuse reports, owner responses, verified-visit markers, moderation, public review hub |
| Review HQ | One review editor; copy-once sharing to Google, Facebook, Yelp, Bing, Yahoo, Tripadvisor, Trustpilot, BBB, YellowPages, Angi, Foursquare; platform click tracking |
| Review invitations | Unique invitation tokens, public `/review/[token]` landing pages, email delivery through Resend, SMS through Twilio, copy-link fallback, delivery status, completion tracking, owner alerts |
| Lead inbox | Public inquiry form, consent capture, owner email alert, statuses (`NEW`, `CONTACTED`, `QUALIFIED`, `WON`, `CLOSED`), notes, search, pipeline metrics |
| Competitor monitoring | Add competitors, run the existing visibility scanner, store platform ratings and visibility score snapshots |
| Multiple locations | Business Pro/legacy plans can create child locations that inherit brand details, have their own profile/reviews/SEO page, and are labeled as included with the primary subscription |
| Promotions | Coupon CRUD, active/expiry windows, redemption caps, copyable public codes on profiles |
| Monthly reports | Generated metrics snapshot, owner email delivery, dashboard history, protected cron endpoint |
| Integrations | Manual listing links, API readiness reporting, encrypted credential storage, notification log, and configured Google Business Profile read-only OAuth/v4 review synchronization |
| Google reviews | Owner-approved listing authorization, signed OAuth state/nonce, AES-256-GCM tokens, verified account/location selection, bounded v4 pagination and retries, encrypted owner-scoped temporary copies with a 29-day expiry, hourly protected purge job. No permanent/public/SEO/TapScore review import; live sync requires external API approval and credentials. |
| Team access | Owner/staff roles, add existing TapOrScan accounts, role changes, last-owner protection |
| Admin operations | Existing admin console plus a dedicated operations view for leads, invitations, platform links, notification failures, and report queue |
| Digital presence | Public digital card, vCard download, QR codes, `/s/[code]` scan redirects, NFC-ready URLs |
| Physical product | The $79 illuminated NFC + QR review stand is featured on the homepage and available by inquiry; the public storefront and cart are intentionally retired |
| Advertising | Campaign creation, budget, placement, impressions/clicks, Stripe payment or mock activation |
| SEO | Per-page metadata, canonical URLs, Open Graph, business/city/category JSON-LD, city ZIP and place coordinates, international country fields, active-city-only sitemap |
| Demo safety | Seeded users and businesses are marked `isDemo`; demo badges appear on public cards/profiles; demo login is blocked in production unless `DEMO_MODE=true`; seed refuses production unless explicitly allowed |

### Stack

- **Next.js 15** App Router, React 19, TypeScript
- **Tailwind CSS 3** design system with premium white/royal-blue styling, light mode default and dark mode
- **MySQL 8** with **Drizzle ORM** migrations (39 tables; latest migration `0008`)
- **Custom auth**: bcrypt passwords, signed JWT session cookie (`jose`), role-based admin access, business-membership ownership checks
- **Business ownership**: one-time hashed contact proof, per-business transactional locks, admin approval; ownership verification is separate from identity/license/insurance verification
- **Google Business Profile**: OAuth 2.0, encrypted tokens, stable v4 read-only Reviews API, temporary policy-compliant performance copies, protected expiry cron
- **Stripe** subscriptions and advertising checkout with signed webhooks
- **Resend** email and **Twilio** SMS adapters for invitations, lead alerts, review alerts, and monthly reports
- **OpenAI-compatible** chat completions for AI search and promotion copy, with a deterministic local fallback
- **Local disk uploads** resized with sharp and served through an authenticated media route
- **Docker Compose** with MySQL, migration/seed service, standalone Next.js runtime, and optional Caddy HTTPS

---

## Verified status in this build

This section separates tested behavior from code that needs external credentials. It is intentionally conservative.

| Capability | Status |
| --- | --- |
| Public pages, profiles, review submission, owner replies, digital cards, QR tags, visibility scanner | Implemented and exercised in local browser/API checks |
| Review invitation creation and completion | Verified end to end with a link-mode invitation: `CREATED` → public review → `COMPLETED` with review ID |
| Lead capture and pipeline update | Verified end to end; persisted status and notes confirmed |
| Coupon creation, public display, duplicate conflict | Verified; duplicate now returns HTTP 409 after database error wrapping |
| Competitor add/check/list | Verified; snapshot saved with visibility score |
| Multiple-location creation and billing guard | Verified; included location returned HTTP 409 when cancellation was attempted |
| Team add and duplicate protection | Verified against the seeded demo account |
| Manual platform link/unlink | Verified with YellowPages; API OAuth sync is not implemented |
| Monthly report generation | Verified; report persisted |
| Monthly report email without Resend | Correctly returned HTTP 503 and did not mark the report sent |
| Included-location billing control | Hidden in the billing UI and guarded by the API |
| International city creation | Verified by creating Toronto, Ontario, Canada and loading `/cities/toronto-ca` with country metadata |
| Automatic city onboarding | Verified end to end: a business registered in a new city; the city was created `PENDING`, its page returned 404, and it was absent from `/cities` and the sitemap. Publishing the business was blocked. Admin approval published the city page and sitemap entry automatically; the business then published successfully. Admin create/rename duplicate checks return 409. |
| City rejection and reopening | Verified with the admin Reject and Reopen buttons: a rejected city stayed hidden, reopening restored `PENDING`, and the Approve & publish button made the page live. |
| ZIP and geolocation | Verified ZIP, latitude, and longitude persistence; city pages show the primary ZIP, city-center coordinates, a map link, and distance-sorted nearby cities. Browser geolocation filled the coordinates in the business form. |
| Business claiming and verification | Clean production E2E: signed-out protection, real browser claimant/admin login, published-contact proof, hashed DNS code, refresh-only transient token display, wrong-proof feedback and attempts, safe onboarding without ownership, required manual evidence notes, admin approval, one owner assignment, BASIC badge/verification/audit records, duplicate/cancel/reject protection, expiry and fresh-proof recovery. Concurrent six-round isolated DB tests confirm no double ownership. Real public DNS and email/SMS delivery were not executed because external domains/providers were not configured. |
| Google synchronization and privacy | Google OAuth/API contracts and encrypted temporary-cache lifecycle are covered by mocked provider/database tests. Production E2E confirms honest unconfigured/disconnected states, ownership checks, demo protection, fail-closed connect/sync/account endpoints, bearer-protected cron, expiry purge when disabled, and visible 30-day/no-permanent-import disclosures. No real Google credentials or Business Profile API approval are supplied here, so live Google review synchronization remains pending operator activation. |
| Tests | 38 tests total: 37 pass and 1 opt-in database suite skips in the normal run; all 38 pass with RUN_DATABASE_TESTS=true on an isolated schema, including ownership/concurrency coverage. Clean production browser/API acceptance passed 76/76 checks with zero residual fixture users, businesses, claims, or locks. Browser proof/cron/auth screenshots were reviewed at desktop and 390px mobile widths with no horizontal overflow; the headless clipboard boundary was stubbed to verify the exact value passed by the UI, not a real OS clipboard. |
| Production build and runtime | Clean standalone build: 118 route entries (57 page files and 61 API handlers), 53 statically generated pages. The new claim/admin/Google routes are present. Authenticated production acceptance verifies real browser login and role changes, claim proof/approval/ownership, tracker/settings rendering, responsive layouts, and no unexpected browser errors. |
| Stripe mock checkout | Verified in local development; only enabled when `STRIPE_MOCK=true` |
| Live Stripe checkout/webhooks | Not executed here because live keys are not configured; production fails closed when keys/prices are missing |
| Resend/Twilio delivery | Adapters implemented; not executed here because provider credentials are not configured |
| Google Places/Yelp live listing checks | Not configured; the scanner reports "API not connected" rather than guessing |
| Google Business Profile review sync | OAuth and stable v4 read-only sync implemented and tested with mocked contracts, but not run live because Google Cloud credentials and Business Profile API approval are not configured. Set the variables in `.env.example`, follow `GOOGLE_REVIEW_SYNC_REPORT.md`, and enable only after approval/API activation. |
| Other platform review API sync | Not implemented for Facebook/Yelp/Tripadvisor/Trustpilot. Manual listing links work; each API requires its own approval and OAuth credentials. |
| Docker Compose build/runtime | Files are included but Docker is unavailable in this sandbox; validate on the target VPS with `docker compose up -d --build` |

External review platforms are never scraped, invented, or auto-posted without their authorization. TapOrScan publishes first-party reviews and helps a customer copy their words to platforms through the customer's own account.

---

## Quick start with Docker

### 1. Prerequisites

- A Linux VPS (Ubuntu 22.04/24.04 recommended) with Docker Engine 24+ and the Docker Compose plugin
- At least 2 GB RAM and 10 GB free disk (4 GB RAM recommended)
- A domain name for public HTTPS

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
SEED_ON_START=true   # demo data only; use false for a clean production install
```

`DATABASE_URL` in `.env.example` is for local development. Docker Compose overrides it with the `db` service hostname. Keep `MYSQL_PASSWORD` URL-safe.

### 3. Start the stack

For local/private access on the VPS:

```bash
docker compose up -d --build
```

This builds the application, starts MySQL, waits for the database to become healthy, applies migrations, seeds demo data only when `SEED_ON_START=true`, and starts the app on `127.0.0.1:3000` (not exposed publicly).

Verify:

```bash
docker compose ps
curl http://127.0.0.1:3000/api/health
```

`/api/health` returns `{"status":"ok",...}` when the app and database are reachable.

To reach the app from your laptop without a public web server:

```bash
ssh -L 3000:127.0.0.1:3000 user@your-vps
# open http://localhost:3000
```

### 4. Add HTTPS with Caddy

Point your domain's DNS `A`/`AAAA` records at the VPS, then set:

```dotenv
SITE_ADDRESS=your-domain.com
ACME_EMAIL=you@example.com
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

Start the optional proxy profile:

```bash
docker compose --profile proxy up -d --build
```

Caddy obtains and renews a Let's Encrypt certificate automatically. Ports 80 and 443 must be open in the VPS firewall. The app itself stays bound to `127.0.0.1:3000`.

### 5. First-run seed accounts

When `SEED_ON_START=true` and the database has no businesses, the seed creates a realistic Marin County demo directory and these accounts:

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@taporscan.app` | `Admin123!` |
| Business owner | `owner@sunridgesolar.com` | `Owner123!` |
| Customer | `demo@taporscan.app` | `Demo123!` |

The same seed also creates representative records for the newer modules so the dashboards can be reviewed immediately: 3 leads in different pipeline stages, 2 active offers, 2 tracked competitors with visibility snapshots, 1 review invitation link, 1 previous-month report, and 1 notification-log entry. A forced reseed clears all of these tables before rebuilding the demo set, so test rows never survive as orphans.

All seeded accounts and businesses are demonstration data and carry `isDemo`. Public cards/profiles show a **Demo listing** badge. Production login is blocked for every demo account unless `DEMO_MODE=true`. Change or remove these accounts before a real launch and set `SEED_ON_START=false`.

### Creating an administrator without demo data

```bash
docker compose run --rm migrate pnpm admin:create \
  --email you@example.com \
  --password 'a-long-password' \
  --name 'Your Name'
```

The command creates the account or promotes an existing user to `ADMIN`. Use `--reset-password` to replace an existing password. The password must be at least 12 characters.

### 6. Stop, restart, and logs

```bash
docker compose logs -f app
docker compose logs -f migrate
docker compose restart app
docker compose down
docker compose down -v   # DESTROYS database and uploads
```

---

## Configuration reference

All values live in `.env` (gitignored). `.env.example` is the safe template.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MySQL connection string. Compose builds it from the `MYSQL_*` values. |
| `TMG_GATEWAY_TAPORSCAN_TOKEN` | Shared services | Dedicated server credential. Store its verification hash in the Ecosystem Command Center. Keep all provider keys in their existing stores. |
| `AUTH_SECRET` | Yes | Long random secret used to sign session JWTs. Changing it logs everyone out. |
| `COOKIE_SECURE` | Yes | `true` for HTTPS/production, `false` for plain HTTP local development. |
| `NEXT_PUBLIC_SITE_URL` | Production | Public origin for canonical URLs, Open Graph, sitemap, Stripe returns, QR codes, and review-invite links. |
| `UPLOAD_DIR` | Yes | Writable directory for uploaded media. Compose mounts `/data/uploads` as a named volume. |
| `MAX_UPLOAD_MB` | No | Maximum upload size in MB (default 8). |
| `OPENAI_API_KEY` | No | Enables live AI answers and promotion drafts. Without it, deterministic fallbacks are used. |
| `OPENAI_BASE_URL` | No | OpenAI-compatible base URL. |
| `OPENAI_MODEL` | No | Model name, default `gpt-4o-mini`. |
| `STRIPE_SECRET_KEY` | Live billing | Stripe secret key. |
| `STRIPE_WEBHOOK_SECRET` | Live billing | Signing secret for `/api/stripe/webhook`. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Live billing | Browser publishable key. |
| `STRIPE_PRICE_PRO` | Live billing | Stripe Price ID for Business Pro **$39.99/month**. |
| `STRIPE_PRICE_BUSINESS` | Legacy billing | Stripe Price ID for legacy Enterprise **$99.99/month**. |
| `STRIPE_MOCK` | Yes | `true` is the only way to enable simulated checkout. Set `false` in production; checkout fails closed if keys/prices are absent. |
| `RESEND_API_KEY` | Optional email | Enables review invitations, lead alerts, review alerts, and monthly report email. |
| `EMAIL_FROM` | With Resend | Verified sender address. |
| `EMAIL_REPLY_TO` | Optional | Reply-to address for outbound email. |
| `TWILIO_ACCOUNT_SID` | Optional SMS | Twilio account SID. |
| `TWILIO_AUTH_TOKEN` | Optional SMS | Twilio auth token. |
| `TWILIO_FROM_NUMBER` | Optional SMS | E.164 sender number. |
| `INTEGRATION_ENCRYPTION_KEY` | Before storing API tokens | 32-byte base64 key for AES-256-GCM. Generate with `openssl rand -base64 32`. |
| `GOOGLE_CLIENT_ID` | Google OAuth | Google Cloud OAuth client ID for an approved Business Profile API project. |
| `GOOGLE_CLIENT_SECRET` | Google OAuth | Google Cloud OAuth client secret. Never expose it in browser code. |
| `GOOGLE_OAUTH_REDIRECT_URI` | Optional Google override | Exact callback URI; otherwise `${NEXT_PUBLIC_SITE_URL}/api/integrations/google/callback`. |
| `GOOGLE_REVIEW_SYNC_ENABLED` | No; default `false` | Set `true` only after OAuth, encryption, API approval, and API enablement are active. Expiry purge still runs when false. |
| `CRON_SECRET` | Monthly reports and Google sync | Bearer secret for `/api/cron/monthly-reports` and `/api/cron/google-reviews`. |
| `DEMO_MODE` | Demo installs only | `true` permits demo account login in production. Keep `false` on real installations. |
| `SEED_ON_START` | Docker | Seeds demo data only when the database is empty. Use `true` for a demo install; keep `false` for production. |
| `MYSQL_*` | Docker | Database name, user, user password, and root password. |
| `SITE_ADDRESS` | Caddy | Caddy site address. |
| `ACME_EMAIL` | Caddy | Let's Encrypt account email. |

### Notification setup

Email uses the Resend HTTP API. Verify a sending domain in Resend, then set `RESEND_API_KEY`, `EMAIL_FROM`, and optionally `EMAIL_REPLY_TO`. Without these values, the app creates invitation records and links but marks delivery as failed; it never claims a message was delivered.

SMS uses Twilio Messages. Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` (E.164). SMS consent and provider charges are the operator's responsibility.

### Integration credential encryption

`INTEGRATION_ENCRYPTION_KEY` is required before platform API tokens or Google OAuth tokens can be stored. It is used with AES-256-GCM and a per-record IV. Generate exactly 32 random bytes as base64 with `openssl rand -base64 32`. Manual listing links do not require a token. Keep this key in the server environment and back it up securely; changing it without a credential migration makes saved encrypted tokens unreadable.

### Business claiming

Publish and verify the business's own contact details before using claiming. An owner signs in, opens the public profile's **Own this business?** link, and selects business email, business SMS, or website DNS TXT proof. The server sends/holds the challenge at the published recipient only. Codes expire after 30 minutes, permit five attempts, and are stored as one-way hashes. DNS verification reads the public TXT record only; it never fetches the owner's website or follows redirects.

The original DNS value is displayed only in the session that generated/refreshed it. A reload intentionally hides it, and **Refresh DNS code** rotates it. A verified request is still pending administrator approval at `/admin/claims`; the claimant follows it at `/dashboard/claims`. Approval creates exactly one owner and a BASIC verification badge. Claims cannot be submitted for demo or already-managed listings. When email/SMS providers are absent, delivery is marked failed and the claimant is directed to support/manual review or the DNS method. Ownership proof is not identity, license, or insurance verification.

### Monthly report cron

`GET` or `POST /api/cron/monthly-reports` generates and optionally emails due reports. Protect it with:

```bash
CRON_SECRET=<long random value>
curl -fsS -X POST \
  -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.com/api/cron/monthly-reports
```

Example crontab entry for the first day of each month at 08:00:

```cron
0 8 1 * * curl -fsS -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/monthly-reports
```

### Google review expiry and synchronization cron

Google OAuth/sync is configured but disabled by default. Follow the sourced `GOOGLE_REVIEW_SYNC_REPORT.md` before adding credentials or enabling it. The protected endpoint always purges expired temporary copies, and processes at most eight eligible connections per run when enabled. Run it hourly on the VPS, even before live sync is enabled:

```cron
0 * * * * curl -fsS -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/google-reviews
```

Connections are ordered by oldest attempt, including failures. Locked, demo and unselected accounts are skipped. Encrypted page tokens resume a partial import. Apply migration `0008_google_sync_rotation` before rolling out the updated server.

The callback origin is `https://your-domain.com/api/integrations/google/callback` unless `GOOGLE_OAUTH_REDIRECT_URI` is explicitly set. The exact URI must be registered in Google Cloud. Requested scopes are `openid`, `email`, and Business Profile `business.manage`; the management scope is broader than read-only permission, but the implementation only uses read APIs and never alters Google reviews/replies/listing content. OAuth permission does not replace Google's Business Profile API approval.

**Google policy boundary:** do not permanently ingest Google API reviews into first-party reviews, public profiles, review counts, TapScore, or SEO. The implemented owner-only encrypted temporary view expires after 29 days, is limited to 250 reviews per sync, preserves Google attribution, and remains separate from first-party review/rating totals. Disconnect deletes encrypted tokens and temporary copies. Google is not a partner or endorser of TapOrScan.

### Demo safety

- Seeded users and businesses are marked `isDemo`.
- Public cards and profiles show **Demo listing**.
- Demo account login is blocked in production unless `DEMO_MODE=true`.
- The seed script refuses to run in production unless `DEMO_MODE=true` is set.
- `STRIPE_MOCK=true` is local-only; production checkout fails closed without live Stripe configuration.

---

## Security notes

- Never commit `.env` or real API keys. `.gitignore` and `.dockerignore` exclude them.
- Use a unique, long `AUTH_SECRET`; do not reuse the example.
- Keep MySQL unexposed. The Compose stack does not publish port 3306.
- The app binds to `127.0.0.1:3000`; expose it through Caddy or an SSH tunnel.
- Review and remove seeded demo accounts for a real deployment.
- Set `COOKIE_SECURE=true` behind HTTPS.
- Put the VPS behind a firewall allowing only SSH, HTTP, and HTTPS.
- Keep provider credentials in the server environment, never in browser code.
- Rotate `INTEGRATION_ENCRYPTION_KEY` only with a migration plan; existing encrypted tokens cannot be decrypted without the old key.
- Keep `GOOGLE_REVIEW_SYNC_ENABLED=false` until approval is active. Keep the Google cron running for expiry purge, and inspect sync errors in owner Settings.
- Claim proof recipients are restricted to published business contacts. Never ask an applicant to send their one-time code to an administrator; manual evidence review must be documented and independent.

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
pnpm test             # unit tests
pnpm build            # production build
pnpm start            # start the built app
pnpm db:generate      # generate a migration from schema changes
pnpm db:migrate       # apply pending migrations
pnpm db:seed          # seed only when the database has no businesses
pnpm admin:create     # create/promote an administrator
pnpm db:seed -- --force   # destructive demo reseed
pnpm db:studio        # Drizzle Studio
```

### Database migrations

The schema lives in `lib/db/schema.ts`. After changing it:

```bash
pnpm db:generate
pnpm db:migrate
```

Commit generated SQL in `drizzle/`. The Docker `migrate` service runs migrations before the app starts.

### Uploads

Development defaults to `./data/uploads`; Docker uses `/data/uploads` backed by the `uploads` named volume. Files are served through `/api/media/[...key]` and resized with sharp. Back up uploads with the database.

---

## Stripe setup

Local development may use `STRIPE_MOCK=true` for acceptance testing. Production must set `STRIPE_MOCK=false` and provide live keys.

To enable live payments:

1. Create a Stripe account and a recurring monthly price for Business Pro at **$39.99/month** (optional legacy Enterprise at $99.99/month).
2. Set:
   ```dotenv
   STRIPE_SECRET_KEY=sk_live_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_PRICE_PRO=price_...
   STRIPE_PRICE_BUSINESS=price_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_MOCK=false
   ```
3. Add a webhook endpoint:
   - URL: `https://your-domain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.updated`, `customer.subscription.deleted`
4. Rebuild/restart after changing environment values.

The webhook is idempotent through `stripe_events`. Subscription upgrades set the plan and status; cancellation behavior is guarded for included locations and legacy plans without a live subscription.

For local webhook testing:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### Advertising checkout

The same Stripe account powers ad purchases and subscriptions. Advertising orders are activated by the signed webhook. In mock mode, campaigns are activated immediately without contacting Stripe.

---

## AI setup

TapOrScan uses an OpenAI-compatible chat completions endpoint:

- **OpenAI**: `OPENAI_API_KEY=sk-...`, `OPENAI_BASE_URL=https://api.openai.com/v1`
- **Azure OpenAI / OpenRouter / other gateway**: compatible base URL and model name
- **Local Ollama or vLLM**: local endpoint and served model name

Without a key, AI search returns a deterministic keyword-backed answer and promotion tools use templates. The UI labels the fallback rather than failing. No AI key is required for the directory, reviews, cards, tags, or dashboards.

### Optional live web search citations

```bash
WEB_SEARCH_PROVIDER=brave   # brave | serper | tavily
BRAVE_SEARCH_API_KEY=
# or
SERPER_API_KEY=
# or
TAVILY_API_KEY=
```

The AI answer recommends only published TapOrScan profiles; live web results render in a separate block with title, domain, snippet, and outbound link. Without a provider key, the UI says live web search is not connected.

---

## Visibility scanner and platform integrations

The public `/scan` page runs a free business visibility scan and saves a shareable report at `/scan/<id>`. It combines:

1. **Live website crawl** — reachability, HTTPS, title, meta description, H1 count, click-to-call phone, street address, LocalBusiness JSON-LD, mobile viewport, canonical URL, and social/listing links.
2. **TapOrScan profile data** — matching published profile, verified status, TapScore, review summary, and owner-supplied directory links.
3. **Optional listing APIs** — Google Places API (New) and Yelp Fusion are checked live only when configured. A zero-result response is **Not located**; a missing key is **API not connected**, never verified.

Other platforms are **Linked** only when a link is found on the website or profile. Everything else is **Check required**. The report is directional, not a guarantee of ranking or review placement.

```bash
GOOGLE_PLACES_API_KEY=your-google-places-api-key
YELP_API_KEY=your-yelp-fusion-api-key
```

Public scans are limited to 6 per hour per IP and saved in `visibility_scans`. Signed-in owner scans are linked to the matching business by website hostname or name and appear at `/dashboard/visibility`.

### Review headquarters boundaries

TapOrScan publishes first-party reviews and can copy a customer's review text so they can paste it into another platform. It does **not** auto-submit reviews to Google, Facebook, Yelp, Bing, Yahoo, Tripadvisor, Trustpilot, or ChatGPT. Those platforms require the reviewer to post through their own authorized account/API. External ratings/counts are owner-supplied metadata unless a supported connection is configured. Google's authorized API view is temporary and private, not a permanent import or public TapOrScan review record.

### Integration settings

`/dashboard/settings` links manual platform listings and reports provider readiness. Google Business Profile OAuth and v4 review synchronization are implemented behind external approval/configuration; Facebook Pages, Yelp, Tripadvisor, and Trustpilot API sync remain unimplemented. The UI labels the latter as API approval required and never pretends a manual link is an API sync. A Google connection does not change Google's source-of-truth ratings or TapScore.

---

## QR codes, NFC tags, digital cards, and the review stand

Each business can create:

- A public digital card at `/card/<slug>` with contact actions, vCard download, social links, and a QR code
- Scan tags at `/s/<code>` that record a scan event and redirect to the profile, review form, or card
- Downloadable QR images generated server-side with the `qrcode` package

For NFC, write the tag URL (`https://your-domain.com/s/<code>`) to an NTAG213/215/216 sticker or card using any NDEF writer. The app does not require a hardware integration; any URL-writing NFC tool works.

The **TapOrScan illuminated acrylic NFC + QR review stand** is featured on the homepage at **$79** and is available by inquiry through the contact page. Its printed QR code and NFC chip point to the business's review destination, with the stand's platform marks reinforcing the Review HQ story.

---

## SEO

- `NEXT_PUBLIC_SITE_URL` must be the canonical public origin in production.
- `/sitemap.xml` is generated from published businesses, categories, active cities, and static pages. Pending and rejected city requests are excluded until an admin approves them.
- `/robots.txt` allows public pages and excludes authenticated dashboards/admin routes.
- Business profiles emit `LocalBusiness` JSON-LD with `addressCountry` from the city record.
- City and category pages emit breadcrumb metadata.
- Every public page has a canonical URL when the site origin is configured.

Submit `https://your-domain.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools after launch.

## Tests

```bash
pnpm test
pnpm typecheck
pnpm build
```

`pnpm test` runs **38 tests** covering city/search/TapScore behavior, claim proof and Google API contracts, with the ownership/concurrency database suite opt-in. To run the integration suite, provide a test `DATABASE_URL` and schema and explicitly enable it:

```bash
RUN_DATABASE_TESTS=true pnpm test
```

The database integration tests create temporary users, businesses, claims, and Google fixtures; they must run against an isolated test database, never production. Cleanup removes those fixture records. The final clean production acceptance run passed 76 checks, including real browser login, claim proof, admin approval, one-owner assignment, cancellation/rejection/expiry recovery, Google fail-closed states, protected cron, and mobile layout checks. No real Google credentials/API approval were used. See `GOOGLE_REVIEW_SYNC_REPORT.md` for the policy boundary and activation checklist.

---

## Backups and upgrades

### Backup

```bash
./scripts/backup.sh
```

The script writes a timestamped directory under `./backups/` containing a consistent MySQL dump, a tar archive of the Docker uploads volume, and a manifest. It does not print database credentials. Store the directory off the VPS with restricted permissions and test a restore on staging before relying on it.

### Restore

```bash
CONFIRM_RESTORE=YES ./scripts/restore.sh backups/20260101T000000Z
```

Restore is destructive: it stops the app and replaces the current database and uploads volume. The script requires the explicit confirmation variable and refuses to run without it.

### Upgrade

```bash
git pull
docker compose up -d --build
```

The `migrate` service applies new migrations before the app starts. Database and uploads live in named volumes and survive rebuilds.

---

## Project structure

```text
app/
  (public)/                 home, search, business, city, category, review invitation,
                            scan, reviews, pricing, trust/legal pages
  card/[slug]/              digital business card + vCard endpoint
  s/[code]/                 QR/NFC scan redirect and scan logging
  dashboard/                owner workspace: profile, reviews, invitations, leads,
                            competitors, locations, promotions, reports, team,
                            integrations, billing, ads, tags, card
  admin/                    administrator console + operations view
  api/                      REST API routes and cron endpoints
components/                 shared UI, dashboard and admin components
lib/
  db/schema.ts              39-table Drizzle schema
  db/index.ts               lazy MySQL pool and Drizzle client
  auth.ts                   bcrypt/JWT sessions, roles, ownership
  claim-proof.ts            contact normalization, hashed one-time codes, DNS-only proof
  claims.ts                 claim eligibility, durable locks, transactions, admin decisions
  google-provider.ts        OAuth state, encrypted provider contracts, accounts/locations/v4
  google-sync.ts            token refresh, bounded synchronization, encrypted expiry cache
  queries.ts                public/dashboard/admin data access
  tapscore.ts               ranking formula
  ai.ts                     AI search and promotion service with fallback
  stripe.ts                 Stripe helpers and fail-closed mock mode
  notifications.ts          Resend/Twilio delivery and notification log
  integrations.ts           platform catalog and readiness
  crypto.ts                 AES-256-GCM token encryption
  reports.ts                monthly report generation
  uploads.ts                sharp upload pipeline
  seo.ts                    metadata and JSON-LD
drizzle/                    SQL migrations
scripts/                    migrate.ts, seed.ts, create-admin.ts
public/                     brand assets, product images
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
| `POST` | `/api/reviews` | Submit review and complete an invitation |
| `POST` | `/api/reviews/[id]/helpful` | Mark helpful |
| `POST` | `/api/reviews/[id]/report` | Report review |
| `POST` | `/api/reviews/[id]/response` | Owner reply |
| `POST` | `/api/reviews/track` | Record a platform click |
| `GET/POST` | `/api/invitations` | List/create review invitations |
| `GET/POST` | `/api/leads` | Public capture, owner inbox |
| `PATCH` | `/api/leads` | Update lead status/notes |
| `GET/POST/PATCH/DELETE` | `/api/coupons` | Promotion management and public offers |
| `GET/POST/PATCH/DELETE` | `/api/competitors` | Competitor CRUD and visibility checks |
| `POST` | `/api/locations` | Create a child location (paid plans) |
| `GET/POST/PATCH/DELETE` | `/api/team` | Team permissions |
| `GET/POST/DELETE` | `/api/integrations` | Manual platform links and readiness |
| `GET/POST/PATCH` | `/api/reports` | Generate/list/send monthly reports |
| `GET/POST` | `/api/claims` | Ownership eligibility/status and proof creation |
| `GET/POST` | `/api/claims/[id]` | Claimant status, verify, rotate, or cancel |
| `GET/PATCH` | `/api/admin/claims` and `/api/admin/claims/[id]` | Admin claim queue and approve/reject decisions |
| `GET` | `/api/integrations/google/connect` | Start authorized Google OAuth |
| `GET` | `/api/integrations/google/callback` | Validate OAuth state/nonce and save encrypted tokens |
| `GET/POST` | `/api/integrations/google` | Owner connection state and authorized sync/disconnect |
| `GET` | `/api/integrations/google/accounts` | Discover accessible verified Google accounts/locations |
| `POST` | `/api/cron/google-reviews` | Protected temporary-copy expiry purge and optional sync |
| `POST` | `/api/cron/monthly-reports` | Protected monthly report job |
| `POST` | `/api/ai/search` | AI business search |
| `POST` | `/api/ai/promote` | Generate promotion copy |
| `POST` | `/api/visibility/scan` | Run and save a free visibility scan |
| `POST` | `/api/upload` | Upload/resize image |
| `GET` | `/api/media/[...key]` | Serve uploaded media |
| `POST` | `/api/cards` | Save digital card |
| `POST` | `/api/tags` | Create scan tag |
| `GET` | `/api/tags/[id]/qr` | QR image |
| `POST` | `/api/checkout/subscription` | Start plan checkout |
| `POST` | `/api/checkout/ad` | Start ad checkout |
| `POST` | `/api/stripe/webhook` | Signed Stripe events |
| `GET` | `/api/health` | Liveness/readiness |

Admin mutations live under `/api/admin/*` and require the `ADMIN` role. Owner routes verify business membership; they never trust a business ID from the client without an ownership check.

---

## Health checks and monitoring

- Application: `GET /api/health` returns 200 when the database responds; 503 otherwise.
- Compose uses this endpoint for the app healthcheck and Caddy startup ordering.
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
| Stripe checkout returns 503 | `STRIPE_MOCK=false` without keys/prices | Fill Stripe variables or use explicit mock mode locally |
| Email/SMS invitation says delivery failed | Resend/Twilio not configured | Set provider variables; the invitation link is still created |
| AI search says fallback | No `OPENAI_API_KEY` or gateway unreachable | Configure a compatible endpoint; fallback is intentional |
| Uploads disappear after rebuild | `UPLOAD_DIR` not mounted | Keep the `uploads:/data/uploads` volume mapping |
| Images 404 in production | `public/` missing from image | Rebuild with the included Dockerfile |
| Caddy cannot get a certificate | DNS not pointing at VPS or ports 80/443 closed | Fix DNS/firewall; check `docker compose logs caddy` |
| Google connect returns 503 / settings says configuration required | OAuth client ID/secret, encryption key, or public origin is missing | Set the Google variables, register the exact callback, rebuild, and verify encryption readiness |
| Google API returns 403 or quota 0 QPM | Business Profile API access is not approved/enabled | Complete Basic Access approval and enable the required APIs; OAuth alone is insufficient |
| Claim code delivery failed | Email/SMS provider is absent or rejected delivery | Leave the request unverified; use published-domain DNS proof or an independently documented manual admin review |
| Claim cannot be approved after expiry | Pending proof expired | Request a fresh proof/rotation; expired proof is never automatically approved |

---

## License and ownership

This application was built for the TapOrScan project. Replace demo business data, seeded accounts, legal copy, and placeholder product photography with your own before a public launch. The code is yours to deploy and modify on infrastructure you control.
