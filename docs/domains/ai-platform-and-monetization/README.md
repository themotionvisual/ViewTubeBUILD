# AI Platform and Monetization: Main Resource

**Date:** 2026-12-09 (updated 2026-12-10)
**Status:** PLANNING AND REFERENCE. Documentation only. Changes no runtime behavior and does not authorize hosted paid AI, top-ups, or live Stripe.
**Visibility:** INTERNAL. Provider cost, markup, margin, and realized-multiplier figures in this folder must never appear in any user-facing surface.
**Parent authority:** `docs/domains/AI_PLATFORM_AND_MONETIZATION.md`
**UI contract (PR #35):** `docs/specifications/AI_PLATFORM_CONTROL_CENTER_UI_AND_DOMAIN_CONTRACT.md`
**Precedence:** where a 2026-12-10 document conflicts with an older document or with legacy values in code, the 2026-12-10 document wins.

## 1. Purpose

One index for the Gemini model, token usage, and ViewTube credit planning work. It extends PR #35. It creates no second model registry, prompt registry, plan catalogue, credit ledger, or Brain runtime. Where this folder proposes pricing data or credit fields, they are added to the canonical registry and ledger, not to new stores.

## 2. Decisions recorded 2026-12-09

1. **Release assumption.** The beta branch deploys after 2027-01-01. All costs and model choices use post-January-1-2027 pricing and lifecycle. Introductory prices are ignored.
2. **Credit unit.** $1 = 100 credits. Every charge rounds up to a whole credit, minimum 1 credit. Same-type generations (5 to 10) may be grouped, summed in milli-credits, then rounded once.
3. **Profit target.** At least 3x after payment fees (not gross). The markup is a server config value. Default 4.0 (confirmed 2026-12-10).
4. **Internal-only data.** Provider USD cost, markup, margin, and realized multiplier are for admin and finance views only. Users see credits, tokens or media units, and tier names.
5. **Tier names.** Basic, Expert, Genius. Users never pick a raw model.
6. **Tags.** Tag generation and ranking are AI-integrated, with provenance on every tag and no invented search volumes.
7. **Bonuses.** Superseded by decision 12 below.

## 2a. Decisions recorded 2026-12-10

Full text and open items: `MODEL_FLOOR_AND_BYOK_POLICY.md`, `PLANS_PRICING_AND_CREDITS_SPEC_2026-12-10.md`, `SPECIALTY_ACCOUNTS_REFERRALS_AND_DEMO_SPEC_2026-12-10.md`, and `DECISION_LOG_AND_OPEN_ITEMS_2026-12-10.md`.

8. **Model floor.** The lowest permitted text and reasoning models are `gemini-3.5-flash-lite` and `gemini-3.5-flash`. No Gemini 3.1 model is used anywhere.
9. **BYOK is a special permission.** Not part of the general account or AI system. Granted through a server-side email allow-list after a request. No plan includes it.
10. **Plans.** Free, Creator ($9.99), Creator Plus ($19.99), Creator Pro ($39.99), Executive ($99.99). Monthly and annual (11 months). 7-day trial, card required. `basic` is renamed `free`; `beta` is removed.
11. **Credits.** 200, 1,100, 2,200, 4,400, and 11,000 per month. All AI tiers on all plans; Genius costs more. No caps. Rollover full for one month then half for a second month. Spending order allowance, referral and promo, bonus, purchased.
12. **Top-ups.** Minimum $10. Fixed packs $10, $25, $50, $100, $250 with bonuses 0%, 5%, 10%, 15%, 20%. Bonus and purchased credits never expire. Auto-recharge kept.
13. **Referrals.** Code is the @handle. One free month for each side; the referrer's reward releases after the payment clears. No caps. Partner application after 10 conversions.
14. **Specialty accounts.** Developer, BYOK, unlimited, partner, and demo are server-side flags matched on verified Google email. Hidden. Only the owner administers.
15. **No existing accounts.** No migration or wipe is needed.

## 3. Documents

| File | Contents |
|---|---|
| `DECISION_LOG_AND_OPEN_ITEMS_2026-12-10.md` | All decisions, legacy findings, workstreams, open items |
| `PLANS_PRICING_AND_CREDITS_SPEC_2026-12-10.md` | Plans, prices, credits, rollover, top-ups, trial, discounts |
| `SPECIALTY_ACCOUNTS_REFERRALS_AND_DEMO_SPEC_2026-12-10.md` | Special permissions, referral program, demo and test accounts |
| `ACCOUNT_UI_COMPONENT_DESIGNS_2026-12-10.md` | Account and billing UI component designs |
| `MODEL_FLOOR_AND_BYOK_POLICY.md` | Model floor, BYOK special permission |
| `IMPLEMENTATION_PLAN.md` | Plan for tasks 16, 19, 20, 22, 23, 24, 26, 27, 28 and workstreams W1 to W12 |
| `GEMINI_TOKEN_USAGE_AND_CREDIT_SYSTEM_PLAN.md` | Token accounting, credit formula, buckets, quotes, tests (partly superseded) |
| `MODEL_REFERENCE_AND_COST_GRID.md` | Model reference, cost and multiplier grid, recommended updates |
| `AI_PRIMITIVES_AND_DESIGN_CATALOG.md` | AI, Brain, token, payment primitives and Studio Controls integration (partly superseded) |
| `research/01_PROMPT_GOVERNANCE_AND_EVALUATION.md` | Digest of research report 1 |
| `research/02_ARCHITECTURE_AND_STRATEGY_MEMO.md` | Digest of research report 2 (BYOK advice superseded) |
| `research/03_COST_MODEL_AND_BILLING_AUDIT.md` | Digest of research report 3 |
| `research/04_GEMINI_MODEL_ROUTING_AUDIT.md` | Digest of research report 4 |
| `../beta-branch-collection/BETA_50_TASK_LIST.md` | The 50-task beta list |

## 4. Open decisions

- Developer API, Vertex, or both. Several reported dates differ by surface.
- Whether hosted requests always run on a paid Google account (free-tier data may be used by Google).
- Whether `gemini-3.5-flash` is served as itself on the target surface (reported as routed to 3.6 Flash on the Developer API), and where it sits in the tiers.
- The partner program terms, refund policy, and the single feature-gating document. See the decision log.

## 5. Evidence status

Every price, date, and model claim comes from the four research reports, web checks on 2026-12-09 and 2026-12-10, and files read from this repository. None is independently verified against live provider billing. Re-verify before any pricing or registry change.
