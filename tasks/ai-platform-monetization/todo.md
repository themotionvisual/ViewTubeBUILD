# AI Platform & Monetization — Workstream Backlog

**Authority:** `docs/domains/AI_PLATFORM_AND_MONETIZATION.md`  
**Status:** INITIAL INVENTORY / TASK RECONCILIATION REQUIRED  
**Task IDs:** Allocate through Task Authority; do not invent local IDs.  
**Rule:** Existing task files remain canonical. This backlog links and sequences work; it does not replace the repository Task Index.

## 0. Authority and inventory

- [ ] Pin exact current default branch and HEAD SHA.
- [ ] Re-run Gemini/provider caller inventory against exact HEAD.
- [ ] Classify all generation callers by production reachability, modality, owner and migration boundary.
- [ ] Inventory model IDs, catalogs, aliases, fallback maps, generation profiles and rate tables.
- [ ] Inventory key aliases, storage locations, settings UI and hosted secret configuration.
- [ ] Inventory every credit balance, reservation, consume, settlement, refund and grant writer/reader.
- [ ] Inventory Stripe checkout, portal, webhook, subscription and top-up paths.
- [ ] Verify server persistence tables and hosting route mappings.
- [ ] Reconcile active tasks, archived donors, branches and PRs; record exact disposition and evidence.
- [ ] Register domain in `docs/registry.json` and `docs/Index.md`.

## Phase 0 reconciliation — 2026-12-09

**Audited default branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audited HEAD at inspection time:** `103fccd2561cf19db3deab1f52ad9b6b75d13235`  
**Evidence report:** `docs/audits/AI_PLATFORM_MONETIZATION_PHASE_0_RECONCILIATION_2026-12-09.md`

### Completed source-inspection steps

- [x] Confirm repository default branch and HEAD visible at audit time.
- [x] Read Task Authority and inspect existing Task Index task identities.
- [x] Inspect Gemini provider, model registry, BrainModelGateway, key validation and Settings AI panel.
- [x] Inspect account-store ledger, immediate-consume API and Gemini metering integration.
- [x] Inspect Stripe checkout, portal, webhook signature and credit grant paths.
- [x] Identify preserved Beta branch credit reservation donor and commit/test evidence.
- [x] Record findings and non-claims in the Phase 0 reconciliation audit.

### Existing Task Index identities to reconcile — do not duplicate

- **VT-1502:** preserve existing billingEntitlement ledger and plan foundation.
- **VT-1520–1522:** model access/priority, monthly grants/rollover and top-up pricing.
- **VT-1523–1529:** navigation credit meter, usage detail and entitlement test matrix.
- **VT-1537–1540:** Stripe scaffolding, checkout, portal lifecycle and server-authoritative entitlements.
- **VT-1542:** secure BYOK/API-key storage policy.
- **VT-1727:** connect usage metering to membership credits.
- **VT-1851–1853:** test/live Stripe separation, environment validation and kill switches.
- **VT-2190–2196:** BYOK tier policy, server enforcement, overrides and quota tables.
- **VT-2653:** compare unified account/auth/billing donor with recovery branch.
- **VT-2711:** Settings Gemini key save/Enter behavior.
- **VT-2778:** Gemini resource harvest alignment.

These are existing permanent IDs. The Task Index's embedded `initialStatus` values are not canonical lifecycle state. No lifecycle mutation was made; reconcile status through Task Authority.

### Donor comparison result

- [x] Path-by-path comparison completed for account-store, account-auth, account schema, reservation tests, account coordinator, Gemini service and shared plan contract.
- [x] Documented donor limitations: client-supplied quote/settlement amounts, browser-side provider execution, file-store-only tests and no demonstrated reservation expiry/reconciliation worker.
- [ ] Port the lifecycle test-first; add PostgreSQL integration tests before treating donor behavior as verified.
- [ ] Preserve BYOK no-charge and separate provider-usage telemetry from ViewTube credit debits.

### Remaining Phase 0 evidence work

