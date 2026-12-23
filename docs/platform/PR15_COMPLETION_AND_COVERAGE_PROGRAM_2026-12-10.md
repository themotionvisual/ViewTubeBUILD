# PR #15 Completion and Coverage Program

**Status:** OPEN — follow-up implementation program  
**Created:** 2026-12-10  
**Parent PR:** [#15](https://github.com/ViewtubeConor/Viewtube/pull/15) — merged; immutable historical delivery  
**Parent merge commit:** `bca1b20ae9ea1d123dc6440cb7f0bab960ec2ed8`  
**Parent work branch:** `agent/macro-11-7-10-13-15-2026-12-09`  
**Target branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Follow-up branch:** `codex/pr15-completion-coverage-2026-12-10`

## Purpose and scope

This program converts the independent re-audit of PR #15 into actionable follow-up work. It does not reopen, rewrite, revert, or amend PR #15. Its merged code is the baseline to preserve and extend.

The five parent macro tasks remain the traceability anchors:

- Macro 11 — Gemini model and SDK modernization.
- Macro 7 — single server-owned authentication/YouTube transport.
- Macro 10 — server-authoritative AI credit governance.
- Macro 13 — Stripe subscription and credit lifecycle.
- Macro 15 — Beta Mode and isolated beta deployment.

The percentages in the earlier conversational audit were qualitative estimates, not repository metrics or authoritative task statuses. This document does not mark any parent task complete or change Task Authority state. New canonical task IDs/statuses must be assigned through the existing Task Authority process.

## Audit findings converted to work

### A. Macro 11 — Gemini model and SDK modernization

**Preserve:** canonical model registry, selectable-vs-candidate separation, capability metadata, SDK governance checks, and CI governance wiring.

**Follow-up tasks**
1. Correct SDK compatibility evaluation so the declared `generateContent` minimum (1.46.0) is enforced independently of the Interactions API minimum (3.8.0).
2. Add boundary tests for below-minimum, exact-minimum, and Interactions-eligible versions; include malformed and prerelease versions if the version parser supports them.
3. Certify each selectable model against the actual provider API: availability, supported modalities/capabilities, model identifier, deprecation state, and region/account constraints.
4. Keep uncertified candidates out of selectable UI and production defaults.
5. Add a documented provider-pricing source, effective date, and verification status for each priced model. Do not invent or silently infer prices.
6. Create a separately scoped migration plan for Interactions API and media-generation execution. Do not claim this migration is complete merely because governance metadata exists.

**Acceptance criteria**
- SDK compatibility tests prove both version thresholds independently.
- Model registry tests reject unverified candidates from selectable models.
- Every selectable model has a current certification record and evidence link, or is explicitly marked unavailable.
- Pricing records identify source and last-verified date; unknown values remain unknown.
- Existing Gemini generation flows remain regression-tested during any later API migration.

### B. Macro 7 — single authentication and YouTube transport

**Preserve:** centralized transport policy, credential cleanup, server transport in `YouTubeUploadService`, reconnect-required behavior, and source-scan governance tests.

**Follow-up tasks**
1. Inventory every browser-side YouTube API/upload caller and classify it as server-migrated, temporary compatibility, read-only exception, or obsolete.
2. Migrate the `googleService.ts` direct browser-upload exception to the canonical server transport, if still present on the target branch.
3. Review `youtubeDataFetcher.ts` allowlisting; move supported calls behind the canonical server transport or document a narrowly scoped, expiring read-only exception with an owner.
4. Inventory `server/simple-auth.mjs` and legacy `/api/youtube/*` routes; migrate callers before removal.
5. Add end-to-end tests for authenticated upload, expired/revoked credentials, reconnect, retry/idempotency, and absence of browser-token fallback.
6. Remove compatibility paths only after repository-wide caller search and regression proof.

**Acceptance criteria**
- All upload and mutation operations use the canonical server-owned transport.
- Any retained browser-side exception is read-only, explicitly justified, owner-assigned, and time-bounded.
- Legacy route removal has zero remaining callers and regression coverage.
- Tests prove no implicit browser-token fallback can silently restore the legacy path.

### C. Macro 10 — server-authoritative AI credits

**Preserve:** versioned rate card, HMAC-signed quotes, expiry checks, reserve/settle/release lifecycle, idempotency, settlement ceiling, and Postgres/file-store reservation safeguards.

**Known limitation:** reservation and signed quote integrity do not attest that browser-reported provider token counts are genuine. A server signature authenticates the server's quote; it does not independently verify client-supplied usage.

**Follow-up tasks**
1. Design and implement a trusted server-side execution path for platform-funded Gemini calls, so provider credentials and usage metadata are handled server-side.
2. Persist provider-reported usage and provider request identifiers as server-observed evidence; never accept browser token counts as authoritative settlement evidence.
3. Keep BYOK and platform-funded usage explicitly separated in authorization, metering, ledger entries, and reporting.
4. Define reservation expiry, abandoned-reservation cleanup, retry semantics, and recovery for interrupted generation.
5. Verify atomicity and idempotency under concurrent requests in both Postgres and file-backed stores; document file-store deployment constraints.
6. Add ledger reconciliation and operational alerts for stale reservations, settlement failures, provider usage mismatch, and negative/overdrawn balances.
7. Retain settlement ceilings as defense-in-depth, not as a substitute for provider usage attestation.

**Acceptance criteria**
- Platform-funded generation cannot call the provider from an untrusted browser execution path.
- Server settlement derives from server-observed provider usage, linked to a provider request ID where available.
- Retries and duplicate callbacks cannot double-reserve or double-settle.
- Failed/aborted generation releases unused reservations; abandoned reservations expire safely.
- BYOK usage does not debit platform credits unless an explicit product policy says otherwise.
- Tests cover concurrency, replay, forged client usage, provider timeout, stream interruption, and store parity.

### D. Macro 13 — Stripe lifecycle and credit accounting

**Preserve:** signature verification, timestamp tolerance, strict SKU resolution, billing-period deduplication, explicit account resolution, stale-event protection, and purchased-credit preservation on subscription cancellation.

**Follow-up tasks**
1. Implement subscription update handling, including plan/price changes, status transitions, and entitlement reconciliation.
2. Implement refund and dispute/reversal handling with immutable compensating ledger entries; never silently delete historical grants or spend.
3. Define behavior for partial refunds, full refunds, chargebacks, failed invoices, retries, and out-of-order webhook events.
4. Add idempotency keys and event/object identity constraints across all grant, revoke, and reversal operations.
5. Build a reconciliation routine comparing Stripe customer/subscription/invoice/refund state with ViewTube entitlements and credit ledger.
6. Certify webhook handling in Stripe test mode, then document production configuration and secret/endpoint verification without exposing credentials.
7. Ensure cancellation preserves purchased credits while subscription-included credits follow a documented entitlement/expiry policy.

**Acceptance criteria**
- Replayed and out-of-order webhook events produce one correct final entitlement state.
- Refunds and disputes create auditable compensating entries and never erase ledger history.
- Subscription updates reconcile entitlements without duplicate grants.
- Tests cover checkout, invoice paid/failed, renewal, plan change, cancellation, partial/full refund, dispute, replay, and stale events.
- Stripe test-mode evidence is recorded; production readiness is not claimed without a separately verified production checklist.

### E. Macro 15 — Beta Mode and isolated staging

**Preserve:** centralized Beta Mode policy, route registry metadata, route/navigation visibility integration, environment-aware configuration, and governance tests.

**Follow-up tasks**
1. Identify the first real beta-only routes and assign lifecycle metadata through the canonical route registry.
2. Create an isolated staging deployment with separate account persistence and explicit environment configuration.
3. Separate Stripe test credentials/webhook endpoint from production configuration; prevent cross-environment event or customer contamination.
4. Verify OAuth redirect URIs, callback URLs, YouTube integration behavior, storage, scheduled jobs, and secrets are environment-specific.
5. Treat client route visibility as UX only; enforce authorization for protected data and mutations on the server.
6. Add end-to-end tests for allowlisted beta access, non-allowlisted access, direct deep links, navigation/search visibility, and server API authorization.
7. Document promotion/rollback, test data reset, and staging-to-production release gates.

**Acceptance criteria**
- At least one genuine beta route is tagged and tested end-to-end.
- Staging data, credentials, webhooks, and persistence are isolated from production.
- Protected server resources enforce authorization independently of client route visibility.
- Beta onboarding, access denial, deep links, and rollback are verified.
- No production secret or production customer data is copied into staging by default.

## Cross-program verification

These are shared release gates and must not be counted as completed merely because a focused unit suite passes.

- Run focused unit tests for each changed subsystem.
- Run the repository's required lint, typecheck, build, and CI workflows; compare failures against the target-branch baseline and attach exact evidence.
- Add integration tests across account → entitlement → model authorization → generation → reservation → settlement → ledger → billing reconciliation.
- Add regression tests for authentication and YouTube upload from desktop and mobile layouts.
- Record test commands, commit SHA, workflow run URLs, results, and any baseline failures in the PR.
- Do not report deployment, live-provider certification, or production readiness without direct evidence.

## Delivery order

1. **Safety and correctness first:** SDK minimum-version defect; credit settlement trust boundary; Stripe refund/reversal semantics.
2. **Transport consolidation:** eliminate browser upload exceptions and retire legacy routes only after caller migration.
3. **Beta environment:** isolate staging and validate real beta routes and server-side access.
4. **Certification and observability:** model/provider certification, billing reconciliation, alerts, and release evidence.

Work may be split into additional PRs if a subsystem needs independent review or carries a separate deployment risk. This PR is the umbrella follow-up and must link any child PRs and record their exact merged commits.

## Task-index integration rules

- Link this program from the Sovereign Master System and the canonical Task Index documentation.
- Create individual task records only through Task Authority; do not invent task IDs or edit task lifecycle fields in the HTML workspace.
- Preserve the five macro-task parent references (11, 7, 10, 13, 15) and link every child task to one parent.
- Track implementation, tests, deployment, and certification as separate completion dimensions.
- Mark a child task complete only when its acceptance criteria have evidence; do not infer completion from PR merge.

## Audit provenance and limitations

This program derives from the PR #15 re-audit and the existing PR #15 reconciliation record. The earlier review's completion percentages were estimates, not measured repository coverage. Each implementation task must be revalidated against the exact target-branch code before editing; if a reported gap is already fixed by a later commit, update this program with the evidence rather than reintroducing the change.

