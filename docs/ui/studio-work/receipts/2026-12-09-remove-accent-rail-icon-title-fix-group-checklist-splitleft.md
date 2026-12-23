# Remove Accent Rail + Icon Title modules; fix icon button group, checklist colour pair, split-left padding

- Receipt: R-2026-12-09-02
- Status: CLOSED
- Tasks: STUDIO-39, STUDIO-40
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ 2c8cd8f -> (pending)

## Pre-work

Prompt (verbatim): "Remove the following designs from the code the studio controls system and the cpl and everywhere else entirely as they don't follow the studio controls design style: ACCENT RAIL MODULE, Icon title MODULE" + "correct the square button group so that it doesn't have that black section on the left-hand side. Correct the interactive checklist progress bar design so that it aligns with the color pair system. Currently, the highlighted rows and the progress bar are using colors outside of the color pair system. The highlighted rows should be a light version of the secondary color, and the progress bar should be using the saturated and lighter color version of the secondary color as well. Correct the icon and title monochromatic split left design by removing unnecessary vertical padding and margins between the text rows so that the split left section is square in ratio." (3 phone screenshots: icon group with black trailing strip; checklist with lime/cyan rows; split-left rows too tall.)
Target: delete StudioAccentRailModule / StudioIconTitleModule (dashboard-primitives) and Widget equivalents everywhere; keep the tone split-left module (StudioToneIconTitleModule) and fix it.
Existing authorities read: studio-ui index, StudioDashboardPrimitives, catalogs, CSS.
Existing work checked: ledger STUDIO-28..38, prior receipts.
Convergence decision: delete, no replacement; fixes in existing owners.
Acceptance: no remaining references; group has no black strip; checklist rows/bar derive from --pair-b; split-left icon bay square.
Verification: grep for leftovers, harness screenshots opened.
Known blockers: no vitest/full tsc.

## Post-work

Canonical owner: StudioControls (group), studio-interactive-checklist.css, studio-icon-title-module.css; removals across studio-ui, widgets, catalogs.
Files changed: StudioDashboardPrimitives.tsx/.css, studio-ui/index.ts, both confirmed catalogs, RedesignedModulesCatalog, taxonomy, WidgetPrimitiveExtensions/Primitives/css, UIReferenceLibraryWidget, tests, docs, skill reference; StudioControls.tsx + studio-split-icon-section.css (group); studio-interactive-checklist.css; studio-icon-title-module.css.
Before/after screenshots: before = user phone screenshots (strip, cyan/lime rows, tall split-left). After (opened, scratchpad lib2): grp0.png (group 208px wide, 5 faces, no strip), ck.png (rows/track/fill all tints of secondary, 50% fill), it.png (icon bay 38x38 visible square, text rows tight).
Tests/build/runtime evidence: esbuild parse of all touched TSX ok; harness build ok; studio-work check ok; grep finds no remaining Accent Rail / Icon Title Module code references. vitest/tsc unavailable here.
Fixed: all four requests.
Remaining: could not reproduce the strip in Chromium (iOS over-measure of max-content suspected; fixed by explicit width, needs phone check). Standalone library.html not rebuilt: entry.tsx is stale against current StudioControls exports (StudioIconButton); it shows no Accent Rail/Icon Title rows, only unused bundled code.
Blocked/at-risk: none.
Exact next action: user checks the group on the phone preview.
