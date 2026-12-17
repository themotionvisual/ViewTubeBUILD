# Phase 2 Status and Phase 3 Plan

**Date:** 2026-12-16
**Branch:** feature/channel-knowledge-review (from the default branch)
**Method:** written from source reads; nothing here has been run.

## Phase 2 status

Phase 2 is NOT finished. Only the data layer for steps 2.1 and 2.2 is written (unrun). UI, storage, actions and the other steps are not built.

| Step | Idea | State |
|---|---|---|
| 2.1 Editable Channel Knowledge page | 9 | Data layer written: ChannelKnowledgeReview.ts builds sections, allowed actions and caveats from ChannelKnowledgeProjection. Missing: page in BrainControlsPage, wiring to listActiveBrainMemoryClaims, confirm/edit/retire handlers. |
| 2.2 Why does the Brain think this | 12 | explainKnowledgeEntry written. Missing: UI entry point from an answer; mapping evidence ids to labels from the evidence pack. |
| 2.3 Style DNA | 13 | Not started. Anchors: StyleProfile.ts, styleMetrics.ts. |
| 2.4 Rejected-directions memory | 14 | Not started. Anchors: BrainRecommendationDecisionLedger.ts. |
| 2.5 Knowledge export/import and permissions | 15 | Not started. Anchors: BrainUserControls.ts. |
| 2.6 Working-context bar with lock | 16 | Not started. Anchors: BrainSurfaceContext.ts, CreatorContextResolver.ts. |
| 2.7 Brain trace viewer UI | 23 | Not started. Anchor: BrainTrace.ts. |
| 2.8 Onboarding bootstrap and completeness | 49 | Not started. Anchors: OnboardingBootstrap.ts, profileCoverage.ts, ChannelContextScoring.ts. |

### Design rules kept in 2.1/2.2

- Actions are requests, not promotion. Edit creates a superseding claim; retire uses undoBrainMemoryClaim; confirm asks for review. Existing promoteBrainClaim and reflectBrainOutcome rules still decide.
- Hypotheses and learning candidates never become validated knowledge through this page.
- Unresolved evidence ids stay visible.

### To finish 2.1 (next PR)

1. Load claims with listActiveBrainMemoryClaims, the latest knowledge model and learning candidates; build the projection with buildChannelKnowledgeProjection.
2. Add a Knowledge section to BrainControlsPage using the shared Studio controls; render sections from groupKnowledgeReviewEntries.
3. Edit: write a new claim that supersedes the old one, preserving history.
4. Retire: call undoBrainMemoryClaim.
5. Run rebuildAffectedToolContextPacks after changes.
6. Runtime test at desktop and phone width.

## Phase 3 plan - Workflow continuity

**Ideas:** 24 Performance decomposition (IDEA-AN-002), 31 Project Memory (IDEA-PROJ-005), 32 Project Intelligence Panel (IDEA-PROJ-007), 33 Dependency and blocker graph (IDEA-PROJ-004), 35 Campaign and series grouping (IDEA-PROJ-008).

**Rules:** reuse Project/ContentBuild identity, analytics-canon and EvidenceRecord; no new stores; Project Memory uses governed context, not a memory silo; decomposition must not imply causality.

### Entry criteria

- Phase 1 complete: producers for project and outcomes wired, trace explorer shipped.
- Phase 2 steps 2.1 and 2.6 shipped, so the working context is explicit.
- Baselines from Phase 0.2 recorded.

### Steps

| Step | Work | Anchors | Acceptance |
|---|---|---|---|
| 3.0 Reconcile | Check IDEA-PROJ-004/005/007/008 and IDEA-AN-002 against capabilities.json, Task Index and open PRs; classify each | PRODUCT_ARCHITECTURE.md, capabilities.json | Register filled; duplicates merged |
| 3.1 Project Memory | Project-scoped record of decisions, rejected directions, research and style choices, built from existing decision ledgers and Phase 2.4 | BrainRecommendationDecisionLedger.ts, BrainProjectContext.ts, ContentBuild events | Decisions persist per project; each entry names its source; no new store |
| 3.2 Dependency and blocker graph | Projection of task, asset, decision and approval dependencies; each blocker lists what it blocks | Project readiness code, Task/ContentBuild identity | A blocker shows its downstream items; cycles reported, not hidden |
| 3.3 Project Intelligence Panel | Recommendations from comparable past videos and their outcomes, with evidence ids and comparability level | EvidenceRecord, compareEvidenceRecords, outcomes producer | Every recommendation links to evidence; non-comparable pairs excluded |
| 3.4 Performance decomposition | Break a change into measurable contributors (impressions, CTR, retention, traffic, format) without causal claims | analytics-canon, metricComparability.ts | Contributors sum or reconcile where the metrics allow; missing data stated |
| 3.5 Campaign and series grouping | Group related Projects into series without changing Project identity | Projects/ContentBuild authority | A project belongs to zero or more groups; deleting a group leaves projects intact |
| 3.6 Certification | Runtime and mobile checks, registry and guide updates | Verification doc | All acceptance checks walked through by hand |

### Order

3.0 -> 3.1 -> 3.2 -> 3.3 -> 3.4 -> 3.5 -> 3.6. Steps 3.3 and 3.4 depend on the outcomes producer from Phase 1.

### Risks

- Decomposition misread as causation: label contributors as measured associations.
- Project Memory becoming a second memory store: it must project from existing ledgers.
- Large shared files: keep PRs narrow.
