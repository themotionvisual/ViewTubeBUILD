# PR #74 and PR #134 — selective reconciliation

**Date:** 2026-12-15  
**Target:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Reconciliation branch:** `reconcile/pr-74-134-brain-continuity-persistence-2026-12-15`

## Executive decision

Do not merge either source PR wholesale. Carry forward only the durable value of each contribution, updated against the current default-branch source. Keep the code fix and persistence design contract as separate concerns in one reviewable reconciliation PR.

## PR #74 — retry continuity

**Source:** [PR #74](https://github.com/ViewtubeConor/Viewtube/pull/74), head `80484b40ffbec537226e8a1c7f32557e71b49371`.

Original contribution:
- Make the saved model-input fixture explicitly use `BrainModelInputSnapshot<{ id: string; value: number | string }>` so heterogeneous evidence values type-check.
- Guard optional original model-input evidence, creator-answer evidence and history snapshots before using them in retry restoration.

**Current-source reconciliation finding:** the current default-branch `BrainOrchestrator.ts` already has a more complete implementation using `restoredEvidenceRecords`, `restoredCreatorAnswerEvidenceRecords` and `restoredHistory`, each guarded with `Array.isArray` and then consumed only when defined. The exact PR #74 orchestrator patch is therefore already superseded by current code and must NOT be re-applied. This avoids regressing the more complete current implementation.

The test-fixture annotation is a small, potentially useful type clarification, but should only be carried if the current test still has the unannotated fixture and focused tests confirm it is needed. The current source was inspected during reconciliation; do not import the PR branch wholesale.

**Disposition:** preserve the behavior as a regression invariant; no redundant orchestrator rewrite. Verify `BrainRetryContinuity.test.ts` and `BrainOrchestrator.ts` focused tests on the new branch before merge.

## PR #134 — creator profile persistence

**Source:** [PR #134](https://github.com/ViewtubeConor/Viewtube/pull/134), head `4dfa469cdcb50c1eac3f20d7e8a01062c88441b2`.

Valuable design decisions retained in `BRAIN_BATCH_5_CREATOR_PROFILE_PERSISTENCE_CONTRACT.md`:
- A creator profile is a dedicated aggregate, not an event, observation or learning-candidate record.
- Reuse the existing authenticated Brain intelligence endpoint/store and session-derived user identity; do not introduce another database or auth system.
- Require explicit stable channel ID and enforce connected-channel ownership on every read/write.
- Use schema/profile versions, optimistic revision checks and explicit 409 conflict handling.
- Keep localStorage as offline cache and migration source; do not destructively delete legacy keys.
- Preserve creator answers, empty values and corrections; do not convert them into verified analytics.
- Add store, API, client, migration, PostgreSQL persistence and browser/channel-isolation acceptance tests.

**Important limitation:** PR #134 is documentation-only. It does not implement a table, endpoint behavior, client sync, conflict UI or durable persistence. Its audit observations (including the settings channel-scope gap) are hypotheses to revalidate against the current default-branch source before Batch 5 coding.

## Files carried forward

- `docs/domains/brain/BRAIN_BATCH_5_CREATOR_PROFILE_PERSISTENCE_CONTRACT.md` — reconciled and explicitly marked as contract-only.
- `docs/domains/brain/PR_74_134_RECONCILIATION.md` — decision record and source-level comparison.

## Deliberately not carried forward

- No duplicate `BrainOrchestrator.ts` patch because the default branch already contains guarded restored snapshots.
- No broad branch merge or cherry-pick from either PR.
- No speculative persistence runtime changes from a documentation-only PR.
- No schema migration, endpoint change, profile sync queue or new database in this reconciliation PR.

## Verification gates

- [ ] Inspect current `BrainRetryContinuity.test.ts` fixture and retain annotation only if it improves the existing contract without needless churn.
- [ ] Run focused retry continuity tests.
- [ ] Run Brain orchestrator tests that exercise restored and absent snapshots.
- [ ] Run typecheck and production build.
- [ ] Re-audit all Batch 5 source observations against current default branch before implementation.
- [ ] Confirm no unrelated Studio failures are misattributed to this PR.

## Source references

- PR #74: https://github.com/ViewtubeConor/Viewtube/pull/74
- PR #134: https://github.com/ViewtubeConor/Viewtube/pull/134
- Default branch: https://github.com/ViewtubeConor/Viewtube/tree/fix/studio-controls-regression-recovery-2026-10-31
