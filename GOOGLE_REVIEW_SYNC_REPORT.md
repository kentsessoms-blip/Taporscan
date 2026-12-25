# Google Business Profile review synchronization

**Author:** Manus AI

**Prepared for:** TapOrScan

**Date:** December 25, 2026

**Implementation status:** OAuth, account/location discovery, stable v4 read-only synchronization, encrypted temporary storage, owner UI, protected expiry cron, and separate business-ownership claiming are implemented. **Live Google review synchronization is not activated:** this environment has no Google Cloud OAuth credentials or approved Business Profile API project. All live Google API calls remain fail-closed pending operator configuration and approval.

## Executive finding

TapOrScan can safely support authorized Google review visibility as a temporary, owner-private performance view. It should not permanently import Google reviews into its first-party reviews, public business profiles, review counts, TapScore, or public SEO. Google's developer policies place restrictions on storing and republishing API review content outside the Business Profile project. The policy exception is limited to performance use, secure storage for no more than 30 calendar days, and no manipulation or aggregation. The implemented cache therefore expires after **29 days**, not 30, and is never exposed as a public review record. [9]

The business-claiming workflow is separate. An applicant must prove control of a contact already published on the listing, and an administrator must approve ownership. Contact proof alone does not grant dashboard access. Business ownership is also distinct from identity, license, insurance, or address-credential verification.

The repository has **38 tests**: 37 pass and one database integration suite skips in a normal run; all 38 pass in the opt-in isolated database run. The clean production acceptance suite with **76 passing checks**. The production suite used real browser login, authenticated HTTP endpoints, and an isolated database. Google's network contracts were validated with controlled mocks, not a live approved Google account. These results support the implementation's security and fail-closed behavior; they do not establish that a Google production sync has occurred. The fixture-cleanup assertion confirmed zero residual test users, businesses, claims, or locks.

## 1. Policy gate: what TapOrScan must not do

The integration must remain within Google's authorized-tool policies. The relevant restriction is not just a general recommendation to minimize data: Google prohibits caching, indexing, or storing Business Profile API content outside the Business Profile project except for limited amounts solely to improve performance. Stored content must be secure and retained for no more than 30 calendar days. Content must not be manipulated or aggregated, and tools must not hide usage from Google. [9]

The policy also restricts review-reply automation. A reply needs the client's prior authorization and must comply with prohibited-content rules; an integration must not automatically reply to reviews without specific express consent. TapOrScan's Google implementation is read-only and does not add, edit, or automatically reply to Google reviews. [7][9]

These consequences matter for this project:

| Proposed use | Implementation decision |
| --- | --- |
| First-party TapOrScan review form and owner responses | Remain first-party. Google API content is not imported as a TapOrScan review. |
| Public profile review list and `/reviews` hub | No permanent Google API review import or public SEO republication. |
| Review count, star average, and TapScore | Google's temporary view does not change first-party counts/ratings or TapScore. |
| Owner reputation visibility | Optional, authorized, encrypted performance copy expires after 29 days. |
| Review publication to Google or other platforms | Not automatic. The customer posts through their own authorized account. |
| Google partnership or endorsement claims | None. Google remains the source of truth; no partnership, validation, or endorsement is implied. [9] |

This report is a technical and operational design, not a legal opinion or a guarantee that any future storage design will satisfy Google's approval requirements. Obtain Google approval and review the policy boundary with the operator before adding any new ingestion, aggregation, analytics, or republishing feature.

## 2. What has been implemented

### OAuth and owner authorization

The owner-facing integration begins at `/dashboard/settings` for an approved, real business listing. OAuth state is a signed ten-minute JWT bound to the user, business, and a nonce cookie. The callback validates state, nonce, session identity, and ownership before saving credentials. Access and refresh tokens are encrypted with AES-256-GCM using the server's integration key. Reconnects refresh tokens; authorization/revocation failures are surfaced without pretending synchronization is healthy.

