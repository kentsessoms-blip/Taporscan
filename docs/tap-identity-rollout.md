# TapOrScan identity and device activation

- Member ID is allocated once on the signed-in user's first dashboard or /api/auth/me access. Database constraints enforce one opaque TS identifier per account and unique IDs independently of email, business slug and login.
- Every newly issued device uses its own permanent public /s/<code>. Its separately delivered 128-bit activation secret is shown only on creation and stored only as a SHA-256 verifier. Do not print the secret on the visible card or program it into NFC.
- Existing registered tags are legacy rows with no matching activation row. Their identifiers, redirects, existing active/paused status and historical scans are not altered.
- New tags are pending and publicly disclose no business destination. Signed-in business managers activate in QR & NFC using the private code. The existing OWNER/STAFF/ADMIN authorization model is retained; current account and membership are checked under transaction locks. Successful activation atomically consumes the verifier. Lost retirement is irreversible; issue a fresh tag rather than reassign a lost token. Member identity survives replacement.
- This does not create a shared account database, unallocated factory inventory or consumer-to-business ownership transfer.

## Before release

Apply the additive database migration 0009 to an isolated staging database first, with a verified backup. Do not run against production until reviewed. Run `pnpm test`, `pnpm typecheck`, `pnpm build`; check the generated Drizzle snapshot with `pnpm db:generate` (no unintended schema change). Check membership revocation, concurrent claims (one success only), simultaneous first-access ID allocation, cross-business attempt, pending QR, successful activation, independent second tag, pause/resume, lost, legacy active and legacy paused tag. On owned fictional test data, decode the PNG and physically tap a card; confirm exactly the same branded /s URL and no secret in either medium. No live data, billing, or provider calls are required.
