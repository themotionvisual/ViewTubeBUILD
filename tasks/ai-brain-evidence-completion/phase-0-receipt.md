# Phase 0 Receipt - Reconcile and Baseline

**Date:** 2026-12-16
**Plan:** tasks/ai-brain-evidence-completion/plan.md
**Method:** GitHub file reads and code search only. Nothing was executed (no tests, typecheck, lint or build).
**Status:** 0.1 PARTIAL, 0.2 NOT RUN, 0.3 DONE (static). Phase 0 is not closed until 0.1 and 0.2 are finished locally.

## Branch finding (decide before any PR)

- Repository default branch: fix/studio-controls-regression-recovery-2026-10-31, head 4a28b31 (PR #169 merged 2026-12-16).
- main head: 1d3a979 (PR #138 merged 2026-12-14).
- CLAUDE.md says main is production and PRs go into main only. The evidence work described in the Brain docs lives on the default branch, not main.
- On main, src/services/brain/EvidenceRecord.ts has the old five-state vocabulary (observed, derived, creator_confirmed, stale, missing), no explicit missing records, no prompt-selection helpers, and observedAt set from capturedAt. ChannelContextGraphBuilder.ts and the evidence-quality-validation adapter are not present on main.
- This docs branch was cut from the default branch (4a28b31). A PR to main would carry every commit the default branch has that main lacks. Choose the PR base deliberately: default branch (matches the code these docs describe) or main (matches CLAUDE.md, but the docs would describe code main does not have).

## 0.1 Safety refs

| Ref | Result |
|---|---|
| snapshot/pre-evidence-completion-HEAD-2026-12-16 | CREATED at main head 1d3a979 |
| Snapshot of default branch head 4a28b31 | Not created. This docs branch currently points at 4a28b31 plus one docs commit. Create snapshot/pre-evidence-completion-default-2026-12-16 if wanted. |
| Tag pre-evidence-completion-2026-12-16 | NOT CREATED. No tag-creation tool is available. Run locally. |
| refs/snapshots/local-edits-2026-12-16 | NOT CREATED. Local-only; run locally. |

Local commands:

```bash
git fetch origin
git tag pre-evidence-completion-2026-12-16 origin/main && git push origin pre-evidence-completion-2026-12-16
git tag pre-evidence-completion-default-2026-12-16 origin/fix/studio-controls-regression-recovery-2026-10-31 && git push origin pre-evidence-completion-default-2026-12-16
SNAP=$(git stash create "pre-evidence-completion local edits 2026-12-16")
[ -n "$SNAP" ] && git update-ref refs/snapshots/local-edits-2026-12-16 "$SNAP"
```

## 0.2 Baselines

NOT RUN. No execution environment with the repo was available. Record these locally and paste results here:

```bash
npm ci
npm run lint:runtime 2>&1 | tail -n 5          # CLAUDE.md reported about 1,800 errors on 2026-08-23; re-measure
npx tsc -p tsconfig.app.json --noEmit
npx vitest run src/services/brain src/services/analytics-canon src/features/capabilities src/services/asset-engine/EvidenceLineageDiagnostics
npm run build
```

Focused tests that exist on the default branch (by file listing): BrainEvidenceContract.test.ts, EvidenceRecord.prompt-rendering.test.ts, PromptEvidenceIntegrity.test.ts, BrainContextBroker.evidence.test.ts, BrainContextResolution.test.ts, CreatorAnswerEvidence.scope.test.ts, CreatorAnswerEvidenceEligibility.test.ts, OpportunityEvidenceAdapter.test.ts, plus __tests__/CreatorAnswerEvidence.test.ts and BrainContextBrokerCreatorContext.test.ts. Per the audit doc: EvidenceIntelligenceResolver.test.ts, EvidencePreflightPanel.test.ts, evidenceLink.test.ts, EvidenceLineageDiagnostics.test.ts.

| Baseline | Value |
|---|---|
| Lint errors | NOT MEASURED |
| Typecheck | NOT RUN |
| Focused tests | NOT RUN |
| Build | NOT RUN |

## 0.3 Reconciliation register

States: CONFIRMED (seen in code), RESOLVED (earlier gap now fixed), UNVERIFIED (docs only), NOT CHECKED, DIFFERS (default branch and main disagree).

| # | Item | Default branch (4a28b31) | main (1d3a979) | Evidence |
|---|---|---|---|---|
| 1 | Prompt = graded = recorded | CONFIRMED in code: selectEvidenceRecordsForPrompt, getEvidenceRecordsActuallyRendered; equivalence behavior UNRUN | Missing | EvidenceRecord.ts |
| 2 | Ten-state vocabulary | CONFIRMED (EVIDENCE_EPISTEMIC_STATES) | DIFFERS: five lowercase states | EvidenceRecord.ts on both |
| 3 | Missing metrics recorded | CONFIRMED (:missing records, absence is not zero) | DIFFERS: not emitted | projectCanonicalEvidenceRecords on both |
| 4 | observedAt | null by design | DIFFERS: capturedAt | same |
| 5 | Producers beyond analytics-canon | CORRECTED: creator-confirmed is live via buildCreatorAnswerEvidenceRecords (CreatorAnswerEvidence.ts); tests assert one record per channel-context question, owner creator-confirmed, state USER_PROVIDED | Not checked | CreatorAnswerEvidence.ts, CreatorAnswerEvidence.test.ts, aiBrainCreatorIntelligenceRebuild.test.ts |
| 6 | evidence-quality-validation scaffold | RESOLVED: real read-only adapter over resolveEvidenceIntelligence | File absent | EvidenceQualityValidationApi.ts |
| 7 | channel-context-intake scaffold | NOT CHECKED | NOT CHECKED | audit says scaffold |
| 8 | Context graph evidenceIds | RESOLVED: ids attach for creator-confirmed records with exact channel and sourceRef; graph stays context-only without an expected channel id; wired into Brain Controls per BRAIN_FOUNDATION_ACCEPTANCE | File absent | ChannelContextGraphBuilder.ts |
| 9 | localStorage persistence of context, controls, style, ledger, trace | UNVERIFIED (docs) | NOT CHECKED | EVIDENCE_AND_CONTEXT.md |
| 10 | capability-evidence-map.json freshness | NOT CHECKED (audit says 2026-10-15) | NOT CHECKED | |
| 11 | Reachability, gemini.ts direct imports | NOT RE-RUN (Dec 3 figures) | NOT RE-RUN | |
| 12 | Branch divergence | NEW: default branch is ahead of main | - | list_commits, search_repositories |

Counts: 2 live producers (analytics-canon, creator-confirmed); 9 declared owners without a producer.

## 0.4 Phase 1 adjustments

- Step 1.1 stays: run the equivalence and prompt-integrity tests on the default branch; on main the seam is absent, so the branch decision comes first.
- Step 1.2 Producer A (creator-confirmed) is already built. Change it to: confirm coverage and cite it in the registry. New producers are project and outcomes.
- The graph evidenceIds work is done; remove it from Phase 1 acceptance.
- Add a Phase 1 step 1.0: decide and record the integration base (default branch versus main) and, if needed, plan the default-to-main promotion as its own PR stack.

## Exit status

- 0.1: partial (snapshot branch created; tags and local refs outstanding).
- 0.2: outstanding (run locally).
- 0.3: complete as a static read; items 7, 9, 10, 11 still need checks.
