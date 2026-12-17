# ViewTube AI Control Center — UI and Domain Contract

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09  
**Class:** DOMAIN IMPLEMENTATION SPECIFICATION  
**Parent authority:** `docs/domains/AI_PLATFORM_AND_MONETIZATION.md`  
**Prompt authority:** `docs/specifications/PROMPTS.md` and `docs/specifications/prompt-registry.json`  
**Status:** DESIGN CONTRACT — implementation and runtime certification required

## 1. Purpose

Define one understandable, account-facing AI control surface for provider connections, model preferences, prompts, generation activity, token usage, ViewTube credits, plans and payments.

The product must feel like one system. Users should not need to understand provider SDKs, token-price arithmetic, Stripe internals or multiple competing settings pages to use it.

This specification does not create a second provider registry, prompt registry, account store, generation runtime, credit ledger or billing catalog. It defines how existing canonical services are surfaced and connected.

## 2. Product principles

1. **One AI home.** A single AI section in account/settings navigation is the entry point for AI configuration and account-level AI economics.
2. **Show the useful answer first.** Provider connection, active model, available credits, current allowance and recent usage are visible without opening advanced panels.
3. **Separate technical usage from customer charges.** Tokens, media units, provider cost, estimated cost, reserved credits and settled credits are different measures and must never be presented as interchangeable.
4. **No surprise model changes.** Show requested and served model when fallback or substitution occurs; explain why.
5. **Safe defaults.** Advanced controls are collapsed; invalid or unsupported options are not selectable.
6. **BYOK is explicit.** Show when a user-supplied key is active and clearly state that BYOK provider usage is telemetry, not a ViewTube credit debit.
7. **Server authority.** UI values are projections. The server owns entitlement, quote, reservation, settlement, payment verification and balance.
8. **Progressive disclosure.** Average creators see simple controls; diagnostics and technical details are available when needed.
9. **Mobile-first parity.** Every essential action and account status must work on narrow screens without horizontal scrolling.
10. **Accessible and calm.** Clear labels, keyboard operation, focus states, readable status text and no color-only meaning.

## 3. Navigation and information architecture

The account AI area contains these destinations:

| Destination | Main user question | Primary contents |
|---|---|---|
| Overview | Is AI ready and what do I have? | Provider/key status, active model, plan allowance, available/reserved credits, recent activity |
| Providers | Which AI service is connected? | Gemini connection, BYOK/hosted mode, key validation, connection health, future providers when certified |
| Models | Which model is being used? | Searchable governed catalogue, capabilities, availability, preference and fallback disclosure |
| Prompts | What instructions power my AI tools? | Prompt registry browser, versions, purpose, variables, owner, preview/test and quality state |
| Usage | What has AI used? | Token/media usage, operation history, estimated vs actual, requested vs served model |
| Credits & Billing | What am I paying for? | Plan, allowance, purchased credits, top-ups, Stripe portal, invoices/payment history |
| Preferences | How should AI behave? | Default model, capability preferences, generation defaults, privacy and retention settings |

Do not create a second settings application. These destinations should be tabs/sections inside the existing account/settings shell and reuse its navigation and layout primitives.

## 4. Screen contracts

### 4.1 AI Overview

The first viewport answers four questions:

- Is a provider connected and usable?
- Which model preference is active?
- How many credits are available, and how many are reserved?
- What is the current plan allowance and next refill date?

Recommended layout:
- **Connection card:** provider, credential mode, validated status, last checked, manage action.
- **Model card:** preferred model, supported capability summary, manage action.
- **Credits card:** available, reserved, monthly allowance remaining and purchased balance where separately represented.
- **Recent activity:** last few operations with status, modality, model and charge.
- **Alerts:** payment action required, provider unavailable, low balance, failed settlement or expired credential.

Never label a key as “connected” solely because a string exists in local storage. Use explicit states: not configured, validation required, valid, invalid, unavailable, and degraded.

### 4.2 Providers and credentials

For Gemini initially:
- credential mode: ViewTube-hosted or Bring Your Own Key;
- key input with reveal/hide, paste, validate, save/update and clear/revoke;
- validation state and last validation time;
- clear explanation of where the key is stored and what requests use it;
- test generation as a separate action from model discovery;
- sanitized error messages with stable failure categories.

Hosted credentials must be stored and used server-side. BYOK browser persistence, if retained, must be disclosed as a security tradeoff and must never be described as encrypted server storage. Never render or log a stored secret after save.

