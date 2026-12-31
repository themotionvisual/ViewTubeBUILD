# ViewTube AI Platform & Monetization

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-23  
**Class:** DOMAIN_AUTHORITY  
**Status:** ACTIVE — INITIAL CONSOLIDATION; SOURCE RECONCILIATION REQUIRED  
**Concern:** provider/model governance, AI generation infrastructure, account AI configuration, usage metering, AI credits, billing and Stripe monetization  
**Owner:** AI Platform + Account/Billing  
**Registry ID:** DOC-DOMAIN-AI-PLATFORM-MONETIZATION  
**Last Audited Main SHA:** 779e9d477841433eac1f3656faae4cbdc88b2b73  
**Related Authorities:** docs/domains/BRAIN.md; docs/specifications/PROMPTS.md; docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md; docs/Account.md; docs/governance/TASK_AUTHORITY.md; docs/governance/VERIFICATION.md

## Current work tracker

The consolidated work backlog is maintained at [tasks/ai-platform-monetization/todo.md](../../tasks/ai-platform-monetization/todo.md). Existing task authorities remain canonical; use Task Authority to assign IDs and update the Task Index rather than creating a parallel task ledger.

## 1. Purpose

This domain is the single documentation and planning authority for ViewTube's AI provider platform and its commercial/usage control plane.

It consolidates existing plans, audits, tasks, code references and decisions covering:

- Google Gemini and future AI providers/models;
- model catalog, capability registry, model selection, routing, fallback and version governance;
- SDK/API compatibility, provider credentials and key validation;
- shared AI generation contracts and provider execution components;
- text, structured output, reasoning, embeddings, image, video, audio, speech and streaming generation;
- AI generation settings, account preferences, BYOK and hosted credentials;
- usage estimation, preflight authorization, reservation, settlement, refunds and reconciliation;
- AI credit balances, monthly allowances, purchased top-ups, expiry/rollover and usage history;
- Stripe checkout, subscriptions, customer portal, payment events, refunds and webhook processing;
- plans, entitlements, quotas, limits, cost controls, operational monitoring and support.

This document is a domain authority and consolidation map. It does not claim that all listed systems are complete, secure, live-certified or production-reachable. Implementation status must be proven against the exact target commit, tests, CI, deployment and runtime evidence.

## 2. Bounded ownership — do not create competing systems

This domain owns the provider/model and monetization contracts, not every AI feature.

| Concern | Canonical owner / boundary | This domain's responsibility |
|---|---|---|
| Creator reasoning and orchestration | BrainRuntime; docs/domains/BRAIN.md | Supply governed model execution; do not create another Brain or chat runtime |
| Creator text/reasoning model invocation | BrainModelGateway | Provider adapters, model resolution, request/result/usage/error contracts |
| Prompt identity and prompt quality | docs/specifications/PROMPTS.md + prompt registry | Consume prompt IDs/versions; do not duplicate the prompt registry |
| Media/asset generation | Creator Operations, AssetGenerator, Asset Engine and approved media operations | Govern provider/model execution, usage and provenance without replacing asset ownership |
| Project/content identity | Projects + ContentBuild | Preserve stable scope IDs; do not create a parallel project/build store |
| Generated artifact identity and storage | Generation Store, Asset Engine, Vault | Record references and lineage; do not become an asset store |
| Account identity/session | docs/Account.md and canonical account/auth services | Consume authenticated account identity and enforce account-scoped settings |
| Plans and entitlements | Unified Account / subscription-plan contract | Define AI allowance interpretation and enforce server-side entitlement checks |
| Credit balance and usage ledger | Unified account AI-credit ledger | Own AI usage semantics, reservations and settlement integration; no browser-authoritative balances |
| Payment processing | Stripe integration in server/billing-server.mjs | Verify payment events and map them to account billing entitlements/credit grants |
| Repository task claims and receipts | Task Authority, Conversation OS, Herald/Crown as currently governed | Link work; do not create another execution ledger |

