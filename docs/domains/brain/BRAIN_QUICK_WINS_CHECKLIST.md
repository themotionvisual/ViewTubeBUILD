# Brain Quick-Wins Checklist

**Status:** ACTIVE EXECUTION CHECKLIST · updated 2026-12-16  
**Parent authority:** [ViewTube Brain](../BRAIN.md)  
**Controlling plan:** [Brain Foundation Implementation Plan](./BRAIN_FOUNDATION_IMPLEMENTATION_PLAN.md)  
**Cleanup rules:** [Brain Foundation Cleanup Plan](./BRAIN_FOUNDATION_CLEANUP_PLAN.md)

> This is the short execution queue for low-risk, high-value Brain foundation work. It is a checklist under the Brain domain authority, not a second task registry or a new runtime owner. Keep detailed architecture and acceptance criteria in the linked controlling documents.

## Quick wins — do first

- [x] Reconcile work against the repository's actual default branch before carrying forward feature-branch changes.
- [x] Preserve the current onboarding contract: 30 full-profile questions with a 20-question guided first-run projection (8 opening + 12 progressive). Do not restore the stale 20-total-question variant from the superseded branch.
- [x] Keep the existing profile schema, save/load service, legacy aliases and localStorage keys; no destructive profile migration is part of this work.
- [x] Replace the Channel Context Intake scaffold page with a compatibility landing page; retain the registered route and legacy hook/API until reachability is proven.
- [x] Replace the Evidence Quality Validation stub path with a read-only projection of EvidenceIntelligenceResolver / BrainEvidenceQuality.
- [x] Add channel-scoped evidence validation to ChannelContextGraphBuilder and connect its read-only projection to Brain Controls using the existing creator-answer evidence producer.
- [x] Keep creator answers, analytics evidence, preferences, style, outcomes and execution traces semantically separate.
- [ ] Regenerate and validate `governance/convergence/capability-evidence-map.json` from verified source and route evidence.
- [ ] Run the focused Brain/context/capability tests listed in the implementation plan on the current default head.
- [ ] Run `npm run typecheck` and `npm run build` on the current default head; record exact commit SHA and results.
- [ ] Browser-check Brain Controls context map, channel switching, unscoped/legacy profile behavior, Channel Context Intake landing page and Evidence Quality Validation.
- [ ] Verify connected-channel evidence scope and explicit mismatch/empty-data behavior; missing analytics must not be represented as zero.

## Fast follow-ups — finish the foundation

- [ ] Complete repository-wide route/import/feature-flag/deep-link reachability audit for Channel Context Intake and other quarantined scaffolds.
- [ ] Confirm every supplied context-graph evidence record has the active channel ID, creator-confirmed owner, stable record ID and exact canonical sourceRef.
- [ ] Prove evidence parity across prompt-selected records, quality-graded records and turn-snapshot records using ordered IDs and content fingerprints.
- [ ] Reconcile the acceptance checklist and consolidation register with the actual source/CI/browser state; never mark a source edit as verified without a test or runtime result.
- [ ] Triage pre-existing red CI suites separately from Brain regressions; preserve failing evidence rather than waiving unrelated gates.
- [ ] Retire duplicate or dead scaffold code only after zero-reachability, migration, rollback and compatibility proof; use a separate deletion change.

## Next batches

### Batch 5 — canonical creator-profile persistence and synchronization

- [x] Reuse the existing authenticated Brain intelligence endpoint/store; no second database, profile registry or auth system.
- [x] B5.1: pass the active connected channel ID through Settings and the canonical profile editor; reload the editor when the active channel changes (PR #135).
- [x] B5.2: add the dedicated user+channel creator-profile aggregate, revision checks, serialized first writes and explicit non-durable fallback (PR #136).
- [x] Initial B5.3 profile GET/PUT persistence branches and focused store tests (PR #136).
- [x] B5.3 hardening: schema-versioned request/response envelope, reject spoofed user identity and mismatched channels, return latest profile on 409 (merged PR #147; runtime verification remains open).
- [x] B5.4 implementation: channel-keyed queue, stable mutation IDs, server hydration, exact acknowledgement, offline preservation, 401/403 handling, explicit conflict resolution and in-flight edit protection (merged PR #150; integration verification remains open).
- [x] B5.5 implementation: Settings server hydration, local-first edit queue, honest sync states, explicit Settings conflict choices, retry and stale-channel response guard; onboarding debounced sync only for a stable connected channel ID. Differing profiles require explicit resolution; client timestamps never select the winner (merged PR #152; browser verification remains open).
- [ ] B5.6: idempotent verified-channel migration, PostgreSQL restart proof, cross-channel isolation and browser verification. Do not migrate unscoped/global records.
- [ ] B5.7: update acceptance, capability evidence and cleanup registers only after implementation evidence exists.
- [ ] Preserve existing localStorage keys and legacy profile data until a separately reviewed migration proves safe; never overwrite creator corrections silently.

### Batch 6 — governed learning

- [ ] Trace the lifecycle from creator correction/preference through evidence classification, recommendation, action, publication, measured outcome and evaluation.
- [ ] Keep user-provided statements distinct from observed analytics and derived interpretation.
- [ ] Require explicit review/promotion through the existing knowledge owner before changing durable confirmed facts.
- [ ] Preserve outcome comparability, attribution ancestry, confidence and insufficient-data states.
- [ ] Add end-to-end tests proving that preference is not permission and creator selection is not measured success.

## Merge and completion rule

A checkbox may be marked complete only when its evidence is linked or recorded in the relevant implementation/acceptance document. Documentation-only completion does not certify runtime behavior. Preserve the current default-branch onboarding contract and all legacy data until a separately reviewed migration proves safe.



## Batch 5 merge-state correction — 2026-12-16

- PR #147 is merged and contains B5.3 API hardening.
- PR #150 is merged and contains B5.4 client synchronization.
- PR #152 is merged and contains B5.5 Settings/onboarding integration. PR #151 was created but closed unmerged after rebasing; #152 is its merged successor.
- PR #154 merged the timer-ref and resolver type fixes. Its release-gate run still reported a deferred-response fixture TS2345; PR #156 merged the explicit `Response` cast; its merged-commit release-gate run still fails in unrelated/earlier gates before the Brain focused tests execute.
- The merge is implementation progress, not runtime certification. The aggregate focused-contract job stopped on a Studio assertion before running the Brain focused suite.
- B5.6 remains the next implementation batch. Keep local profile keys and values intact until a verified-channel migration and rollback plan are tested.


## Batch 5 PR lineage and CI correction — 2026-12-16

Authoritative sequence: PR #147 (B5.3) → PR #150 (B5.4) → PR #152 (B5.5). PR #151 is closed unmerged, not nonexistent. PR #154 is merged but its workflow remains red; PR #156 merged the remaining TypeScript fixture correction, but its release-gate run remains red. B5.6 stays open until local migration, PostgreSQL restart durability, cross-channel/account isolation, authenticated API round-trip and browser/offline/conflict tests are proven.


## Batch 5.6 first slice — store contract regression coverage

- [ ] Verify the new in-memory creator-profile isolation/revision/validation tests pass in `npm run test:production-stack`.
- [ ] Add DATABASE_URL-gated PostgreSQL integration tests proving process-restart durability and authenticated account/channel isolation.
- [ ] Add authenticated API integration tests for 401/403/GET/PUT/409 and exact mutation acknowledgement.
- [ ] Add browser tests for channel switching, offline retry, in-flight edits and conflict resolution.
- [ ] Design and verify an idempotent migration limited to exact stable connected-channel keys; retain original local data and rollback path.
