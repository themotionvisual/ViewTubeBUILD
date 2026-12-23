# Phase 1 — Turn evidence receipt

## On branch `feat/brain-p1-evidence-receipt-clean-2026-12-23`

Already committed:
- `src/services/brain/BrainTurnEvidenceReceipt.ts`
- `src/services/brain/BrainTurnEvidenceReceipt.test.ts`

## Apply the remaining wiring (one command)

From repo root on this branch (or any branch based on the same default tip):

```bash
git apply docs/brain/patches/phase1-turn-evidence-receipt.patch
```

That adds:
1. **BrainOrchestrator.ts** (+4 lines) — persist `evidenceSourceReads`, `evidenceAssessment`, `evidenceQuestionPlan`, `researchEvidenceRecords` on turn metadata
2. **BrainTurnEvidenceRibbon.tsx** — blocked state, assessment, source reads, gap questions
3. **AIBrainCommandInterface.tsx** — map receipt fields into the ribbon

## Do not merge

- `feat/brain-p1-turn-evidence-receipt-ui` — corrupted orchestrator stub; abandon

## Verify

```bash
npx vitest run src/services/brain/BrainTurnEvidenceReceipt.test.ts
```