**Boundary with Brain:** BrainRuntime chooses and orchestrates creator tasks; BrainModelGateway invokes creator text/reasoning models. This domain governs provider/model policy and commercial authorization/metering around those operations. Specialist media generation remains on a fit-for-purpose governed operation boundary rather than being forced through a text-only gateway.

## 3. Internal workstreams

### A. Providers, models and model governance

- Gemini is the first provider currently represented in the implementation.
- Keep provider SDK types, API-specific errors, model IDs, retry rules and compatibility behavior inside provider adapters.
- Maintain one canonical model registry with exact provider ID, canonical key, provider, modality/capabilities, lifecycle, selectable state, context/output limits where verified, supported configuration, aliases, fallback policy and rate reference.
- Maintain one resolver for capability, user preference, task profile, provider credential, model availability, budget and entitlement constraints.
- Return requested model, served model, substitution reason, provider/API/SDK version, capability and availability evidence.
- Static registry membership is not proof that a model is available to a particular key, project, region or API version.
- Unknown model IDs must not receive fabricated capabilities or prices. Never silently substitute across modality or material quality/cost tiers.
- Keep SDK package version, Google API version, provider model ID and model lifecycle as distinct version concepts.

### B. Credentials, keys and account AI settings

Account-facing AI settings should provide a single coherent experience for:

- provider connection and credential mode (hosted platform, BYOK, or unavailable);
- API-key entry, validation, test generation, update, clear/revoke and status;
- preferred model and capability-specific preferences where supported;
- generation defaults and advanced settings with validated ranges;
- privacy/retention and data-use disclosures;
- account-level AI feature permissions, quotas and usage visibility;
- actionable provider error and degraded-service states.

Security rules:

- Never place hosted production secrets in Vite `VITE_*` variables or browser bundles.
- Browser localStorage is not secure secret storage against injected JavaScript. Any retained browser-side BYOK mode must be an explicit, documented tradeoff with minimal persistence and clear/revoke controls.
- Hosted credentials belong server-side behind authenticated, account-authorized provider routes.
- Never log keys, raw provider response bodies, prompts or generated content by default.
- Key validation is not generation. Distinguish credential rejection, permission denial, unsupported model, quota/rate limit, transient network failure and provider outage.
- A successful model-list request is discovery evidence, not proof of successful generation.

### C. Generation infrastructure and reusable AI components

The reusable platform components should be explicit contracts, not duplicated implementations:

1. Provider adapter / client factory.
2. Model and capability registry.
3. Model/capability resolver.
4. Generation profile resolver and configuration validator.
5. Task/generation request envelope.
6. Authorization and entitlement preflight.
7. Cost estimator / quote service.
8. Credit reservation service.
9. Provider execution boundary (streaming and non-streaming).
10. Usage extraction and normalization.
11. Settlement/refund service.
12. Generation record / operation receipt and provenance.
13. Output schema validation and bounded repair.
14. Retry/fallback policy with idempotency and cancellation.
15. Provider health, diagnostics and live certification.
16. Account settings and usage presentation components.

Generation surfaces may include text, structured JSON, reasoning, embeddings, image, video, audio, speech, transcription, streaming and provider tools. Each modality must declare its operation contract, supported providers/models, usage dimensions, output artifact type, validation and provenance. Do not imply support merely because a UI control or registry label exists.

Generation configuration precedence:

`platform defaults → capability profile → account preference → task-specific override`

All overrides must be validated against the resolved model and capability. Record effective non-secret settings with the generation receipt.

### D. AI usage, credits and cost controls

The server is authoritative for usage authorization and credit amounts.

Required lifecycle:

`quote → authorize → reserve → execute → normalize usage → settle or refund → reconcile`

Requirements:

- The server calculates the charge from the resolved/served model, operation type, provider usage and effective rate card. The browser never chooses the number of credits to debit.
- Reservation and settlement are atomic, idempotent, concurrency-safe and scoped to the authenticated account and operation.
- Failed, cancelled, partial-stream and provider-error paths have explicit settlement/refund rules.
- Missing provider usage metadata uses a documented, bounded estimate policy; unknown model/rate combinations fail closed for paid hosted usage.
- BYOK requests must not debit ViewTube credits unless a separately disclosed product policy explicitly says otherwise.
- Monthly plan allowance and purchased credits remain distinct ledger sources; preserve rollover/expiry and top-up SKU semantics from the shared plan contract.
- Balance is derived from immutable ledger entries, not an editable client counter.
- Apply per-account, per-IP, per-operation and global spend limits, with hard kill switches and alerts.
- Keep provider raw cost, customer credit charge, Stripe revenue and promotional/free grants distinct.
- Reconcile provider spend against settled usage and purchased/subscription credits.

### E. Stripe, subscriptions and payment events

Stripe is the payment processor, not the source of truth for AI usage or the credit balance.

Required lifecycle:

- checkout session creation for approved subscription and top-up SKUs;
- subscription activation, renewal, upgrade, downgrade, cancellation and failed-payment handling;
- customer billing portal;
- signed webhook verification with timestamp tolerance and replay protection;
- durable event de-duplication and idempotent processing;
- payment/refund/dispute event mapping to account billing state;
- server-side entitlement projection;
- top-up credit grant only after a verified, eligible payment event;
- immutable linkage among account, Stripe customer, checkout/session, payment/invoice, webhook event and ledger grant;
- reconciliation, failed-event recovery and support lookup by Stripe event/payment ID.

Never grant credits from a client redirect, unverified checkout response, arbitrary SKU or browser-supplied amount. Unknown SKUs and malformed events must fail closed.

### F. Plans, entitlements, quotas and account experience

- Use the shared subscription-plan contract as the only plan/allowance catalog.
- Do not duplicate plan pricing, monthly credit allowance, rollover caps or SKU metadata in UI-specific tables.
- Account entitlements must be resolved server-side and refreshed from authoritative account/billing state.
- Define separate limits for model/capability access, generation frequency, concurrency, media duration/size, context/token budgets and monthly spend where required.
- Provide account views for plan, allowance, purchased balance, reserved balance, usage history, upcoming refill, top-up purchase and billing management.
- Display estimates as estimates and settled usage as settled usage.
- Handle account deletion, subscription cancellation, refunds, chargebacks and credit adjustments with explicit ledger and audit semantics.

### G. Security, privacy and operations

- Authenticated account ownership is required for hosted generation, credit reservation, billing and settings mutations.
- Enforce CSRF/origin protections where applicable, rate limits, request-size limits and server-side validation.
- Verify webhook signatures against the raw request body, enforce timestamp tolerance and persist event IDs for replay/idempotency.
- Do not expose provider credentials, Stripe secrets, account identifiers or raw sensitive payloads in logs.
- Use sanitized structured diagnostics and stable error categories.
- Monitor provider availability, latency, error rate, fallback rate, served-model drift, cost per operation, credit settlement failures, webhook lag, duplicate events and reconciliation variance.
- Maintain test/live Stripe separation, test accounts, provider certification credentials and spend caps.
- Support controlled kill switches for hosted AI, provider/model, media modality, top-ups and live billing.

## 4. Canonical architecture

```text
Account / UI / Brain / Creator Tool / Media Operation
                         |
                         v
                Canonical Task / Operation
                         |
                         v
              Account + Entitlement Policy
                         |
                         v
          Quote → Reserve (server-authoritative)
                         |
                         v
           Provider / Model Capability Resolver
                         |
                         v
             Governed Provider Adapter/Gateway
                         |
                         v
          Execute → Usage Normalize → Validate
                         |
                         v
           Settle / Refund → Generation Receipt
                         |
             +-----------+-----------+
             |                       |
             v                       v
      AI Credit Ledger        Asset / Vault / Build
             |                       |
             v                       v
       Account Usage          Outcome / Provenance
```

Stripe sits alongside the account/billing boundary:

