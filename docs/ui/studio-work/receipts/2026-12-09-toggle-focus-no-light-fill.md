# Toggle focus: remove light fill, import counter-identical focus

- Receipt: R-2026-12-09-01
- Status: CLOSED
- Tasks: STUDIO-38, STUDIO-28
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ ed21b3f -> see git log

## Pre-work

Prompt (verbatim): "The toggle designs have too light by in focus mode they need to import the same focus styling as the counter designs" ; follow-up "Go".
Target: arrow, side, bar, double-side toggles in focus mode use the shared focus contract only (secondary outline + black text), no extra fill.
Existing authorities read: studio-control-shared-focus-contract.css, studio-control-value-toggles.css, studio-control-corrections-10-31.css, counter focus rules in studio-control-system.css.
Existing work checked: STUDIO-28, commits 9de6a1e / bb8462b / aa0bce8.
Convergence decision: owner stays the shared focus contract; delete the toggle-only state-driven fill; no new file.
Files likely affected: studio-control-value-toggles.css, studio-control-corrections-10-31.css.
Acceptance: in pointer/touch focus (data-vt-interaction-focus) toggles show 1px secondary outline, black text, resting fill unchanged - same as counters.
Verification: real-catalog harness, forced interaction-focus, computed styles + screenshot.
Known blockers: no vitest/full tsc in this environment.

## Post-work

Canonical owner: shared focus contract (studio-control-shared-focus-contract.css).
Files changed: value-toggles.css (removed `white 85%` face fill under [data-vt-interaction-focus]); corrections-10-31.css (rest-colour !important rule now excludes interaction-focus; black-text rule includes it).
Before/after screenshots: before = f3-arrow-0/1.png in session scratchpad (resting text pale, outline only on :focus-within); after = if-side.png etc. Opened: cyan fill kept, black text, outline present.
Tests/build/runtime evidence: harness ifx.mjs: arrow/side/bar/double all -> outline solid 1px, text rgb(0,0,0), bg rgb(54,224,246) unchanged under interaction focus.
Fixed: 85%-white focus fill removed; pale rest-colour !important no longer overrides interaction focus.
Remaining: confirm on a real touch device / the user's surface.
Blocked/at-risk: none.
Exact next action: user check on the branch preview.
