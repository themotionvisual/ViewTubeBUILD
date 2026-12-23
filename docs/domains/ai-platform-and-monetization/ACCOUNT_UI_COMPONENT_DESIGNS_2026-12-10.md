# Account and Billing UI Component Designs

**Date:** 2026-12-10
**Status:** DESIGN. No component is built. Documentation only.
**Visibility:** INTERNAL.
**Rules for every component:**

- Uses Studio Controls sizes: Standard 44 and Compact 28.
- Shows credits, tokens or media units, tier names, and read-only model names and numbers. Never shows provider cost, markup, or margin.
- Never describes BYOK as free or as an alternative to credits.
- Registered in the confirmed primitive library (see the end of this document) with a fixture and a test before it ships.

## 1. Components

| Component | Purpose | Location | Key states and rules |
|---|---|---|---|
| `PlanBadge` | Shows the plan name | Header dropdown, billing panel | Free, Creator, Creator Plus, Creator Pro, Executive. Special flags are never shown to other users |
| `BillingToggle` | Monthly or annual | Pricing page | Annual shows the 11-month price and '1 month free' |
| `PlanCard` / `PricingTable` | Pick a plan | `/subscribe` | One highlighted plan ('Most popular' on Creator Plus). Trial note '7-day free trial, card required'. Executive as a separate team card. Locked data features listed per plan |
| `CreditMeter` | At-a-glance balance | Header user dropdown | Collapsed: available total. Expanded: allowance, referral and promo, bonus, purchased, reserved, next refill, and any allowance expiring soon. Optional read-only tier and served model name |
| `CreditCostTooltip` | Cost before a call | Next to every generate action | 'About X, up to Y credits'. Estimates are labelled as estimates; settled amounts as settled |
| `OutOfCreditsNotice` | Soft out-of-credits prompt | Inline where the action failed | Shows the shortfall and a one-click pack sized to cover it. No blocking modal. Work is preserved |
| `LowBalanceNudge` | Early warning | Header and billing panel | Appears at 20% of the monthly allowance. Offers top-up or auto-recharge |
| `TopUpDialog` / `PackCard` | Buy credits | Billing panel, out-of-credits notice | Fixed packs only ($10, $25, $50, $100, $250). Bonus percent shown. Auto-recharge toggle with explicit consent text. No custom amount |
| `TierPicker` | Basic, Expert, or Genius | Settings AI panel and compact variant in the dashboard header | Available on all plans. Hint that Genius uses more credits. Locked tasks (transcription, speech, images, video) show a note instead of the tier |
| `UpgradePrompt` / `LockedFeatureBadge` | Gated feature | Wherever a plan-gated feature appears | Names the plan that unlocks it. Hidden entirely when the feature is not sold |
| `TrialBanner` | Trial status | Header | Days left, first charge date, cancel link |
| `ReferralPanel` | Code, link, earnings | Account or Settings | Shows `@handle` code, copy link, converted count, rewards, and the 'Apply for partner bonuses' button after 10 conversions |
| `ReferralCodeField` | Enter a code | Sign-up referral step | Optional, case-insensitive, shows the benefit (30-day trial) |
| `KeyCard` | BYOK key status | Settings AI panel, only for accounts with the `byok` flag | Seven states: empty, saved, validating, verified, degraded, invalid, revoked. Masked suffix only. Test, Rotate, Disconnect |
| `AccessRequestCard` | Ask for developer or BYOK access | Settings | Short reason form, pending state, result |
| `DiscountForm` | Military, student, or nonprofit proof | Billing panel | Upload or email proof; pending, approved, denied |
| `DemoBanner` | Marks a demo account | Header | Shows demo status and expiry |
| Admin console | Owner tools | Hidden route | Grants and revocations, demo and test codes, referral review, unlimited flags with spend view, audit log, discount approvals |

## 2. Existing surfaces to audit

Before building, audit these and mark each as working, partial, or missing: `src/views/Subscribe.tsx`, `src/views/settings/SettingsBillingPanel.tsx`, `src/views/settings/UnifiedAccountSettingsSection.tsx`, `src/views/dashboard/DashboardHeader.tsx`, `src/views/AccountSimulator.tsx`, `src/components/ui/AIModelSelector.tsx` (to be replaced by `TierPicker`), and `src/components/GeminiKeySettings.tsx` (to be gated by the `byok` flag). The `Subscribe` page currently shows the legacy plans, a 48-hour trial, and a BYOK-first Beta plan, and all must change.

## 3. Primitive library registration

Every component above is added to the confirmed primitive library with: a props contract, state fixtures, a usage rule, and a test that renders every state. The library audit then checks each component works against the current build.
