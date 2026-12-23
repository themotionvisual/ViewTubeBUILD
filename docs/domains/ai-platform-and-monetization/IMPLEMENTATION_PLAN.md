# AI Platform Implementation Plan

**Date:** 2026-12-09 (updated 2026-12-10)
**Scope:** beta tasks 16, 19, 20, 22, 23, 24, 26, 27, 28, and workstreams W1 to W12 (see `DECISION_LOG_AND_OPEN_ITEMS_2026-12-10.md`)
**Assumption:** the beta branch deploys after 2027-01-01. Plan for January pricing and models.
**Rules (PR #35):** no second registry, ledger, or runtime. The server computes cost. BYOK stays no-charge. Provider cost and markup stay internal.
**Rules (2026-12-10, see `MODEL_FLOOR_AND_BYOK_POLICY.md`):**

- **Model floor.** The lowest text and reasoning models are `gemini-3.5-flash-lite` and `gemini-3.5-flash`. No Gemini 3.1 model anywhere.
- **BYOK is a special permission.** Not part of the general account or AI system. Granted through a server-side email allow-list after a request, and the server enforces it on every call.
- **Plans and credits** follow `PLANS_PRICING_AND_CREDITS_SPEC_2026-12-10.md`.

## Order

1. Now: scan callers (22) and check whether `main` uses models that end on 2026-12-15 (`gemini-4-argon`) or 2026-12-18 (`gemini-3.1-flash-tts-preview`). These dates affect only production.
2. Weeks 1 to 2: ledger (16), then envelope (28), then plan contract and meter (19). Start W1 (plan contract) and W6 (special permissions) alongside.
3. Weeks 2 to 3: registry and probes (23), retirement migration (24), then gateway (26). Start W2, W3, and W4.
4. Weeks 3 to 4: key panel (20) and prompt governance (27). Fixtures for 27 can start earlier. Then W5, W8, and W9.
5. After that: W7, W10, W11, and W12.

## 16. Server-authoritative reserve, settle, release (P0)

- Diff Beta PR #1276 against `server/account-store.mjs`. Port the smallest slice.
- Extend the existing credit ledger with entry types RESERVE, SETTLE, RELEASE, GRANT, REFUND. Store balances in milli-credits. Unique on (user, idempotency key, entry type). Reservations carry `expires_at`.
- Credit buckets: allowance (with the rollover aging rule), referral and promo, bonus, purchased. Spend in that order.
- Server derives cost from provider usage and the dated rate in the canonical registry. Ignore `payload.credits`.
- Per-user advisory lock, a reaper for expired holds, partial settlement on aborted streams, and a small overdraft floor (about $0.05).
- BYOK bypass only when the account holds the `byok` permission and the server has verified the key. Ignore any client-supplied BYOK flag. An account without the permission is rejected, never silently charged and never silently run on a key.
- Unlimited accounts skip the debit but still meter and enforce the hidden ceiling.
- Tests: the donor's nine cases, plus tampered credits, two concurrent reserves on a small balance, expiry, abort, grouped rounding, rollover aging, spending order, and a BYOK call from an account without permission.
- Done when: tampered amounts are ignored, a double reserve on a short balance has exactly one winner, and an unpermitted BYOK call is rejected.

## 28. Metering, provenance, receipts

- Operation envelope fields: operation and correlation IDs, requested and served model, prompt version, SDK and API version, usage by token type, billing mode (hosted, BYOK for permitted accounts, or unlimited), permission source, cancellation state, idempotency key.
- One transaction writes envelope, ledger settle, trace, and receipt. Reuse BrainTrace and ToolReceipt owners.
- Daily reconciliation against the Google billing export. Variance above 2% opens an alert.
- Internal report: realized multiplier per tool (admin only).
- Done when: one generation traces end to end and records the served model.

## 19. Plan contract and credit meter UI

- One shared plans module for client and server: plan IDs (`free`, `creator`, `creator_plus`, `creator_pro`, `executive`), prices, annual price, allowances, rollover rule, trial rules, top-up packs and bonus tiers, and the round-up rule. See W1 and W3.
- Billing panel shows available, allowance, referral and promo, bonus, purchased, reserved, last quote versus settled. No cost, markup, or margin.
- Remove the free-form top-up input and the legacy packs. Fixed pack buttons only. Webhook: timestamp tolerance, one grant per period, unknown SKU fails closed (remove the 50,000-credit fallback).
- Tooltip component: shows about X and up to Y credits before each call.
- Done when: a $25 purchase grants 2,625 credits once, even if webhooks repeat.

## 22. Caller inventory

- Run `npm run audit:ai-generation-callers` on the exact head. Historical counts (65 SDK calls, 19 model literals, 18 credential aliases) must be re-confirmed. The CI inventory artifact reported 66 SDK sites and 19 literals at run #5506.
- Classify each caller by owner, task, model, and retirement risk. Flag temperature, topP, topK, and prefilled-turn use.
- List every Gemini 3.1 literal (and anything below the floor) in source, config, tests, mocks, and docs. These feed task 24.
- Add a CI count of direct SDK imports outside adapters.

## 23. Registry refresh and probes

- Extend the canonical registry in `geminiModelGovernance.ts` with lifecycle, effective-dated rates, and availability. Replace `costMultiplier` with per-model rate vectors. No separate pricing registry.
- Delete every `gemini-3.1*` entry (including `gemini-3.1-pro`) and every candidate below the floor. Unknown or banned IDs fail closed.
- Candidates stay `selectable: false` until a live probe, an evaluation, and a dated rate exist. Unverified rate means blocked from hosted credits.
- Probe script per key, project, and region: list models, then one-token calls on sentinel models. Sentinels are `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, and `gemini-4-neon`. Add a check that `gemini-3.5-flash` is served as itself and not rerouted.
- Probes for user keys run only for accounts that hold the `byok` permission.

## 24. Retirement migration

- Table every model ID in source, config, tests, mocks, and docs with its lifecycle date per API surface.
- Replace dead, retiring, or banned IDs with the targets in `MODEL_REFERENCE_AND_COST_GRID.md` and `MODEL_FLOOR_AND_BYOK_POLICY.md`. Avoid 3.6 and 3.7 Flash (reported Vertex retirement 2027-01-28).
- Change the default model ID and the stored-preference fallback to `gemini-3.5-flash-lite`. Map any stored banned model (`vt_ai_model`) to the tier default.
- Update the key-validation mocks and fixtures that name a 3.1 model.
- Add the CI guard for banned model literals with a small allowlist for retirement notes and dated audits.
- Per-task flag, canary 10%, 50%, 100%, rollback.

## 26. Gateway and provider boundary

- Typed request, response, error, cancel, and usage contract. UI code never builds providers.
- Reserve before the call, settle after. Single-hop fallback that never drops below the floor. No escalation to a pricier tier without sufficient reserve.
- Propagate cancellation upstream. Check the donor branch `feat/brain-model-gateway-provider-substitution` first.
- The BYOK adapter is reachable only after the permission check.
- Done when: no direct SDK imports outside the adapter layer.

## 20. Settings AI panel and key validation

- Default view for every account: tier picker (Basic, Expert, Genius), credit meter, and usage. No key entry and no BYOK copy.
- The key card appears only for accounts that hold the `byok` flag. It uses the validation state machine: empty, saved, validating, verified, degraded, invalid, revoked. Accounts without the flag see an access request card.
- Test action is separate from model discovery. Remove the raw model picker for everyone. Show tier, not raw model IDs (read-only model names and numbers may show in the header).
- Status of work: the state logic (`geminiKeyState.ts`), the context status, and the Test key button are on PR #37. They are not yet gated by the permission. Gating comes with the server permission check (W6).
- Phase 1 validates through the server without storing. Vault storage waits on the credential decision (task 21), which now applies only to accounts with the `byok` flag.

## 27. Prompt registry and quality governance

- Inventory prompts against `prompt-registry.json` before any consolidation.
- Add owner, version, schema, model settings, and fixture path. Golden fixtures per family for missing data, real zeros, conflicts, empty evidence, locked creator text, and prompt injection. Model settings never name a banned model.
- CI: promptfoo fails closed on schema and safety. Calibrate any model judge on human labels.
- Add the tag generation and ranking prompt family (see credit plan, section 7). A v2 output contract and fixtures are already on PR #37.

## Workstreams W1 to W12

Defined in `DECISION_LOG_AND_OPEN_ITEMS_2026-12-10.md`: plan contract (W1), credit buckets (W2), top-up packs and Stripe SKUs (W3), subscription lifecycle (W4), referrals (W5), special permissions and admin console (W6), demo and test accounts (W7), account UI components (W8), discounts (W9), legal, notifications, and support tools (W10), gating consolidation (W11), and regional pricing (W12). Workstream labels are not task IDs; the Task Authority assigns IDs.


## Phase 2–4 implementation progress — 2026-12-10

This update records the scoped implementation slice on `feat/ai-platform-phases-2-3-4-2026-12-10`. It does not mark the full phases complete.

### Phase 2 — safe settings mutations
- [x] Main Settings AI key-save action now calls the shared `GeminiKeyContext.validateAndSaveKey` flow rather than writing a key and reporting success without provider validation.
- [x] The settings status distinguishes validation-in-progress, validation failure and successful save.
- [x] The BYOK panel accurately discloses browser-local storage; it no longer describes localStorage as a secure server vault.
- [ ] Remove remaining legacy direct-provider credential fallbacks only after the caller and credential migration audit is complete.
- [x] Select browser-held BYOK with request-scoped server-side provider execution; do not persist per-user provider keys on the server. Decision and residual risks recorded in `docs/architecture/decisions/ADR-2026-12-10-browser-held-transient-byok.md`.
- [x] Add a transient Gemini provider adapter with no persistence/logging path and sanitized provider errors.
- [x] Add a permission guard contract requiring a verified Google login email and active owner grant; client-supplied permission flags do not grant access.
- [x] Add a permissioned BYOK generation service that checks the special permission before provider execution, records provider-reported usage, and records zero ViewTube credit debit without persisting the key or prompt in usage telemetry.
- [x] Back the permission guard with PostgreSQL and file-backed grant/revocation persistence; bind grants to the account's canonical Google email and preserve grant/revocation audit fields.
- [x] Add an owner-only grant/revoke route guarded by the configured `BYOK_OWNER_EMAILS` allow-list; revoke takes effect on the next permission check.
- [x] Add route-level integration tests for owner grant/revoke authorization and the account permission-status endpoint.
- [ ] Certify the PostgreSQL grant/revocation migration and concurrent grant/revoke behavior in staging.
- [x] Gate the Settings BYOK key panel on the authenticated server permission-status endpoint; client tier and owner flags no longer unlock the panel.
- [ ] Gate actual provider execution on the special `byok` permission through the authenticated generation route; no production caller is connected yet.

### Phase 3 — usage and credit accounting
- [x] Preserve and register the existing reserve/settle/release ledger, signed quote, spend guard and provider-usage suites.
- [x] Keep internal provider costs and margin separate from user-facing credit balances.
- [x] Disable public quote issuance from browser-supplied token estimates. The `/api/account/ai-credits/quote` route now fails closed with `trusted_usage_required` until a trusted provider execution path can supply usage.
- [x] Add a server-only Gemini usage normalizer for provider-reported prompt, cached, output, thinking and tool-use token counts; it rejects missing or malformed usage and hard-blocks unverified rates even if the global development override is set.
- [x] Add a tested server-side generation lifecycle orchestrator: server-authorized model, server-derived reservation estimate, reservation before provider execution, provider-reported usage normalization, verified pricing, capped settlement and failure release. It is an internal service seam only; no public generation route or production caller is connected yet. The service rejects browser-supplied usage, caps output-token limits, and refuses duplicate/in-flight operation replays.
- [ ] Connect the transient BYOK provider adapter and permission guard to the authenticated API route; enforce HTTPS/origin, session auth, owner grant, payload/time limits, rate limits, and secret redaction.
- [ ] Build the trusted server generation gateway to own prompt execution, provider-reported usage extraction and quote signing before hosted credit charges can be considered authoritative.
- [ ] Migrate all production generation callers to the shared gateway and record operation receipts with requested/served model, prompt version and usage provenance.
- [x] Add PostgreSQL reservation expiry timestamps, a bounded stale-reservation reaper, serialized release/refund behavior, and settlement/retry rejection after expiry; the billing server runs an initial sweep and repeats every 60 seconds.
- [ ] Certify PostgreSQL-backed reservation expiry, reaper and concurrency behavior against a real staging database.

### Phase 4 — Stripe and commercial UX
- [x] Add a new `pack_*` SKU namespace using the governed credit-pack resolver; legacy `topup_*` SKUs remain separate for backward compatibility.
- [x] Add server checkout price-ID mappings for `pack_10`, `pack_25`, `pack_50`, and `pack_100`.
- [x] Route pack webhook grants through the governed base-plus-bonus calculation; unknown pack SKUs fail closed.
- [x] Replace free-form top-up entry in the Settings billing panel with fixed pack buttons.
- [x] Document the new Stripe price environment variables.
- [ ] Create and configure the four Stripe Price IDs in test mode; no IDs or Stripe account settings are invented here.
- [ ] Add an HTTP-level Stripe checkout/webhook integration test using injected Stripe transport.
- [ ] Converge JSON entitlement/referral persistence with the canonical PostgreSQL account/ledger authority before production billing.
- [ ] Certify checkout, subscription changes, renewals, refunds, cancellation, replay, duplicate events and account isolation in Stripe test mode.

**Release gate:** no hosted paid generation, credit-pack checkout or live billing should be enabled until provider rates are invoice-verified, the trusted generation boundary is in place, Stripe test-mode lifecycle is certified, and the durable entitlement/ledger authority is unified.
