# Confirmed Primitive Library accuracy + Studio Controls task closeout

- Receipt: R-2026-12-09-01
- Status: CLOSED
- Tasks: STUDIO-01, STUDIO-18, STUDIO-31, STUDIO-39, STUDIO-41, STUDIO-42

Files changed: `src/components/studio-hub/confirmedCatalogTaxonomy.ts`, `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`, `src/components/studio-hub/ConfirmedSpecimenGrid.tsx`, `src/components/studio-hub/StudioHubCompletePrimitiveCatalog.tsx`, `src/components/studio-hub/StudioHubPrimitiveMigrationCatalog.tsx`, `src/studio-ui/index.ts`, `scripts/audit/confirmed-catalog-coverage.mjs`, five Studio test files plus one new coverage test, `docs/ui/studio-work/tasks.json`, and the 25-file archive under `archive/stale-studio-root-duplicates-2026-12-09/` with its `MANIFEST.json`.

Before/after screenshots: none. The local browser is unavailable in this environment and no sandbox browser pass was run, so no rendered comparison exists for this receipt. Every claim here is source, DOM, type, audit and test evidence only.

Tests/build/runtime evidence: coverage audit green, studio-work audit green, `npm run build` green (5.54s), `npx tsc -p tsconfig.app.json` 87 errors at base a98e7d64f down to 33 on the branch with all 33 pre-existing and outside the CPL, and the focused suite moving from 104 failed / 95 passed (199) at base to 86 failed / 120 passed (206). Five suites that were red at base are fully green here; the three that stay red fail identically at base.

Remaining: the three red suites listed below (`StudioHubConfirmedPrimitiveCatalog.test.tsx` 37, `SubToolboxDesignGovernance.test.ts` 39, `StudioHubComponentLibraryMobileRegression.test.ts` 10, recorded as STUDIO-43 and STUDIO-44); the `needs-verification` rows that require a rendered screenshot (STUDIO-12, 28, 29, 30, 32, 38); the product-decision rows (STUDIO-09, 14, 16, 25); the blocked nav primitive (STUDIO-33, 35, 36); and the unfished halves of STUDIO-02, 21, 22, 37, 40.

Exact next action: reconcile the legacy `StudioHubConfirmedPrimitiveCatalog.test.tsx` assertions one by one against the current family taxonomy and markup (STUDIO-43), then split `SubToolboxDesignGovernance.test.ts` per domain and regenerate the `test:studio-controls` chain (STUDIO-44).

- Branch: agent/studio-controls-cpl-accuracy-and-task-closeout-2026-12-09
- Base commit: a98e7d64f (fix/studio-controls-regression-recovery-2026-10-31)

## Pre-work (written and saved before editing code)

Prompt (verbatim):
"Make your plan to finish and knock out all of the unfinished studio control system work plans. Tasks. And correct the confirmed primitive library so that it's an accurate representation of all of the actual primitive imports and it is properly organized and displays all the representatives and. All the correct compositions primitives and components in the correct places in their modules. Look over all of the studio controls tasks. And the studio controls domain system. And finish the work."

Target:
1. The Confirmed Primitive Library (CPL) must match the real production exports in `src/studio-ui/index.ts`: every public primitive has one canonical representative, every module appears once inside its correct taxonomy family, and no inventory entry or specimen refers to a removed primitive.
2. Every open / in-progress / needs-verification row in `docs/ui/studio-work/tasks.json` is either finished with evidence or given an explicit, recorded disposition.

Existing authorities read:
- `docs/domains/STUDIO_CONTROLS.md`
- `docs/ui/studio-work/README.md`, `AGENT_PROMPT.md`, `tasks.json`, `ideas.json`
- `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md` (family contract)
- `src/studio-ui/index.ts` (the actual public export barrel)
- `tasks/studio-controls-audit/plan.md` (AUD-011..016)

Convergence decision:
- Single canonical owner stays `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` + `confirmedCatalogTaxonomy.ts`. No parallel registry was created; the taxonomy inventory was corrected in place.
- Stale root-level copies were archived with a provenance manifest, not deleted silently.
- The stale audit script was rewritten against the current taxonomy+export contract instead of being left as a false gate.

## What changed

