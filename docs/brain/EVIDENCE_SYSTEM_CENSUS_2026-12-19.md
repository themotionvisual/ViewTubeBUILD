# Evidence System Census — 2026-12-19

**Branch of record:** `feat/evidence-system-unification` (cut from default `fix/studio-controls-regression-recovery-2026-10-31` at `dab0921`)
**Phase:** 0 — Audit & Census (complete)
**Method:** static source read + repo-wide grep; reconciled against `EVIDENCE_UNIFICATION_PLAN.md`, `EVIDENCE_SOURCES_REGISTRY.md` (DRAFT, built at `4a28b31`), `EVIDENCE_SOURCE_INDEX_AND_COMPLETION_PLAN.md`.

## Reconciliation with existing plans

- `EVIDENCE_UNIFICATION_PLAN.md` (Steps 1–6) — its §9 follow-on states the canonical ten-state epistemic vocabulary **is implemented** (`EvidenceRecord.ts` owns KNOWN…CONFLICTING; contract/quality modules alias it). The prompt≡grade≡record parity seam is implemented in `BrainContextBroker` (`parity=verified|Mismatch` fingerprint comparison, verified in source this session).
- `EVIDENCE_SOURCES_REGISTRY.md` — DRAFT projection listing EV-01..EV-32 + UI-01..06. EV-01 (VT-SYNC analytics, 34 datasets) and EV-02 (creator answers) are **Live producers**; EV-03..EV-11 are **declared owners with no confirmed producer**; EV-20..EV-32 are evidence-adjacent layers (quality, derived signals, knowledge, integrity, lineage, provenance).
- Gap this branch closes: the registry doc is prose-only and can drift; there is no machine-readable registry, no CI assertion that producers stay registered, and no generated flow documentation.

## Producer census (verified anchors this session)

| Source | Owner | Anchors | Status |
|---|---|---|---|
| EV-01 VT-SYNC analytics | analytics-canon | `src/services/analytics-canon/{vtSyncAdapter,intelligenceEvidence,currentEvidence}.ts`, `src/services/brain/EvidenceRecord.ts`, `EvidenceIntelligenceResolver.ts` | Live |
| EV-02 Creator answers | creator-confirmed | `src/services/brain/CreatorAnswerEvidence.ts`, `src/context/channelContextQuestions.ts`, `src/services/aiBrainContext.ts` | Live |
| EV-03..EV-11 comments/transcript/vault/project/publishing/outcomes/experiment/research/youtube-read | declared owners | `AudienceEvidenceCollector.ts`, `BrainVaultAdapter.ts`, `BrainProjectContext.ts`, `PublishTransaction.ts`, `BrainOutcomeLedger.ts`, `NicheKnowledge.ts` | Declared; producers projected per owner |
| EV-20..EV-32 derived / integrity layers | — | `BrainEvidenceQuality.ts`, `PromptEvidenceIntegrity.ts`, `EvidenceLineageDiagnostics.ts`, `BrainRuntimeSnapshot.ts`, `aiBrainConversationStore.ts`, `evidenceLink.ts` | Live-adjacent (quality, not source) |
| DV-01 CTR title scoring (derived) | analytics-canon (derivedFrom EV-01) | `src/services/creatorCtrScoring.ts` | New — registered as derived evidence |
| DV-02 Performance prediction (derived) | analytics-canon (derivedFrom EV-01) | `src/services/performancePredictor.ts` | New — registered as derived evidence |
| PG-01 Evidence parity guard | — | `src/services/brain/BrainEvidenceParityGuard.ts` (this branch) | New — classifies prompt≡grade parity |

## Consumer map (verified)

`BrainContextBroker` (render + parity fingerprint) → `BrainEvidenceQuality` (grade) → `aiBrainConversationStore` (per-turn metadata `evidenceRecords`, `promptEvidenceRecordIds`, `evidenceRecordQuality`) → UI: `BrainEvidenceDrawer`, `BrainTurnEvidenceRibbon`, `EvidencePreflightPanel`, `features/capabilities/evidence-connected-brain`, `features/capabilities/evidence-quality-validation`.

## Deduplication decisions (Phase 3 inputs)

Per `05_unreachable_module_decisions.csv` and this session's grep: wire (not delete) `BrainAnalyticsEvidence`; keep `BrainAnswerQuality` as golden-QA harness; retire only runtime-verified duplicates — none deleted in this branch without a failing-import test first. `creatorCtrScoring`/`performancePredictor` are registered as **derived** so they cannot become parallel systems.

## Retirement / no-op decisions

- No files deleted in Phase 0–5; deletions require the CI registry test to confirm zero imports first (executed in Phase 5 harness as `registry:anchors-exist` + reachability audit reuse).
