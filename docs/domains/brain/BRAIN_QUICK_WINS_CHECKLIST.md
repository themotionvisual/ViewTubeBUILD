# Brain Quick-Wins Checklist

**Status:** ACTIVE EXECUTION CHECKLIST · 2026-12-14  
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

### Batch 5 — persistence and synchronization

- [ ] Map current localStorage owners, keys, schemas, account/channel scoping and all read/write callers for creator context, controls, style, outcomes and traces.
- [ ] Identify the existing authenticated server/API owner for each concept before proposing storage changes.
- [ ] Specify versioning, conflict resolution, multi-device sync, offline/cache behavior, export/deletion, auditability and rollback.
- [ ] Add migration/parity tests before any write-path cutover; preserve current saved creator data.
- [ ] Do not create a second database, profile store or generic Brain memory store.

### Batch 6 — governed learning

- [ ] Trace the lifecycle from creator correction/preference through evidence classification, recommendation, action, publication, measured outcome and evaluation.
- [ ] Keep user-provided statements distinct from observed analytics and derived interpretation.
- [ ] Require explicit review/promotion through the existing knowledge owner before changing durable confirmed facts.
- [ ] Preserve outcome comparability, attribution ancestry, confidence and insufficient-data states.
- [ ] Add end-to-end tests proving that preference is not permission and creator selection is not measured success.

## Merge and completion rule

A checkbox may be marked complete only when its evidence is linked or recorded in the relevant implementation/acceptance document. Documentation-only completion does not certify runtime behavior. Preserve the current default-branch onboarding contract and all legacy data until a separately reviewed migration proves safe.

