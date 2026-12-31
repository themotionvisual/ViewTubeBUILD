# Main → recovery reconciliation conflict map

Snapshot: 2026-12-25 UTC.

## Staged comparison

Draft PR #348 compares `main` (`fad73a4c7e39e50049e3bcafd870bb04123d1daf`) into `integration/recovery-main-reconcile` (`321b81a7cb2e8b1e873d17fa811b78d692adb651` at PR creation).

- GitHub reports the draft PR as **not mergeable**.
- Source delta: 35 commits, 22 changed files, +822 / -50.
- The PR's changed-file list contains no `.env*` path. The independent branch compare still lists `.env.billing.example`; that file remains excluded and must not be opened or copied.
- The integration branch is not a clean copy of recovery: it contains only the reconciliation documents added on top of recovery, so the 35-commit main delta is still outstanding.
- The integration workflow run #1990 was still in progress at the latest check; no passing status is claimed.

## Changed files requiring explicit reconciliation

### Studio Controls / catalog
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`
- `src/components/studio-hub/confirmedCatalogTaxonomy.ts`
- `src/studio-ui/index.ts`
- `src/styles/studio-control-entry.css`
- `src/studio-ui/primitives/StudioScriptAssemblyModule.tsx`
- `src/studio-ui/primitives/StudioScriptAssemblyModule.test.tsx`
- `src/components/studio-hub/StudioScriptAssemblyModuleCatalogSpecimen.tsx`
- `src/styles/studio-script-assembly-module.css`

The catalog, taxonomy, public exports and global style entry all differ between `main` and integration. Do not replace these files wholesale: recovery may contain additional component designs and corrections not present in main. Port the new Script Assembly Module only after checking its tokens, geometry, size tiers, accessibility and catalog placement against the current recovery implementation.

### Script Architect / project handoff
- `src/views/ScriptArchitect.tsx`
- `src/views/ScriptArchitect.projectHandoff.test.tsx`
- `src/views/ScriptArchitect.toolboxGovernance.test.ts`
- `src/features/script-architect/scriptImport.ts`
- `src/features/script-architect/scriptProjectHandoff.ts`
- `src/features/script-architect/scriptProjectHandoff.test.ts`
- `src/features/script-architect/scriptProjectStore.ts`
- `src/features/script-architect/useScriptArchitect.ts`
- `src/app/AppRoutes.tsx`
- `src/components/projects/ContentAssetEngine.tsx`
- `src/components/projects/ProjectAssetEngineSimple.tsx`

The key route, project engine, editor, state store and application route files differ between main and integration. The project handoff feature is coupled across these files and its tests; do not cherry-pick isolated implementation files. Port as a tested feature slice after reviewing the recovery versions and confirming project/channel draft isolation.

### Standalone design lab
- `docs/design-labs/beta-button-position-easing-lab.html`
- `scripts/audit/beta-button-position-easing-lab.test.mjs`
- `package.json`

This is a standalone exploration plus a source-contract test and npm script. It is not production behavior. PR #268 separately reports that automated tests and browser visual certification have not yet been performed. Retain only as a design study until its easing/geometry is checked against the approved Studio Controls motion contract.

## Safe next sequence

1. Compare the 35 main-only commits and the above shared-file changes against recovery in small feature slices.
2. Preserve recovery's richer/current catalog, Studio exports, style entry, and Script Architect work; merge only additive, verified deltas.
3. For Script Architect handoff, run focused tests first, then full typecheck/build and route/project integration tests.
4. For Script Assembly Module, add/verify tests for tier geometry, accessible controls, open/closed state, disabled behavior, and responsive layout before promoting specimens.
5. Do not merge PR #348 or #347 while GitHub reports them unmergeable. Do not merge to `main` directly.
