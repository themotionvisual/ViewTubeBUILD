# AI Platform & Monetization — Phase 0 Source Reconciliation

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09  
**Class:** AUDIT / DOMAIN RECONCILIATION  
**Status:** PARTIAL — repository source inspection completed for core paths; exhaustive generated inventory and runtime certification remain open  
**Domain:** `docs/domains/AI_PLATFORM_AND_MONETIZATION.md`  
**Default branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audited repository HEAD:** `103fccd2561cf19db3deab1f52ad9b6b75d13235`  
**Task Index:** `docs/recovery/task-index/ViewTube-Task-Index.html`  
**Task Authority:** `docs/governance/TASK_AUTHORITY.md`

## 1. Executive result

The repository already contains substantial Gemini, account, AI metering and Stripe foundations. The principal problem is not absence of features; it is incomplete consolidation of authority and a mismatch between the current default-branch implementation and valuable donor work preserved in the Beta branch collection.

The highest-risk findings are:

1. The current account credit API accepts a client-supplied credit quantity and immediately debits it. The current default-branch account store does not expose the full reserve → settle → release lifecycle found in the preserved Beta donor history.
2. Stripe webhook code grants credits from both `checkout.session.completed` and `invoice.paid` through the same subscription grant branch. Event-level idempotency does not by itself prevent two distinct events for the same commercial period from producing two grants.
3. Unknown top-up SKUs fall through to a 50,000-credit grant in webhook logic.
4. Billing entitlements, referrals and projects are written to local `.billing/*.json` files in `server/billing-server.mjs`, while account identity/subscription/ledger persistence has a separate PostgreSQL-or-development-file mode in `server/account-store.mjs`. This is a split persistence authority.
5. Stripe signature verification computes and timing-safely compares HMAC values but the inspected verifier does not enforce a timestamp tolerance.
6. Gemini pricing entries are explicitly `legacy-app-estimate` and `verified: false`; they are not a production-ready rate card.
7. Gemini API keys can be resolved from browser localStorage aliases and `VITE_GEMINI_API_KEY` / `VITE_GOOGLE_API_KEY` in the client module. BYOK uses browser key-vault storage; hosted secrets must not use that path.
8. The Gemini provider/gateway foundations exist, but many production callers remain in the legacy provider service. The most recent documented exact-head scan is historical relative to this audit SHA.
9. The Settings AI panel exposes model selection and a Save API Key action, but does not expose a distinct validation/test control or validation state in the panel itself.
10. The current Task Index contains relevant pre-existing tasks. Their embedded `initialStatus` values are donor/default display values, not authoritative lifecycle state; this audit does not mutate task lifecycle.

These are source-inspection findings, not a substitute for tests, Stripe test-mode execution, provider live-key certification or deployed runtime verification.

## 2. Current repository and evidence boundary

The installed repository metadata identifies `fix/studio-controls-regression-recovery-2026-10-31` as the repository default branch. The latest commit visible in repository commit search at audit time is `103fccd2561cf19db3deab1f52ad9b6b75d13235`.

The current branch was searched and the core implementation and planning sources below were fetched from that default branch. GitHub code search is useful for locating files and excerpts, but it is not a complete AST-aware repository scan. The checked-in scanner `scripts/audit/ai-generation-callers.mjs` exists and is wired into CI workflows, but a fresh generated artifact for this exact audit SHA was not executed or inspected in this session.

### Evidence classes

- **Observed source:** behavior directly visible in files fetched at the audited branch.
- **Historical audit:** findings from earlier audits/donor plans, carried forward only where re-confirmed or explicitly marked historical.
- **Not verified:** test/build status, current deployment environment, external provider availability, Stripe test/live configuration, live billing, or user-visible runtime behavior.

## 3. Source findings

### 3.1 Gemini provider, model and generation

**Observed current source**

