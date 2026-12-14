# Brain Foundation Acceptance

**Status:** ACCEPTANCE CONTRACT · Batch 1 and Batch 2  
**Parent:** [Brain domain authority](../BRAIN.md)  
**Implementation:** [Foundation & Onboarding Consolidation](./FOUNDATION_AND_ONBOARDING_CONSOLIDATION.md)

## Batch 1 — inventory and documentation

- [x] Configured default branch and source files inspected.
- [x] Canonical profile, save/load service, settings editor and Brain wizard identified.
- [x] Registry count reconciled: 30 full profile questions; 20 guided first-run questions.
- [x] Scaffold APIs and canonical alternatives classified.
- [x] Graph, evidence, controls, style, outcome and trace ownership boundaries recorded.
- [x] Consolidation and quarantine registers created.
- [ ] Capability/evidence map regenerated and checked.
- [ ] Repository-wide route/import audit completed for scaffold pages.
- [ ] CI verification completed.

## Batch 2 — guided onboarding

- [ ] One full canonical question registry remains.
- [ ] Eight opening and twelve progressive questions are stable and unique.
- [ ] Wizard uses the 20-question projection.
- [ ] Settings continues to use all 30 questions.
- [ ] Existing answers outside guided flow survive updates.
- [ ] Legacy aliases and channel-scope migration behavior remain unchanged.
- [ ] Creator answers remain USER_PROVIDED.
- [ ] Preferences do not grant permissions.
- [ ] Focused tests pass.
- [ ] Typecheck and build pass.

Batch 1/2 are merge-ready only after all unchecked implementation/verification items are complete. Documentation presence is not proof of runtime behavior.


## Batch 3 — scaffold quarantine and canonical routing

- [x] Channel Context Intake page changed to a compatibility landing page; it no longer calls the scaffold API.
- [x] Legacy hook/API and capability registry metadata retained pending route/feature-flag disposition.
- [x] Evidence Quality Validation API now projects the canonical EvidenceIntelligenceResolver/BrainEvidenceQuality report.
- [x] Quality UI no longer labels the action as a stub.
- [ ] Verify route behavior and destination links in browser.
- [ ] Verify connected-channel report behavior and scope-mismatch handling.

## Batch 4 — evidence/context linkage

- [x] ChannelContextGraphBuilder accepts optional exact-sourceRef evidence references.
- [x] Graph never fabricates evidence IDs; no supplied references preserves context-only behavior.
- [x] Regression test added for the graph projection.
- [x] Evidence quality adapter regression tests added for provenance, scope and abort behavior.
- [x] Trace and wire the production graph caller in BrainControlsPage using channel-scoped CreatorAnswerEvidence only.
- [ ] Verify prompt-selected evidence, quality-graded evidence and turn-snapshot evidence parity.
- [ ] Run focused Vitest, typecheck, production build and route/browser verification.

**Important current-default distinction:** The default branch's onboarding contract currently documents 30 full-profile questions and a 20-question guided first-run projection. Do not replace it with the older feature-branch claim of a 20-question total registry without a fresh audit and explicit decision.


## Merge and CI verification update — 2026-12-14

- Batches 3–4 merged to the actual default branch through [PR #129](https://github.com/ViewtubeConor/Viewtube/pull/129).
- Squash merge commit: `87f8f436e7b84642850b30b226089639e90d0a61`.
- Default branch and merge commit compare as identical (zero ahead/behind).
- The PR's new graph-evidence, evidence-quality adapter and Channel Context Intake regression tests passed in the full-suite run. `npm run typecheck` and `npm run build` also passed.
- The release-gate workflow remains red because several unrelated baseline suites already fail on the parent default commit: Studio primitive registry, runtime lint, full-suite legacy evidence/UI and focused Studio control contracts. The same failing job categories were present on the base commit before this PR; these are not represented as newly introduced Brain failures.
- The complete full-suite run is not green: 59 test files failed and 273 tests failed, while 642 files and 3,702 tests passed. Treat these as pre-existing baseline debt requiring separate triage, not as certified passing verification.
- Production graph caller wiring is complete in BrainControlsPage with channel-scope guards; connected-channel data checks, browser route checks, and prompt/quality/snapshot evidence parity remain open acceptance items.


## Batch 4A — production graph caller trace (follow-up)

- [x] Confirm existing production creator-answer evidence producer in `CreatorAnswerEvidence.ts`.
- [x] Confirm `AIBrainCommandInterface.tsx` merges channel-scoped creator-answer records into the Brain evidence pack.
- [x] Confirm the initial source search found no graph consumer; the follow-up implementation below adds the production consumer in BrainControlsPage.
- [x] Add explicit expected-channel and per-record channelId validation to graph evidence inputs; missing scope fails closed.
- [x] Restrict attached references to `creator-confirmed` records and exact sourceRef mappings.
- [x] Wire the graph into the Brain Controls creator-profile surface as a read-only channel-context map, reusing the existing creator-answer producer.
- [x] Add tests for exact sourceRef mappings, cross-channel rejection, missing channel IDs, missing expected scope, non-creator evidence rejection and context-only fallback.
- [ ] Run the focused Vitest suite, typecheck and production build on this branch.
- [ ] Browser-check the Brain Controls map across channel switches and unscoped/legacy profiles.
- [ ] Verify prompt-selected, quality-graded and turn-snapshot evidence parity.


## Batch 4A — channel isolation and production projection (2026-12-14)

- `ChannelContextGraphBuilder` now requires an explicit expected channel ID before attaching any evidence references.
- Every candidate record must have `owner === "creator-confirmed"`, the exact expected `channelId`, a non-empty ID and one of the exact supported sourceRefs. Analytics or other owners cannot be attached to creator-profile nodes.
- `BrainControlsPage` now consumes the graph as a read-only “Channel context map” within the existing Creator profile + evidence surface. It reuses `buildCreatorAnswerEvidenceRecords`; no second producer, store or persistence path was added.
- The map labels channel identity, competitor relationships and priority themes, and shows whether each node has a scoped creator evidence reference or is context-only.
- The new tests cover channel mismatch, missing expected scope, missing record scope, wrong owner, unrelated sourceRef and empty-record fallback.
- Focused graph, adapter and Channel Context Intake regression tests passed in the merged PR run; typecheck and production build passed. Browser verification, connected-channel checks and prompt/quality/snapshot parity remain open. Do not mark those runtime gates accepted based on source edits alone.
