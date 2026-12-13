# Tap or Scan — Phase 2 audit notes

Source: user-supplied audit of the public build (2026-12-13). This file preserves the requested priorities and honesty constraints.

## Critical gaps identified
- Live internet AI search with citations (current AI only searches published Tap or Scan profiles).
- AI business visibility scanner: discover external listings, missing profiles, inconsistent phone/address, website SEO issues, actionable report.
- Automatic external listing discovery and missing-listing report.
- Competitor ranking comparison.
- Centralized review management across Google, Yelp, Facebook, Tripadvisor, Trustpilot + native reviews.
- AI marketing manager, social scheduling, AI ad creator, lead management, appointment scheduling, multi-location.
- Nationwide directory coverage (current seed is Marin County, CA).
- Search quality: roof query previously returned roofing + HVAC + auto repair. Fix relevance so only relevant categories are recommended.
- Homepage/profile TapScore inconsistency.
- Example.com demo data must be clearly labeled or replaced.
- External reviews must be authentic/authorized; do not claim live integrations that are not configured.
- Stripe and merchandise checkout are conditional/mock unless live keys and fulfillment exist.
- Free accounts should allow unlimited manual review replies; charge for AI assistance, not basic replies.
- Verification evidence should be available on free accounts.

## Required AI search capabilities
Registered business search; live internet business search with source citations; product/service search; ZIP code; voice search; near me; open now; map results; compare; rating filter; verified credentials filter; multiple quote requests; labeled sponsored results.

## Required scanner report
Example: Google Found, Yelp Found, Bing Not located, Apple Maps Not located, Facebook Found, Instagram Found, BBB Check required, Trustpilot Not located, LinkedIn Found. Must be labeled illustrative unless actually scanned. Identify missing profiles, inconsistent phone/address, SEO problems, visibility opportunities.

## Required business profile
Logo/cover, mobile layout, Call, Directions, Request a quote, Book appointment, WhatsApp, messaging, save/follow, deals/coupons, videos/reels, vCard, QR/NFC, AI assistant, SEO settings, short URL.

## Required review management
Google/Yelp/Facebook/Tripadvisor/Trustpilot monitoring, native reviews, notifications, AI responses, sentiment, review request links, email/SMS invitations, QR review cards, performance reports, competitor reputation, source filters, fake-review detection. External integrations must follow platform APIs/policies. One review cannot be auto-posted everywhere without platform support.

## Required AI marketing
Marketing assistant, social posts, flyers, email/SMS campaigns with consent, SEO assistant, competitor analysis, content calendar, scheduling, business audit, lead tracking, monthly reports.

## TapScore expansion
Separate TapScore (profile/trust), Visibility Score (search exposure), Reputation Score (customer feedback).

## Pricing proposed in audit
Free $0; Promote $19.99/mo; AI Marketing $49.99/mo; Business Elite $99.99/mo. Flat monthly rate, no setup fees, no PPC charges; sponsored exposure included and tracked, never mixed with organic rank.

## Production requirements
Remove or clearly label demo businesses/reviews/verification. Configure live APIs and Stripe. Test all buttons/forms/links. Secure auth, roles, backups, audit logs. White default + dark mode. Desktop/mobile. Tap or Scan branding without domain extension. Full source, schema, env config, Docker VPS instructions. Do not present placeholders as completed functionality; identify working integrations and credential requirements.

## Implementation decisions for this pass
- Implement a functional Visibility Scanner using internal directory data + website crawl, with optional Google Places/Yelp adapters when API keys are configured. Clearly label connected vs not configured vs not found.
- Keep review HQ copy-once/platform-open flow, plus owner cross-platform reputation dashboard and review-hub click analytics.
- Keep AI search local-first but improve category relevance; external live search requires a search provider key and will be labeled when not configured.
- Do not claim automatic multi-platform review publishing.
- Update deployment docs with integration credentials and current limitations.
