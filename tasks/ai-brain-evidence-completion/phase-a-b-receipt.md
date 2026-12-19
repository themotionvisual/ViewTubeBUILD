# Phase A and B receipt (2026-12-18)

**Status:** PARTIAL. New files only; no existing file was edited. Nothing here has been run: no vitest, typecheck, lint, build or CI result exists yet.
**Plan:** tasks/ai-brain-evidence-completion/plan.md; docs/brain/EVIDENCE_SOURCES_REGISTRY.md

## Phase A added

- `src/services/brain/EvidenceProducerRegistry.ts`: a coverage decision for every EvidenceOwner (a Record type, so a new owner fails to compile without one), adapters for analytics-canon and project evidence, deterministic merge (first id wins, stable owner order), `collectProducerEvidence`, `summarizeEvidenceCoverage`, `checkRequiredEvidenceOwners`.
- `scripts/audit/evidence-registry-governance.mjs` and its node test: every owner has a decision, unique registry ids, live and adapter-ready owners have a producer file and test, registry rows exist and name the right owner. Unresolved doc anchors are warnings.
- `.github/workflows/evidence-registry-governance.yml`: runs the audit on relevant PRs. It calls node directly; package.json is not edited.

## Phase B added

- `src/services/brain/PromptEvidenceReadiness.ts`: declares which evidence owners a registered prompt id requires (metadata only, no prompt text), evaluates readiness (unconstrained, ready, degraded, blocked), produces a plain-language gap statement, and builds a per-turn provenance record (prompt id and version, evidence the model saw, evidence omitted, missing and degraded owners).
- `src/services/brain/KnowledgeReviewActions.ts`: validates confirm, edit and retire requests against the review entry, channel scope and statement rules. Returns requests only; it writes nothing and promotes nothing.
- `src/services/brain/EvidenceLabelMap.ts`: readable labels for evidence ids, for `explainKnowledgeEntry`.
- A vitest file for each module under `src/services/brain/__tests__/`.

## Not done

- A0: green CI baseline, safety refs and lint, typecheck and test baselines (need a local run).
- A1: wiring `collectProducerEvidence` into BrainContextBroker and BrainOrchestrator; context-graph evidenceIds.
- A2: producers for outcomes, publishing, vault, experiment, comments, transcript, research; the youtube-read decision.
- A3: observedAt decision, unit, scale and timeframe-aware claim linking, conflict detector, lineage expansion; regenerating capability-evidence-map.json.
- B1.1 to B1.2: no production prompt is registered with a requirement yet, and BrainOrchestrator does not call `buildPromptTurnProvenance` or persist it in turn metadata.
- B1.4 to B1.7: routing the direct gemini.ts importers through the model gateway; Prompt Library handoff.
- B2: the Channel Knowledge page in BrainControlsPage, the edit, retire and confirm handlers that consume `KnowledgeActionRequest`, intake consolidation, Style DNA, trace viewer, working-context bar UI, onboarding completeness UI, effective-access receipts.
- Registry doc rows for EV-06 still say no confirmed producer; update them when the adapter is wired.

## Verify

```
npx vitest run src/services/brain/__tests__/EvidenceProducerRegistry.test.ts src/services/brain/__tests__/PromptEvidenceReadiness.test.ts src/services/brain/__tests__/KnowledgeReviewActions.test.ts src/services/brain/__tests__/EvidenceLabelMap.test.ts
node --test scripts/audit/evidence-registry-governance.test.mjs
node scripts/audit/evidence-registry-governance.mjs
npm run typecheck
```

## Rollback

Revert the PR. All files are new; no existing store, caller or behavior changes.
