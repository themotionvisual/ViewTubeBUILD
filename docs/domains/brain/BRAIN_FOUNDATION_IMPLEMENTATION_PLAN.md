# Brain Foundation Implementation Plan

**Status:** Batches 3–4 transplanted onto the current default baseline; verification pending  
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

### Batch 4A — production graph caller
1. Trace all production callers of buildChannelContextGraph.
2. Trace the CreatorAnswerEvidence producer and exact sourceRef mappings.
3. Supply only records scoped to the active channel.
4. Fail closed when channel scope is missing or mismatched.
5. Test all mapped fields, including channel name, competitors and priority themes.
6. Verify evidence IDs remain resolvable in the canonical evidence store.

### Batch 4B — evidence parity
1. Capture the exact ordered EvidenceRecord IDs selected for prompt rendering.
2. Capture the exact IDs graded by BrainEvidenceQuality.
3. Capture the exact IDs recorded in the turn snapshot.
4. Compare ordered IDs and content fingerprints.
5. Fail tests on mismatch, stale records or scope mismatch.

### Batch 5 — persistence
Design authenticated channel-scoped durable persistence and synchronization using the existing server/API owner. Include versioning, conflict resolution, export/deletion, audit trail and local cache fallback. Do not add a new database until existing ownership and authorization are verified.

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
- Production graph caller wiring, connected-channel data checks, browser route checks, and prompt/quality/snapshot evidence parity remain open acceptance items.


## Production caller trace — 2026-12-14

The current default-branch source search confirms two different facts that must not be conflated:

- Creator-answer evidence already has a production path: `CreatorAnswerEvidence.ts` builds channel-scoped `USER_PROVIDED` EvidenceRecords, and `AIBrainCommandInterface.tsx` calls `buildScopedCreatorAnswerEvidenceRecords` and merges those records into the Brain response evidence pack.
- `buildChannelContextGraph` currently has no production caller in the indexed source results; its only direct code references are its implementation and unit tests. Therefore the new graph evidence-reference parameter is not yet connected to a live UI/runtime consumer.

The producer's sourceRef convention matches the graph's three current mappings for `channelContext.identity.name`, `channelContext.identity.competitors`, and `channelContext.content.priorityThemes`. This confirms a plausible mapping, not a completed graph integration. Before wiring, the graph input must require and enforce exact active-channel scope for every supplied record; the current graph-reference type alone does not carry a channelId, so a channel-isolation guard is still required.

Do not add a second creator-answer evidence producer. Reuse the existing scoped producer and existing Brain evidence pack. Implement graph wiring only alongside a real graph consumer, with explicit expectedChannelId, per-record channelId checks, sourceRef mapping tests and mismatch rejection.