- `src/services/gemini.ts` constructs `GoogleGenAI`, owns provider execution and wraps `generateContent` / `generateContentStream` with model resolution and metering behavior.
- The same module resolves a key from the shared vault and legacy localStorage aliases including `yt_api_key`, `vt_gemini_api_key`, `gemini_api_key` and `google_api_key`.
- It also reads `VITE_GEMINI_API_KEY` and `VITE_GOOGLE_API_KEY` through `import.meta.env`. Any production secret placed in a Vite-prefixed variable is exposed to the client bundle; do not use this path for hosted credentials.
- `src/services/geminiModelGovernance.ts` has a canonical registry, alias normalization, capability resolution, generation-profile precedence and bounded fallback helper. The registry's pricing type explicitly fixes `source: "legacy-app-estimate"` and `verified: false`.
- `src/services/brain/runtime/BrainModelGateway.ts` provides an injectable provider contract, but the default provider implementation dynamically imports the Gemini service. This is a useful abstraction seam, not proof of a second live provider or a completed multi-provider router.
- `src/context/GeminiKeyContext.tsx` validates keys by listing models and distinguishes invalid credentials from degraded discovery. The key is persisted through `keyVault`; this is browser BYOK storage, not hosted-key storage.
- `src/views/settings/SettingsAiPanel.tsx` has a model selector and a Save API Key action. The component does not itself expose a separate Test/Validate action or an explicit validation-state control.
- `tasks/p1-canonical-system-integration/workstreams/gemini-governance/plan.md` records Phase 0 classification as partial, provider governance implemented but live-unverified, caller migration in progress, provenance partial, live certification not certified, and legacy-path retirement blocked.
- That plan's latest recorded automated report is run #5518: 73 exported symbols, 36 production-referenced exports, 36 without static import references, 65 direct SDK invocation matches, two dynamic Gemini imports, 19 model-ID literals and 18 credential-alias references. These counts are historical evidence from that recorded run, not a fresh count at SHA `103fccd`.

**Disposition**

- Keep `gemini.ts` as the current provider owner until every active caller is classified and migrated.
- Keep BrainRuntime/BrainModelGateway as the creator reasoning boundary.
- Keep media modalities on governed specialist/media operations rather than forcing them through a text-only gateway.
- Do not retire compatibility paths or claim multi-provider readiness until a fresh exact-SHA scan, tests and runtime parity evidence exist.

### 3.2 AI credits and usage accounting

**Observed current source**

- `server/account-store.mjs` defines PostgreSQL table `viewtube_ai_credit_ledger` with an account-scoped idempotency unique index and an immutable-entry-style append API.
- The current exported account-store operation is `consumeAiCredits(userId, { credits, idempotencyKey, metadata })`. In PostgreSQL mode it uses a transaction and per-user advisory lock, checks the idempotency key and balance, then inserts an immediate negative `use` ledger entry.
- The development fallback stores account data in `server/account-store.json`.
- `server/account-auth.mjs` exposes `POST /api/account/ai-credits/consume`, reads `payload.credits` from the client and passes that amount into `consumeAiCredits`.
- The current source path inspected does not expose reservation, settlement and release operations in the manner implemented by the preserved Beta donor.
- `src/services/gemini.ts` performs preflight estimation, calls the consume endpoint after generation and applies local metering updates. The inspected shape is estimate/execute/debit, not a server-held reserve/execute/settle flow.
- `src/services/billingEntitlement.ts` also retains localStorage entitlement and credit-ledger compatibility state and local metering logic. Treat it as a UI/compatibility projection, not a safe source of truth for paid hosted execution.

**Disposition**

- Recover the donor reservation lifecycle selectively from the Beta branch source, including its tests, schema, endpoint contract and unified client API.
- Preserve BYOK no-charge semantics and provider-usage telemetry separately from ViewTube credit deductions.
- Do not accept a browser-supplied debit as the authoritative charge. The server must derive or validate cost from the served model, operation and normalized provider usage.
- Keep account-level transactions/idempotency and add explicit reservation ownership, expiry, settlement, release/refund and concurrency semantics.

### 3.3 Stripe, subscriptions and billing persistence

**Observed current source**

