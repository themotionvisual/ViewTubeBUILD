# Agent prompts (paste one at a time; stop after each)

Common rules for every prompt:
- Read AGENTS.md, CLAUDE.md and docs/brain/SKILL.md first.
- Reuse existing owners. Do not add a parallel runtime, memory store, analytics engine or component library.
- Report exactly what you ran and what passed or failed. If you cannot run a check, say so. Never claim a result you did not see.
- Do not touch Studio Controls CSS or tokens. Do not delete files unless the prompt says to.
- Treat the files in docs/audits/brain-phase0-2026-12-03/ as hints from a static analysis of an older zip, not facts. Verify against this branch.

## Prompt A: verify (no code changes)
Run npm ci, npm run typecheck, npm test, npm run build and npm run audit:reach. Record the commit SHA and exact failing tests or errors in docs/audits/brain-phase0-2026-12-03/VERIFIED_RESULTS.md. Then check each claim in 01_BRAIN_STATUS_REPORT.md: (1) the 15 modules in 05_unreachable_module_decisions.csv, (2) the 34 unused gemini.ts exports in 03_gemini_exports.csv, (3) the duplicates in 06_duplicate_systems.csv, (4) whether prompt/graded/snapshot evidence parity already holds (BrainContextBroker, PromptEvidenceIntegrity, BrainRuntimeSnapshot). Mark each CONFIRMED, REFUTED or UNVERIFIABLE with evidence. Stop and report.

## Prompt B: docs consolidation (after A)
Run 07_phase1_consolidate.sh without --apply and show the reference list for each file. Archive only files whose references are zero or only inside archived docs. Add entries to archive/removed/INDEX.md and a manifest as archive/removed/README.md requires. Replace docs/brain/README.md with 08_docs_brain_INDEX.md only if the existing README has no unique content. Run the docs governance and registry tests. No source changes. Stop and report.

## Prompt C: green baseline (after A)
Fix only the typecheck, test:focused and test:confirmed-library-layout failures recorded in VERIFIED_RESULTS.md. One small commit per root cause. Add a regression test before each behavior fix. No refactoring. Stop and report.

## Prompt D: retire dead duplicates (after C)
For services/brain/BrainHandoffInbox.ts, services/brain/resolveActiveBrainProject.ts and services/brain/BrainWorkflowRecipes.ts: diff each against its live counterpart, move any unique logic or tests to the live file, update tests, then delete the dead file. Run typecheck, the focused tests and audit:reach. One commit per file.

## Prompt E: wire or retire the rest (after D)
For each module marked REVIEW, DECIDE, WIRE or KEEP+WIRE in 05_unreachable_module_decisions.csv, beta-relevant first: present the finding with evidence, then implement the smallest change that makes it reachable from a real surface with a test, or propose retirement. Ask me before retiring anything tied to the outcome loop. One PR per module.

## Prompt F: chat loop verification (after C)
Verify in a real browser at desktop and mobile widths: conversation restore, retry, composer behavior (Enter, Shift+Enter, IME), no page jump on mobile, the conversationViewportRef error, Based on links, the readiness chip. Add tests for each failure found. Record results in VERIFIED_RESULTS.md.

## Prompt G: Gemini migration (after F; one capability per PR)
First delete the 34 unused gemini.ts exports in their own PR, after audit:reach confirms they are unreachable. Then, in order: HookGenerator, SeoGenerator, ThumbnailStudio, Script. For each: add a parity test, route it through runBrainTask / BrainModelGateway, keep the old export as a thin adapter until nothing calls it, then delete the unused implementation.