```text
Checkout / Subscription / Invoice / Refund
                    |
                    v
             Stripe Webhook
                    |
        Verify → Deduplicate → Apply
                    |
                    v
      Account Billing / Entitlement State
                    |
                    v
      Eligible Credit Grant / Plan Allowance
                    |
                    v
          Immutable AI Credit Ledger
```

No gateway-local credit ledger, Stripe-local AI balance, UI-owned provider stack or second Brain runtime is permitted.

## 5. Existing source inventory and prior art

The following is the initial consolidation set found on the current repository default branch. These are references to preserve and reconcile, not files to copy into a new parallel system.

### Current domain and architecture authorities

- `docs/domains/BRAIN.md` — creator reasoning, orchestration, evidence, BrainModelGateway and boundaries.
- `docs/specifications/PROMPTS.md` and `docs/specifications/prompt-registry.json` — prompt identity, versions and prompt governance.
- `docs/Account.md` — account/auth boundary; verify exact current contents before changing account semantics.
- `docs/architecture/PRODUCT_ARCHITECTURE.md` — product topology.
- `docs/governance/TASK_AUTHORITY.md` and `docs/governance/VERIFICATION.md` — task state and proof requirements.

### Gemini/model/generation prior art

- `docs/architecture/GEMINI_PROVIDER_GOVERNANCE_AND_VERSION_POLICY.md` — provider/model governance, registry, resolver, key validation, fallback, generation profiles, pricing caveats and phase evidence.
- `docs/architecture/GEMINI_MODEL_CALLSITE_INVENTORY.md` — automated exact-head caller inventory and audit method.
- `docs/plans/VIEWTUBE_BRAIN_MODEL_GATEWAY_CONVERGENCE_PLAN_2026-10-29.md` — BrainModelGateway convergence plan.
- `tasks/p1-canonical-system-integration/workstreams/gemini-governance/plan.md` — P1 Gemini governance implementation phases and PR reconciliation.
- `docs/audits/VIEWTUBE_SOURCE_CODE_AI_GENERATION_AUDIT_2026-10-29.md` and `docs/audits/VIEWTUBE_UI_COVERAGE_AND_LEGACY_SURFACE_AUDIT_2026-10-30.md` — generation caller and UI coverage audits.
- `docs/audits/AI_PLATFORM_MONETIZATION_PHASE_0_RECONCILIATION_2026-12-09.md` — current-default-branch source reconciliation, existing task references, credit/Stripe findings and Phase 0 evidence gaps.
- `docs/brain/UNIFIED_AI_SYSTEM_CANONICAL_CONSOLIDATION_CONTRACT_2026-09-17.md` — historical donor; Brain authority now supersedes it for Brain ownership.

### Billing, credits and Stripe prior art

- `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md` — beta sequencing: BYOK first; hosted AI, server-side reservation/settlement and Stripe test mode in later waves; live billing only after certification.
- `docs/references/VIEWTUBE_BETA_LAUNCH_READINESS_MASTER_RESOURCE.md` — supporting inventory and implementation prompts for account credits, ledger and billing.
- `tasks/VIEWTUBEX_Top_25_Priorities.md` — historical source audit of metering and billing security/persistence risks; revalidate findings against current exact target before treating as open.
- `archive/removed/plans/VIEWTUBE_BETA_LAUNCH_DONOR_2026-12-03.md` — preserved donor containing credit-ledger, Stripe webhook, reconciliation, support and certification requirements.
- `docs/domains/beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md` — billing plan metadata, credit reservation/settlement commits and related branch/commit preservation evidence.
- `docs/domains/BETA_BRANCH_COLLECTION.md` — bounded Account/Billing ↔ Brain credit-ledger handoff and feature-preservation ownership rules.
- `tasks/p1-canonical-system-integration/workstreams/gemini-governance/audit-checklist.md` — caller, auth, metering, provenance and BYOK audit checklist.
- `tasks/plan.md` — historical plan/credits migration tasks; reconcile status before reuse.
- `tasks/SETTINGS-FRONTEND-BLUEPRINT.md` and `tasks/SPEC-settings-frontend-redesign.md` — account/settings presentation requirements, including plan, remaining credits, usage meter and billing management; verify current adoption.
- `docs/plans/CONSOL-BETA-LAUNCH.json` — donor consolidation dispositions; reference, do not create a second task register.

