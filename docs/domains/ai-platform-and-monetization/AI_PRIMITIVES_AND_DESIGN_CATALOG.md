# AI Primitives and Design Catalog

**Date:** 2026-12-09
**Status:** DESIGN CATALOG. Component names are proposed. Verify exports in `src/studio-ui/primitives/StudioControls.tsx` and `StudioHubConfirmedPrimitiveCatalog.tsx` before building. Documentation only.
**Visibility:** Sections 2 to 8 describe user-facing parts. Section 10 is INTERNAL and must never ship to users.
**Parents:** `README.md` in this folder and the PR #35 UI contract (`docs/specifications/AI_PLATFORM_CONTROL_CENTER_UI_AND_DOMAIN_CONTRACT.md`).

## 1. Rules for every primitive

- Compose existing Studio Controls primitives. Do not restyle or fork them. New AI components are presentation only and own no store.
- Use the four size tiers in `src/studio-ui/tokens.ts`: Supreme 60, Standard 44, Compact 28, Micro 12. Proposed mapping: Supreme for the single primary action on a screen, Standard for default inputs, buttons, and pickers, Compact for table row actions, filters, and header chips, Micro for status dots and provenance markers.
- Follow the no-black widget text and stroke contract. Use tokens, never hard-coded colors. Status is never color-only: pair color with a label or icon.
- Put advanced detail in the existing StudioSplitAccordion pattern, collapsed by default. Do not use the retired rail accordion.
- Every component renders loading, empty, partial, stale, error, and unauthorized states.
- Mobile first. No horizontal scroll. Tables collapse to stacked rows on narrow screens.
- Values are server projections. No component computes a balance, price, or quote.

## 2. Credits and payments (user-facing)

| Primitive | What it does | Looks like | Data source | Studio Controls tie-in |
|---|---|---|---|---|
| CreditMeter | Shows available credits at a glance | Compact chip with a coin icon and the number, reserved credits as a muted second number. Tap opens the balance panel | Account balance API | In the app header and the Brain composer footer. Compact tier |
| CreditBalancePanel | Splits balance into allowance, bonus, purchased, reserved | Four labeled rows with a stacked bar and the refill date under allowance | Account ledger projection | Standard rows in a Studio card. History in an accordion |
| CostTooltip | Shows about X and up to Y credits before an action | Small popover anchored to the action button. One line such as `About 12 credits (up to 15)`. Grouped actions read `10 hooks: about 7 credits` | Quote service | Wraps the existing Studio button without changing its size. Opens on hover, focus, or tap. On mobile it can render as text under the button |
| PackPicker | Chooses a top-up | Row of cards: $10, $25, $50, $100. Credits shown large with a bonus badge | Approved SKU list from the shared plans module | Standard cards with one Supreme Buy action |
| BonusBadge | Labels bonus credits | Micro pill such as `+25% bonus` | Plans module | Micro tier |
| LedgerList | History of grants, holds, settles, refunds | Row with date, action, credits plus or minus, and status chip | Ledger projection | Compact rows, paginated, with filter chips |
| ReserveHoldChip | Marks credits held for a running action | Micro dot plus `held 15` | Reservation service | Inside CreditMeter and operation detail |
| LowBalanceBanner | Warns before an action cannot run | Full-width banner with a Standard Add credits button | Balance and quote | Reuses the existing banner or alert primitive |
| PaymentStatusBanner | Shows pending, failed, or refunded payment | Banner with plain language and the next step | Verified Stripe state only | Never shows credits as granted until the server confirms |
| PlanEntitlementSummary | Shows plan, allowance, refill date | Summary card | Plan contract | Standard card |
| BillingActionsPanel | Opens the Stripe portal and invoices | Button group | Billing service | Standard buttons |

## 3. Usage and tokens (user-facing)

| Primitive | What it does | Looks like | Data source | Studio Controls tie-in |
|---|---|---|---|---|
| UsageSummary | Period total in credits and operations by feature | Three stat tiles and a small bar by feature | Usage projection | Studio card tiles |
| TokenUsageBreakdown | Input, output, thinking, cached, media units | Table with a Micro confidence marker per row | Normalized usage records | Compact table inside an accordion |
| UsageConfidenceChip | Says whether a number is provider-reported, estimated, or unavailable | Micro chip with a label | Usage record | Micro tier. Missing is never shown as zero |
| GenerationHistoryTable | List of operations | Rows with time, feature, tier, credits, status | Operation receipts | Compact rows with filter chips for date, feature, status |
| GenerationOperationDetail | One operation in full | Drawer with summary, usage, tier and served model, retries, error category, receipt IDs | Operation record | Reuses the Brain evidence drawer layout |
| TierNote | Tells which tier ran and why a fallback happened | One line such as `Ran on Expert (fallback from Genius: capacity)` | Operation record | Compact text. No raw model IDs for ordinary users |

## 4. Tier and model (user-facing)

| Primitive | What it does | Looks like | Data source | Studio Controls tie-in |
|---|---|---|---|---|
| TierPicker | Chooses Basic, Expert, or Genius per task or as a default | Three-segment control with a one-line description under each and a credit range per task | Tier policy | Standard segmented control. Disabled segments explain why |
| TierEligibilityHint | Explains locked tiers, for example transcription is fixed | Micro info icon with text | Policy | Micro or Compact |
| FallbackNotice | Discloses a substitution | Inline notice above the result | Operation record | Compact banner |
| ModelCapabilityBadges | Shows modalities and status in advanced details | Micro chips | Registry | Advanced accordion for admin and Executive only |

## 5. Provider and key