TapOrScan requests `openid`, `email`, and `https://www.googleapis.com/auth/business.manage`, with offline access and consent. OAuth 2.0 is the supported authorization mechanism. The management scope permits broader operations than this feature actually uses; the implemented code uses read endpoints only and never modifies Google reviews, replies, or listing content. No Gmail, Drive, or Calendar scopes are requested. [2]

### Google accounts and location selection

The provider discovers accessible Google Business Profile accounts through `GET https://mybusinessaccountmanagement.googleapis.com/v1/accounts`. It discovers locations through `GET https://mybusinessbusinessinformation.googleapis.com/v1/{account}/locations` with `readMask=name,title,websiteUri`. The owner selects a verified, authorized location before synchronization. Pagination uses bounded pages and continuation tokens. These endpoints and required fields follow Google's account/location list references. [3][4]

A selected resource is validated against the account/location resource format; the server does not accept an arbitrary Google URL or provider endpoint. Connection status is owner-scoped. A user without approved ownership cannot connect, inspect, synchronize, or disconnect another business's Google connection.

### Stable v4 review read

The read adapter uses the stable v4 endpoint:

```text
GET https://mybusiness.googleapis.com/v4/accounts/{accountId}/locations/{locationId}/reviews
```

It requests 50 reviews per page, orders by `updateTime desc`, and limits a synchronization to **250 unique review resources**. It retains the review's resource identity, original reviewer display information, star rating, comment, timestamps, and any existing Google reply. No reviewer email address is invented; Google's documented review representation does not provide one. Google's encrypted `reviewId` is not a public review URL. [5][6]

The adapter handles continuation tokens, timeouts, 429/5xx responses, bounded backoff with jitter, and access-token refresh. Pagination is bounded rather than an unlimited crawl. A partial or failed request is not presented as a complete synchronization; existing safe temporary content may remain visible with an explicit error/partial state. Google's own source timestamps and existing owner replies remain unchanged.

Google's review-data documentation mentions a newer v1alpha API while also providing the stable v4 methods and tutorial. TapOrScan deliberately uses stable v4 now, with the provider boundary available for future migration after Google stabilizes the interface and the operator approves the change. [7]

### Temporary private view and deletion

`google_review_cache` stores encrypted review payloads with an owner-scoped, expiring temporary connection. The implementation uses a 29-day expiry, fewer than Google's 30-calendar-day policy limit. It does not permanently write the Google reviews into first-party `reviews`. Settings can display the fresh temporary view with original Google attribution and a clear **not TapScore** label. It is not public, not indexed as public review content, and not included in public rating/count/ranking totals.

The protected `POST /api/cron/google-reviews` endpoint requires `Authorization: Bearer CRON_SECRET`. It always deletes expired temporary copies, including when synchronization is disabled. When enabled, it processes at most **eight eligible connections per run**; run it hourly on the VPS. The current implementation does not provide a durable per-connection queue, so operators should retain external job monitoring and increase capacity only through a deliberately reviewed design. Safe disconnect deletes encrypted credentials and temporary review copies.

### Business claiming and verification

The public profile's **Own this business?** CTA leads to `/claim/[slug]`. A signed-in claimant proves control of the business's published email, published phone, or published website domain. Email/SMS codes and DNS TXT codes have 128-bit entropy, expire after 30 minutes, permit five attempts, and are stored only as SHA-256 hashes. DNS verification checks only the public TXT record and never fetches the owner's website. The original DNS value is displayed only in the session that generated/refreshed it; reload intentionally hides it and the refresh action rotates it.

A durable per-business lock table serializes claim creation so concurrent requests cannot produce two owners. Already-managed and demonstration listings cannot be claimed. A successful proof still leaves the request pending approval. An administrator reviews it at `/admin/claims` and approves or rejects it with recorded notes; transactional approval assigns exactly one owner, a BASIC verification badge, a claim timestamp, and linked audit/verification evidence. Rejection, cancellation, and expiry never grant dashboard membership. Expired proof must be refreshed and is not automatically approved.

