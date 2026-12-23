# Brain Foundation Cleanup Plan

**Status:** Active; destructive removals gated  
**Updated:** 2026-12-14  
**Actual default branch:** `fix/studio-controls-regression-recovery-2026-10-31`

## Goal

Consolidate overlapping Brain onboarding, context and evidence workflows around existing canonical owners. Reduce duplicate implementations without deleting active routes, creator data or compatibility contracts prematurely.

## Ownership map

| Domain | Canonical owner | Do not duplicate |
|---|---|---|
| Full creator/channel profile | ChannelContextProfile and existing profile persistence | Another creator profile store |
| Guided onboarding | Existing channelContextQuestions registry and Brain wizard projection | Another onboarding question array |
| Creator answers as evidence | CreatorAnswerEvidence | An inferred/observed analytics record |
| Context assembly | BrainContextBroker / CreatorContextResolver | Another context broker |
| Analytics truth | analytics-canon / VT-SYNC | Surface-local metrics or quality truth |
| Evidence resolution | EvidenceIntelligenceResolver | A second evidence resolver |
| Evidence quality | BrainEvidenceQuality | UI-local scoring formula |
| Context graph | ChannelContextGraphBuilder | Fabricated evidence IDs |
| Evidence lineage | Canonical evidence lineage services | A merged context/evidence graph |
| User controls | BrainUserControls | Authorization inferred from preferences |
| Style | StyleProfile | Style fields duplicated into unrelated profile stores |
| Outcomes | BrainOutcomeLedger and canonical outcome owners | Treating user selection as measured success |
| Traces | BrainTrace | Treating execution traces as outcome evidence |

## Quick cleanup sequence

1. **Keep the existing default-branch onboarding contract.** It currently documents 30 full-profile questions and a 20-question guided first-run projection. Audit duplicate question definitions and consumer reachability before further consolidation.
2. **Retire duplicate UI calls, not registered capabilities.** Channel Context Intake's page no longer invokes the scaffold endpoint; retain route metadata and source files until all links and callers are checked.
3. **Replace fake evidence adapters with read-only canonical projections.** Evidence Quality Validation now reads through EvidenceIntelligenceResolver and BrainEvidenceQuality.
4. **Unify evidence provenance.** Use canonical record IDs, sourceRef, channel scope, freshness and snapshot identity; do not create synthetic IDs.
5. **Connect graph evidence only from verified producers.** Caller must provide exact sourceRefs and active-channel scoped CreatorAnswerEvidence.
6. **Verify prompt/evaluation/snapshot parity.** Ensure the evidence used to generate a response is the evidence graded and retained for the turn.
7. **Regenerate the capability-evidence map.** Only after route, caller, tests and CI references are verified against current default.
8. **Audit storage ownership.** Keep current persistence while designing a migration to existing authenticated server ownership; do not create another store.
9. **Remove dead compatibility code only after proof.** Require zero runtime callers, migration proof, rollback path and a separate deletion PR.

## Quarantine criteria

A file or capability may be quarantined only after recording:
- its current owner and purpose;
- all static/dynamic imports, route references, feature flags and external deep links;
- stored data or schema dependencies;
- canonical replacement and parity tests;
- rollback and recovery plan;
- owner approval and target removal release.

A registered route is not dead code merely because its API is a scaffold. A file with no static import is not proven unreachable until dynamic imports, generated manifests and runtime entry points are checked.

## Prohibited cleanup shortcuts

- Do not delete old profile keys or optional fields.
- Do not collapse creator context, style, controls, evidence, outcomes and traces into one record type.
- Do not convert USER_PROVIDED statements into OBSERVED facts.
- Do not treat missing analytics as zero.
- Do not allow user preferences to grant permissions.
- Do not delete routes or registry metadata as part of adapter replacement.
- Do not mark a capability map complete from documentation alone.

## Definition of done

A consolidation is complete only when one canonical owner exists, all active consumers use it, migration is reversible, tests prove parity, CI passes, documentation matches code and the retired path has zero reachability.
