# Evidence Deduplication Decisions (Phase 3)

**Branch:** feat/evidence-system-unification · **Date:** 2026-12-19 · **Policy:** delete nothing without a failing-import proof.

## Decisions

| Target | Decision | Rationale |
|---|---|---|
| `BrainAnalyticsEvidence.ts` (unreachable per 05_unreachable_module_decisions.csv) | WIRE, do not delete | It is the analytics evidence producer the unification needs; wiring is tracked in the registry as EV-01 anchors. |
| Outcome-loop modules (VT-007..011 chain) | KEEP + treat as EV-08 producers | `postPublicationOutcomePipeline` + `outcomePipelineScheduler` now run post-sync; they feed `AlgorithmEvaluationEngine` (outcome evidence). |
| `BrainAnswerQuality.ts` | KEEP as golden-QA harness | Per Brain status report; CI `brain_quality_loop` already runs it. |
| Dead handoff-inbox / `resolveActiveBrainProject` copies | RETIRE on evidence | Requires reachability audit output showing zero imports; not executed in this branch (no failing-import proof yet). Registry test (`anchors-exist` + `audit:reach`) is the gate that will justify it. |
| `creatorCtrScoring.ts` / `performancePredictor.ts` | REGISTER as derived (DV-01, DV-02) | Explicit `derivedFrom: [EV-01]` lineage prevents them becoming parallel evidence systems. |
| Root untracked Studio/Brain copies | OUT OF SCOPE | Tracked separately by the Brain status report; no evidence-layer imports. |

## Rule going forward

A module may be deleted only in the commit whose test run shows the registry/reachability audit passing without it. Everything else is registered, wired, or explicitly marked declared (EV-03..EV-11 owners without producers yet).
