# Plans, Pricing and Credits Specification

**Date:** 2026-12-10
**Status:** DECIDED, NOT IMPLEMENTED. Documentation only. Changes no runtime behavior and does not authorize live billing.
**Visibility:** INTERNAL. Margin, markup, and provider cost never appear in a user-facing surface.
**Authority:** extends `README.md` in this folder. Where it conflicts with `GEMINI_TOKEN_USAGE_AND_CREDIT_SYSTEM_PLAN.md`, `AI_PRIMITIVES_AND_DESIGN_CATALOG.md`, or legacy values in code, this document wins.
**Basis:** owner answers of 2026-12-10. Items marked (R) are recommended defaults the owner delegated to this document and can be changed.

## 1. Goals

- A paid path for every income level and spending style: a real free plan, small pay-as-you-go top-ups, and three subscription steps plus a team plan.
- The easiest, smoothest decision for a visitor: few choices, one highlighted plan, a card-required trial, and no hidden limits.
- Margin of at least 3x after card fees, assuming every credit is spent.

## 2. Unit and margin rules

- $1 = 100 credits. Every charge rounds up to a whole credit, minimum 1 credit. Same-type calls grouped 5 to 10 at a time are summed in milli-credits and rounded once.
- Markup default 4.0 (server config). Provider cost per credit is therefore $0.0025.
- Margin = (price minus card fee) / (credits x $0.0025). Card fee = 2.9% of price plus $0.30. Assumes all credits are spent and no refunds. Unspent credits only raise margin.
- Users see credits, tokens or media units, tier names, and (read-only) model names and numbers. They never see provider cost, markup, or margin.

## 3. Plans

Plan IDs change: `basic` becomes `free` (the name Basic now belongs to an AI tier) and `beta` is removed (no existing accounts, so no migration).

| Plan ID | Label | Monthly | Annual (11 months) | Credits per month | Margin monthly | Margin annual |
|---|---|---|---|---|---|---|
| `free` | Free | $0 | $0 | 200 | none (max cost $0.50) | none |
| `creator` | Creator | $9.99 | $109.89 | 1,100 | 3.42x | 3.22x |
| `creator_plus` | Creator Plus | $19.99 | $219.89 | 2,200 | 3.47x | 3.23x |
| `creator_pro` | Creator Pro | $39.99 | $439.89 | 4,400 | 3.50x | 3.23x |
| `executive` | Executive | $99.99 | $1,099.89 | 11,000 | 3.52x | 3.24x |

- (R) Credits are about 110 per dollar of price on paid plans.
- Creator Plus is the highlighted plan ('Most popular'). Executive is shown as a separate team card.
- All plans can use all AI tiers (Basic, Expert, Genius). Genius spends more credits per call. There are no daily or monthly caps; running out of credits is the only limit. Per-call reserve ceilings and concurrency protection remain as safety controls, not product caps.
- Data and feature gating keeps the current capability matrix (`src/services/subscriptionPlans.ts`) under the new plan IDs until the gating consolidation workstream (W11) finishes.

### Executive definition

The top self-serve plan. It adds multiple channels, team seats and workspaces, custom connectors, scheduled exports, external signals, and priority generation. It is not unlimited. It can request BYOK like any other account, but no plan includes BYOK.

### Market reference (third-party reported 2026-12-10, sources differ slightly)

- vidIQ: Free with 150 AI credits a month, Boost $19 a month ($199 a year, 2,000 credits), MAX $49 a month ($468 a year, 6,000 credits), multi-channel plans up to $129 a month.
- TubeBuddy: Pro about $12 a month on annual billing, Legend $32.99 monthly or $26.39 on annual billing.
- Annual discounts at competitors run about 13% to 20%.

## 4. Billing periods and trial

- Monthly and annual. Annual price is 11 times the monthly price (one month free, 8.3% off). This is lower than competitors. Two months free (10 times) would give 2.93x to 2.94x margin, below the 3x target, so it is only a test candidate and not the launch default.
- Free trial for paid plans: 7 days, card required, charged when the trial ends. One trial per person (matched on Google account and card fingerprint).
- (R) Trial credits: 50% of the plan's monthly allowance (maximum cost $1.38 to $13.75).
- (R) A reminder email goes out 2 days before the first charge.
- A referred sign-up gets a 30-day trial instead of 7 days (see the referral spec).

## 5. Credit buckets and spending order

Spending order: (1) monthly allowance, (2) referral and promo credits, (3) bonus credits, (4) purchased credits. Expiring credits go first.

| Bucket | Expires |
|---|---|
| Monthly allowance | Rollover rule below |
| Referral and promo | No, unless a campaign sets an expiry |
| Bonus (from top-ups) | No |
| Purchased | No |

### Rollover rule

- Unused allowance keeps full value for one more month.
- At the start of the following month, half of what is still unused carries forward.
- The month after that, the remainder expires.
- The Free plan does not roll over (R).
- The most an account can hold in allowance credits is 2.5 times its monthly allowance: Creator 2,750, Plus 5,500, Pro 11,000, Executive 27,500.

## 6. Top-ups

- Open to every plan including Free. Fixed pack buttons only. The free-form custom amount is removed.
- Minimum $10 (R): the fixed $0.30 fee is 8.9% of a $5 pack and 5.9% of a $10 pack.
- Bonus credits never expire.

| Pack | Bonus | Credits | Credits per $ | Margin |
|---|---|---|---|---|
| $10 | 0% | 1,000 | 100 | 3.76x |
| $25 | 5% | 2,625 | 105 | 3.65x |
| $50 | 10% | 5,500 | 110 | 3.51x |
| $100 | 15% | 11,500 | 115 | 3.37x |
| $250 | 20% | 30,000 | 120 | 3.23x |

- Auto-recharge stays: opt-in, needs a saved card and explicit consent. Starting values: threshold 2,500 credits, $10 pack, 24-hour cooldown (the legacy defaults).
- The legacy packs (topup_5 for 8,000, topup_10 for 18,000, topup_25 for 50,000) use an older scale and are removed. Unknown SKUs fail closed.

## 7. Low and zero credits

- Show the estimated cost before each call ('about X, up to Y credits').
- When short, show an inline note: 'You need about N more credits' with a one-click pack sized to cover it. No blocking modal. Never discard in-progress work.
- A gentle low-balance nudge at 20% of the monthly allowance. Free and plan users see their next refill date.

## 8. Plan changes

- Upgrade: effective immediately with proration; the new plan's allowance is granted minus what was already granted this period.
- Downgrade: effective at the next renewal.
- Cancel: access continues to the end of the paid period. Allowance credits follow the rollover rule; purchased, bonus, and referral credits stay.
- Failed payment: (R) 5-day grace with automatic retries, then the account moves to Free.
- Refund and chargeback terms need the legal rewrite (workstream W10).

## 9. Discounts

- Military, student, and nonprofit. (R) 20% off recurring on Creator, Creator Plus, and Creator Pro ($7.99, $15.99, $31.99). Executive is excluded.
- Verified manually at launch (proof by email). A verification service can replace this later.
- Accepted exception: margin on discounted plans is 2.71x to 2.80x. Discounts do not stack with other discounts.

## 10. Currency

Stripe local-currency display settled in USD, with currency conversion cost covered by pricing. Regional (purchasing-power) pricing is a later phase (W12).

## 11. Free plan

200 credits a month with no rollover (maximum cost $0.50 per account). Revisit after the first weeks of real usage data; the project has no usage logs yet. Sign-in with a YouTube account limits duplicate free accounts.