Email/SMS delivery must be truthful. If providers are not configured or delivery fails, the request remains unverified and directs the applicant to support/manual evidence review or DNS proof. Manual approval requires documented evidence; it is not a bypass that silently turns a failed proof into a successful one. Ownership does not establish the truth of a license, insurance, or identity document.

## 3. Google setup and activation checklist

The following steps are required before claiming live synchronization. Approval and access are controlled by Google; this report cannot promise acceptance or timing.

### 3.1 Establish the Business Profile

Use a Google Account with an active, verified Business Profile, an Organization account, and a website representing the business. Google's prerequisites require the Business Profile to be active for at least 60 days and verified. The applicant should be an owner or manager of the Business Profile. A project or OAuth client alone does not satisfy these prerequisites. [1]

### 3.2 Prepare Google Cloud and OAuth consent

Create or select the Google Cloud project and OAuth consent configuration. Register a confidential web OAuth client with the exact callback URI. The production callback is:

```text
https://your-domain.com/api/integrations/google/callback
```

Register separate local-development callbacks only for environments actually used; do not mix HTTP development callbacks into a production client unnecessarily. Use the application's existing `GOOGLE_OAUTH_REDIRECT_URI` override only when its exact URI matches Google Cloud. Configure the consent screen's audience, authorized domain, privacy policy, support/contact details, and scope explanations consistently with the intended production use. The operator must complete any consent/verification requirements that Google applies to this project. [2]

The scopes are `openid`, `email`, and Business Profile `business.manage`. OAuth authorization is not Business Profile API approval. The offline refresh-token flow is used so authorized connections can refresh without repeated owner sign-in; users can revoke access through their Google account permissions. [2]

### 3.3 Apply for Business Profile API access

Submit the Google Business Profile Basic API Access application using the verified owner/manager business account. Unapproved projects have **0 QPM**, so API calls cannot be assumed to work merely because OAuth is configured. An approved project has **300 QPM** by default. This implementation has not submitted a Google application. [1][8]

Application: https://support.google.com/business/contact/api_default

After Google approves the project, enable the required Business Profile APIs in that approved Cloud project. The read flow uses Account Management v1, Business Information v1, and stable v4 Reviews. Account/location discovery also requires the appropriate enabled APIs. A Places API key used by the public visibility scanner is a separate integration and is not a substitute for Business Profile API approval. [1][3][4][5]

If Google returns 403 or an unapproved quota of zero, stop at the truthful unconfigured/not-approved state. Do not enable the UI flag and label the feature live. A quota increase is not the correct remedy for a project with no approved Business Profile API access. [1][8]

### 3.4 Configure the VPS environment

Use `.env.example` as the safe template. Set these values in the server's environment, not in committed files or browser code:

```dotenv
AUTH_SECRET=<long random signing secret>
NEXT_PUBLIC_SITE_URL=https://your-domain.com
COOKIE_SECURE=true
GOOGLE_CLIENT_ID=<Google Cloud OAuth client ID>
GOOGLE_CLIENT_SECRET=<Google Cloud OAuth client secret>
INTEGRATION_ENCRYPTION_KEY=<base64-encoded 32 random bytes>
GOOGLE_REVIEW_SYNC_ENABLED=false
CRON_SECRET=<long random bearer secret>
```

Generate the encryption key with `openssl rand -base64 32`. Back it up securely and never rotate it without decrypting/migrating saved credentials first. Set the sync flag to `false` while configuring OAuth and approval; turn it on only after approval, API enablement, and an end-to-end test are complete.

Apply the repository's migrations (`0001`–`0007`), including the claim and Google tables and the claim lock table. Rebuild/restart the Docker app after changing environment values. Keep MySQL and OAuth secrets off public interfaces, keep HTTPS and `COOKIE_SECURE=true` in production, and ensure the reverse proxy forwards the public callback correctly. Docker Compose is included for a portable VPS deployment; Docker itself was unavailable in this validation sandbox.

### 3.5 Authorize the correct listing and test

