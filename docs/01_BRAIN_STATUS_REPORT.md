# ViewTube Brain — Status Report (static analysis, 2026-12-03)

Source: zip snapshot `Viewtube-fix-studio-controls-regression-recovery-2026-10-31` (no .git, no node_modules). Nothing was executed: test, typecheck, build and `audit:reach` results are UNKNOWN. Verify every finding on the real branch.

## What is built
- A real runtime layer: `services/brain/runtime/` (BrainRuntime, BrainModelGateway, BrainJsonTask). Eight production files import BrainRuntime, including AIBrainCommandInterface, SidebarChatbot, BrainHubWidget and script-architect.
- 123 non-test Brain modules: 83 live and tested, 25 live with no test importer, 6 test-only, 9 with no importer at all.
- Evidence: EvidenceRecord, BrainContextBroker and PromptEvidenceIntegrity exist. BrainContextBroker already compares the fingerprint of evidence rendered into the prompt with the evidence graded for quality ("parity=verified" or "MISMATCH"), and BrainRuntimeSnapshot stores full evidence records. The 2026-10-23 register says prompt, graded and snapshot evidence diverge; that may be outdated, so verify before rebuilding.

## What is not finished
- 35 non-test files still import gemini.ts directly, including BrainOrchestrator, BrainModelGateway and assetModelRunner inside the Brain. gemini.ts is 5,116 lines with 73 exports; 34 have no outside reference.
- Publish-to-learning: outcome writers VT-007 to VT-011 are NOT_STARTED. Server-authoritative publish snapshot persistence is open. Task ledger (50): 4 done, 4 verifying, 15 in progress, 24 not started, 3 ready.
- The 2026-10-23 register lists typecheck, test:focused and test:confirmed-library-layout failures and merged PRs with no browser, mobile or accessibility verification.

## Parallel systems
See 06_duplicate_systems.csv. Strongest: dead copies of the handoff inbox and resolveActiveBrainProject, an unused BrainWorkflowRecipes overlapping two live recipe files, 13 untracked repo-root copies of Studio and Brain files, and several overlapping Brain "master" docs and status trackers.

## 15 modules unreachable from the app
See 05_unreachable_module_decisions.csv. Retire 3 now (two duplicates, unused recipes), wire BrainAnalyticsEvidence, keep and wire 3 outcome-loop modules, keep BrainAnswerQuality as the golden-QA CI harness, decide the rest after real reachability output.

## Documents
`docs/brain` has 32 files: 17 keep, 9 archive candidates, 2 merge, 2 review, 2 archive later (04_docs_brain_disposition.csv).

## Corrections to earlier messages
- The evidence divergence is probably already addressed in code; treat it as "verify".
- BrainHandoffInbox and resolveActiveBrainProject exist as live copies elsewhere; the dead copies are duplicates.
- The archive list is 9 files, not 11.

## Untracked repo-root copies
`.gitignore` ignores nearly everything at the repo root, so these are untracked working copies. Only tokens.ts (root 389 lines vs 346 in src/studio-ui) and studio-control-distill-overrides.css (227 vs 137) are larger at the root and may hold newer work. Diff them before discarding anything.
