# TapOrScan directory and shared review cards

## Hostinger staging

Use the Taporscan repository and branch `codex/taporscan-nationwide-search` for this preview. This branch is based on `main`. A deployment tracking another branch, including the separate card-activation work, will not automatically include these changes.

1. In a staging checkout with the repository's package manager and development dependencies, run the following checks.

   ```sh
   pnpm install --frozen-lockfile
   pnpm typecheck
   pnpm test
   pnpm build
   ```

2. Use the existing app configuration described in the README with a staging MySQL database. Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin for this environment before building. Keep credentials in the server environment.
3. After checking the database target and making a backup, run these commands once in the source checkout or the Dockerfile's `builder` stage. The standalone runtime image omits the maintenance scripts.

   ```sh
   pnpm db:migrate
   pnpm exec tsx scripts/sync-categories.ts
   ```

   The second command inserts missing categories. It matches by slug or normalized name and preserves IDs, existing settings and local additions. A fresh directory gets 500 categories. The original 12 receive 488 additions. The historical 32-category draft is covered in full. Repeating the command should insert no duplicates. This is separate from demo seeding. Do not reset the database or run the demo seed on a live directory.
4. Deploy the existing Dockerfile with the app on port 3000. No new database tables or recurring jobs are needed.

## What nationwide means

Search defaults to active, non-demo US business profiles in active cities. Users can type any city, state name, two-letter abbreviation or five-digit ZIP. The city suggestions are optional. An unlisted city can be searched immediately and a business can request a listing there through the existing approval process. It does not automatically create a public city page or invent businesses. Search links for existing international cities still work.

A directory search with no matching profiles can request outside results. The view separates those results from TapOrScan ratings and verification. The outside search uses the configured provider and can consume that account's quota.

| Server setting | Use |
| --- | --- |
| `HERE_API_KEY` | Optional US geocoding and business discovery for outside search. Results are checked against the requested city, state and ZIP, then shown separately. |
| `WEB_SEARCH_PROVIDER` | Existing provider selection. Choose `brave`, `serper` or `tavily` with the matching `BRAVE_SEARCH_API_KEY`, `SERPER_API_KEY` or `TAVILY_API_KEY`. Used for public links and owner lookups. |
| `OPENAI_API_KEY` | Optional AI recommendations and source highlighting using the existing AI adapter. |

Without provider keys, the TapOrScan database and a link to the same search on Google Maps remain available. No outside results are copied into business profiles.

## Acceptance checks

- Search for `truck repair in Raleigh, NC` and try the AI panel. Neither should substitute California businesses. Repeat with `Portland, ME`, `Portland, OR`, `02108`, Alaska and Hawaii. Check sort, rating, verification, paging and Clear all on mobile and desktop.
- Check `/categories` for 50 service groups. Search for `diesel mechanic`, `water taxi` or `barber`. Check that a listing started from an empty category preselects that service.
- In Dashboard → Locations, use the shared link for an active parent listing. A single published location goes directly to its form. Multiple branches let the customer select an address. Confirm the form belongs to the chosen branch. Download card creates a portrait CR80 SVG with a fresh QR for this business. Download QR creates a separate square PNG. Confirm the artwork, QR and NFC link use the same public production domain before printing. A preview card pointing at the homepage cannot identify an individual business.
- In Dashboard → Competitors & mentions, check both lookups for a published business. Same-city, same-category profiles are separate from possible web matches. The report is on demand. It does not access private posts, send replies or run alerts.