Sign in as the approved owner of a real, non-demo listing, open Settings, authorize the Google account that manages the business, and choose its verified location. The owner should see an honest **NOT CONNECTED**, **AUTHORIZED**, **CONNECTED**, **ERROR**, or **DISCONNECTED** state as appropriate, never a fabricated successful sync.

With API access active, run a manual synchronization and then the protected hourly job. Check that review text, stars, timestamps, attribution, and existing Google replies match Google, and that a partial/failed request is surfaced without altering first-party counts. Confirm that disconnecting removes tokens and temporary copies. Confirm that a non-owner cannot access the connection or temporary view. Do not publicly republish the temporary content. [5][6][9]

## 4. Quotas, failure handling, and operational controls

For an approved new project, the documented default is **300 QPM** (queries per minute). Google's quota documentation explicitly identifies unapproved access as **0 QPM** and documents `429 RESOURCE_EXHAUSTED` as the throttling response. The adapter uses limited request sizes, timeout handling, and backoff for 429/5xx errors rather than treating throttling as proof of success. Operators should spread requests evenly and avoid bypassing quota controls. [8]

| Control | Implemented boundary |
| --- | --- |
| OAuth state | Signed ten-minute state with nonce binding; callback user/business ownership validation. |
| Credentials | AES-256-GCM access/refresh token encryption; no tokens displayed in browser. |
| Read scope | Approved owner only; real listing only; selected authorized location. |
| Pagination | v4 page size 50; 250 unique reviews maximum per sync. |
| Retention | Encrypted payload expires after 29 days; expiry purge runs even when sync is disabled. |
| Scheduling | Hourly recommended bearer-authenticated cron; up to eight connections per run when enabled. |
| Access | Private owner view; no public SEO or first-party review/count/TapScore import. |
| Disconnection | Deletes encrypted tokens and temporary copies; owner can reconnect explicitly. |
| Source integrity | Google review text/ratings/replies are not rewritten; errors/partial results are labeled. |

The cron uses a fixed-size batch rather than a background queue/worker architecture. If the deployment exceeds that batch or Google rate limits, monitor job results and adjust through a separately reviewed queue or worker design. Do not describe missed, rate-limited, or expired runs as successful synchronization. Log operational errors without exposing tokens or original one-time claim codes.

## 5. Verification performed and remaining limitations

The final checks were performed on December 25, 2026:

| Check | Result |
| --- | --- |
| TypeScript | `pnpm typecheck` passed. |
| Test suite | **38 tests total**; normal run **37 pass / 1 opt-in suite skipped**; isolated database run **38/38 passed**, including ownership/concurrency and Google contracts. |
| Claim concurrency | Six concurrent claim rounds confirmed a durable singleton business lock and exactly one owner path. |
| Empty-database migrations | Replayed `0001`–`0007` on a newly created isolated database: 39 application tables plus the migration journal; duplicate business locks rejected; temporary database removed. |
| Clean production build | Standalone build compiled successfully, including new claim/admin/Google routes and the claim CTA. |
| Production browser/API acceptance | **76/76 checks passed** with real login/session cookies, proof/attempt/rotation handling, admin approval, one-owner assignment, BASIC verification/audit records, cancellation/rejection/expiry recovery, Google ownership/fail-closed/cron checks, and mobile overflow checks. |
| Fixture cleanup | Zero residual test users, businesses, claims, or locks after the isolated production run. |
| UI review | Desktop and 390px claim, tracker, admin, and Google Settings views reviewed. Google Settings was checked after hydration using visible text, not streamed source data. |

To reproduce the local tests:

```bash
pnpm typecheck
pnpm test
RUN_DATABASE_TESTS=true pnpm test
pnpm build
```

The database integration suite is opt-in. Use an isolated test database/schema and review cleanup; never run those fixtures against production. The private browser acceptance harness and its fixtures are intentionally outside the application repository and do not add authentication bypass routes. The headless clipboard boundary was stubbed to verify the exact value passed by the copy control and its success feedback because the sandbox's OS clipboard read hung/returned empty; this is not evidence of a real desktop clipboard test.

### What remains pending

No real Google Cloud OAuth client, approved Business Profile API project, or real Google account connection was configured here. Therefore no live Google account/location discovery or production review synchronization was executed. The provider, pagination, encryption, cache-expiry, partial-error, and fail-closed flows were tested with deterministic contracts and isolated database/browser checks.

No real email/SMS claim message or public-domain DNS TXT challenge was completed during production acceptance. DNS verification logic has controlled-resolver unit coverage; production uses real DNS resolution. Email/SMS provider delivery remains operator-dependent and is marked failed when unavailable. Admin manual evidence approval was exercised in the production acceptance flow, with explicit notes, and is not a substitute for an independent real-world ownership review.

Docker Compose runtime was not executed because Docker is unavailable in this sandbox. Validate the stack on the actual VPS, including reverse-proxy callbacks, persistence, backups, health checks, and cron. Automatic publication is disabled; this implementation was prepared for review and commit, not automatically deployed to the public site.

## 6. Operator launch checklist

1. Confirm the real Business Profile is verified/active and has represented the business for at least 60 days; use an owner/manager applicant. [1]
2. Complete Business Profile Basic API Access approval; enable the approved project's required APIs. Do not confuse Places API access or an OAuth client with approval. [1][3][4][5]
3. Register the exact HTTPS OAuth callback, configure consent details, and set secure server secrets. [2]
4. Apply migrations and test the VPS deployment, health endpoint, and HTTPS callback.
5. Authorize the matching verified location as an approved owner, with sync initially disabled.
6. Run and inspect a real synchronization only after approval/API enablement; confirm attribution, no first-party/public import, and honest partial/error states.
7. Enable the hourly purge/sync cron, monitor results, and retain off-VPS backups of the database and integration key.
8. Review the policy boundary before adding permanent storage, aggregation, public SEO, analytics, or automated replies. Keep disconnection easy and truthful.

## References

All references below are official Google documentation. They were accessed on **December 25, 2026**. Where Google publishes a last-updated date, it is recorded here; otherwise the reference is marked undated.

1. **Google Business Profile APIs: Prerequisites.** Last updated August 28, 2025. Active/verified Business Profile, 60-day requirement, website, Organization account, owner/manager applicant, Basic Access application, 0 QPM unapproved / 300 QPM approved. https://developers.google.com/my-business/content/prereqs
2. **Google Business Profile APIs: Implement OAuth.** Last updated August 28, 2026. OAuth 2.0, `business.manage` scope, offline access, refresh tokens, consent, and revocation. https://developers.google.com/my-business/content/implement-oauth
3. **Account Management API v1: accounts.list.** Undated reference. Account pagination and returned account objects. https://developers.google.com/my-business/reference/accountmanagement/rest/v1/accounts/list
4. **Business Information API v1: accounts.locations.list.** Undated reference. Required read mask and location pagination. https://developers.google.com/my-business/reference/businessinformation/rest/v1/accounts.locations/list
5. **Business Profile Reviews API v4: accounts.locations.reviews.list.** Undated reference. Stable v4 endpoint, page size, order, response fields, and verified-location requirement. https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list
6. **Business Profile Reviews API v4: Review representation.** Undated reference. Review resource, reviewer information, rating, timestamps, comment, existing reply, and encrypted review ID. https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews
7. **Work with review data.** Last updated December 9, 2026. Stable v4 methods/tutorial, newer v1alpha mention, and authorized-reply requirements. https://developers.google.com/my-business/content/review-data
8. **Business Profile APIs: Limits.** Last updated December 9, 2026. Default 300 QPM for approved new projects, unapproved 0 QPM, and `429 RESOURCE_EXHAUSTED`. https://developers.google.com/my-business/content/limits
9. **Business Profile APIs: Policies.** Undated policy page. Authorized-tool use, limited performance storage, secure retention of no more than 30 calendar days, no manipulation/aggregation, disconnection, and review-reply authorization restrictions. https://developers.google.com/my-business/content/policies
