# AI Platform Repo Status and Task Delivery (2026-12-09)

**Branch:** `feat/ai-credit-charge-and-tier-policy-2026-12-09`
**Visibility:** INTERNAL.
**Basis:** files read on the default branch on 2026-12-09: `server/ai-credit-pricing.mjs`, `server/stripe-webhook.mjs`, `server/account-credit-reservations.test.mjs`, `src/services/geminiModelGovernance.ts`, and the `server/` folder listing. `server/account-store.mjs`, `server/billing-server.mjs`, the settings UI, the gateway, the prompt registry, and the caller-audit script were not read.

## 1. The repo is further along than the research reports assumed

| Reported as missing | What the repo already has |
|---|---|
| Reserve, settle, release ledger | `reserveAiCredits`, `settleAiCreditReservation`, `releaseAiCreditReservation` with idempotency keys, concurrency, and Executive handling, covered by `server/account-credit-reservations.test.mjs` |
| Server decides the price | `server/ai-credit-pricing.mjs` signs quotes (HMAC, 10 minute expiry) and `authorizeCharge` refuses a client-supplied `credits` amount |
| Webhook timestamp tolerance | `server/stripe-webhook.mjs` verifies tolerance (300 s) and accepts several `v1` signatures |
| Unknown SKU grants 50,000 credits | `resolveTopupGrant` refuses unknown SKUs |
| Duplicate grants from two events | `resolveGrantPeriodKey` and `isDuplicateGrant` |
| BYOK usage recording | `recordAiProviderUsage`, idempotent, no credit change |

The research reports were written without access to these files. Re-check any claim in `research/` against them.

## 2. Gaps against the 2026-12-09 decisions

- The rate card prices in credits per 1,000 tokens from the legacy `costMultiplier`. It is not based on provider USD cost, so $1 = 100 credits and the 3x margin cannot be shown from it.
- Existing top-up SKUs (`topup_5`, `topup_10`, `topup_25`) grant 8,000, 18,000, and 50,000 credits. They do not match the $1 = 100 credits packs or the 10% and 25% bonuses.
- No grouped rounding, no cap-on-charge helper, no estimate range for the tooltip.
- No Basic, Expert, Genius policy. No post-2027-01-01 dated rate catalog.
- The registry still routes images to `gemini-3.1-flash-image-preview` and thinking to `gemini-3.1-pro-preview`, lists `gemini-3.1-pro`, and aliases 2.5 IDs to 3.1 models. Gemini 4 and 3.5 models are candidates with `selectable: false`.

## 3. Delivered in this branch (new files, no existing file changed)

| File | Purpose |
|---|---|
| `server/ai-provider-rates.mjs` | Dated USD rate catalog, half-open windows, introductory 2026 rows ending 2026-12-31, post-January rows, retirement dates. Every row `verified: false` |
| `server/ai-credit-charge.mjs` | Cost to milli-credits to whole credits (round up, minimum 1), grouped settlement (max 10), cap on charge, tooltip estimate, `pack_*` grants with bonus, internal margin helper, redaction helpers |
| `server/ai-tier-policy.mjs` | Basic, Expert, Genius mapped to model plans per task family, no Carbon, downward fallback only, user view with no model IDs |
| three `*.test.mjs` files | 27 `node:test` cases. They passed in a Node 20 sandbox on 2026-12-10 against copies of the files. They have not run in the repo CI |

Design notes:

- Pack SKUs are named `pack_*` so they cannot collide with the live `topup_*` table.
- The charge module refuses unverified rates unless `allowUnverified` is passed or `VT_ALLOW_UNVERIFIED_RATES=1`. Nothing in this branch sets that.
- `priceTokenUsage` returns `charge` (safe for users) and `internal` (never to leave the server). `assertNoInternalCostFields` is for use in account route tests.

## 4. Status by task

| Task | Delivered here | Still to do |
|---|---|---|
| 16 | Charge math, grouped rounding, cap, packs | Switch `quoteAiCredits` to USD-based charges, store milli-credits, add a bonus bucket, add pack SKUs to checkout and webhook, review `account-store.mjs` for the expiry reaper and overdraft floor |
| 19 | Pack grants and estimate figures (server) | Shared plans module, billing panel, tooltip component, remove any free-form top-up input |
| 20 | None | Key validation state machine, remove raw model picker, show tiers |
| 22 | None | Run `npm run audit:ai-generation-callers` on this head and classify callers |
| 23 | Dated rate catalog | Registry lifecycle fields, promote candidates, probe script, remove `gemini-3.1-pro` if absent |
| 24 | Retirement dates in the catalog | Replace dead IDs at call sites, canary and rollback flags |
| 26 | Tier policy | Gateway that calls `resolveTier`, reserve before call, settle after, fallback disclosure |
| 27 | None | Prompt inventory, fixtures, tag generation and ranking prompt family |
| 28 | Redaction and the usage and charge split | Operation envelope, single transaction, reconciliation job, internal dashboard |

Tasks 20, 22, and 27 need work that cannot be done by file edits alone: UI changes that must be run and reviewed, a script that must be executed in a checkout, and a prompt inventory.
