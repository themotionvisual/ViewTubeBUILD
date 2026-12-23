# AI Generation UI: Resource Guide and Implementation Plan

**Date:** 2026-12-14
**Status:** PLANNING DOCUMENT. Exploratory. Component names are proposed, not certified. Documentation only: it changes no runtime code, CSS, tokens, catalog files or tests.
**Visibility:** Sections 1 to 9 describe user-facing parts. Section 10 is INTERNAL and must never ship to users.
**Default branch:** `fix/studio-controls-regression-recovery-2026-10-31`
**Parents:** `docs/domains/ai-platform-and-monetization/AI_PRIMITIVES_AND_DESIGN_CATALOG.md` (2026-12-09), the Studio Controls Global Defaults (2026-12-09), and the design explorations listed in section 13.

---

## 1. Purpose and how to use this guide

This guide pulls together everything decided or explored so far about the AI generation interface:

1. The 12 generation categories and how every operation is tagged.
2. The components that need to be designed and built, and which exploration batch covers each.
3. The rules every component must follow.
4. A phased implementation plan with gates, dependencies and acceptance checks.
5. Things that are easy to forget (section 11) and open decisions (section 12).

Read section 3 (the 12 categories) before building anything that totals, filters or colors by category.

---

## 2. Source map

| Source | What it gives | Status |
| --- | --- | --- |
| `AI_PRIMITIVES_AND_DESIGN_CATALOG.md` | Proposed primitives, build order, acceptance | Design catalog, names proposed |
| `IMPLEMENTATION_PLAN.md`, `MODEL_REFERENCE_AND_COST_GRID.md`, `MODEL_FLOOR_AND_BYOK_POLICY.md` | Plan, model floor, BYOK policy | In the AI platform folder (some updates are in PR #39, not yet on the default branch) |
| `PLANS_PRICING_AND_CREDITS_SPEC_2026-12-10.md`, `SPECIALTY_ACCOUNTS_REFERRALS_AND_DEMO_SPEC_2026-12-10.md`, `ACCOUNT_UI_COMPONENT_DESIGNS_2026-12-10.md`, `DECISION_LOG_AND_OPEN_ITEMS_2026-12-10.md` | Plans, referrals, demo accounts, account UI, decisions | Same folder |
| Studio Controls Global Defaults (Dec 9) | VT12 palette-driven styling, no black widget text or strokes | Authoritative, conflicts with current CSS (section 12) |
| Design exploration HTML files (section 13) | 4 standalone designs per component, 352 in total | Exploratory, not browser-tested |
| September Brain frontend design (PR #241) | Source of several Brain ideas | Historical donor, not current authority |

---

## 3. The 12 generation categories

Every AI operation carries exactly one category so the credit meter, usage views and limits can total by it. The names below are the agreed list.

### 3.1 Why 12

Six names were given (Other, Video, Projects, Planning, Audience, Image & Audio). Six more were added to reach 12. "Image & Audio" is the only name that is not a single word. It is kept as written, because no one-word replacement separates cleanly from Video.

### 3.2 The 12

| # | Name | Covers | Dividing rule |
| --- | --- | --- | --- |
| 1 | Video | Video generation, clips, video editing assists | Output is moving picture |
| 2 | Image & Audio | Thumbnails, images, voiceover (TTS), transcription | Output is a still image or sound |
| 3 | Projects | Scripts, hooks, ideas, outlines, project briefs | Creates or shapes the content of one project |
| 4 | Metadata | Titles, descriptions, tags, end screens, SEO text | Text that packages a finished video for publishing |
| 5 | Chat | Open-ended Brain conversation | The user is asking free-form, with no fixed output |
| 6 | Strategy | Channel direction, positioning, interest seeding, oracle-style advice | Advice on what to do, not on one project |
| 7 | Analysis | Retention, algorithm diagnosis, audits, metric explanations | Reads the creator's own performance data |
| 8 | Research | Competitors, keyword research, trends, search-grounded answers | Looks outward, using external information |
| 9 | Audience | Comment triage and replies, community posts | Talks to viewers |
| 10 | Planning | Daily brief, calendar, scheduling | Organizes work in time |
| 11 | Help | How-to questions, app guidance, troubleshooting | Explains how the product works |
| 12 | Other | Internal data handling, embeddings, anything unmatched | Catch-all; keep it under 10% |

### 3.3 Why the six additions

- **Metadata:** the biggest prompt group in the last check (six prompts), and nothing else covered it cleanly.
- **Analysis:** absorbs Stats & Analytics, which had zero prompts of its own and overlapped Analysis & Audits.
- **Strategy and Chat:** separate in the earlier list. Chat is a way of asking, and Strategy is a topic. If most Brain chat turns out to be strategy, tag each chat turn by its topic and keep Chat as the leftover.
- **Research:** the audit shows search grounding, and keyword and competitor prompts sit between Metadata and Analysis. Research keeps them in one place.
- **Help:** the old Assistance & Aid, renamed so it does not compete with Chat.

### 3.4 Close calls (tie-break rules)

- **Keyword lab:** the research goes in Research; the titles and tags it produces go in Metadata.
- **Daily brief:** Planning, not Chat.
- **Video autopsy:** Analysis.
- **Hooks:** Projects, not Metadata.

### 3.5 Tagging rule and enforcement (proposed)

- Tag each operation with exactly one of the 12 when it is created, so the meter can total by category.
- Store the category as a closed enum on the operation record (OperationEnvelope), not as free text.
- Reject an operation with no category or an unknown value at the gateway. Test this in CI.
- Report the share of Other per period and alert when it passes 10% (internal dashboard).
- Keep old names working through an alias map (section 11) so historical records still total correctly.

### 3.6 Category color and label plan (proposed)

The 12 categories map one-to-one onto the 12 VT12 palette colors in table order (Video = palette 0 through Other = palette 11). Rules: always show the category name next to the color (never color alone), keep the mapping fixed in one shared module, and do not reorder colors per screen.

---

## 4. Rules every component must follow

From the primitives catalog and the Global Defaults:

1. Compose existing Studio Controls primitives. Do not restyle or fork them. New AI components are presentation only and own no store.
2. Use the size tiers in `src/studio-ui/tokens.ts`. The catalog maps Supreme 60 to the single primary action on a screen, Standard 44 to default inputs, buttons and pickers, Compact 28 to table row actions, filters and header chips, and Micro 12 to status dots and provenance markers. A Mini tier (20) was added by a Studio Controls patch and was used in the explorations; confirm it in `tokens.ts` before relying on it.
3. Follow the no-black widget text and stroke contract (see the conflict in section 12). Use tokens, never hard-coded colors. Status is never color-only.
4. Put advanced detail in the StudioSplitAccordion pattern, collapsed by default. Do not use the retired rail accordion.
5. Every component renders loading, empty, partial, stale, error and unauthorized states.
6. Mobile first. No horizontal scroll. Tables collapse to stacked rows on narrow screens.
7. Values are server projections. No component computes a balance, price or quote. Missing is never shown as zero.
8. No component in a user view shows provider cost, markup or margin.
9. Publishing is never autonomous. Anything that publishes needs an explicit user action and a receipt.

---

## 5. Component inventory

Names are proposed. "Batch" is the exploration file that holds 4 standalone designs for it. Verify exports in `src/studio-ui/primitives/StudioControls.tsx` and `StudioHubConfirmedPrimitiveCatalog.tsx` before building.

### 5.1 Core generation UI (highest priority)

| Component | Role | Batch |
| --- | --- | --- |
| CreditMeter | Available credits, reserved as muted second number | 1 (also the 10 and 50 meter files) |
| CostTooltip | "About X (up to Y)" before an action; grouped actions read as one quote | 1 |
| ComposerFooterBar | Tier picker, meter and quote in one row | 1 |
| TierPicker, TierNote, FallbackNotice | Choose Basic, Expert or Genius; disclose substitution | 1 |
| ReserveHoldChip | Credits held for a running action | 1 |
| RetryRegenerateControl | Retry with the price shown, cooldown state | catalog only (not yet explored) |
| LowBalanceBanner | Warns before an action cannot run | catalog only (not yet explored) |
| EstimateVsActualExplainer | Quote versus charged | 3 |
| SpendLimitNotice, KillSwitchNotice, ReservationPendingNotice, StaleBalanceBanner | Edge-state notices | 2 |
| RequestedVsServedModelChip | Requested versus served tier | 3 |
| ToolReceiptCard | Proof of what the AI did | catalog (Brain Evidence Trio in 1 covers part) |

### 5.2 Credits, plans and payments

CreditBalancePanel, CreditLedgerList, PackPicker with BonusBadge, PaymentStatusBanner, PlanEntitlementSummary, BillingActionsPanel (catalog only), Compact Plan Selector, Refill and Expiry Countdown, Referral Panel, Invoice and Payment History, Subscription Lifecycle Panel. Batches 1 and 2.

### 5.3 Usage and history

UsageConfidenceChip with TokenUsageBreakdown, GenerationHistoryTable with OperationDetail, Usage Filter Bar, Usage By Category (new, built on the 12 categories), BYOK Telemetry View, UsageSummary (catalog only). Batches 1 and 2.

### 5.4 Provider, key and model

AIStatusSummary, ProviderConnectionPanel, KeyValidationCard (seven states), CredentialModeSelector with ByokBadge, ModelPreferencePicker, Model and Generation Profile Panel, Model Catalogue Table, TierEligibilityHint (catalog only), ModelCapabilityBadges (catalog only). Batches 1, 2 and 3.

### 5.5 Settings shell and account

SettingsWorkspace, SettingsCompactHeader, SettingsPanelNav, SettingsPanelCanvas with Header, SettingsGroup, SettingsControlRow, SettingsStatusStrip, SettingsDangerGroup, Identity and Account Group, YouTube Connection Card, Source and Ingest Mode Selector, Dashboard Widget Visibility List, Experience Preference Rows, Data and Privacy Groups, Typed Confirmation Dialog, Help and Legal Link List, Privacy and Retention Disclosure. Batch 2.

### 5.6 Brain, evidence and tags

Brain Evidence Trio, Prompt Workbench (batch 1); Tag Panels (candidates, ranking, batch cost), ClaimBlock, EvidenceRibbon, EvidenceGapCard, Show-Your-Work Trace Panel, WhyButton, Surface-Aware Sidecar Suggestions, Smart Empty and Degraded States, Handoff Inbox, Evidence Explorer (batch 3).

### 5.7 Channel knowledge, style and learning

Channel Mind Knowledge View, Knowledge Fact Row, Style Profile Editor, Style Fingerprint, Variant Comparator, Diff-as-Teaching with Rejection Reasons, Action Board Cards, Opportunity Radar, Impact Cards, Calibration Chart, Learning Ledger (batch 3).

### 5.8 Autonomy and scheduling

Autonomy Matrix, Schedule Builder, Spend Budget Meter, Quiet Hours and Frequency Caps, Draft Queue, Activity Feed With Undo (batch 3).

### 5.9 Internal operator tools (never user-facing)

Trace Viewer, Eval Dashboard and Golden Fixture Manager, Prompt Version Diff and Rollback, Cost and Substitution Monitors, Realized Multiplier Dashboard, Rate Catalog Editor, Spend Alerts and Kill-Switch Console, Margin and Pack Simulator (batch 4).

### 5.10 New components the 12 categories require

| Component | Purpose |
| --- | --- |
| CategoryChip | Name plus color for one category; used in history rows, receipts, filters |
| CategoryFilterBar | Multi-select of the 12 categories for usage and history |
| UsageByCategory | Stacked bar, ranked rows or tile grid of the 12 (batch 2 has four designs) |
| CategorySpendSummary | Per-category totals for a period, with Other share |
| CategoryKillSwitchRow (internal) | Pause or resume one category (for example Video) without stopping others |
| CategoryLimitRow (internal) | Per-category spend limits and alerts |

---

## 6. Generation UI by category (proposed)

This table says which parts appear where. It is a proposal to confirm against the product, not a record of what ships.

| Category | Typical entry point | Cost display | Output review |
| --- | --- | --- | --- |
| Video | Studio video tools | CostTooltip with a range; reservation held while running | Receipt, retry with price, history row |
| Image & Audio | Thumbnail and voice tools; transcription | CostTooltip; transcription tier is fixed (TierEligibilityHint) | Preview, regenerate with price |
| Projects | Project workspace (scripts, hooks, ideas) | Grouped quote, for example "10 hooks: about 7 credits" | Variant comparison, diff-as-teaching |
| Metadata | Publish prep | Grouped quote (tags: generate plus rank as one) | Tag candidates with provenance, ranking, locked tags pinned |
| Chat | Brain composer | ComposerFooterBar | Evidence ribbon, claim blocks, WhyButton |
| Strategy | Brain, Channel Mind | ComposerFooterBar | Action board cards, opportunity radar |
| Analysis | Analytics surfaces, Brain | Quote on the primary action | Evidence ribbon, missing-data notice, impact cards |
| Research | Brain, keyword tools | Quote; search grounding is billed as media units | Citations, gap card when data is missing |
| Audience | Comments, community posts | Quote; replies are drafts only | Draft queue, approve before send |
| Planning | Daily brief, calendar | Quote or included per plan (decision needed) | Schedule builder, activity feed with undo |
| Help | Help panel, app guidance | Likely no charge (decision needed) | Plain answer, no receipts needed |
| Other | Internal | Not user-visible by default | None |

---

## 7. The six states, per component

Every component needs all six. The explorations show ready states only (the CreditMeter files are the exception, with eight data states).

| State | Rule |
| --- | --- |
| Loading | Skeleton or hatch, never a zero |
| Empty | A real zero is shown as 0 with an action; missing is "no data" |
| Partial | Name what is missing (for example "reserved unavailable") |
| Stale | Show age ("updated 4 min ago") and a Refresh |
| Error | Plain language, a retry, no raw provider text |
| Unauthorized | "Sign in to view"; never leak a value |

---

## 8. Data and server dependencies (no UI)

From the catalog, section 9. Components cannot ship before the matching block exists.

| Block | Feeds |
| --- | --- |
| Rate and lifecycle fields in the model registry | Quote, settle, probe |
| QuoteService (counts input tokens, adds a capped output and thinking reserve, returns "about" and cap) | CostTooltip, reserve |
| ReservationService (reserve, settle, release, expiry, idempotency) | Ledger, gateway |
| Ledger entry types and buckets (allowance, bonus, purchased) | Meter, balance panel |
| UsageNormalizer (reported, estimated, unavailable) | Usage views |
| OperationEnvelope (model, prompt version, usage, billing mode, category) | Receipts, history, category totals |
| AvailabilityProbe | Key card, registry |
| Gateway adapters | Brain runtime |
| WebhookGuard (Stripe signature, tolerance, one grant per event) | Ledger, payment banner |
| TagService | Tag panels |
| Account API redaction | All user views |

New for categories: a `category` field on OperationEnvelope and a shared category module (names, colors, aliases).

---

## 9. Implementation plan

Phases follow the catalog's build order. Task numbers are from the catalog and the decision log; confirm them there.

### Phase 0: Decide and audit (before any build)

- Decide the stroke contract: black (current CSS) or VT12 palette (Dec 9 document).
- Freeze the 12-category list and the alias map.
- Audit production component props against the proposed components, since this has not been done.
- Fix or rename the credit tanks exploration file title.
- Gate: decisions recorded in the decision log; props audit written.

### Phase 1: Category foundation

- Add the shared category module (enum, labels, colors, aliases).
- Add `category` to OperationEnvelope; reject missing or unknown values.
- Build CategoryChip.
- Gate: CI test that every operation type has a category; Other share report available.

### Phase 2: Credits core

- CreditMeter, CostTooltip, QuoteService (needs tasks 16 and 28).
- Gate: six states, keyboard and axe checks pass; no component computes a value.

### Phase 3: Balance and purchase

- PackPicker, BonusBadge, CreditBalancePanel, CreditLedgerList (task 19), PaymentStatusBanner.
- Gate: payment banner never shows credits as granted until the server confirms.

### Phase 4: Provider and key

- KeyValidationCard, ProviderConnectionPanel (task 20), CredentialModeSelector, ByokBadge.
- Gate: Test key is its own button, separate from model discovery.

### Phase 5: Usage and history

- GenerationHistoryTable, OperationDetail, TokenUsageBreakdown, UsageConfidenceChip, Usage Filter Bar, UsageByCategory, CategoryFilterBar (task 28 data).
- Gate: category totals equal the ledger total in a test.

### Phase 6: Tier and fallback

- TierPicker, TierNote, FallbackNotice, RequestedVsServedModelChip (tasks 26 and 23).
- Gate: ordinary users never see raw model IDs.

### Phase 7: Composer integration

- ComposerFooterBar, RetryRegenerateControl, LowBalanceBanner, notices (spend limit, kill switch, reservation pending, stale balance).
- Gate: composer wraps on mobile; insufficient credits shown before running.

### Phase 8: Brain, tags and prompts

- Tag panels, evidence components, prompt views (task 27).
- Gate: missing impressions show "no data", never 0; locked creator tags are pinned.

### Phase 9: Settings shell

- AI section tabs: Overview, Providers, Models, Prompts, Usage, Credits and Billing, Preferences. Reuse the Batch 2 shell designs.

### Phase 10: Channel knowledge, autonomy, learning

- Only after the earlier phases. Publishing stays locked.

### Phase 11: Internal operator tools

- Admin route with its own permission, excluded from user bundles, with a test that user APIs omit these fields.

### Rollback

Each phase ships behind its own flag. Rolling back a phase removes its components without touching earlier ones. Specimens are added to the Confirmed Primitive Library only after the audit script passes.

---

## 10. Internal only: cost and margin reference

Never show this in a user view.

- 1 credit = $0.01 retail.
- Card fee: 2.9% + $0.30.
- After-fee margin = (price - fee) / (credits x $0.01 / markup).
- Alert when the realized multiplier falls below 3.0.
- Pack sizes used in the simulator: $5 = 500, $10 = 1,000, $25 = 2,750, $100 = 12,500 credits (confirm against the plans spec).
- Example check: $10 pack at 4.0x gives 3.76x; $25 at 4.0x gives 3.49x; $100 with a 25% bonus at 3.5x gives 2.71x, below the floor.

Internal tools: RealizedMultiplierDashboard, RateCatalogEditor, SpendAlerts and circuit-breaker controls, margin and pack simulator, trace viewer, eval dashboard, prompt version diff, cost and substitution monitors.

---

## 11. Easy-to-forget items

1. **Old names.** Stats & Analytics and Assistance & Aid were retired. Keep an alias map so old records still total (Stats & Analytics to Analysis, Assistance & Aid to Help).
2. **Category is immutable per operation.** Retries, refunds and failed operations keep the original category. Do not retag after the fact; reclassify only through a documented migration.
3. **Chat turn topics.** If most Chat is really Strategy, tag the topic per turn and keep Chat as the leftover. Decide whether the topic is a second field or a new category.
4. **Multi-step runs.** One user action that calls several models should still carry one category and one grouped quote.
5. **BYOK runs.** They use no credits but still need a category for telemetry and for the "Your key: no credits used" badge.
6. **Per-category switches and limits.** Kill switches and spend limits will be wanted per category (for example pause Video only).
7. **Model floor and BYOK policy.** PR #39 documents a model floor (gemini-3.5-flash-lite and gemini-3.5-flash, no Gemini 3.1) and treats BYOK as a special permission. Two key-context tests still name a 3.1 model.
8. **Tier names and fixed tiers.** Basic, Expert, Genius. Some operations, such as transcription, have a fixed tier and need TierEligibilityHint.
9. **Specialty accounts.** Referrals, demo accounts and specialty accounts have their own spec; the meter and plan components must handle them.
10. **Redaction.** Account API redaction must strip internal fields (cost, markup, margin, raw model IDs) from all user responses.
11. **Privacy.** Ordinary usage logs must not contain raw prompt text. PromptPreview uses synthetic data only.
12. **Idempotency.** One grant per Stripe event; reservations expire; settle and release are idempotent.
13. **Rate catalog trust.** Rates need effective dates and a verified or unverified flag; unverified rates must not drive user-facing quotes.
14. **Category colors and accessibility.** 12 colors are hard to tell apart; always pair color with the name and keep contrast checks.
15. **Localization.** "Image & Audio" contains an ampersand and is the only multi-word name. Plan for label length and translation.
16. **Empty categories.** Usage views should show all 12 with real zeros, not hide empty ones, but distinguish "no data" from 0.
17. **Docs that may need conflict checks.** README, IMPLEMENTATION_PLAN and MODEL_REFERENCE_AND_COST_GRID changed in PR #39 and on the default branch since.

---

## 12. Open decisions and known conflicts

| # | Item | Notes |
| --- | --- | --- |
| 1 | Stroke contract | Dec 9 Global Defaults: no black widget text, strokes or borders. Current `tokens.ts` and `studio-control-system.css` contain black. Explorations toggle between both; black is the default. Needs a decision |
| 2 | Credit tanks file title | Implies the correct AI tank design is included. Not established. Rename |
| 3 | Production props | Not audited against any proposed component |
| 4 | Category threshold | Other must stay under 10%; decide who monitors and what happens when it does not |
| 5 | Chat topic tagging | Second field or new category |
| 6 | Planning and Help pricing | Charged, included, or free (section 6) |
| 7 | Bonus expiry | Open decision in the explorations; refill date is known, expiry policy is not |
| 8 | Selected-row treatment (D3, STUDIO-25) | Open in PR #38 |
| 9 | Brain donor ideas | Several come from PR #241, a historical donor; confirm each against current authority |

---

## 13. Design exploration artifacts

Kept outside the default branch unless noted. All are exploratory and not browser-tested.

| File | Designs | Covers |
| --- | --- | --- |
| viewtube-credit-tanks-50-designs.html | 50 | Credit tanks (title needs fixing) |
| viewtube-credit-meter-10-designs.html | 10 | CreditMeter with eight data states (also on the PR #40 branch under `docs/design-explorations/`) |
| viewtube-credit-meter-50-designs.html | 50 | CreditMeter |
| viewtube-ai-components-4-designs-batch-1.html | 80 | 20 components (credits, usage, provider, tier, composer, prompts, Brain evidence) |
| viewtube-ai-components-4-designs-batch-2.html | 120 | 30 components (settings shell, account, plans, usage, notices) |
| viewtube-ai-components-4-designs-batch-3.html | 120 | 30 components (Brain evidence, chat, style, autonomy, learning) |
| viewtube-ai-components-4-designs-batch-4-final.html | 32 | 8 internal operator tools, with a few live demos |
| viewtube-all-designs-standalone.html | all | Tabbed wrapper, each file embedded unchanged in its own frame |

Limitations: each design shows a ready state only; interactivity is minimal; layout and overflow are unchecked; numbers are placeholders except the margin formula and pack sizes.

---

## 14. Acceptance

- Every component has the six states and passes keyboard and axe checks on mobile and desktop.
- No component shows cost, markup or margin.
- Missing values never display as zero.
- Every operation has exactly one of the 12 categories; category totals equal ledger totals.
- Specimens appear in the Confirmed Primitive Library and pass its audit.
- Internal tools are behind an admin route and absent from user bundles and user API responses.

---

## 15. Sources

- Repo (ViewtubeConor/Viewtube): `docs/domains/ai-platform-and-monetization/` (catalog, plan, specs, decision log); PR #39 (model floor, BYOK policy, plans and credits specs, account UI designs); PR #38 (CPL parity plan and decisions); PR #40 (this handoff and the meter file).
- Studio Controls Global Defaults and Exception Index (2026-12-09).
- The category taxonomy message from this working session (section 3).
- The design exploration files listed in section 13.