No separate active Stripe-only domain authority was identified in this initial search. Stripe work is currently distributed across the Beta Launch Plan, Beta readiness reference, preserved donor plan, account/billing implementation and branch-preservation evidence; reconcile these before promoting any narrower plan.

### Relevant implementation surfaces

- `src/services/gemini.ts` — current legacy-compatible Gemini provider service; migrate incrementally, do not wholesale rewrite.
- `src/services/geminiModelGovernance.ts` — canonical Gemini model governance/resolution implementation.
- `src/config/aiConfig.ts` — model selector/catalog projection; should not own a second catalog.
- `src/services/brain/runtime/BrainModelGateway.ts` and `BrainRuntime.ts` — creator reasoning boundary.
- `src/context/GeminiKeyContext.tsx`, `src/components/GeminiKeySettings.tsx`, `src/views/settings/SettingsAiPanel.tsx` — key/settings surfaces; audit reachability and consistency.
- `src/services/keyVault.ts` — credential alias/vault boundary.
- `src/services/billingEntitlement.ts` and `src/services/subscriptionPlans.ts` — plan/entitlement and client projections; verify authoritative contracts.
- `server/billing-server.mjs` — Stripe checkout, portal and webhook service.
- `server/account-store.mjs` — account persistence and AI-credit ledger persistence.
- `server/account-auth.mjs` — authenticated account endpoints including AI-credit operations.
- `scripts/check-billing-env.mjs` and `.env.billing.example` — environment contract and preflight.
- `src/services/brain/BrainRuntimeSnapshot.ts` — read-side trace/provenance projection; reuse, do not duplicate.

## Phase 0 source reconciliation record
The selective donor comparison is documented in `docs/audits/AI_PLATFORM_MONETIZATION_BETA_DONOR_PORT_MATRIX_2026-12-09.md`. It identifies the exact current-vs-donor paths and blobs, what can be recovered, and the security/test gaps that must be fixed before hosted paid AI. The reservation lifecycle is a high-priority donor, not a wholesale branch merge.


The first source reconciliation is recorded in `docs/audits/AI_PLATFORM_MONETIZATION_PHASE_0_RECONCILIATION_2026-12-09.md`.

- Audited default branch: `fix/studio-controls-regression-recovery-2026-10-31`.
- Audited HEAD at inspection time: `103fccd2561cf19db3deab1f52ad9b6b75d13235`.
- Core Gemini, account ledger, account-auth, Stripe billing, account settings and Task Index sources were inspected.
- The current account credit endpoint performs immediate consumption using a client-supplied credit quantity; the current account-store path does not expose the donor reserve/settle/release lifecycle.
- Stripe billing writes JSON entitlement/referral/project files separately from the account-store PostgreSQL-or-development-file ledger/subscription store.
- The inspected Stripe verifier has HMAC comparison but no timestamp-tolerance check; unknown top-up SKUs fall through to a 50,000-credit grant; subscription credit grant handling covers both checkout completion and invoice-paid events.
- Gemini pricing remains explicitly unverified; the provider service still resolves browser keys and Vite-prefixed environment keys; generation caller migration and live certification remain incomplete.
- Existing Task Index candidates include VT-1502, VT-1520–1529, VT-1537–1542, VT-1727, VT-1851–1853, VT-2190–2196, VT-2653, VT-2711 and VT-2778. Task lifecycle was not changed.

**Phase 0 is PARTIAL.** A fresh scanner artifact at the audited SHA, donor source/test comparison, Stripe test-mode verification and deployment/runtime certification are still required. See the linked audit for evidence and explicit non-claims.

## 6. Reconciled decisions and known risks

### Decisions

