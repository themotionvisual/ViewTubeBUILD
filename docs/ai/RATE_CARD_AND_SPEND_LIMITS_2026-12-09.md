# Verified rate card, spend limits, and kill switches (task 14)

Status: implemented 2026-12-09. Owner: `server/ai-credit-pricing.mjs`,
`server/ai-spend-guard.mjs`, `server/account-auth.mjs`.

## The rate card

`CREDIT_RATE_CARD` in `server/ai-credit-pricing.mjs` is the only source of AI
pricing on the server. Each entry now carries:

| Field | Meaning |
| --- | --- |
| `costMultiplier` | credits per 1k input tokens; output is 3x |
| `currency` | `credits` |
| `unit` | `1k_tokens` |
| `source` | where the number came from (`geminiModelGovernance.ts#GEMINI_MODEL_REGISTRY`) |
| `effectiveDate` | first moment the rate may be applied |
| `retirementDate` | last moment it may be applied (`null` while current) |
| `verified` | whether a provider invoice backs the number |

**Verification status is honest, not aspirational.** Every entry is
`verified: false`, and the card-level `providerRateVerified` is `false`. The
registry the numbers come from also marks its pricing unverified, so the card
inherits that rather than claiming more than the repository knows. Task 14's
"every rate carries a source" criterion is met; "verified against a provider
invoice" is not, and the flag says so instead of hiding it.

### Failing closed

`quoteAiCredits` refuses, never guesses:

| Condition | Reason |
| --- | --- |
| no model id | `missing_model` |
| model not in the card | `unknown_model` |
| rate window not yet open | `rate_not_yet_effective` |
| rate past its retirement date | `retired_model` |
| negative or non-finite usage | `invalid_usage` |
| zero total tokens | `empty_usage` |
| amount above `Number.MAX_SAFE_INTEGER` | `usage_out_of_range` |

Fractional credits round up (`Math.ceil`) with a floor of 1, so a priced call
never costs nothing. A quote whose `rateCardVersion` no longer matches is
rejected as `stale_rate_card`, which means retiring a rate invalidates in-flight
quotes instead of settling them at the old price.

The signed quote also carries a `rate` block (currency, unit, source, dates,
verified) so receipts and support screens can show what was applied.

## Spend limits

`server/ai-spend-guard.mjs` holds server-side limits. They are checked in
`POST /api/account/ai-credits/reserve` before any credits are held, so a browser
cannot skip them.

| Limit | Default | Window |
| --- | --- | --- |
| `accountPerMinuteCredits` | 400 | 1 min |
| `accountPerDayCredits` | 5000 | 24 h |
| `ipPerMinuteCredits` | 1200 | 1 min |
| `globalPerDayCredits` | 200000 | 24 h |
| `maxConcurrent` | 8 | instantaneous |
| `anomalyCreditsPerAccountPerHour` | 3000 | 1 h (alert only) |

Refusals return `429` with `retryAfterSeconds` (`account_rate_limit`,
`ip_rate_limit`, `account_daily_limit`, `global_daily_limit`,
`concurrency_limit`). The hourly anomaly threshold does not block — it alerts,
because a legitimate burst should not be cut off mid-sentence.

Windows are in memory per process. With more than one instance, each process
enforces its own share; a shared counter is the remaining work before limits are
globally exact.

## Kill switches

Flags are read on every check, so flipping one applies to the next request:

| Flag | Stops |
| --- | --- |
| `VT_KILL_AI_HOSTED` (alias `VT_KILL_AI`) | all hosted AI |
| `VT_KILL_AI_IMAGE` | image generation |
| `VT_KILL_AI_VIDEO` | video generation |
| `VT_KILL_AI_TTS` | text to speech |
| `VT_KILL_AI_TRANSCRIPTION` | transcription |
| `VT_KILL_AI_EMBEDDING` | embeddings |
| `VT_KILL_AI_TOPUP` | credit top-up purchases |
| `VT_KILL_LIVE_BILLING` | live Stripe billing writes |

Truthy values are `1`, `true`, `yes`, `on` (case-insensitive). A tripped switch
refuses with `503` and `reason: kill_switch_<name>`, and emits a
`kill_switch_tripped` alert.

Both billing switches are enforced before a new Stripe checkout session is
created in `server/billing-server.mjs`:

- `VT_KILL_LIVE_BILLING` blocks new subscription and top-up checkout sessions.
- `VT_KILL_AI_TOPUP` blocks top-up checkout sessions only.
- Both return `503` with a stable reason code.
- Existing webhook processing remains enabled so Stripe can reconcile payments,
  refunds and subscription lifecycle events already in flight.
- Customer-portal access remains enabled so customers can manage or cancel
  existing subscriptions.

The pure policy is covered by `server/ai-spend-guard.test.mjs`. The focused
command `npm run test:ai-billing-guards` runs the spend-guard, pricing, route
and reservation suites. These changes still require an executed CI result
before they are considered certified.

## The drill

`server/ai-spend-guard.test.mjs` (19 tests) is the acceptance evidence. It
exercises:

- each kill switch, the alias, junk values, and flipping a flag mid-flight;
- per-minute, per-IP, daily, global, and concurrency refusals with their retry
  hints, plus window rollover;
- the anomaly warning firing without blocking;
- `spend_anomaly`, `settlement_failure`, `webhook_lag`, and `ledger_variance`
  alerts, including the healthy-account case that produces none.

`server/ai-credit-routes.test.mjs` adds route-level proof that a kill switch
returns `503` before a hold is created and that the daily ceiling returns `429`
with `retryAfterSeconds: 3600`.