Future providers must remain hidden or marked unavailable until adapter, capability, credential, metering and certification contracts exist.

### 4.3 Model catalogue and preferences

The catalogue is a projection of `geminiModelGovernance.ts` (and future provider registries), never a UI-authored list.

Each selectable model may show:
- display name and exact provider model ID in details;
- provider and lifecycle state;
- supported modalities/capabilities;
- context/output limits only when verified;
- availability evidence and last verification;
- pricing/rate status, including “not verified”;
- recommended use cases expressed as concise plain language.

Selection rules:
- hide non-selectable candidates from normal pickers;
- filter by the active capability;
- distinguish preference from actual served model;
- show a confirmation/explanation for material substitution;
- never invent capability, price, availability or context limits.

### 4.4 Prompts

The UI reads the canonical prompt registry and prompt specification. It must not create a second prompt catalogue.

Prompt list fields:
- stable prompt ID;
- human-readable name and purpose;
- owning feature/domain;
- current version and lifecycle state;
- supported input/output contract;
- last reviewed date and quality/evaluation status.

Prompt detail:
- version history and change summary;
- template with variables clearly identified;
- variable schema, defaults and validation;
- model/capability compatibility;
- safe preview with synthetic/sample inputs;
- test/evaluation results and regression status;
- links to the feature or operation that consumes it.

Editing policy:
- production prompt changes are versioned and reviewed;
- published versions are immutable;
- draft, test and active versions are distinct;
- secrets, personal data and production user content must not be exposed in previews or logs;
- prompt text is not displayed in ordinary usage history.

### 4.5 Usage and token accounting

Usage history is an account-scoped view of canonical operation/generation receipts and normalized provider-usage records.

Each row should identify:
- timestamp and operation;
- feature/source and modality;
- provider;
- requested model and served model;
- input tokens and output tokens where applicable;
- cached/reasoning token dimensions only when the provider reports them distinctly;
- media units/duration where relevant;
- usage confidence: provider-reported, estimated or unavailable;
- operation status;
- reserved credits and final settled/refunded credits.

Filtering: date range, feature, modality, provider/model and status.

Detail view: operation ID, prompt ID/version when applicable, effective non-secret generation settings, usage source, retry/fallback history, estimate-versus-actual explanation and sanitized error category.

Do not infer token counts from character counts and label them actual. If a provider omits usage, retain an explicit estimated/unavailable state. Do not display provider USD cost as the user's ViewTube credit charge.

### 4.6 Credits and billing

Keep these balances and events distinct:
- monthly plan allowance;
- purchased credits;
- promotional/manual grants;
- currently reserved credits;
- settled usage;
- refunds/reversals;
- expired credits, if expiry applies under the shared plan contract.

The UI displays server-returned balances and ledger projections. It never computes the authoritative balance locally.

Billing actions:
- view current plan and entitlements;
- open Stripe-hosted customer portal;
- purchase only approved top-up SKUs;
- view invoices/payment events where available;
- display payment-required, failed-payment, cancellation and refund states.

A successful browser redirect is not proof of payment or credit grant. The UI refreshes account state only after the server has applied a verified Stripe event.

### 4.7 Preferences and privacy

Preferences are validated against the selected provider/model/capability:
- default model preference;
- capability-specific model preferences where supported;
- generation profile defaults;
- response style/format settings owned by the consuming feature;
- privacy/retention and data-use disclosures.

Precedence remains:
`platform defaults → capability profile → account preference → task-specific override`.

Show the effective model and settings for an operation in its detail view without exposing secrets.

## 5. Canonical data and service ownership

| UI concept | Canonical source |
|---|---|
| Provider and model metadata | `geminiModelGovernance.ts` and governed provider adapters |
| Model picker options | `aiConfig.ts` projection |
| Brain text/reasoning invocation | `BrainModelGateway` / `BrainRuntime` |
| Generation request and receipt | `generationBoundary.ts` plus canonical operation record |
| Prompt identity and version | `PROMPTS.md` and `prompt-registry.json` / prompt registry |
| Account identity and settings | canonical Account/auth/settings services |
| Plan and entitlements | shared subscription-plan/account entitlement contract |
| Credit balance and ledger | server-authoritative account AI-credit ledger |
| Reservation/settlement | account credit reservation service and generation operation lifecycle |
| Stripe events and customer billing | `server/billing-server.mjs` and durable billing persistence |
| Generated output and provenance | Generation Store, Asset Engine and Vault |

