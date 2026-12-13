# Tap or Scan build state

## Project

- Directory: `/home/ubuntu/taporscan`
- Webdev resource: `wdp_d16938bc8691463dcedcf3c3`
- Preview origin: `https://8328-iil85npsn7677d9pabb47-45744018.us5.manus.computer`
- Runtime port: 3000
- Stack: Next.js 15.5.29 App Router, React 19.1.10, TypeScript 5.9.3, Tailwind 3.4.19, Drizzle 0.45.4, mysql2 3.26.6, MySQL.
- Auth: custom bcrypt + jose JWT, cookie `tos_session`, `SameSite=None; Secure` when `COOKIE_SECURE=true`.
- Payments: Stripe SDK with `STRIPE_MOCK` fallback.
- AI: OpenAI-compatible `fetch`, reads `OPENAI_API_KEY`, `OPENAI_BASE_URL` or `OPENAI_BASE_API`, `OPENAI_MODEL`.
- Uploads: local `UPLOAD_DIR` served by `/api/media/[...key]`, sharp resizing.
- Database seeded: 12 businesses, 385 reviews, 309 responses, 3 demo users, 12 categories, 8 cities, products, ads, cards, tags, orders, payments, settings.
- Production build passes and standalone runtime verified locally on port 3001.
- Docker files added but not executed in this sandbox (Docker is unavailable here).

## Complete

- Public site: homepage, search with AI panel/filters, business profiles, city/category index+detail, pricing, login/register, store/product/cart/success, digital card `/card/[slug]` + vCard, scan redirect `/s/[code]`, trust/legal pages, branded 404, sitemap, robots, route manifest.
- APIs: auth; reviews/helpful/report/response; AI search/promote; upload/media; track view/card; business create/update; verification; cards; tags + QR; ads + impression/click; checkout subscription/merch/ad; Stripe webhook; billing cancel; admin mutations; health.
- Owner dashboard: layout/shell/business switcher; overview; onboarding; full profile editor; reviews + replies; verification; TapScore; AI tools; digital card editor; QR/NFC tags; ads; orders; billing.
- Admin console: overview; businesses; verification queue; reviews/reports; users; taxonomy; ads; orders/payments; settings with audit log.
- Deployment: `Dockerfile` (deps/builder/runner, standalone, non-root), `docker-compose.yml` (MySQL 8.4, one-shot migrate/seed, app healthcheck, uploads volume, optional Caddy), `Caddyfile` (automatic HTTPS + security headers), `.dockerignore`, `.env.example`, comprehensive `README.md`. `pnpm admin:create` bootstraps a production administrator without demo data; `SEED_ON_START` defaults to false.
- Responsive fixes: hero search fields, AI panel controls, mobile digital card header.
- Product images: five AI product photos (hoodie, cap, tote, mug, NFC card) downloaded from Managed Storage, resized to 1200×1200 WebP, and stored locally under `public/images/products/`. No runtime dependency on Managed Storage.

## Validation

- `pnpm typecheck` passes.
- `pnpm build` passes (38 static pages generated, all app routes compiled).
- `next start` production runtime: public routes 200, `/api/health` 200, `/sitemap.xml` 200, dashboards/admin redirect 307 when unauthenticated.
- Standalone `node server.js` runtime on port 3001: `/`, `/store`, `/api/health`, product images, and hashed CSS all 200.
- Screenshots reviewed at 1440×900 and 375×812: homepage, search, business profile, store, pricing, digital card, trust page.
- Dark mode verified on homepage, search, and business profile.
- E2E API pass: registration, review submission, helpful vote, report, owner reply, digital card, NFC tag + QR, admin report resolution, AI search fallback, mock merchandise checkout; all test rows cleaned up and Bloom Florist aggregates restored.
- `pnpm test` passes: 4 TapScore unit tests.
- Docker Compose build/run not executed here; validate on the VPS with `docker compose up -d --build`.

## Seed accounts

- Admin: `admin@taporscan.app` / `Admin123!`
- Owner: `owner@sunridgesolar.com` / `Owner123!`
- Customer: `demo@taporscan.app` / `Demo123!`

## Commands

- `pnpm dev`
- `pnpm db:migrate`
- `pnpm db:seed`
- `pnpm admin:create --email ... --password ...`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `pnpm start`
- Docker: `docker compose up -d --build`, `docker compose --profile proxy up -d --build`
- Dev server declaration: `webdev.config PUT runtime/dev-commands` with `{"dev_commands":[{"name":"web","command":"pnpm dev","port":3000}]}`.

## Notes

- Managed DB is shared; do not reseed or destructively test without cleanup.
- `.env.local` is gitignored and contains local dev values.
- AI product images live in Managed Storage and are not part of the portable repository. Local branded WebP files are the production-safe fallback.