- [ ] Run `npm run audit:ai-generation-callers` on a clean checkout of the audited SHA and retain the JSON artifact.
- [ ] Inspect exact donor branch source and tests for the reserve/settle/release lifecycle; produce a path-by-path selective-port matrix.
- [ ] Run focused Gemini/provider/key/gateway tests and inspect exact-head CI results.
- [ ] Build a Stripe webhook event matrix and add/execute tests for timestamp tolerance, unknown SKU, duplicate grants, refunds, cancellation and event ordering.
- [ ] Verify the current deployed environment, PostgreSQL persistence mode and route reachability.
- [ ] Complete manual classification of all production generation callers and scanner results.

**Phase 0 remains PARTIAL** until these evidence items are complete. The highest-priority next implementation design is selective recovery of the existing Beta reservation lifecycle, not a new ledger.

## 1. Provider and model governance

- [ ] Verify canonical model registry and resolver are the only policy source.
- [x] Inventory current Gemini 3.0/3.1 registry records, SDK lockfile version, model migration authorities and Gemini/provider branches; see `docs/audits/GEMINI_MODEL_AND_PROVIDER_MODERNIZATION_INVENTORY_2026-12-09.md`.
- [ ] Evaluate Gemini 3.8/4 text and reasoning candidates against the exact supported Gemini Developer API / Agent Platform surface.
- [ ] Evaluate current image, video, Live, TTS, transcription and embedding models through their modality-specific provider contracts.
- [ ] Upgrade `@google/genai` from the current 1.46.0 lockfile to a reviewed version supporting Interactions API (current Google migration guide minimum: 3.8.0); add compatibility tests before caller migration.
- [ ] Replace outdated model defaults, preview IDs and aliases only after live availability, quality, pricing and zero-caller evidence.
- [ ] Remove duplicate model catalog/defaults only after zero-caller proof.
- [ ] Verify capability/modality compatibility and model lifecycle metadata.
- [ ] Verify provider SDK/API version policy and lockfile reproducibility.
- [ ] Verify bounded fallback, retry and failure classification.
- [ ] Certify live model availability for supported credentials and API versions.
- [ ] Verify served-model identity is recorded on all generation paths.
- [ ] Verify pricing provenance and effective dates; unknown rates fail closed for paid hosted usage.

## 2. Credentials and account AI settings

- [ ] Map BYOK and hosted credential modes.
- [ ] Verify no production provider secret is bundled in client assets.
- [ ] Decide/document BYOK persistence and security tradeoff.
- [ ] Verify encrypted server-side storage and account-scoped access for hosted credentials.
- [ ] Unify key add, validate, test, update, clear/revoke and status behavior.
- [ ] Separate model discovery from minimal generation validation.
- [ ] Unify model preference and generation profile settings.
- [ ] Add privacy/retention disclosures and settings audit trail.
- [ ] Verify account settings on desktop and mobile.

## 3. Generation platform and components

- [ ] Inventory reusable provider/generation components and identify duplicate implementations.
- [ ] Standardize request/result/error/usage envelopes.
- [ ] Standardize operation IDs, task identity, account scope and ContentBuild/Project references.
- [ ] Migrate remaining text/reasoning callers through BrainRuntime/BrainModelGateway.
- [ ] Migrate media callers through approved modality-specific operations.
- [ ] Standardize streaming usage, partial output and cancellation.
- [ ] Standardize retry/fallback/idempotency behavior.
- [ ] Standardize schema validation and bounded repair.
- [ ] Preserve prompt/model/provider/context/evidence/output provenance.
- [ ] Add architecture guards for unapproved direct-provider calls.
- [ ] Verify generation records and output assets are ingested into canonical stores.

## 4. Credits and usage accounting

- [ ] Confirm one server-authoritative credit ledger and its canonical schema.
- [ ] Confirm balance is derived from immutable ledger entries.
- [ ] Make quote/reserve/execute/settle/refund atomic and idempotent.
- [ ] Remove client-supplied credit amounts from authoritative debit decisions.
- [ ] Ensure paid generation blocks when metering is unavailable.
- [ ] Define missing provider usage fallback estimates.
- [ ] Preserve BYOK no-charge behavior.
- [ ] Separate monthly plan allowance from purchased/promotional credits.
- [ ] Verify expiry, rollover, top-up, refund and manual adjustment semantics.
- [ ] Add concurrency, duplicate-request and failed-stream tests.
- [ ] Reconcile provider cost, ledger debit and customer credit balance.

