# AI Platform & Monetization — Beta Donor Port Matrix

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09  
**Class:** DONOR RECONCILIATION / SELECTIVE PORT PLAN  
**Status:** REVIEWED — DO NOT WHOLESALE MERGE  
**Current default branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Donor branch:** `master/consolidated-feature-integration`  
**Related audit:** `docs/audits/AI_PLATFORM_MONETIZATION_PHASE_0_RECONCILIATION_2026-12-09.md`  
**Feature history authority:** `docs/domains/beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md`

## 1. Executive decision

The Beta donor contains a coherent, previously implemented AI-credit reservation/settlement/release slice that is absent from the current default branch. The feature is worth selectively recovering. It must not be copied wholesale and must not be treated as production-secure without additional changes.

The donor is a **starting implementation**, not the final commercial authorization architecture. In particular, its authenticated endpoints still accept client-supplied estimated and actual credit amounts, and its Gemini execution still occurs in the browser-side provider service. The target must move quote/authorization/settlement authority server-side before hosted paid generation is enabled.

## 2. Exact path comparison

| Path | Donor evidence | Current default branch | Disposition |
|---|---|---|---|
| `server/account-store.mjs` | Adds reservation/provider-usage tables and reserve/settle/release/usage functions. Donor blob `445fa29b3959dc459c189398bdd8e0cfca8c6df5`. | Has account-scoped ledger and immediate `consumeAiCredits`; no reservation or provider-usage tables/functions. Current blob `a3ac3628229082270f6ce43e027b07854d483916`. | **SELECTIVE PORT** schema + methods + tests; preserve current account/session changes. Add server-computed quote and authorization. |
| `server/account-auth.mjs` | Adds authenticated `/reserve`, `/settle`, `/release` and `/ai-usage/record` routes; imports shared plan contract. Donor blob `d1272663c7da3b8cbed41f7171f0489acc525048`. | Only current `/api/account/ai-credits/consume` mutation route; no reservation endpoints. Current blob `d439ac6b53c58efa033a2aa712bd04ec2ccccfa8`. | **SELECTIVE PORT** endpoint lifecycle and auth tests; harden payload authority, account ownership, limits and schema validation. |
| `server/account-schema.sql` | Blob `3c63f7d8bc2b9c5c04c9ec9292bbce753184bbed`. | Same blob. | **NO PORT NEEDED** for this checked-in schema file. Add reservation/usage DDL to canonical schema only if migration policy requires it; runtime store currently uses embedded schema DDL. |
| `server/account-credit-reservations.test.mjs` | Donor blob `03ca14656084034aedf4932a530200e9e104c954`; ten focused cases cover reserve/settle/release, duplicate behavior, insufficiency, unlimited plan, concurrency, idempotency and BYOK usage telemetry. | File absent on current branch. | **PORT AND EXPAND** as required regression suite. Donor tests use development file store and explicitly remove `DATABASE_URL`; add PostgreSQL integration/concurrency tests. |
| `src/services/account/accountCoordinator.ts` | Exports reserve, settle, release and provider-usage client APIs. Donor blob `32f1c24b446e907b46aae3dc052157bc294ce070`. | Exports only immediate consume API. Current blob `e7e8854e478ddb6adf80b492a63ab1e049fe023a`. | **SELECTIVE PORT** wrappers/contracts, preserving current account snapshot/auth changes. |
| `src/services/gemini.ts` | Streaming and non-streaming calls reserve before execution, release on provider failure and settle normalized usage; BYOK usage is recorded separately. Donor blob `f0cee9a6415d9096d4589ce2d8104fdaea047d2c`. | Uses immediate consume after generation. Current blob `56df81588d936a99d9423f41d54eef9d494b7c92`. | **SELECTIVE PORT** lifecycle only after server-side pricing/authorization design; add cancellation/partial-stream and missing-usage tests. Do not replace the whole file. |
| `shared/subscriptionPlanBilling.mjs` | Shared six-plan billing/credits/trial/rollover contract. Donor blob `56f0c40700c8e6080b61e5b9fb639c923a9d8779`. | File absent; plan values are represented separately in account/billing/client code. | **SELECTIVE PORT / RECONCILE** one shared plan metadata source; keep subscription feature eligibility owned by `subscriptionPlans.ts`. |
| Stripe billing/webhooks | Donor history includes shared plan metadata and billing work; it does not establish a safe replacement for current Stripe lifecycle. | Current billing server has JSON entitlement persistence, unsafe unknown-SKU fallback and webhook lifecycle gaps. | **DO NOT REPLACE WHOLESALE**. Harden current billing service separately with tests and canonical persistence migration. |

## 3. What the donor does well

