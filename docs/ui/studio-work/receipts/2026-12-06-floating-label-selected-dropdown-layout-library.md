# Floating label rise fix, selected state, dropdown z-order, Layout Builder check, docs inventory, library rebuild

- Receipt: R-2026-12-06-03
- Status: OPEN
- Tasks: STUDIO-32, STUDIO-25, STUDIO-16, STUDIO-09, STUDIO-02
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ c603515

## Pre-work (write and save BEFORE editing code)

Prompt (verbatim): "The floating label animation may have competing systems causing it to rise too high before dropping and too low in reverse. Also its a bit too high leaving a small black space under it when it settles. Do tasks studio-9 and 16 wand 2 and 25 and update your html library and add it to the system"
Target: floating-field label rise/settle (STUDIO-32, follow-up to STUDIO-15/24); StudioResourceSplitButton selected state (STUDIO-25, no double outline); dropdown menu stacking (STUDIO-16); Layout Builder lists every confirmed design incl. toggle/arrow variants (STUDIO-09); docs inventory/consolidation (STUDIO-02); rebuild docs/studio/component-library/library.html and register it in the system.
Existing authorities read: workbook, hierarchy doc, exception index, studio-work README/AGENT_PROMPT, ledger, ideas.json (selected-states idea: lift + black rail, single outline).
Existing work checked (prior art): 145beaa (label block appended to studio-control-system.css); motion.css and system.css (block ~5100) also declare label transitions; ledger STUDIO-09/16/25; library build scripts in docs/studio/component-library/.
Convergence decision: fix floating label by consolidating onto the single appended authority block (explicit top, no height-dependent transform) and removing/neutralising the competing transition declarations; selected state stays in the resource-split-button CSS block; no new files besides this receipt and an inventory doc.
Files likely affected: src/styles/studio-control-system.css, studio-control-motion.css, src/studio-ui/primitives/StudioResourceSplitButton.tsx (only if marker needed), catalog/layout builder files only if gaps found, docs/studio/component-library/library.html, studio-work ledger/receipts/registry.
Acceptance criteria: per-frame label position monotonic in both directions (no overshoot) in the real catalog; settled label bottom flush with field stroke at every tier with no black gap; selected row has a single outline; dropdown menu renders above sibling modules/stacking contexts; every confirmed design appears in Layout Builder options; library.html rebuilt and registered.
Verification to run: rAF sampling in the real catalog harness (rise and reverse), tier measurements, before/after screenshots opened and described, audit-test baseline diff, studio-work audit.
Known blockers: vitest/tsc unavailable in sandbox; network for package installs off.

## Post-work (fill when done; set Status: CLOSED)

Canonical owner:
Files changed:
Before/after screenshots (paths + what was seen when opened):
Tests/build/runtime evidence (commands and results; baseline comparison):
Fixed:
Remaining:
Blocked/at-risk:
Exact next action:
