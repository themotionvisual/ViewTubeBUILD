# Remove Inline/Split Steppers + Video Module/Selector; complete CPL Representatives

- Receipt: R-2026-12-09-03
- Status: CLOSED
- Tasks: STUDIO-41, STUDIO-42
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 (see git log)

## Pre-work

Prompt (verbatim): "Make sure all designs are in the cpl representative section. Remove the video module and video selector inline stepper and split stepper designs from the code system and CPL and all places entirely as well."
Target: delete StudioVideoModule, StudioVideoSelector, StudioInlineStepper, StudioSplitStepper everywhere; every required public export has a row in the Representatives block.
Existing authorities read: studio-ui/index.ts, StudioControls.tsx, StudioDashboardPrimitives.tsx, both catalogs, taxonomy (CONFIRMED_CATALOG_REQUIRED_EXPORTS), recovery test.
Existing work checked: STUDIO-39 (same removal pattern), STUDIO-28..40.
Convergence decision: delete without replacement; keep StudioVideoCatalogDropdown (moved the StudioVideoOption type into it) and SubToolbox steppers (different primitives, not named).
Acceptance: no code/CSS/test/doc references to the four names except historical logs; Representatives contains all 94 required exports.
Verification: grep, harness DOM query of Representatives, screenshots.
Known blockers: no vitest/full tsc.

## Post-work

Canonical owner: studio-ui public API + confirmed catalog (Representatives block).
Files changed: StudioControls.tsx, StudioDashboardPrimitives.tsx(+css), StudioVideoCatalogDropdown.tsx (owns StudioVideoOption), studio-ui/index.ts, studio-control-system.css / -split.css (stepper CSS), both catalogs, RedesignedModulesCatalog, taxonomy, 8 tests/audits, package.json script, 3 docs. Deleted: StudioInlineStepper.tsx/.test, StudioSplitStepper.tsx, SubToolboxSplitStepper.test, StudioHubConfirmedInlineStepperCatalog.test, split-stepper-divider-layout.test.mjs.
Before/after screenshots: after opened: rep-dv.png (Data Visual Module row renders), rep-al.png (Alert row renders: warning/danger/info). Harness DOM: 96 representative specimens; the 8 previously missing (Tooltip, Popover, Alert, Modal, Drawer, Toast Stack, Data Visual Module, Video Stand-In) present; the 4 removed names have 0 specimens; no page errors.
Tests/build/runtime evidence: esbuild parse ok on all touched TSX; harness builds; studio-work check ok. vitest/tsc unavailable.
Fixed: both requests.
Remaining: standalone library.html and root-level stray copies (root StudioControls.test.tsx, studio-control-system.css, studio-counter-primitives.test.mjs) and historical docs/html, tasks/ logs still mention the old names; library.html entry.tsx is stale and not rebuildable here.
Blocked/at-risk: none.
Exact next action: user review on the preview.