## 5. Stripe and billing

- [ ] Verify Stripe checkout and portal endpoints on the actual deployment.
- [ ] Verify all Stripe price IDs and top-up SKUs against shared plan metadata.
- [ ] Reject unknown SKU/price combinations; never grant default arbitrary credits.
- [ ] Verify webhook raw-body signature and timestamp tolerance.
- [ ] Verify event deduplication, replay protection and out-of-order event handling.
- [ ] Verify durable Postgres persistence for subscriptions, entitlements and payment event records.
- [ ] Test subscription lifecycle and top-up lifecycle in Stripe test mode.
- [ ] Verify refund, dispute and failed-payment entitlement policy.
- [ ] Verify top-up grant is tied to a verified payment event and idempotent ledger entry.
- [ ] Add daily reconciliation and actionable failure alerts.
- [ ] Create support runbook for missing credits, payment lookup and audited manual adjustments.
- [ ] Enable live Stripe only after release/legal/tax/privacy/reconciliation approval.

## 6. Account UX, quotas and operations

- [ ] Unified account AI overview: provider, model, key status, plan, available/reserved credits.
- [ ] Usage history by date, operation, modality, provider/model and charged credits.
- [ ] Upcoming monthly refill and purchased-credit visibility.
- [ ] Cost estimates vs actual settled usage distinction.
- [ ] Per-account/IP/concurrency/operation/global spend limits.
- [ ] Provider health, latency, error and fallback monitoring.
- [ ] Webhook lag, failed settlement, ledger variance and spend anomaly alerts.
- [ ] Kill switches for hosted AI, provider/model, modalities, top-ups and live billing.
- [ ] Desktop/mobile visual and accessibility certification.

## 7. Certification and launch

- [ ] BYOK-only beta certification.
- [ ] Hosted AI test-cohort certification.
- [ ] Stripe test-mode lifecycle matrix.
- [ ] Full provider/generation/metering failure matrix.
- [ ] Account isolation and security tests.
- [ ] Staging browser/mobile certification.
- [ ] Production spend caps and rollback/kill-switch drill.
- [ ] Exact-SHA release evidence and reconciliation sign-off.

## Existing source-of-truth work to reconcile (do not duplicate)

- `docs/architecture/GEMINI_PROVIDER_GOVERNANCE_AND_VERSION_POLICY.md`
- `docs/architecture/GEMINI_MODEL_CALLSITE_INVENTORY.md`
- `docs/plans/VIEWTUBE_BRAIN_MODEL_GATEWAY_CONVERGENCE_PLAN_2026-10-29.md`
- `tasks/p1-canonical-system-integration/workstreams/gemini-governance/plan.md`
- `docs/audits/VIEWTUBE_SOURCE_CODE_AI_GENERATION_AUDIT_2026-10-29.md`
- `docs/audits/VIEWTUBE_UI_COVERAGE_AND_LEGACY_SURFACE_AUDIT_2026-10-30.md`
- `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md`
- `docs/references/VIEWTUBE_BETA_LAUNCH_READINESS_MASTER_RESOURCE.md`
- `tasks/VIEWTUBEX_Top_25_Priorities.md`
- `archive/removed/plans/VIEWTUBE_BETA_LAUNCH_DONOR_2026-12-03.md`
- `docs/domains/beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md`
- `docs/plans/CONSOL-BETA-LAUNCH.json`

## First execution order

1. Complete exact-head inventory and reconcile current task states.
2. Close security and server-authoritative metering gaps.
3. Finish model/generation boundary and caller migration.
4. Certify Stripe test-mode and billing persistence.
5. Build the unified account AI settings/usage experience.
6. Certify hosted AI and live billing behind explicit release gates.


