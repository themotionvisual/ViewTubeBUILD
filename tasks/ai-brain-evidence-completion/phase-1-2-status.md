# Phase 1-2 Status, Test Checklist and Phase 2 Spec

**Date:** 2026-12-16
**Branch:** feature/project-evidence-producer (from the default branch)
**Status:** Phase 1 step 1.2 (project producer) written, NOT RUN. Everything else in Phases 1 and 2 is specified, not built.

## What this branch contains

- src/services/brain/ProjectEvidence.ts: buildProjectEvidenceRecords. Projects title, topic, format, planned publish date and target audience of the active project into EvidenceRecords (owner project, state USER_PROVIDED, freshness unknown, observedAt null). Fails closed on missing project, missing channel or channel mismatch. Empty fields are skipped.
- src/services/brain/__tests__/ProjectEvidence.test.ts: five tests.
- Not yet wired into BrainOrchestrator or the context broker. It is an additive, unused producer until step 1.2b.

## Phase 1 progress

| Step | State |
|---|---|
| 1.0 Integration base | Decided: default branch (PR #171 targets it) |
| 1.1 Verify unification test | Not done; needs local test run |
| 1.2 Producers | creator-confirmed already existed; project producer written (unrun); outcomes producer not started |
| 1.2b Wire project producer into the turn | Not done. Add its records where creator-answer records are merged into the evidence pack, only when the active project resolves via buildAlgorithmProjectContext. |
| 1.3 Evidence trace explorer | Not started (UI) |
| 1.4 Evidence pinning | Not started (UI + project storage) |
| 1.5 Claim linking (unit/scale/timeframe) | Not started |
| 1.6 Governance close-out | Registry row EV-06 to update when wired |

## Phase 2 spec - Channel knowledge and context

Nothing below is built. Each step needs runtime verification before merge.

| Step | Idea | Anchors | Acceptance |
|---|---|---|---|
| 2.1 Editable Channel Knowledge page | 9 | ChannelKnowledgeProjection.ts, BrainMemoryClaims.ts, BrainControlsPage.tsx | List claims with class, lifecycle, confidence, evidence refs; confirm, edit, retire; edits never silently overwrite; review is not promotion |
| 2.2 Why-does-the-Brain-think-this | 12 | evidence pack ids, ChannelKnowledgeProjection.ts | From an answer, open the knowledge entry and its evidence |
| 2.3 Style DNA | 13 | StyleProfile.ts, styleMetrics.ts | Proposed from top videos, creator confirms; provenance and extraction version recorded; creator edits never overwritten |
| 2.4 Rejected-directions memory | 14 | BrainRecommendationDecisionLedger.ts, project context | Rejected suggestions stored per project and excluded from later suggestions |
| 2.5 Knowledge export/import and permissions | 15 | BrainUserControls.ts | Per-entry privacy and AI-use flags; export and import round trip |
| 2.6 Working-context bar with lock | 16 | BrainSurfaceContext.ts, CreatorContextResolver.ts | Shows channel, project, video, window; lock prevents silent scope change |
| 2.7 Brain trace viewer UI | 23 | BrainTrace.ts, per-turn metadata | Shows context included and omitted, model, evidence |
| 2.8 Onboarding bootstrap and completeness | 49 | OnboardingBootstrap.ts, profileCoverage.ts, ChannelContextScoring.ts | Completeness score matches required fields; missing answers prompt useful questions |

## Manual test checklist

See the conversation for the full checklist. Core checks for this branch: run the ProjectEvidence tests, typecheck, and confirm nothing else changed behavior (the producer is unused).