| File | Change |
| --- | --- |
| `src/components/studio-hub/confirmedCatalogTaxonomy.ts` | Inventory/family/module maps corrected against the live barrel; non-specimen register re-keyed to bare export identifiers with reasons; title classification aligned to the five-tier module claim. |
| `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` | Representatives rebuilt so each family renders its real modules once; the 12-item overview no longer abuses `StudioComponentGrid` (rows max 3) and uses `vt-confirmed-primitive-grid-stack`; split modules expose `data-vt-state="open"/"closed"`; prop drift fixed (`accessibleLabel`, `tone="analytics"`, `mark="check"`); provenance path corrected to an on-disk file. |
| `src/components/studio-hub/ConfirmedSpecimenGrid.tsx` | Comparison-group rows are no longer dropped from their tier column (real rendering bug). |
| `src/components/studio-hub/StudioHubCompletePrimitiveCatalog.tsx` | Three `StudioSquareIconButton` representatives added (standard, notification badge, rotated toggle). |
| `src/components/studio-hub/StudioHubPrimitiveMigrationCatalog.tsx` | Preview geometry map retyped per family so Toolbox-owned labels stay outside the migrated-family governance scan. |
| `src/studio-ui/index.ts` | Barrel export corrected (2-line fix) so the public surface matches the inventory. |
| `scripts/audit/confirmed-catalog-coverage.mjs` | Rewritten: parses the barrel, the taxonomy inventory and the rendered representatives, and fails on orphan exports, missing representatives, mis-familied titles, duplicate representative rows, and inventory/render drift. |
| Tests (`confirmedCatalogCoverage.test.ts` new; `StudioHubConfirmedPrimitiveCatalog.test.ts`, `StudioHubConfirmedStepperCatalog.test.ts`, `ConfirmedSpecimenGrid.test.tsx`, `confirmedCatalogRecovery.test.ts` rewritten) | Assert the current five-tier token contract (Supreme 60 / Standard 44 / Compact 28 / Mini 20 / Micro 12, mini fontSize 17.5), the specimen tier contract, provenance paths that exist on disk, and duplicate-free representatives. |
| `docs/ui/studio-work/tasks.json` | Dispositions applied; STUDIO-43/44 added for the follow-on debt recorded below. |
| `archive/stale-studio-root-duplicates-2026-12-09/` | 25 stale root duplicates moved with `git mv` plus `MANIFEST.json`. |

## Archive manifest

`archive/stale-studio-root-duplicates-2026-12-09/MANIFEST.json` records, for each of the 25 archived files: the original path, byte size, and SHA-256. Notable entries:

- `StudioHubConfirmedPrimitiveCatalog.tsx` (repo root) and `StudioHubConfirmedPrimitiveCatalog.stale.tsx` (from `src/components/`) both predate the canonical `src/components/studio-hub/` owner.
- `StudioHubRedesignedModulesCatalog.superseded.tsx` held the duplicate catalog mount that caused two catalogs to render.
- Root `tokens.ts`, `studio-control-system.css`, `studio-control-vars.generated.css`, `emit-studio-control-vars.mjs`, and the `.test.mjs` parity suites duplicated live sources under `src/`; each was checked for imports before being moved.

Nothing was deleted, so any file can be restored by copying it back from the archive directory.

## Evidence

Audits (run on the branch):

```
$ node scripts/audit/confirmed-catalog-coverage.mjs
Confirmed Primitive Library coverage matches the Studio barrel and the declared taxonomy.

$ node scripts/audit/studio-work-system.mjs --check
studio-work: ok
```

Typecheck (`npx tsc -p tsconfig.app.json`):

- base a98e7d64f: 87 errors, including 50 in the stale root catalog copy, 3 in `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`, and 1 in `StudioHubPrimitiveMigrationCatalog.tsx`.
- branch: 33 errors, none in any file this receipt touches. The remaining 33 are the same pre-existing errors, file for file: `BrainOrchestrator.ts` (5), `BrainRetryContinuity.test.ts` (6), `OpportunityEvidenceAdapter.test.ts` (5), `StudioLayoutBuilder.tsx` (4), `AIBrainCommandInterface.test.tsx` (2), `StudioSquareIconButtonInteraction.test.tsx` (2), `generationStore.test.ts` (2), `ContentBuildRepository.test.ts`, `BrainComposerDock.tsx`, `capabilitiesRoutes.tsx`, `ChannelContextSettingsSection.test.tsx`, `developmentPathCatalog.ts`, `StudioWordCounter.test.ts`, `StudioValueToggles.tsx`.

Build: `npm run build` — succeeded (built in 5.54s).