| Primitive | What it does | Looks like | Data source | Studio Controls tie-in |
|---|---|---|---|---|
| ProviderConnectionPanel | Shows connection state | Card with state chip, last check, actions | Key service | Standard card |
| CredentialModeSelector | Hosted or Bring Your Own Key | Two-option segmented control with a plain explanation | Account settings | Standard segmented control |
| KeyValidationCard | Seven states: empty, saved, validating, verified, degraded, invalid, revoked | Masked key suffix, state chip, Test, Rotate, Disconnect | Server key probe | Standard card. Test is its own button, separate from model discovery |
| ByokBadge | Marks no-charge BYOK runs | Micro pill `Your key: no credits used` | Operation record | In history and the meter |

## 6. Prompts

| Primitive | What it does | Looks like | Data source | Studio Controls tie-in |
|---|---|---|---|---|
| PromptRegistryList | Browse prompts | Searchable list with ID, name, version, state | Prompt registry | Compact rows |
| PromptVersionPanel | Version history | Timeline with change summaries | Registry | Accordion |
| PromptPreview | Safe preview with sample input | Two panes, input and output, synthetic data only | Prompt service | Standard fields. Never shows real user content |

## 7. AI Brain

Reuse the existing parts, verifying names: BrainTurnEvidenceRibbon, BrainEvidenceDrawer, BrainClaimEvidence, BrainContextRail, BrainRuntimePanel, BrainComposerShell, BrainQuestionPrompt, BrainAnswerModules.

| Primitive | What it does | Looks like | Data source | Studio Controls tie-in |
|---|---|---|---|---|
| ProvenanceChip | Marks confirmed, inferred, or temporary | Micro chip with a label | Evidence record | On every claim and every tag |
| MissingDataNotice | Says what data is missing, distinct from a real zero | Inline block listing the missing fields | Evidence quality | Compact notice |
| ToolReceiptCard | Proof of what the AI did | Card with action, time, result, receipt ID | Tool receipt | Never implies publishing without a receipt |
| ComposerFooterBar | Tier picker, credit meter, and quote in one row under the composer | Compact row | Tier policy, balance, quote | Fits the Brain composer. Wraps on mobile |
| RetryRegenerateControl | Retries with the price shown | Standard button with a CostTooltip | Operation | A cooldown shows as a disabled state with a timer |

## 8. Tags

| Primitive | What it does | Looks like | Data source | Studio Controls tie-in |
|---|---|---|---|---|
| TagCandidateList | Shows AI-generated tags | Chips with a provenance mark and a reason on tap | Tag generation output | Compact chips |
| TagRankingPanel | Ranks tags by evidence and relevance | Ordered rows with rank, tag, evidence signal, AI relevance, and reason | Tag ranking output | Compact rows. Missing impressions show as `no data`, never 0. Locked creator tags are pinned and marked |
| TagBatchCost | One tooltip for generate plus rank | CostTooltip such as `Tags: about 3 credits` | Quote service | Grouped rounding applies |

## 9. Server-side building blocks (no UI)

| Block | What it does | Connected to |
|---|---|---|
| Rate and lifecycle fields in the canonical model registry | Dated prices, status, replacements | Quote, settle, probe |
| QuoteService | Counts input tokens, adds a capped output and thinking reserve, returns about and cap | CostTooltip, reserve |
| ReservationService | Reserve, settle, release with expiry and idempotency | Ledger, gateway |
| Ledger entry types and buckets | Allowance, bonus, purchased | Meter, balance panel |
| UsageNormalizer | Maps provider usage to reported, estimated, unavailable | Usage views |
| OperationEnvelope | One record for model, prompt version, usage, billing mode | Receipts, history |
| AvailabilityProbe | Checks model, key, region | Key card, registry |
| Gateway adapters | One provider boundary | Brain runtime |
| WebhookGuard | Verifies Stripe signature and tolerance, one grant per event | Ledger, payment banner |
| TagService | Generates and ranks tags | Tag panels |
| Account API redaction | Strips internal fields from responses | All user views |

## 10. Internal-only (never user-facing)

- RealizedMultiplierDashboard: revenue over provider cost per tool, daily. Alert below 3.0.
- RateCatalogEditor: dated rate edits with review.
- SpendAlerts and circuit-breaker controls.
- Margin and pack simulator.

Place these under an admin route with its own permission, exclude them from user bundles, and test that user APIs omit these fields.

## 11. How it connects to Studio Controls

Flow: user action, then a Studio button with a CostTooltip, then gateway reserve, then run, then settle, then ledger, then the CreditMeter updates and a history row appears.

- One AI section in the existing account and settings shell with tabs: Overview, Providers, Models (tier view), Prompts, Usage, Credits and Billing, Preferences.
- Brain and Studio tools get the ComposerFooterBar or a CostTooltip on their primary action. No new screens.
- Build every new component from existing primitives and tokens. Add any new variant to the Confirmed Primitive Library and pass its catalog audit before using it elsewhere.
- Add specimens to the primitive catalog only after the audit script passes.

## 12. Build order

1. CreditMeter, CostTooltip, QuoteService (needs tasks 16 and 28).
2. PackPicker, BonusBadge, CreditBalancePanel, LedgerList (task 19).
3. KeyValidationCard and ProviderConnectionPanel (task 20).
4. Usage views (task 28 data).
5. TierPicker and FallbackNotice (tasks 26 and 23).
6. Tag panels, then prompt views (task 27).

## 13. Acceptance

- Every component has the six states and passes keyboard and axe checks on mobile and desktop.
- No component shows cost, markup, or margin.
- Missing values never display as zero.
- Specimens appear in the Confirmed Primitive Library and pass its audit.