- `server/billing-server.mjs` contains checkout-session creation, customer portal creation, webhook handling and subscription/top-up price maps.
- The same service writes entitlements, referrals and project records to `.billing/entitlements.json`, `.billing/referrals.json` and `.billing/projects.json`.
- `server/account-store.mjs` separately stores subscriptions and credit ledger entries in PostgreSQL when `DATABASE_URL` exists, or in a development JSON file otherwise. The billing server's JSON entitlement projection and account-store subscription/ledger state can diverge.
- Webhook signature code parses `t` and `v1`, calculates HMAC-SHA256 and compares using `timingSafeEqual`. The inspected function does not reject timestamps outside a configured tolerance window.
- The same subscription-grant branch handles both `checkout.session.completed` and `invoice.paid`. Each Stripe event ID is independently idempotent, but two different event IDs for one initial purchase/period may each grant monthly credits. This requires a period-scoped grant idempotency key and event-specific eligibility rules.
- The top-up handler maps `topup_5` to 8,000 credits, `topup_10` to 18,000 and every other value to 50,000 credits. Unknown SKUs therefore do not fail closed.
- Subscription deletion sets the entitlement JSON balance to zero while the credit ledger is separate and is not correspondingly reversed/zeroed in that handler. Purchased-credit preservation and ledger parity are not guaranteed by this path.
- The current source has no demonstrated Stripe billing-server test suite in the indexed paths. A prior donor audit also reported no billing-server tests; verify the full test tree before treating this as exhaustive.

**Disposition**

- One canonical subscription/entitlement persistence owner is required.
- Webhook events must be signature-verified with timestamp tolerance, deduplicated and applied idempotently at the business-period/credit-grant level.
- Only known, server-configured Stripe price IDs/SKUs may grant credits.
- Subscription monthly allowance and purchased top-up credits must be separately represented so cancellation/refund policy does not erase unrelated purchased balance.
- Test the entire lifecycle in Stripe test mode before enabling live billing.

### 3.4 Account AI settings and billing UI

**Observed current source**

- `src/views/settings/SettingsAiPanel.tsx` includes Creator Brain context, Model Runtime selection and BYOK key entry/save.
- `src/context/GeminiKeyContext.tsx` provides model-list validation and error classification, but the current AI panel's exposed props/actions do not make a distinct validation/test workflow visible.
- `src/views/settings/SettingsBillingPanel.tsx` displays plan and available/used credit metrics, plan selection, top-up SKU buttons, a custom top-up amount input and billing portal action.
- The custom amount UI must not be treated as proof that arbitrary amounts are accepted by Stripe. Server price mapping is limited to configured fixed SKUs.
- The current UI plan display is assembled from client-side plan definitions; server billing/account code also contains plan and credit definitions. Reconcile all copies against one shared plan contract.

**Disposition**

- Retain existing Settings primitives and panels; consolidate service contracts and state ownership before redesigning presentation.
- Show credential saved vs provider-verified as distinct states.
- Make balance, monthly allowance, purchased balance, reserved balance, usage history, quote and settled charge distinguishable.
- Remove or disable custom top-up input unless the server supports a fixed, validated SKU mapping for the selected amount.

## 4. Existing canonical task references

The following permanent Task Index IDs already cover major parts of this domain. They are references to reconcile, not newly created tasks:

| Existing ID | Existing task intent | Initial disposition |
|---|---|---|
| VT-1502 | Preserve existing billingEntitlement ledger and plan definitions as a foundation | Continue; inspect authority split |
| VT-1520–1522 | Model access/priority, monthly grants/rollover, top-up behavior/pricing | Reconcile against shared plan contract |
| VT-1523–1529 | Preserve/redesign AI credit meter, navigation visibility, detail and entitlement test matrix | Preserve UI work; link to canonical usage API |
| VT-1537–1540 | Preserve Stripe scaffolding, finalize checkout/portal lifecycle, server-authoritative entitlements | P0 billing certification |
| VT-1542 | Secure Executive-only BYOK/API-key storage decision | Reconcile with current account policy |
| VT-1727 | Connect AI usage metering to membership credits | Continue; current reserve/settle gap |
| VT-1851–1853 | Separate test/live OAuth and Stripe config; env validation; feature flags/kill switches | P0 release safety |
| VT-2190–2196 | Tier-gated BYOK, server enforcement, temporary account overrides and quota tables | Reconcile against account/plan authority |
| VT-2653 | Compare unified account/auth/billing donor against recovery branch | Donor reconciliation dependency |
| VT-2711 | Settings Gemini API key save/Enter behavior | UI behavior task; does not prove key validation |
| VT-2778 | Gemini resource harvest alignment | Reconcile into provider/model and generation workstream |