1. One provider/model registry and resolver; UI catalogs are projections.
2. BrainRuntime and BrainModelGateway remain canonical creator reasoning owners.
3. Media generation uses governed modality-appropriate operations.
4. One account-authoritative credit ledger; no browser-selected debit amount.
5. Stripe verifies payment and subscription events; the account ledger records credit grants.
6. BYOK and hosted-key usage have distinct authorization and billing paths.
7. Beta launch sequencing remains governed by the Beta Launch Plan; this domain does not independently enable hosted AI or live Stripe.
8. Preserve existing implementation and donor history; migrate incrementally with exact-head evidence.

### Source-backed issues requiring current-target verification

The repository's existing audits and donor plans identify the following risks. They are carried forward as **revalidation items**, not assertions that every issue still exists on this branch:

- conflicting Gemini model defaults/catalogs and capability-specific model IDs;
- legacy direct Gemini callsites and incomplete migration to BrainModelGateway or approved media operations;
- provider availability and model lifecycle not yet fully live-certified for supported credentials;
- pricing tables containing legacy estimates or missing modality rates;
- browser-side key persistence and potential exposure of any Vite-injected provider key;
- client-originated credit amounts or local fallback paths that could bypass server-authoritative charging;
- reservation/settlement parity and failure/refund behavior across streaming and non-streaming callers;
- billing/entitlement/project state historically written to JSON files rather than canonical Postgres persistence;
- Stripe webhook replay/timestamp validation, event idempotency and out-of-order handling;
- unknown top-up SKU handling and exact mapping between Stripe price/SKU and credit grants;
- deployment routing for billing/account/project endpoints in the actual hosting topology;
- incomplete reconciliation among Stripe purchases, plan allowances, provider spend and ledger entries;
- AI key/model settings that save credentials without a complete end-to-end validation status;
- usage/credit settings surfaces that may not expose balance, reservations, history and errors consistently.

## 7. Phased consolidation and implementation plan

### Phase 0 — Inventory and authority reconciliation

- [ ] Pin exact default-branch SHA and identify the actual current default branch.
- [ ] Run current-target searches for all provider SDK construction, model IDs, generation callers, credential aliases, pricing/rate tables, credit endpoints, Stripe routes, webhook handlers and account settings.
- [ ] Inspect all existing plans/tasks/donor records named in this authority; classify ACTIVE, PARTIAL, SUPERSEDED, DONOR or ARCHIVED.
- [ ] Build a source-to-owner map for every production caller and every billing/credit mutation.
- [ ] Reconcile current `docs/registry.json`, `docs/Index.md`, Task Authority and Finish Program without inventing task IDs.
- [ ] Capture exact-head CI/test/deployment evidence and stale-audit caveats.

**Exit:** complete linked inventory, no duplicate owner, no implementation claim based only on historical PR or audit text.

### Phase 1 — Provider/model policy and secure settings

- [ ] Complete one canonical model registry/resolver and remove conflicting catalog/rate sources after zero-caller proof.
- [ ] Complete key validation and credential-mode contracts.
- [ ] Decide and document BYOK persistence/security policy.
- [ ] Ensure hosted keys are server-held; remove production secrets from client bundles.
- [ ] Unify account AI settings around provider, key status, model preference, generation defaults, privacy, quota and usage.
- [ ] Add runtime certification for valid/invalid credentials, unsupported model, permission, quota, outage and successful generation.

**Exit:** model/capability resolution and credential status are explainable, secure and tested; no unsupported model is presented as verified.

### Phase 2 — Generation boundary and reusable components

- [ ] Finish production caller classification and migrate vertical slices to BrainModelGateway or the approved modality-specific operation.
- [ ] Standardize task/generation request and result/error/usage envelopes.
- [ ] Standardize operation identity, prompt/model/provider provenance and output asset references.
- [ ] Implement consistent streaming/non-streaming usage extraction, cancellation, retry and idempotency.
- [ ] Enforce schema validation, bounded repair and explicit fallback policy.
- [ ] Add architecture guards proving no unapproved direct-provider calls remain.

**Exit:** every production generation caller is classified, routed through an approved boundary and covered by parity tests.