Focused suites (`npx vitest run src/components/studio-hub src/components/SubToolboxDesignGovernance.test.ts`):

| | base a98e7d64f | branch |
| --- | --- | --- |
| Files | 8 failed / 5 passed (13) | 3 failed / 11 passed (14) |
| Tests | 104 failed / 95 passed (199) | 86 failed / 120 passed (206) |

Suites that went from red at base to fully green: `ConfirmedSpecimenGrid.test.tsx` (5→0), `StudioHubConfirmedPrimitiveCatalog.test.ts` (5→0), `StudioHubConfirmedStepperCatalog.test.ts` (4→0), `confirmedCatalogRecovery.test.ts` (3→0), `StudioHubCompletePrimitiveCatalog.square-icon-button.test.tsx` (1→0), plus the new `confirmedCatalogCoverage.test.ts` (8/8).

## Remaining red suites (pre-existing, not introduced here)

Each of these fails identically at base commit a98e7d64f with the same per-file failure counts, verified by running the same command in a clean worktree of a98e7d64f:

| Suite | base failures | branch failures | Owner of the gap |
| --- | --- | --- | --- |
| `StudioHubConfirmedPrimitiveCatalog.test.tsx` | 37 / 72 | 37 / 72 | Legacy DOM-level assertions for the retired `StudioHubConfirmedPrimitiveCatalog` markup; needs a rewrite against the current representatives markup. Tracked as STUDIO-43. |
| `SubToolboxDesignGovernance.test.ts` | 39 / 64 | 39 / 64 | Cross-domain governance scan spanning Toolbox, SubToolbox and Script Architect; outside the Studio Controls domain boundary. |
| `__tests__/StudioHubComponentLibraryMobileRegression.test.ts` | 10 / 17 | 10 / 17 | Mobile regression expectations written before the five-tier sizing landed. Tracked as STUDIO-44. |

`npm run test:studio-controls` was not used as a gate: its chain still references three test files removed in the earlier stepper consolidation (`StudioInlineStepper.test.tsx`, `StudioHubConfirmedInlineStepperCatalog.test.tsx`, `SubToolboxSplitStepper.test.tsx`), so it fails for reasons that predate this branch. Regenerating that script is part of STUDIO-44.

## Task dispositions

Closed with evidence in this receipt: STUDIO-01, 18, 31, 39, 41, 42. STUDIO-07 and STUDIO-08 were closed earlier under `receipts/2026-12-06-backfill-studio-controls-2026-11-30-to-12-05.md` and are only re-verified here.

Advanced with recorded progress, still open:
- STUDIO-02 (docs/skill consolidation): skill copies already collapsed to one canonical; the 25 byte-different root duplicates are archived here. Remaining consolidation under `docs/` and `plans/` is not done.
- STUDIO-21 (build new designs from existing blocks): `StudioTagInputEditor` exists; confirming square-icon-button usage in the composed designs is still open.
- STUDIO-22 (remove redundant override code): the archive removed the duplicate layer; `src/styles` still carries `!important` cascade layers that need per-rule retirement.
- STUDIO-37 (production primitives missing from the CPL): catalog rows and dropdown row geometry are represented, and the barrel now matches the inventory; the open Publishing Card clipping is untouched.
- STUDIO-40 (square icon button group strip / checklist pair / split-left bay): code changes are in place, runtime confirmation is not.

Left as `needs-verification` because the required evidence is a rendered screenshot, not source or DOM: STUDIO-12, 28, 29, 30, 32, 38.

Left `in-progress` on a product or design decision, not on code volume: STUDIO-09 (which toggle variants are individually confirmed), STUDIO-14 (whether to add an explicit hover/pressed override plus exception index), STUDIO-16 (runtime stacking check), STUDIO-25 (selected-row treatment choice).

Standing gate recorded, not closable: STUDIO-20.

Blocked with explicit reasons: STUDIO-33, 35, 36 (new top-navigation primitive; blocked on ambiguous breakpoint tables and a product go-ahead).

Created here: STUDIO-43 (rewrite the legacy catalog DOM suite), STUDIO-44 (mobile regression suite plus regenerating the `test:studio-controls` chain).

## Honest limitations

- No visual certification was performed. The local browser is unavailable in this environment and no sandbox screenshot pass was completed, so the claims above are DOM, type, audit and test evidence only — not a verified pixel rendering at desktop or mobile width.
- The three red suites listed above remain red on this branch. They are not fixed by this receipt and are not claimed as fixed.
