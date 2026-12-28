# TapOrScan: contact exchange and business-card parity

This is a source-only enhancement. It builds on `codex/taporscan-nationwide-search` at commit `8783fa908c2136a9798fb6c71ec1b92eb5f40458`. It does not change the deployed site, deploy configuration, database schema, subscription pricing, integrations or notification jobs.

## Features and entry points

- Public `/card/[slug]`: save the business vCard without registering or supplying anything; optionally share your name, email/phone and note with the selected business only. The server resolves the business from the active saved card, requires explicit consent for this exchange, and stores a `CARD` lead. No customer notification, owner alert, review submission or analytics conversion is triggered by this endpoint.
- `/dashboard/leads` ("Contacts & leads"): existing authenticated business inbox, including team members already assigned to the business. The 200 most recent lead records remain workspace-scoped; search private notes, tag with `#hashtags`, filter status/tag, export consenting records from the current view to CSV, and save a contact vCard or editable follow-up text. Hashtags are stored in the existing notes field. No new data model, paid AI, automatic messaging or external sync.
- `/dashboard/card`: download the direct card QR PNG (four-module quiet zone); copy the permanent card link and plain-text email signature. The public card QR shares the card URL; the unique physical tag QR and NFC share the exact same separate tag URL.
- `/dashboard/tags`: export 1,024px QR PNG only for canonical HTTPS TapOrScan host. Missing or misconfigured domain does not produce a localhost URL or permit copying an invalid NFC destination. A card-destination tag looks up the owner's card by business ID (not a guessed card slug).
- Existing individual review platforms remain accessible without giving contact details or choosing a rating, and have neutral customer-authored draft copy only; link clicks are not completed reviews. Customer details never appear in public reviews.

## Test before rollout

Run `pnpm test`, `pnpm typecheck`, and `pnpm build` on a copy of the repository. In an isolated MySQL staging environment with fixture businesses A and B and no configured live email, AI, SMS, payment or other providers:

1. Publish a fixture card in each active business. Open A's card signed out and download its vCard without providing details. Try missing consent, invalid details and inactive/missing card; confirm no new lead. Submit exactly one fixture contact with consent; it must appear in A's owner inbox, not B. Changing a request body business ID must not redirect the submission. Verify API GET/PATCH reject an unrelated account, signed-out access, and cross-business record IDs. Existing authorized staff access remains as before.
2. Add a private note with #quote and #referral, reload and filter/export. Verify CSV quoting and formula protection, consent restrictions, and the editable follow-up draft. Nothing is sent. Do not import the private CSV into other systems without authorization.
3. Verify `NEXT_PUBLIC_SITE_URL` matches the real HTTPS TapOrScan host. If it is unset, HTTP, localhost, or not taporscan.app/www.taporscan.app, printable QR is intentionally unavailable. Decode both direct-card and tag PNGs independently and confirm the exact URL shown in the UI. Use two fixture cards to confirm tag and direct card open the intended card, including where card and business slugs differ. Program a disposable physical test NFC card only after QR verification.
4. Open review links from blank, negative, positive and mixed customer-authored drafts. Verify no prefilled testimonial, automatic copy, contact requirement or claim of a review being posted.

## Existing divergence: do not deploy this branch yet

The nationwide-search branch is based on current main and includes its own `0006_review_alerts.sql`. The separately staged `tap-identity-secure-activation` branch was based on older main and has another migration sequence ending in `0009_tap_member_identity.sql`. These remain divergent and are **not** merged here. This contacts patch adds no migration and must not be used as a reason to run either branch's migration set on production.

Before merging/deploying, identify the exact live revision and applied DB journal using read-only operations; make and validate a restorable backup. On a disposable restored staging database, reconcile the two migration histories by preserving applied migration identities and generating a single reviewed additive sequence for unapplied schema changes, and reconcile overlapping card/tag changes (especially QR host validation, scan-card ownership, activation and destination handling). Check both existing and new user/card records, owner isolation, review neutrality, and no paid provider activity. Only deploy the reconciled release after review and approval.

Not implemented here: automatic contact enrichment/OCR, native Wallet passes, CRM integrations, live AI assistance/receptionist, paid billing, physical card claim testing, and a production contact or alert delivery test. Existing contact access uses workspace membership rather than individual contact-owner privacy. 