### Phase 3 — Server-authoritative AI credits and metering

- [ ] Verify account identity and plan entitlement before hosted generation.
- [ ] Server calculates quotes using served model, modality, provider usage and effective-dated rate card.
- [ ] Reserve credits before paid provider execution.
- [ ] Settle actual usage or refund unused reservation after success/failure/cancellation.
- [ ] Make ledger writes atomic, idempotent and concurrency-safe.
- [ ] Remove browser-selected credit quantities and localStorage authority from production.
- [ ] Preserve BYOK no-charge behavior where product policy requires it.
- [ ] Reconcile monthly grants, purchased top-ups, promotional grants, refunds and expiry/rollover.

**Exit:** no paid hosted generation can run without server-authorized reservation and deterministic settlement/refund.

### Phase 4 — Stripe and account billing lifecycle

- [ ] Verify Postgres-backed account/subscription/entitlement persistence on the target deployment.
- [ ] Certify checkout and customer portal for each allowed plan/top-up SKU.
- [ ] Verify raw-body signature, timestamp tolerance, event deduplication, replay prevention and out-of-order handling.
- [ ] Make every webhook transition idempotent and auditable.
- [ ] Grant top-up credits only from verified eligible payment events.
- [ ] Test renewal, upgrade, downgrade, cancellation, failed payment, refund, dispute and duplicate delivery.
- [ ] Reconcile Stripe events and payments against account entitlements and credit ledger.

**Exit:** test-mode lifecycle matrix passes before live Stripe is enabled.

### Phase 5 — Pricing, quotas and operational controls

- [ ] Verify current provider rates and modality-specific billing dimensions from authoritative provider sources.
- [ ] Store rate provenance, currency, unit, effective date and retirement date.
- [ ] Set account, IP, concurrency, per-operation and global spend limits.
- [ ] Add alerts for spend anomalies, settlement failures, webhook lag, ledger imbalance and provider outages.
- [ ] Add support tools/runbooks for missing credits, failed payments and safe manual adjustments.
- [ ] Add kill switches for hosted AI, providers/models, modalities, top-ups and live billing.

**Exit:** commercial exposure is bounded and reconciled, with actionable operator visibility.

### Phase 6 — Account-facing experience and launch certification

- [ ] Present plan, monthly allowance, purchased balance, reserved balance, usage history and refill date.
- [ ] Present provider/key/model validation and clear/revoke states.
- [ ] Present cost estimates as estimates and actual settled usage distinctly.
- [ ] Certify mobile and desktop account/settings/billing flows.
- [ ] Run BYOK-only beta journey independently of hosted AI and Stripe.
- [ ] Run hosted AI and Stripe test-mode cohort behind explicit account allowlists.
- [ ] Enable live paid features only after release, legal, privacy, tax, payment and reconciliation gates pass.

**Exit:** a user can understand, configure, use and audit their AI access and billing without ambiguous balance or credential state.

## 8. Priority task backlog

Task IDs must be assigned by Task Authority; this list is a workstream backlog, not a replacement task index.

| Priority | Work item | Depends on |
|---|---|---|
| P0 | Exact-head inventory of provider callers, credentials, credits and Stripe | Phase 0 |
| P0 | Prove server-authoritative credit reservation/settlement across every paid generation path | Phases 0–3 |
| P0 | Remove hosted secrets and client-controlled billing authority | Phase 1 / 3 |
| P0 | Verify account/billing persistence and deployment route coverage | Phase 0 / 4 |
| P1 | Complete Gemini model registry, capability and live availability certification | Phase 1 |
| P1 | Migrate remaining direct generation callers | Phase 2 |
| P1 | Stripe webhook signature/replay/idempotency lifecycle certification | Phase 4 |
| P1 | Verified effective-dated model/modality rate card | Phase 3 / 5 |
| P1 | Reconcile plan credits, top-ups, refunds and provider spend | Phases 3–5 |
| P2 | Unified AI account settings and usage/billing interface | Phase 1 / 6 |
| P2 | Operational alerts, support adjustments and reconciliation dashboard | Phase 5 |
| P2 | Additional providers and modality expansion | Phases 1–2 |