**Task Authority rule:** the HTML Task Index's embedded `initialStatus` values are donor/default display values, not authoritative current lifecycle state. No task lifecycle values were changed during this audit. Do not mark a task DONE based on this source inspection.

## 5. Critical donor recovery: Beta billing and credit reservation work

The existing `docs/domains/beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md` identifies a unique high-priority donor feature family from PR #1276 and related commits:

- shared plan billing contract and six-plan metadata;
- idempotent AI credit reserve / settle / release lifecycle;
- authenticated reservation endpoints;
- unified client reservation API;
- reserve-before-generation and settle actual usage;
- concurrency and idempotency tests;
- BYOK bypasses ViewTube credit reservations;
- provider usage telemetry separate from credit deductions.

The matrix states that these capabilities are present on the Beta source but absent from the current base for the reservation lifecycle, and that no Beta runtime code has yet been imported. This is a donor-recovery workstream, not permission to merge the Beta branch wholesale.

Required next action: inspect the exact donor branch/commit files and tests, compare them against the current default branch, then port the smallest coherent slice with regression tests. Do not overwrite current account/auth, subscription or billing work.

## 5A. Selective Beta donor comparison

The path-by-path donor comparison is recorded in `docs/audits/AI_PLATFORM_MONETIZATION_BETA_DONOR_PORT_MATRIX_2026-12-09.md`. It confirms that the donor adds reservation/provider-usage tables and reserve/settle/release methods to `server/account-store.mjs`, authenticated routes in `server/account-auth.mjs`, a unified client API, streaming/non-streaming generation lifecycle and a nine-case test suite. The current branch has immediate consume only. The donor remains a starting point: client-supplied amounts, browser-side Gemini execution and missing PostgreSQL integration coverage must be addressed before hosted paid AI.

## 6. Phase 0 completion checklist

- [x] Confirm repository default branch and current HEAD visible at audit time.
- [x] Read Task Authority and inspect the existing Task Index task IDs.
- [x] Inspect core Gemini provider, registry, gateway, key validation and settings source.
- [x] Inspect current account ledger and authenticated consume endpoint.
- [x] Inspect Stripe checkout, webhook signature, event grant and persistence paths.
- [x] Identify Beta donor reservation lifecycle and source commits in preservation matrix.
- [ ] Run `npm run audit:ai-generation-callers` on a clean checkout of audited SHA and retain its JSON artifact.
- [ ] Run focused Gemini/provider/key/gateway tests and inspect exact-head CI results.
- [x] Inspect exact donor branch source and tests for reservation lifecycle; produce path-by-path port matrix.
- [ ] Verify all webhook events and credit grants with Stripe test-mode fixtures.
- [ ] Verify current deployment environment, PostgreSQL persistence and route reachability.
- [ ] Complete manual classification of every generation caller and all static scanner results.

Phase 0 remains **PARTIAL** until the unchecked evidence tasks are completed. No implementation feature is certified by this audit.

## 7. Immediate execution order

1. **P0 — donor reservation recovery audit:** compare Beta PR #1276 source files against current default branch, including account-store, account-auth, account schema, coordinator, Gemini metering and tests.
2. **P0 — webhook safety:** design tests for unknown SKU, duplicate checkout/invoice grant, signature timestamp tolerance, out-of-order events, cancellation and purchased-credit preservation.
3. **P0 — persistence convergence:** choose one durable billing/entitlement authority and remove split JSON/Postgres writes only after migration and rollback coverage.
4. **P1 — Gemini exact-head caller scan:** run the checked-in audit tool on the exact SHA; classify every export and direct SDK hit by approved owner.
5. **P1 — credential and rate policy:** remove hosted-secret client env fallback; establish BYOK policy and verified model/modality rate provenance.
6. **P1 — Settings integration:** connect saved/validated key state, model preferences, quotas and canonical account usage/billing state.

## 8. Explicit non-claims

This audit does not claim:
- the default-branch build or tests pass;
- Stripe checkout or webhooks work in the current deployed environment;
- Stripe test or live mode is configured;
- the current Google model catalog/pricing is verified;
- hosted Gemini secrets are safe to use;
- every generation caller is inventoried or migrated;
- the preserved reservation donor has been ported;
- the AI Platform & Monetization domain is implementation-complete.
