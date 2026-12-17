# Brain Foundation Implementation Plan

**Status:** Batches 1–4 and B5.1–5.5 merged; B5.6 store-contract coverage in review; durable migration and runtime verification open  
**Date:** 2026-12-14  
**Repository:** `ViewtubeConor/Viewtube`  
**Actual default branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Reconciliation branch:** `feat/brain-foundation-reconciled-default-2026-12-14`

## Reconciliation decision

The earlier feature branch diverged from the default branch and contained older versions of onboarding and Brain UI files. The current default branch already includes later onboarding work and other independent changes. The reconciled branch therefore preserves current-default versions of those overlapping files and transplants only the Batch 3–4 code that can be safely carried forward.

The current default onboarding documents specify 30 full-profile questions and a 20-question guided first-run projection. This plan does not overwrite that contract with the stale feature-branch claim of a 20-question total registry.

## Batch 1–2 — existing default-branch foundation

The default branch already contains the onboarding specification, migration map, acceptance contract, quarantine/consolidation registers and related code. Preserve that work. A fresh audit is required before changing the 30-question full profile / 20-question guided projection.

## Batch 3 — scaffold quarantine and canonical routing

- Channel Context Intake page is now a compatibility landing page directing users to canonical Brain onboarding/settings.
- The page no longer invokes the placeholder scaffold API.
- The old hook/API and registry metadata remain retained pending route, import, feature-flag and deep-link review.
- Evidence Quality Validation API now calls the canonical EvidenceIntelligenceResolver and returns its BrainEvidenceQuality report, scope and provenance.
- Quality page no longer describes its action as a stub.
- No second evidence store, profile store or write path is introduced.

## Batch 4 — evidence/context linkage

- ChannelContextGraphBuilder accepts optional evidence references.
- Evidence IDs are attached only for exact sourceRef matches.
- No evidence IDs are fabricated.
- With no evidence records, graph behavior remains context-only.
- Tests cover the graph extension and the quality adapter's canonical report, provenance, scope and abort handling.

## Remaining work

### Batch 4A — production graph caller (implemented; runtime verification open)
- Reuse the existing CreatorAnswerEvidence producer; do not add a second producer.
- BrainControlsPage now renders a read-only Channel context map using buildChannelContextGraph.
- The graph requires an explicit expected channel ID and accepts only creator-confirmed records with the exact channel ID, non-empty stable IDs and supported exact sourceRefs.
- Tests cover sourceRef mapping, cross-channel and missing-scope rejection, wrong-owner rejection and context-only fallback.
- Remaining: browser-check channel switching/unscoped profiles and verify all referenced evidence IDs resolve in the canonical evidence store.

### Batch 4B — evidence parity
1. Capture the exact ordered EvidenceRecord IDs selected for prompt rendering.
2. Capture the exact IDs graded by BrainEvidenceQuality.
3. Capture the exact IDs recorded in the turn snapshot.
4. Compare ordered IDs and content fingerprints.
5. Fail tests on mismatch, stale records or scope mismatch.

### Batch 5 — canonical creator-profile persistence and synchronization

Use the existing authenticated Brain intelligence endpoint/store and the existing local profile service. Do not create a second database, profile store, authentication path or questionnaire.