## 8. Prompt governance and unified AI Control Center UI

**UI/domain contract:** `docs/specifications/AI_PLATFORM_CONTROL_CENTER_UI_AND_DOMAIN_CONTRACT.md`.

- [ ] Reconcile the existing prompt registry/specification and prompt-quality plans; do not create a second prompt catalogue.
- [ ] Inventory prompt IDs, versions, owners, consuming operations, input/output schemas and evaluation coverage.
- [ ] Ensure generation receipts preserve prompt ID/version without storing raw prompt text in ordinary usage logs.
- [ ] Build the read-only AI Overview, Providers, Models, Prompts and Usage surfaces from canonical service projections.
- [ ] Add safe prompt detail/version/preview/test views using synthetic inputs and existing governance.
- [ ] Add server-backed provider/key status, model preference and account AI settings mutations.
- [ ] Add token/media usage detail that distinguishes provider-reported, estimated and unavailable dimensions.
- [ ] Add credit/plan/payment views using authoritative account and billing state; no local balance arithmetic.
- [ ] Verify BYOK usage appears as telemetry without a ViewTube credit debit.
- [ ] Certify responsive mobile/desktop behavior, keyboard access, loading/empty/error states and accessibility.

**Exit:** one account-facing AI control center explains connection, model, prompts, usage, allowance and billing without duplicating canonical domain stores. This UI gate does not authorize hosted paid AI, top-ups or live Stripe.


## Phase 2 implementation update — 2026-12-09

- [x] Add an explicit billing checkout kill-switch policy for new Stripe sessions.
- [x] Enforce `VT_KILL_LIVE_BILLING` for new subscription and top-up checkout.
- [x] Enforce `VT_KILL_AI_TOPUP` for top-up checkout while leaving subscription checkout available.
- [x] Preserve webhook processing and customer portal access during checkout shutdown so existing payment and cancellation events can still be reconciled.
- [x] Add focused policy tests and register the AI billing safety suites in `npm run test:ai-billing-guards` and the main `npm test` command.
- [ ] Execute focused tests, full tests, typecheck and build on the exact branch head; no test runner result is claimed from this session.
- [ ] Add an HTTP-level checkout test proving a tripped switch returns 503 before any Stripe request is attempted.
- [ ] Move provider execution behind a trusted server boundary; current signed quote issuance still accepts client-supplied token estimates and therefore does not establish trusted usage.
- [ ] Replace registry-derived unverified multipliers with invoice-backed rates before hosted paid generation is enabled.

**Scope note:** this phase wires the existing operator controls into the Stripe checkout boundary. It does not enable or certify live billing, and it does not solve trusted provider execution or globally shared spend-window accounting.


## Task-list integration refresh — 2026-12-10

**Current target:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Inspected code baseline:** `ab21f8260a18034fb8bb09db51d7d94df9153f27` (PR #37 merge commit; subsequent commits in this pass are task-index/documentation integration).

Crosswalk this workstream through `tasks/documentation-backlog-integration/ACTIVE-WORK-CROSSWALK-2026-12-10.md`. Reuse existing Task Index identities: VT-1502, VT-1520–1529, VT-1537–1542, VT-1725–1727, VT-1851–1853, VT-2190–2196, VT-2653 and VT-2778. Do not create local replacements.

VT-2711 is present in the Task Index as one of seven unique code-audit additions in the `product-ux` module. It covers the narrow inline Gemini API-key Save/Enter behavior; keep it distinct from the broader Task 20 key-state/picker wiring. Do not allocate a replacement ID. The Task Index descriptions for 26 existing AI Platform tasks were expanded on 2026-12-10. The rendered Task Index contains 1,584 unique IDs (1,577 base ROADMAP tasks plus seven unique code-audit additions); no status or identity fields were changed.

PR #37 is merged, but `TASKS_20_22_27_FINDINGS_2026-12-10.md` explicitly records that the repository caller-audit command, Vitest, typecheck and build were not run for that findings pass. Treat its delivered artifacts as source/contract evidence only, not runtime or release certification.
