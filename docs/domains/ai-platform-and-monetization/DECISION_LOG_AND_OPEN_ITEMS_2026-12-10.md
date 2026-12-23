# Decision Log, Legacy Findings, Workstreams, and Open Items

**Date:** 2026-12-10
**Status:** RECORD. Documentation only.
**Visibility:** INTERNAL.

## 1. Decisions

'Owner' means stated by the owner. '(R)' means a recommended default the owner delegated on 2026-12-10.

| # | Decision | Source |
|---|---|---|
| D1 | Plans: Free, Creator, Creator Plus, Creator Pro, Executive. `basic` renamed `free`; `beta` removed | Owner and (R) |
| D2 | Prices $9.99, $19.99, $39.99, $99.99; credits 1,100, 2,200, 4,400, 11,000; Free 200 | (R) |
| D3 | Monthly and annual billing; annual = 11 months | Owner |
| D4 | Trial 7 days, card required, 50% of allowance credits | Owner and (R) |
| D5 | AI tiers Basic, Expert, Genius are not plans; all plans can use them; Genius costs more credits | Owner |
| D6 | No daily or monthly caps; running out of credits is the limit | Owner |
| D7 | One default tier for all accounts, not tied to plan | Owner |
| D8 | Rollover: full for one month, then half for a second month, then expires; Free has none | Owner and (R) |
| D9 | Spending order: allowance, referral and promo, bonus, purchased | (R) |
| D10 | Bonus and purchased credits never expire | Owner |
| D11 | Top-ups open to all plans; minimum $10; packs $10 to $250 with bonuses 0, 5, 10, 15, 20 percent | Owner and (R) |
| D12 | Markup 4.0 | (R) |
| D13 | Auto-recharge kept | Owner |
| D14 | Soft out-of-credits UX: inline shortfall note and one-click pack | Owner and (R) |
| D15 | Downgrade at renewal, upgrade immediate, cancel to period end, 5-day grace | (R) |
| D16 | Discounts for military, student, nonprofit: 20% off, manual verification | Owner and (R) |
| D17 | Currency: local display, settled in USD | Owner |
| D18 | Referral code is the @handle; one free month for each side; reward after payment clears; no caps; partner application after 10 conversions | Owner |
| D19 | Special permissions via server-side email allow-list: developer, byok, unlimited, partner, demo; hidden; only the owner administers | Owner and (R) |
| D20 | Demo accounts are hidden accounts in the same system | Owner |
| D21 | Spend safety: global kill switch, per-account hidden ceiling for unlimited accounts, spend alerts | (R) |
| D22 | Header user dropdown shows the credit meter; model names and numbers may show read-only, never provider cost | Owner |
| D23 | Hard-coded owner emails and localStorage email trust removed | (R) |
| D24 | No existing accounts: no migration or wipe | Owner |
| D25 | Legal terms, notifications, and support tools are all included in scope | Owner |
| D26 | Model floor and BYOK permission policy | See `MODEL_FLOOR_AND_BYOK_POLICY.md` |

## 2. Interpretations to confirm

- Rollover: 'full for one month, then 50% in month 2' is read as above. Confirm.
- 'No caps' on referrals is read as no limit on the number of referrals or rewards. Minimum fraud protections still apply.
- 'Reward after payment clears' is read as releasing the referrer's reward only after the invited person's first payment succeeds.
- Two months free on annual billing would be 2.93x to 2.94x margin, so launch uses one month free.
- The owner's answers to three earlier questions were unclear or blank and are recorded as defaults: how developer and BYOK users request access (D19), how discount proof is verified (D16), and removal of owner emails (D23).

## 3. Legacy findings (read 2026-12-10)

- `subscriptionPlans.ts`: six plan IDs; a capability matrix for data tables, history, charts, exports, signals, teams, connectors. No AI credits.
- `billingEntitlement.ts`: plan prices and credits (1,000, 2,000, 4,000), rollover cap 2x, unlimited 'large' tier for `beta` and `executive`, top-up packs on an older credit scale, a custom top-up with a 25% bonus from $50, markup default 3, auto-recharge defaults, a random `VT` referral code, and 'free month' counters. All of it is browser-side.
- Owner override: hard-coded owner emails read from `localStorage`. Anyone can spoof it.
- `Subscribe.tsx`: legacy plan cards, a 48-hour trial, a Beta plan sold as 'Unlimited AI (BYOK)', Executive sold as 'Unlimited AI generation', and a referral step.
- `accountSimulation.ts`: seven browser-only presets.
- Gating: three vocabularies exist (plan IDs, the capability matrix, and a free, medium, large tier used by route gates). A single consolidated feature-gating document was not located. Candidates: `docs/domains/FEATURES.md`, the Beta Launch Readiness resource, the UI coverage audit.

## 4. Workstreams

These are workstream labels, not task IDs. The Task Authority assigns IDs.

| Label | Workstream | Depends on |
|---|---|---|
| W1 | Plan contract rewrite: IDs, prices, credits, rollover, trial, annual; remove the unlimited 'large' tier | none |
| W2 | Credit buckets and ledger: allowance aging, bonus, referral, promo | Task 16 |
| W3 | Top-up packs, Stripe SKUs, remove custom amount and legacy packs, fail closed on unknown SKU | W1, Task 19 |
| W4 | Subscription lifecycle: trial, annual, proration, grace, cancel, portal | W1 |
| W5 | Referral system on the server: handle codes, rewards, partner application | W2, W4 |
| W6 | Special permissions, request flow, admin console, audit log, remove owner emails | none |
| W7 | Demo and test accounts, codes, fixtures, simulator update, full audit | W6 |
| W8 | Account UI components and primitive library registration | W1 to W3 |
| W9 | Discounts and verification | W4 |
| W10 | Legal terms rewrite, notifications, support tools | W1 to W5 |
| W11 | Feature gating consolidation | locate the gating document |
| W12 | Regional pricing | W1 |

Suggested order: W1 and W6 first, then W2, W3 and W4, then W5, W8 and W9, then W7, W10, W11 and W12. Tasks 16 to 28 in `IMPLEMENTATION_PLAN.md` continue in parallel.

## 5. Open items

- The single feature-gating document the owner described: location unknown.
- Reward and terms for the partner program after 10 conversions, including any revenue share.
- Refund and chargeback policy (needs the legal rewrite).
- Whether Executive is excluded from discounts (recommended: yes).
- Exact starting values for the developer test grant and the unlimited ceiling (recommended: 5,000 credits, $100 per month).
- Everything listed as open in `MODEL_FLOOR_AND_BYOK_POLICY.md`.

## 6. Documents still to reconcile

`docs/domains/AI_PLATFORM_AND_MONETIZATION.md`, `docs/Account.md`, `GEMINI_TOKEN_USAGE_AND_CREDIT_SYSTEM_PLAN.md`, `AI_PRIMITIVES_AND_DESIGN_CATALOG.md`, the four research digests, the UI contract, the 2026-10-29 BYOK plan, the Beta Launch Plan, the 50-task list, and the two findings docs from 2026-12-09 and 2026-12-10. Until then, the 2026-12-10 specs win on conflicts.

## 7. Evidence status

Competitor prices are third-party reported. Provider prices come from the earlier research reports. Nothing here is verified against live billing. Re-verify before any pricing, registry, or Stripe change.
