# Specialty Accounts, Referrals, and Demo Accounts Specification

**Date:** 2026-12-10
**Status:** DECIDED, NOT IMPLEMENTED. Documentation only.
**Visibility:** INTERNAL.
**Basis:** owner answers of 2026-12-10. Items marked (R) are recommended defaults the owner delegated and can change.

## 1. Special permissions model

A special permission is a flag on an account, separate from its plan. A person's plan stays visible; the flag adds access.

| Flag | Purpose | Behavior |
|---|---|---|
| `developer` | The owner's and approved developers' accounts | Unlocks all gated features and diagnostic views. (R) Monthly test grant of 5,000 credits with a hidden spend ceiling |
| `byok` | Bring your own API key | Key card visible; the server verifies the key; no ViewTube credits charged; telemetry still recorded. Not included in any plan. Requires sign-in |
| `unlimited` | Staff, partners, referral top performers | No credit debit; metering and telemetry continue. (R) Hidden internal monthly provider-cost ceiling of $100 per account with an alert at 50%. Never self-serve |
| `partner` | Hidden partner accounts | Not selectable or addable by visitors. Partner dashboard (referral stats). Can hold demo codes. Better referral terms after approval |
| `demo` | Hidden demo accounts | Seeded sample data, visible demo banner, excluded from revenue and usage reports |

Rules:

- Stored on the server in a permissions table: account, flag, source, granted by, granted at, reason, optional expiry, revoked at. Every grant and revocation is audit-logged.
- Matched on the verified Google login email (lowercased) from the server session. Never from browser storage or a client-supplied value.
- Only the owner administers grants for now.
- Revoking a flag takes effect immediately. A revoked `byok` flag stops key use at once, with no silent hosted fallback.
- Legacy code to remove: hard-coded `OWNER_EMAILS` in `src/services/billingEntitlement.ts` and the `vt_known_user_email` localStorage trust (anyone could set it to an owner email). Replace both with the server permission check.
- The legacy 'large' tier that skips credit checks (used by the `beta` and `executive` plans) is removed. Unlimited exists only as the flag above.

### Request flow (developer and BYOK)

1. A signed-in user sends a request from Settings (a short form: reason and which flag).
2. The request is stored as pending and the owner is notified.
3. The owner approves or denies in the admin console. The user is emailed.
4. On approval the server writes the permission record. The UI shows the matching panel on next load.

## 2. Referral program

- Code = the creator's YouTube handle (for example `@creatorname`). Only the verified owner of the connected channel can claim it, so nobody can claim someone else's handle. Case-insensitive.
- (R) A code is locked once it is first redeemed, so a later handle change does not break existing referrals.
- Entry points: the referral step in sign-up, and a share link carrying the code.
- Invited person: a 30-day trial (card required) instead of the 7-day trial. The first charge happens at day 30.
- Referrer: one month free when the invited person's first payment clears. Paid referrer: a credit equal to one month of their plan price on their next invoice. (R) Free-plan referrer: 1,100 credits in the referral bucket (the Creator allowance), non-expiring.
- After 10 converted sign-ups, a referrer can apply to the partner program for better bonuses. The terms (including any revenue share) are designed later (W5).
- No caps on the number of referrals. Minimum protections only: self-referral is blocked (same Google account or card fingerprint), rewards release only after the payment clears, and the owner can revoke a code or reward in extreme cases. All reward events are logged.
- Rewards are credits and plan time only. Cash payouts are out of scope (they bring tax paperwork).
- Legacy replaced: random `VT` plus 8 characters codes, the localStorage redemption code, and the client-side 'free month earned' counters. The server owns codes, conversion, and rewards.
- Reward cost check: a 1,100-credit reward costs at most $2.75 in provider cost if fully spent.

## 3. Demo, sample, and test accounts

Existing: `src/services/accountSimulation.ts` and the Account Simulator view hold seven browser-only presets (new basic user, new beta user, paid before checkout, paid after checkout, connected not synced, fully onboarded, past-due) with a sample channel 'Verse ViewTubeX' (18,420 subscribers). It has a complete sample analytics dataset in JSON.

Target:

- Demo codes are issued by the owner. Redeeming one creates a hidden `demo` account in the same system (not a separate deployment) with the sample dataset, a fixed credit amount, and a visible banner.
- (R) Partner pitch codes unlock Executive features for 14 days. Each code is single-use or multi-use with a limit, has an expiry, and can be revoked at once.
- Demo accounts default to stubbed or fixed AI responses, with no provider cost. A real-provider mode needs a per-code spend ceiling.
- Demo accounts are excluded from revenue and usage reports and deleted after expiry.
- More sample fixtures are needed (a full plan and audit under W7): channels of different sizes, sparse and null data, real zeros, and multi-channel.
- Test codes work only outside production. A seeded account per plan and per flag exists for automated tests: free, creator, creator_plus, creator_pro, executive, past_due, developer, byok, unlimited, partner, demo.
- The simulator presets are updated to the new plan IDs and flags, and replace the `beta` preset.
- The simulator must not write real entitlement state in production builds.
