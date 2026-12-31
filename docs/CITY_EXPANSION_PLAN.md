# TapOrScan city coverage

**Status:** Implemented as catalog version `2026-12-30-2`. The reviewed discovery catalog at `catalog/city-catalog.json` contains **502 cities: 250 US and 252 international**, covering **170 countries and territories**, all 50 US states and DC. It is not a business inventory, proof of business supply, or a claim that every city has live reviews.

## Preserved foundation

The eight original Marin towns retain their exact slugs, descriptions, postal codes and featured flags. They are San Rafael, Mill Valley, Sausalito, Larkspur, Corte Madera, Novato, Fairfax and Tiburon. New catalog entries intentionally have `postalCode: null`; a representative GeoNames coordinate is not a business location or a postal boundary.

The existing country, region, ZIP/postal, latitude and longitude schema supports the catalog without a migration. AI search remains available throughout the site. Search supports a searchable city selector, state/region/country names and country filtering. The directory has US, worldwide and all-city views with search and Show more. Business forms, the AI search panel, dashboard editors and profile/directions/vCard output use country-aware location labels.

Owner-requested additions outside the catalog still normalize names, region and country, reuse exact matches, and start **PENDING**. Pending and rejected cities remain absent from public routes, the directory, search and the sitemap until administrator approval. Approval publishes the city automatically; it never publishes an unapproved business.

## Source, license and reproducibility

Names, region labels, country information and representative coordinates are derived from [GeoNames](https://www.geonames.org/) exports. Source download directory: [GeoNames dump](https://download.geonames.org/export/dump/). Source files: `cities5000.zip`, `admin1CodesASCII.txt`, `countryInfo.txt` and `readme.txt`. Snapshot retrieved December 30, 2026. Data is licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). GeoNames is not a partner or endorser of TapOrScan. See [catalog attribution](../catalog/ATTRIBUTION.md).

The reproducible builder selects US places with a source population of at least **40,000** and international places of at least **100,000**, excluding abandoned, historical, destroyed and unpopulated place codes. It prioritizes a US state or DC representative and an eligible-country representative, then fills the remaining reviewed slots. Names and country-aware URL slugs are normalized and deduplicated. City copy is discovery copy, not invented business facts. Regional source codes are kept for identity and filtering; the interface displays full region names.

To reproduce, place the four source files in `GEONAMES_DIR` (default `/tmp/taporscan-catalog`) and run:

```sh
pnpm cities:build
pnpm cities:validate
git diff --stat
```

Review the catalog diff before committing. The builder does not download source files or mutate the database.

## Deployment and import

```sh
pnpm db:migrate
pnpm db:cities          # Read-only diff: existing matches and proposed additions
pnpm db:cities:apply    # Insert missing reviewed catalog cities
```

The importer takes a dedicated MySQL connection and an advisory lock, inserts in batches of 40 within a transaction, skips existing city identities, preserves PENDING and REJECTED records without activating them, and resolves catalog slug collisions without overwriting existing URLs. Re-running the import after a successful apply adds zero cities. Existing descriptions, postal codes and featured flags are never overwritten by this importer.

Docker Compose runs `db:cities:apply` automatically after migrations when `SEED_ON_START=false`. `CITY_CATALOG_ON_START` defaults to `true`; set it to `false` to disable catalog import. With `SEED_ON_START=true`, the demo seed uses the expanded catalog instead. Both startup imports require an intentional configuration change; neither destroys user data. The seed is for demo environments and must not be run against a populated production database.

## Acceptance and honest boundaries

Automated tests check 502-city totals, the eight original Marin records, unique identities and slugs, finite in-range coordinates, geographic coverage, Unicode and country search, and US/worldwide directory filtering. HTTP checks verify international city pages, public directory filters, searchable picker markup and active sitemap discovery. The application production build must pass before release.

City discovery pages can be empty when no business has registered. Such pages show a clear empty state; directory and city statistics count actual published businesses and reviews, not imported city names. The directory does not claim to have verified every city's businesses. Sitemap coverage makes the active discovery pages discoverable, but this is not evidence of local supply or ranking quality. Representative city-center coordinates must never be copied into a business listing as its verified address or map pin. Browser geolocation and business ZIP remain separate and functional.

The schema remains unchanged. Historical proposal notes and validation requirements remain below for context; the 242-city / three-cohort release proposal is superseded by this reviewed 502-city catalog, not an outstanding task.

## Historical proposal and validation checklist

Keep historical slugs stable. Reuse exact city identities and reject duplicate normalized records. Validate page 404 behavior for pending cities, city approval, search eligibility and sitemap publication. Verify coordinate ranges including zero degrees and missing values, country-aware metadata, page canonical URLs, distance sorting, and desktop/mobile overflow. Keep AI fallback operational and approved cities usable without a deployment. Docker runtime validation must still occur on the target VPS because Docker is unavailable in this sandbox.

The Census references below informed the original proposal; the implemented catalog uses GeoNames rather than claiming an unexecuted Census import.

- [U.S. Census Bureau — 2026 Gazetteer Files](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html). Read December 27, 2026.
- [U.S. Census Bureau — Relationship Files](https://www.census.gov/geographies/reference-files/time-series/geo/relationship-files.html). Read December 27, 2026.
