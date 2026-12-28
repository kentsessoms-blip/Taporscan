# TapOrScan owner alerts

This patch covers new TapOrScan reviews on active, non-demo listings. A review follows the same moderation rules at every rating. The review is published independently of the alert. The same background task runs after immediate publication and after an administrator approves a pending review. Reviews from external sites are excluded.

## Behavior

- Each current owner gets a basic email. Ratings of 1–3 are always urgent. Local rules can raise urgency for higher ratings. Safety, injury, discrimination and legal threats have highest priority.
- Business Pro owners get optional AI assessment with a supporting excerpt, a short summary when available and a private draft for complaints. With AI disabled or unavailable the English rules still run, and a neutral draft is available. Check the customer's original words before responding. The model can miss or misinterpret complaints.
- In Review HQ, select **Urgent reviews** to see flagged entries among the latest 200 reviews, with critical concerns first. Alert links open the specific published review for the selected business even when it is older. Only an owner can approve and publish an edited response. Staff can read reviews. No draft is sent to a customer automatically.
- Each Pro owner can enable urgent texts for their own mobile number in **Dashboard → Reviews → Review alerts**. The setting is per membership. It starts off, records the time of the owner's consent and can be turned off after downgrade. The owner's number is self-attested. There is no number verification challenge. The listing's public phone is never used automatically.
- The system uses the existing PRO and BUSINESS plans. It does not change subscriptions or payment settings. AI summaries, drafts and SMS are separate from the public review. Email includes a review excerpt or summary. SMS contains an authenticated dashboard link and no customer text.

## Staging

1. Back up the staging database. Run `pnpm typecheck`, `pnpm test`, `pnpm build` and apply `pnpm db:migrate` before running the new build. Migration 0006 adds private review_alerts and two nullable business_members columns. No backfill or historical messages run.
2. Use the correct HTTPS site origin for dashboard links. Set RESEND_API_KEY and EMAIL_FROM for email. Use TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM_NUMBER for opt-in texts. Verify STOP handling and sender availability in the destination country before offering texts. OPENAI_API_KEY enables the existing AI adapter. Pro review text and title go to the configured AI provider with basic contact redaction. Avoid using sensitive real customer data for testing.
3. On a controlled listing, test immediate publication and REVIEW_MODERATION=all. Check 1-star, 3-star and 4-star complaint cases, a normal 5-star, an external review, repeated approval, a non-owner and opt-out. Check the private draft against the public review before and after approval.
4. Check the existing notifications log for provider failures. A unique private record per review prevents duplicate processing. This is best-effort delivery after the HTTP response. Process exits and failed deliveries have no automatic retry. A sent record indicates provider acceptance. Verify receipt separately.

## Follow-up and monthly reports

Business Pro owners can receive a single follow-up email per unanswered urgent or critical TapOrScan review starting 24 hours after the initial alert record. Hidden, answered, demo and externally sourced reviews are excluded. The job checks current owner and plan eligibility again before sending. Each pass processes up to 50 owner notices. Existing eligible alerts older than 24 hours are included on first start. A notification is reserved before sending. Inspect PENDING and FAILED entries before any manual retry.

Pro monthly reports now include flagged and critical totals plus counts by primary complaint topic. These use UTC alert dates, with no retroactive classification of old reviews. Regenerating a report uses current publication status. External reviews are excluded from these counts.

In Hostinger Docker Compose, configure CRON_SECRET on the application and scheduler, configure Resend and set NEXT_PUBLIC_SITE_URL. Use a single scheduler. Provide unique database credentials through the server environment and avoid sample defaults. The optional review-jobs profile runs reminders every 15 minutes. For automated prior-month emails on the first day of the month at or after 08:00 UTC, set RUN_MONTHLY_REPORTS=true only when there is no other monthly scheduler. This enables all eligible monthly reports, including basic reports. Both jobs are off unless started explicitly.

```sh
docker compose -f docker-compose.yml -f compose.review-jobs.yml --profile review-jobs up -d review-jobs
```

For a separately managed scheduler use authenticated POST requests to /api/cron/review-reminders and /api/cron/monthly-reports with the Authorization header set to Bearer followed by a space and the configured secret. Keep secrets out of URLs. Do not enable schedules until controlled delivery tests have passed.