## 9. Verification and release gates

Required evidence is tied to exact commit SHA and must distinguish:

- source inspection;
- unit/contract tests;
- architecture/caller audit;
- typecheck and production build;
- CI workflow results;
- provider live-key certification;
- Stripe test-mode webhook/checkout certification;
- staging runtime/browser/mobile certification;
- production deployment and reconciliation evidence.

Minimum test matrix:

- provider: valid/invalid key, permission denied, model unavailable, quota, timeout, transient outage, fallback, served-model attribution;
- generation: text, structured output, streaming, partial stream, cancellation, schema failure, repair, image/video/audio where enabled;
- metering: exact usage, missing usage, unknown rate, reservation race, duplicate settlement, failure refund, BYOK no-charge;
- account: unauthenticated, wrong account, disabled entitlement, exhausted allowance, expired subscription, changed plan;
- Stripe: checkout, activation, renewal, upgrade, downgrade, cancellation, failed payment, top-up, refund, duplicate/out-of-order webhook, invalid signature and replay;
- reconciliation: Stripe paid amounts vs grants, provider spend vs settled ledger usage, account balance vs ledger sum.

No live billing or hosted AI release is authorized by this document alone. Follow the current Beta Launch Plan and release authority.

## 10. Maintenance and change control

- Update this domain authority when provider policy, account AI settings, credit semantics, Stripe lifecycle or generation contracts change.
- Keep detailed implementation plans and tasks in their existing canonical locations; link them here rather than copying them.
- Update registry metadata and docs navigation when the authority is registered.
- Preserve historical donor files and record dispositions; do not delete useful prior art.
- Do not mark tasks complete from code presence or PR merge alone. Require exact-target tests and runtime evidence where applicable.
- Review rate cards and provider model lifecycle on a defined cadence; historical prices/model availability are never silently treated as current.


## 11. Gemini model and provider modernization inventory

The current model catalogue, SDK/API modernization gap, Gemini/provider branch inventory, linked plans and capability-specific model candidates are consolidated in [Gemini Model and Provider Modernization Inventory](../audits/GEMINI_MODEL_AND_PROVIDER_MODERNIZATION_INVENTORY_2026-12-09.md).

The canonical registry default Brain/text model is `gemini-3.5-flash-lite`, Google's replacement for `gemini-3.1-flash-lite` (shutdown earliest 2027-05-07). Active Gemini Developer API models `gemini-3.5-flash-lite`, `gemini-3.6-flash` and `gemini-3.8-flash` are selectable in the registry and model picker. TTS callers resolve to `gemini-3.8-flash-tts` / `gemini-3.8-flash-lite-tts`. Gemini 4 and remaining media IDs stay catalogued candidates until live key, quality and invoice-backed rates are certified. Persisted deprecated IDs such as `gemini-3.1-flash-lite` migrate to the current default. Registry membership is still not proof of availability to a particular key. HTTP 403 permission, billing and referrer denials must be shown to the creator; they are not a silent local-guidance success. The installed `@google/genai` dependency is still 1.46.0, below the current Interactions API migration guide's stated JavaScript SDK minimum of 3.8.0.

The existing Gemini governance, Brain gateway, prompt-quality, BYOK security and context-grounding authorities remain canonical. Do not create parallel registries, runtimes, gateways or migration plans.


## 12. Unified AI Control Center UI contract

The account-facing UI and domain presentation contract is defined in [AI Platform Control Center — UI and Domain Contract](../specifications/AI_PLATFORM_CONTROL_CENTER_UI_AND_DOMAIN_CONTRACT.md). It specifies the overview, provider, model, prompt, usage/token, credits/billing and preferences surfaces; their canonical data owners; shared components; failure states; and phased acceptance gates. This specification is subordinate to this domain authority and does not introduce new registries, ledgers, account stores or runtimes.