- **B5.1 — active-channel scope (merged in PR #135):** Settings resolves the active connected channel ID, passes it to the canonical profile loader/editor and reloads when the channel changes. Onboarding caller parity remains part of B5.5 acceptance.
- **B5.2 — profile aggregate/store (merged in PR #136):** dedicated `viewtube_brain_channel_profiles` table, user+channel key, validated canonical sections, revision compare-and-swap, serialized first writes and explicitly non-durable memory fallback. Focused store tests were added; real PostgreSQL restart proof remains open.
- **B5.3 — authenticated profile API (merged in PR #147):** versioned profile-envelope validation, exact channel match, session-derived user identity, stable conflict code, latest server profile on 409, canonical `creatorProfile` response plus legacy `profile` alias.
- **B5.4 — client synchronization (merged in PR #150):** channel-keyed local mutation queue, stable mutation IDs, server hydration, exact acknowledgement, offline preservation, 401/403 states, explicit conflict resolution and revision-safe handling of edits queued while a prior save is in flight.
- **B5.5 — Settings/onboarding UI integration (merged in PR #152):** Settings hydrates the active channel profile, queues local changes, reports device-local/pending/synced/sign-in/ownership/conflict states, offers explicit conflict choices and disregards stale hydration after channel switches. The guided first-run wizard debounces profile edits and syncs only when a stable connected channel ID exists; local-only/public-handle profiles remain local. UI/browser runtime verification remains open.
- **B5.6 — migration and runtime proof:** idempotent channel-verified local migration, real PostgreSQL round trip, cross-channel isolation, offline/retry/conflict browser tests.
- **B5.7 — governance closeout:** update acceptance, capability-evidence map and cleanup register only after runtime evidence exists.

### Batch 6 — governed learning
Connect creator corrections, explicit preferences, communication evidence, analytics and post-publication outcomes through current canonical owners. Preserve evidence classes and require review/promotion before durable knowledge changes.

### Batch 6 — governed learning
Connect creator corrections, explicit preferences, communication evidence, analytics and post-publication outcomes through current canonical owners. Preserve evidence classes and require review/promotion before durable knowledge changes.

## Verification commands

Run in repository CI or a checked-out workspace:

```bash
npx vitest run src/context/ChannelContextGraphBuilder.evidence.test.ts src/context/ChannelContextGraphBuilder.test.ts src/features/capabilities/channel-context-intake/ChannelContextIntakePage.test.tsx src/features/capabilities/evidence-quality-validation/EvidenceQualityValidationApi.test.ts src/services/brain/__tests__/BrainEvidenceQuality.test.ts
npm run typecheck
npm run build
```

Also run the relevant route smoke tests and verify connected-channel analytics scope in the browser.

## Release gate

Do not merge until CI, focused tests, typecheck, build and route/runtime verification pass, or each remaining blocker is explicitly documented. No stored creator data, legacy aliases, or registered route metadata may be destructively removed in these batches.


## Merge and CI verification update — 2026-12-14

- Batches 3–4 merged to the actual default branch through [PR #129](https://github.com/ViewtubeConor/Viewtube/pull/129).
- Squash merge commit: `87f8f436e7b84642850b30b226089639e90d0a61`.
- Default branch and merge commit compare as identical (zero ahead/behind).
- The PR's new graph-evidence, evidence-quality adapter and Channel Context Intake regression tests passed in the full-suite run. `npm run typecheck` and `npm run build` also passed.
- The release-gate workflow remains red because several unrelated baseline suites already fail on the parent default commit: Studio primitive registry, runtime lint, full-suite legacy evidence/UI and focused Studio control contracts. The same failing job categories were present on the base commit before this PR; these are not represented as newly introduced Brain failures.
- The complete full-suite run is not green: 59 test files failed and 273 tests failed, while 642 files and 3,702 tests passed. Treat these as pre-existing baseline debt requiring separate triage, not as certified passing verification.
- The production graph caller is now wired in BrainControlsPage with channel-scope and owner guards (Batch 4A follow-up below). Connected-channel data checks, browser route checks, and prompt/quality/snapshot evidence parity remain open acceptance items.


## Initial production caller trace — 2026-12-14 (superseded by Batch 4A)

The initial trace correctly identified the existing channel-scoped CreatorAnswerEvidence producer and Brain evidence-pack integration, but at that point buildChannelContextGraph had no production consumer. That finding was superseded by the Batch 4A implementation recorded below: BrainControlsPage now renders the graph as a read-only channel-context map and reuses the existing producer.

The channel isolation guard is explicit: expectedChannelId is required, every record must be creator-confirmed and scoped to that exact channel, and only non-empty IDs with the three supported exact sourceRefs may attach. The graph does not create evidence records or merge context nodes into the canonical evidence-lineage graph.


## Batch 5.3 API contract hardening — 2026-12-16

- Added a dedicated versioned profile-envelope parser; it rejects missing/unsupported schema versions, mismatched channel IDs, client-supplied user identity, invalid profile versions and invalid expected revisions.
- GET now adds the canonical `creatorProfile` envelope while retaining the legacy `profile` field during client migration.
- PUT uses the versioned envelope and returns the same canonical shape plus the legacy alias.
- A revision conflict now attempts to return the latest channel-scoped server profile with the 409 response; failure of that follow-up read does not hide the original conflict.
- Added focused contract tests and included them in `test:production-stack`.
- This branch has not yet been run through GitHub Actions, typecheck, build, PostgreSQL or browser verification. Do not mark B5.3 complete until those checks are reviewed.


## Batch 5.4 client synchronization implementation — 2026-12-16

- Added `src/services/brain/creatorProfileSync.ts` as a small client adapter over the existing authenticated `/api/brain-intelligence?channelId=...` endpoint; no new persistence owner or auth path.
- Pending writes are stored per stable channel ID in a dedicated queue key, carry schema/profile version, base revision, timestamp and stable mutation ID, and coalesce local edits without changing the original base revision.
- GET hydration returns both server and pending local versions without overwriting the pending creator correction.
- PUT sends credentials and the versioned profile envelope; server echoes the client mutation ID so the client clears only the exact acknowledged queue item.
- Network failures preserve the queue; 401 and 403 are surfaced distinctly; 409 preserves both versions and requires an explicit keep-local/use-server decision.
- A lost successful response can be reconciled when a later 409 contains a newer server revision with an exact profile match. A newer local edit made while an earlier write is in flight is retained and rebased to the acknowledged server revision.
- Added focused Vitest coverage for channel isolation, queue coalescing, hydration, exact acknowledgement, offline, auth/ownership failures, conflicts and in-flight edit preservation. Added the suite to `test:focused`.
- This is a client service foundation, not completed UI sync. Settings/onboarding wiring, stale-channel response protection, real browser/offline checks and PostgreSQL-backed end-to-end verification remain open. CI is pending; do not mark B5.4 complete until verified.


## Batch 5.5 Settings and onboarding integration — 2026-12-16

- Settings now hydrates the canonical profile from the authenticated server endpoint for the explicit active channel ID. It compares canonical profile content before choosing a hydration source; if local and server copies differ, require an explicit choice rather than trusting device timestamps.
- Every Settings edit is first saved through the existing local `saveChannelContextProfile` owner. If the server revision is known, the edit is queued and synchronized; if hydration is unavailable, the local edit is still queued against revision 0 for later reconciliation.
- Settings reports device-local, checking, pending, synced, offline, sign-in-required, channel-unavailable and conflict states. Conflict UI offers explicit keep-local and use-server choices. Retry is available without discarding local data.
- Settings ignores responses from a prior channel after the active channel changes.
- The guided first-run wizard now debounces profile edits and uses the same queue/service for the stable connected channel ID only. A handle-only/public profile is never sent as if it were a verified channel ID.
- This remains a UI integration implementation, not a production-sync certification. Browser verification, explicit onboarding conflict resolution UI, cross-channel migration proof and PostgreSQL-backed end-to-end checks remain open.
- New Settings hydration/channel-switch tests are included in the focused test command. CI results are pending for this branch.


## Batch 5 merge reconciliation — 2026-12-16

The merged state was rechecked against GitHub:

- PR #147 merged at `4df3830423226cacfb104689d225a300420baab7`; it contains B5.3 API contract hardening.
- PR #150 merged at `bf2a592ed73b24a2ecd8e321f21a4690a72b915b`; it contains B5.4 client queue and mutation acknowledgement, stacked on PR #147.
- PR #152 merged at `9036f4050b6105508463fc3e86a3f7146ad45d29`; it contains B5.5 Settings/onboarding integration. PR #151 was created but closed unmerged after rebasing; PR #152 is its merged successor.
- B5.3, B5.4 and B5.5 are merged implementation, not fully runtime-certified completion. B5.6 remains open for verified local migration, PostgreSQL persistence across process restart, real authenticated GET/PUT, channel isolation and browser checks.

### CI evidence and known blockers

The release-gate run on PR #147's merge commit `4df3830423226cacfb104689d225a300420baab7` (run 49733452818) passed production build, conversation handoff, calendar contracts, Brain quality loop, local smoke and Gemini governance. It failed:

- Typecheck: timer-ref and deferred-resolver typing issues were addressed in merged PR #154, but the #154 release-gate run still reports TS2345 at the deferred response fixture call. PR #156 adds the missing explicit `Response` cast; do not mark typecheck green until its CI confirms.
- Focused contracts: stopped at a Studio split-button perimeter/field-surface assertion, so the Brain focused suite later in that job did not execute.
- Source governance: Studio primitive-registry test failed because `StudioBarToggleTooltip` was not resolved as a represented specimen.
- Full suite: failed; detailed Brain-specific attribution remains unverified.

These failures must not be labelled as unrelated baseline failures without a parent-commit comparison. Track them as observed failures until isolated. The PR #150 workflow also failed typecheck in an earlier run. The PR #154 head workflow is the current evidence for the remaining fixture typing error; the new PR #156 run has not yet reported.

### Next execution order

1. Merge the focused typecheck fix only after its CI passes.
2. Run the exact Brain-focused tests independently of the aggregate focused-contract chain.
3. Add a DATABASE_URL-backed integration test proving profile durability after a fresh store/process initialization and revision conflict behavior.
4. Add/verify idempotent migration only for exact channel-scoped local profiles; retain all legacy/global local keys.
5. Verify authenticated API ownership and two-channel isolation against PostgreSQL.
6. Browser-check local edits, server hydration, offline retry, sign-in, 409 resolution and stale response after channel switch.
7. Update B5.7 governance/capability evidence only after those checks pass.


### PR lineage correction — 2026-12-16

The authoritative merged sequence is #147 (B5.3) → #150 (B5.4) → #152 (B5.5). PR #151 was closed unmerged and superseded by #152. PR #154 merged a type-only follow-up; PR #156 tracks the remaining deferred-response fixture cast reported by the #154 workflow. The repository default branch is `fix/studio-controls-regression-recovery-2026-10-31`; do not compare this work against `main`.


## Batch 5.6 — first verification slice (2026-12-16)

A small, safe first slice is being added before any migration or destructive cleanup:

- Extend `server/brain-intelligence-store.test.mjs` to exercise creator-profile store behavior through the explicitly non-durable in-memory fallback: user/channel isolation, revision compare-and-swap, conflict metadata, and canonical six-section/size validation.
- Keep these tests explicitly labelled as memory-fallback contract tests. They do **not** prove PostgreSQL durability, authenticated API authorization, process restart persistence or browser synchronization.
- The existing production-stack script already invokes this test file; no duplicate test runner or new package script is required.
- The next B5.6 slice must add a separate DATABASE_URL-gated PostgreSQL integration suite in an isolated test database/schema, with two authenticated users and at least two channel IDs. It must prove first-write concurrency, restart/read-after-reinitialization, revision conflicts and user/channel isolation.
- Migration must remain non-destructive and must never upload an unscoped/global legacy profile. Only a local profile keyed by the exact stable connected channel ID, with server authorization independently confirming that same channel, may be considered for migration. Retain the source key and payload through verification and rollback.
- The authenticated API test must verify 401, 403, GET/PUT, 409 with latest envelope, exact mutation acknowledgement, and that a client-supplied user ID is rejected.
- Browser tests must cover channel switch during hydration, edits while a save is in flight, offline queue preservation/retry, sign-in recovery, and explicit conflict resolution in Settings. The wizard may route conflicts to Settings until dedicated wizard controls are intentionally implemented.

### Batch 5.6 acceptance boundaries

Do not mark B5.6 complete from unit tests or source inspection. Require a real PostgreSQL run, a fresh-process durability check, authenticated endpoint tests, channel/account isolation, browser/offline evidence and a rollback review. No legacy localStorage key is to be removed in this batch.