Components may cache read projections for responsiveness, but mutations must go through their canonical service. Do not persist a second client balance, plan catalogue, model catalogue or prompt registry.

## 6. Shared UI components

Build or reuse a small set of composable components:
- `AIStatusSummary`
- `ProviderConnectionPanel`
- `CredentialModeSelector`
- `ModelPreferencePicker`
- `ModelCapabilityBadges`
- `PromptRegistryList`
- `PromptVersionPanel`
- `UsageSummary`
- `TokenUsageBreakdown`
- `GenerationHistoryTable`
- `CreditBalancePanel`
- `CreditLedgerList`
- `PlanEntitlementSummary`
- `BillingActionsPanel`
- `GenerationOperationDetail`

These are presentation components, not new domain stores. Prefer existing ViewTube primitives and confirmed component-library patterns. Avoid duplicating dashboards, oversized sub-toolboxes, or advanced controls that do not help an average creator manage AI content and costs.

## 7. Required interaction and failure states

Every operation must represent loading, success, empty, partial, stale, unauthorized, validation failure and recoverable failure states where applicable.

Specific cases:
- invalid key: preserve no secret in the error; explain how to correct it;
- unsupported model/capability: prevent selection and explain the constraint;
- fallback: show requested and served model with reason;
- missing usage: mark estimated or unavailable, never zero by default;
- insufficient credits: show the required action before execution;
- reservation timeout: show pending/reconciliation state rather than claiming a refund;
- provider failure: show whether the reservation was released or is awaiting reconciliation;
- payment pending: do not show credits as granted;
- duplicate webhook: no duplicate ledger grant;
- stale balance: refresh from server and identify the last update;
- BYOK: show provider usage separately from ViewTube credit debit.

## 8. Delivery sequence and gates

### Phase A — Read-only control center
- Connect existing provider, model, prompt, account, usage and billing projections.
- Ship overview, providers, models, prompts and usage read views.
- Do not enable new paid generation or new payment behavior as a side effect.

### Phase B — Safe settings mutations
- Add key validation/save/clear and model preference mutations through canonical services.
- Add prompt draft/preview workflows using the existing prompt governance contract.
- Add audit-safe settings and mobile/accessibility coverage.

### Phase C — Authoritative usage and credits
- Complete server quote/reserve/execute/settle/refund lifecycle.
- Add normalized token/media usage and durable operation receipts.
- Certify BYOK no-charge, concurrency, cancellation, partial stream and reconciliation behavior.

### Phase D — Stripe and commercial UX
- Certify checkout, portal, signed webhook, idempotent grants, subscription lifecycle and refunds in Stripe test mode.
- Connect credit purchase and plan views only to verified account state.
- Keep live billing disabled until explicit release approval.

### Phase E — Certification
- Exact-SHA unit/integration/build evidence.
- PostgreSQL transaction/concurrency and account-isolation tests.
- Provider live-availability and model-capability checks.
- Stripe test-mode event matrix.
- Desktop/mobile browser verification and accessibility review.
- Operational alerts, spend caps, kill-switch and rollback drill.

## 9. Non-goals and prohibitions

- No second Brain/chat runtime.
- No direct provider SDK calls from UI components.
- No second model, prompt, plan, credit or billing registry.
- No client-authoritative token price, credit quote, settlement or balance.
- No hosted secret in browser bundles.
- No credit debit for BYOK under the current policy.
- No unverified model pricing or availability claims.
- No enabling paid hosted AI, top-ups or live Stripe merely because UI work is complete.

## 10. Acceptance criteria

The domain UI is ready for release only when:
1. A creator can understand provider status, active model, plan and credit balance from the overview.
2. Model options are capability-filtered projections of the canonical registry.
3. Prompt details identify the canonical prompt ID/version and owner.
4. Usage records distinguish provider-reported tokens from estimates and requested from served model.
5. Credit balances and charges are server-authoritative and traceable to ledger/operation IDs.
6. Stripe payment and top-up status comes from verified server-side billing state.
7. BYOK usage is visible without an unintended ViewTube credit debit.
8. Mobile and desktop flows are accessible and use the existing ViewTube design system.
9. Failure, partial-stream, fallback, stale-state and reconciliation cases are tested.
10. No competing registry, ledger, settings store or generation runtime is introduced.
