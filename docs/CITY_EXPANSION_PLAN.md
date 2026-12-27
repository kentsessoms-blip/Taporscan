# TapOrScan city expansion plan — review draft

**Status:** Proposed only. This change adds category icons and review documents; it does not import cities, migrate the database, or alter the eight active Marin County city records.

**Reviewed:** December 27, 2026. **Owner:** Kent Sessoms. **Target:** 242 active, useful city pages, reached in three reviewed releases rather than by publishing every US place at once.

## 1. Preserve the working foundation

Keep the existing San Rafael, Mill Valley, Sausalito, Larkspur, Corte Madera, Novato, Fairfax and Tiburon slugs and pages. They remain `ACTIVE`; their historical links and seeded businesses must not move.

Retain automatic new-city creation as `PENDING`, exact duplicate detection, admin approval/rejection/reopening, ZIP/postal search, browser geolocation and nearby-city distance sorting. A new business in an unlisted city must not cause an unapproved page to become publicly searchable. An admin must not publish its business until the city is active. The approved city must immediately become eligible for its page, city index, sitemap and search without a code deployment.

Keep international country and region fields intact. This plan covers the United States first. A separate regional review is needed for UK towns, Australian suburbs and other non-US naming conventions.

## 2. Use authoritative source data, not invented listings

Use the **2026 U.S. Census Gazetteer** as the baseline for place names, state codes, stable geography identifiers and representative latitude/longitude. Its official Places file and ZIP Code Tabulation Area file are linked below. Download and retain the source snapshot during preparation; the running application should not fetch Census files on every page request.

Do not treat a ZIP centroid as a municipal boundary. A postal code can cross municipal boundaries, and a Census Designated Place is not necessarily an incorporated city. Store a clearly labeled representative ZIP only where the prepared dataset supports it. Actual business ZIP, street address and chosen geolocation remain separate business fields.

Prepare a reviewed import file containing:

| Field | Purpose |
|---|---|
| `name`, `region`, `regionCode`, `country`, `countryCode` | Readable location and the existing normalized identity fields. |
| `slug` | Stable proposed public URL; reject collisions before release. |
| `postalCode` | Representative ZIP only when verified; otherwise leave empty and request a correct business ZIP. |
| `latitude`, `longitude` | Finite, in-range coordinates from the source or reviewed correction. |
| `description` | Useful city-specific copy, not an AI-invented claim about local businesses. |
| `sourceId`, `sourceUrl`, `sourceVersion`, `reviewedAt` | Preparation/audit provenance; the exact proposed schema addition needs approval. |
| `status`, `releaseBatch` | Start pending; assign only reviewed cities to an approved batch. |

The current schema already supports the core location, status and coordinate fields. Provenance and metro/batch metadata would require a separate, small additive migration if approved. Do not invent these columns in the current application.

## 3. Release in three controlled cohorts

| Release | Added cities | Cumulative total | Coverage intent |
|---|---:|---:|---|
| Pilot | 50 | 58 | Curated California markets plus selected Pacific Northwest cities; validate the full import/review/search workflow. |
| Growth | 100 | 158 | Texas, Florida, Southeast and selected Midwest/Northeast metros, prioritizing business demand and owner participation. |
| Completion | 84 | 242 | Remaining smaller metros and regional anchors; review the directory for coverage gaps rather than pad the count. |

The allocation totals **234 additions + 8 existing cities = 242**. Exact city lists should be approved before each batch, not silently generated from a population cutoff.

### Preparation per release

1. Capture the official source snapshot and save its version, URL and download date.
2. Normalize names, state/region, country and ZIP formatting using the existing city rules.
3. Reuse exact existing normalized city matches instead of creating duplicates.
4. Generate candidate slugs and reject collisions, including slug matches with different city identities.
5. Validate coordinates, country-aware page metadata and nearby-city distance calculations.
6. Prepare city-specific descriptions; mark missing copy as a review blocker, not a fabricated local fact.
7. Produce a preview diff showing additions, exact matches, duplicates and missing fields. Keep the production database unchanged during dry runs.

### Approval per release

1. Import candidate rows into an isolated test schema and run the real city creation/approval flow.
2. Review the proposed city list with the owner; remove accidental hamlets, duplicate designations and out-of-region entries.
3. Import approved rows as `PENDING`, or stage a dedicated admin import preview. Bulk imports must never publish immediately.
4. Approve in manageable admin batches, checking the city page, ZIP filter, coordinates, nearby links and mobile layout before moving on.
5. Verify pending URLs remain 404, rejected cities stay hidden, and approved pages appear in the index and sitemap.
6. Back up before production import; retain an auditable import record and a reversible mapping of newly created city IDs.

## 4. Search, SEO and supply quality

Expand state/region and country filtering on city discovery and ensure city-page copy and structured data stay city-specific. AI search should use active city and category records, not an unchecked national slug list. Preserve the AI search panel on every page.

**Recommended quality gate for owner review:** approve a city cohort only when its pages have useful city content and credible business supply. A suggested minimum is three active, non-demo listings per published city page; smaller markets may need a curated-content exception. This is a proposal, not a rule being applied by the current icon commit. Publishing hundreds of empty pages would add crawlable URLs without giving a visitor a useful result.

Keep city pages outside the sitemap until approved. Existing canonical metadata, country-aware slugs and 404 behavior must stay intact. Do not create neighborhood pages as part of this first 242-city rollout.

## 5. Validation and portability acceptance

- The seed contains eight active cities before import and the expected count after each approved batch: 58, 158, 242.
- No duplicate normalized city identity or slug is created; same-name cities in different regions/countries remain distinguishable.
- Pending and rejected cities stay out of public routes, search and the sitemap; approval makes all four paths eligible immediately.
- A business in an unlisted city can register while pending, cannot be publicly published prematurely, and links correctly after approval.
- Representative ZIPs, coordinates and nearby-city distances render correctly, including zero-degree coordinates and missing values.
- AI search retains deterministic fallback behavior and finds newly approved cities without deployment.
- Desktop and mobile layouts have no overflow; page metadata and LocalBusiness/Place structured data use the correct location.
- The same import file and migration path work on the VPS. Docker/Compose validation still requires the actual VPS because Docker is unavailable in this sandbox.
- Backups, restore and rollback are rehearsed before changing production city data.

## 6. Decisions needed before implementation

1. Approve the 50 / 100 / 84 release split and whether to start with California + Pacific Northwest.
2. Approve representative ZIP policy and the minimum useful content/listing gate.
3. Approve the additive source/provenance fields and whether an admin import preview is worth adding.
4. Confirm whether the 242 target should include the eight existing cities. This plan counts them.
5. Keep nationwide US expansion separate from international expansion until regional names and page rules are reviewed.

## Sources

- [U.S. Census Bureau — 2026 Gazetteer Files](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html). Read December 27, 2026. Confirms available national Places and ZIP Code Tabulation Area files, geographic identifiers, and representative latitude/longitude; population and housing counts are not included.
- [U.S. Census Bureau — Relationship Files](https://www.census.gov/geographies/reference-files/time-series/geo/relationship-files.html). Read December 27, 2026. Official geographic relationship resources for source preparation; verify the correct file year and geography before a release.

The Census Bureau is not a partner or endorser of TapOrScan. This plan does not claim that the proposed city inventory or business listings are live.
