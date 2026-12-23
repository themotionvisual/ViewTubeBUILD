# Gemini Token Usage and ViewTube Credit System Plan

**Date:** 2026-12-09
**Visibility:** INTERNAL. Sections 3 to 6 contain cost and margin data that must never reach a user-facing surface.
**Assumption:** beta deploys after 2027-01-01. Post-January pricing only.

## 1. Units

- 1 credit = $0.01 retail. $1 = 100 credits.
- Charge = provider cost x markup / $0.01, rounded up to a whole credit, minimum 1 credit.
- The ledger stores milli-credits. A group of 5 to 10 same-type generations in one user action sums milli-credits, then rounds up once. Group size is capped at 10 and shown in the tooltip. A failed part is not charged.

## 2. Token and usage accounting

- Record provider-reported input, output, thinking, cached, tool-use, and media units per call. Mark each as provider-reported, estimated, or unavailable. Missing is never zero.
- Thinking tokens bill at the output rate. Price lookups use the served model, not the requested model.
- Pre-call: count input tokens, then add a calibrated output and thinking reserve. Post-call: settle from actual usage and release the rest.
- Cancelled streams: charge input plus emitted output.

## 3. Markup and margin (internal)

After-fee margin = (price - card fee) / provider cost. Fee = 2.9% + $0.30.

| Pack | Credits | Margin at 4.0 | Margin at 3.5 |
|---|---|---|---|
| $5 | 500 | 3.64x | 3.19x |
| $10 | 1,000 | 3.76x | 3.29x |
| $25 (+10%) | 2,750 | 3.49x | 3.05x |
| $100 (+25%) | 12,500 | 3.10x | 2.71x |

Default markup 4.0. At 3.5 the $100 bonus must drop to about 12% or less to stay at 3x. Rounding and unused credits add margin but are not counted.

## 4. Internal-only vs user-facing

| Internal only | User-facing |
|---|---|
| Provider USD cost, markup, margin, realized multiplier, rate tables, card fees | Credits (available, bonus, purchased, reserved, settled), tokens or media units, tier name, quote and cap |

API responses to the account UI must not contain internal fields. A test asserts this.

## 5. Buckets and bonuses

- Buckets: plan allowance, bonus, purchased. Spend the soonest-expiring first.
- $25 to $99.99 adds 10% bonus credits. $100 and above adds 25%. Bonus credits are a separate bucket and are not refundable. Expiry is an open decision.
- Grant once per payment event. Unknown SKUs fail closed.

## 6. Quotes and the tooltip

- Show about X and up to Y credits before the call. Charge the lower of actual and Y. The platform absorbs overruns.
- Fixed-price items (images, TTS by length, transcription by minute) get exact quotes.
- Cap thinking and output tokens so Genius calls stay within 20 credits of the estimate. Beta acceptance target: at least 90% of Genius calls within 20 credits. For calls under 40 credits the cap, not the estimate, is the guarantee.
- Quotes read the live rate table, never a copy in the client.

## 7. AI-integrated tag generation and ranking

1. Generate candidates with the Basic tier from channel evidence, the draft title, and transcript. Each tag carries provenance (confirmed, inferred, temporary).
2. Rank with a blend of observed search impressions and CTR (null stays null, zero stays zero), semantic relevance, and an AI relevance and risk score, with a short reason per tag.
3. Never invent search volumes. Locked creator tags are preserved exactly.
4. Example cost at 4.0: generation 4k in and 0.4k out on 3.5 Flash-Lite is $0.0022. Ranking 8k in and 0.8k out is $0.0044. Grouped, about 3 credits.

## 8. Tier map

| Tier | Model (target) | Thinking | Tasks |
|---|---|---|---|
| Basic | 3.5 Flash-Lite | minimal or low | Tags, titles, descriptions, comment triage and replies, daily brief, end screens |
| Expert | 4 Hydrogen | medium or high | Brain chat, strategy, hooks, scripts, retention, algorithm diagnosis |
| Genius | 4 Neon | high | Deep audits, hard diagnosis, long scripts |

4 Carbon is not exposed. It is for internal escalation and batch evaluation only. Expert becomes the default only after the evaluation plan runs.

## 9. Guardrails

- Disable SDK auto-retries. Gateway: at most 2 transient retries with jitter and 1 schema repair per step.
- Single-hop fallback. No automatic escalation to a tier over 2x cost without reserve.
- Pack evidence to a 64k token target and 128k hard ceiling.
- Regeneration: cooldown and hourly caps. Image drafts at 1K, upscale only after selection.
- Per-user spend circuit breaker and a global daily spend alert.

## 10. Tests

1. Round-up and 1-credit minimum.
2. Grouped rounding equals one round-up of the sum.
3. Tampered client credits ignored.
4. Concurrent reserves cannot overdraft.
5. Expired reservation releases.
6. Abort settles partial usage.
7. Duplicate webhook grants once.
8. Unknown SKU grants nothing.
9. Bonus bucket applies at $25 and $100 and is excluded from refunds.
10. Charge never exceeds the quoted cap.
11. Account API responses contain no provider cost, markup, or margin fields.
12. Tag ranking preserves null and zero metrics.

## 11. Beta calibration

Collect thinking-to-output ratios, cache behavior, search queries per call, regeneration rates, and quote error by tool. Compare provider cost with the Google billing export daily. Alert if a tool's realized multiplier drops below 3.0 (internal dashboard only).
