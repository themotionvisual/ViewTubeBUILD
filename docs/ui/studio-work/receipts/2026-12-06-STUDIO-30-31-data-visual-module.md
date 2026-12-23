# Unified Data Visual module + CPL representatives

- Receipt: R-2026-12-06-30
- Status: CLOSED
- Tasks: STUDIO-30, STUDIO-31
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ ea18935

## Pre-work

Prompt: unified standard data visuals module (split-left, controller 1–3 cols × ≤4 rows, stats bar, chart body) in Studio Controls style; CPL representative required.

## Post-work (CLOSED)

Canonical owner: module chrome src/styles/studio-data-visual-module.css + src/studio-ui/primitives/StudioDataVisualModule.tsx; canvas geometry stays in src/styles/data-visual-canvas.css.
Files changed: studio-data-visual-module.css (Design A composition; controller cells now fill their column), StudioDataVisualModule.tsx (new, exported in src/studio-ui/index.ts), StudioHubConfirmedPrimitiveCatalog.tsx (Family with Design A + B specimens), confirmedCatalogTaxonomy.ts, confirmedCatalogRecovery.test.ts, studio-control-entry.css import, docs/studio/component-library/data-visual-module-design-a.html (evidence).
Before/after screenshots: harness render dv.png opened at desktop 800px. Before the cell fix the arrow toggle collapsed to content width and clipped "28D"; after, it fills its cell. Design A shows cyan rail with R icon, yellow title block, controller grid with 1 column (arrow toggle), 2 columns (side toggle + counter) and 3 columns (three spectrum tags), black stats bar with four stats, a chart body, and a black insight strip. Design B (no rail) shows a single controller row and stats.
Tests/build/runtime evidence: harness page rendered with zero page errors; studio-controls-requested-change audit 10/10; vitest could not run (no network).
Fixed: STUDIO-30 composition (Design A default, B variant) and STUDIO-31 live React representative in the library.
Remaining: phone-width check; migrate one analytics module (Shorts Retention) onto the module; Design C is documented only; vitest not run.
Blocked/at-risk: none.
Exact next action: wire Shorts Retention to StudioDataVisualModule and screenshot the analytics page before and after.