- Reservation is a distinct stateful record with reserved amount, settled amount, status, metadata and timestamps.
- PostgreSQL path uses a transaction and per-account advisory transaction lock.
- Unique account/idempotency identity prevents duplicate reservations.
- Reusing a reservation idempotency key with a different estimate is rejected.
- Actual usage can differ from estimate; settlement adjusts the ledger.
- Failed generation and failed stream startup attempt to release the reservation.
- BYOK usage telemetry is separate from ViewTube credit deductions.
- Focused tests cover file-store idempotency, under/over-estimation, insufficient funds, duplicate settlement/release, unlimited plan and concurrent reservation safety.

## 4. Donor limitations that must be fixed before hosted paid AI

### A. Client-authoritative amount

The donor reservation endpoint accepts `payload.credits`; settlement accepts `payload.actualCredits`. The browser-side Gemini wrapper estimates and submits those values. A modified client can understate reservation or settlement.

**Required target:** server receives a canonical operation/request and calculates its quote from resolved provider/model/modality, server-owned effective-dated rate card and provider-reported usage. The client may display a quote but may not authoritatively choose the debit.

### B. Browser-side provider execution

The donor Gemini service still constructs/calls the Google SDK from the browser-side app and uses browser key-source policy. Reservation is not a substitute for a hosted server-side provider gateway.

**Required target:** keep BYOK explicitly separate; hosted credentials and paid hosted execution must use authenticated server-side provider execution, with no hosted secret in a Vite bundle.

### C. PostgreSQL test gap

The donor reservation test file explicitly removes `DATABASE_URL` and tests development file-store implementation. It does not prove PostgreSQL locking, transaction rollback, unique constraints or concurrency behavior.

**Required target:** add disposable PostgreSQL integration tests for parallel reservations, duplicate reservation/settlement/release, transaction failure and account isolation.

### D. Reservation expiry and reconciliation

The inspected donor contract has reserve, settle and release states but no demonstrated automatic expiry/cleanup worker for abandoned reservations, nor a complete operator reconciliation queue for reservations that could not be released after provider failure.

**Required target:** define TTL/expiry, stale reservation recovery, retry-safe reconciliation and alerting. Never silently release a reservation while a provider operation may still be running.

### E. Pricing and usage normalization

The donor stores usage/cost metadata but uses existing client estimate/rate logic. Current model registry marks pricing unverified. The donor does not make those rates authoritative or current.

**Required target:** verified server-side rates by provider/model/modality/usage dimension, effective dates and provenance; unknown rates fail closed for paid hosted usage.

### F. Stripe and plan source

The shared donor plan file is absent from current default branch, while current code contains separate plan/credit metadata. Donor reservation work alone does not fix Stripe webhook grants, timestamp tolerance, JSON persistence, unknown SKU handling, refunds or period-scoped grant idempotency.

**Required target:** port shared plan metadata only after reconciling current subscription feature eligibility; harden Stripe as a separate tested slice.

## 5. Safe selective-port order

1. Add donor test file to current branch as a test-first target; adapt fixtures to current account/auth helpers without weakening assertions.
2. Port reservation table/schema and account-store reserve/settle/release operations, preserving current account/session/subscription behavior.
3. Port authenticated endpoint contracts and account coordinator wrappers.
4. Add PostgreSQL integration tests and file-store parity tests.
5. Replace immediate consume in one non-streaming Gemini vertical slice with reserve → execute → settle/release, keeping BYOK no-charge behavior.
6. Add streaming parity including complete, partial, consumer cancellation, stream-start failure, iterator error and missing usage.
7. Add server-side quote/settlement authority and hosted provider gateway before enabling paid hosted usage.
8. Port shared plan metadata after contract reconciliation.
9. Address Stripe webhook/persistence safety in a separate change set with its own tests.

## 6. No-loss and merge constraints

- Do not merge `master/consolidated-feature-integration` wholesale; the feature-preservation matrix records the branch as divergent and says no Beta runtime code has been imported.
- Do not replace current account authentication/session/identity work with donor copies.
- Preserve current PostgreSQL/file-store behavior until migration and parity tests prove safe replacement.
- Keep provider usage telemetry distinct from credit ledger entries.
- Preserve BYOK no-charge semantics.
- Do not enable hosted AI, top-ups or live Stripe as a side effect of importing reservation code.
- All logic changes require test-first implementation, focused tests, typecheck/build and exact-head verification.

## 7. Evidence and open work

**Inspected:** donor/current source blobs for account store, account auth, schema, reservation tests, account coordinator, Gemini provider service and shared plan contract.

**Not run:** donor tests, current tests, PostgreSQL integration, typecheck, production build, provider live calls, Stripe test-mode webhooks or deployment verification.

**Conclusion:** the reservation lifecycle is a strong recoverable donor. It is not safe to port blindly and is not sufficient by itself to authorize hosted paid generation.
