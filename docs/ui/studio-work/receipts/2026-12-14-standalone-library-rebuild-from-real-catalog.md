# Standalone library rebuild from the real catalog

- Receipt: R-2026-12-14-01
- Status: CLOSED
- Tasks: STUDIO-57, STUDIO-02
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 (see git log)

## Pre-work

Prompt (verbatim): "Update the standalone html library to align"
Target: library.html reflects the removed designs (Accent Rail, spectrum Icon Title, Inline/Split Stepper, Video Module/Selector) and the complete Representatives section.
Existing authorities read: docs/studio/component-library/README.md, entry.tsx, build/tw/assemble scripts, chrome.*.
Existing work checked: STUDIO-39, 41, 42; upstream 0dfbb4a (retired chat composer removed from the old hand-copied entry).
Convergence decision: stop hand-copying rows; mount the real catalog component so the library cannot drift again.
Files likely affected: entry.tsx, build.mjs, tw.mjs, assemble.mjs, chrome.html/js, README, library.html, index-converted.css, phosphor-stub.jsx.
Acceptance: no removed-design specimens or source strings in library.html; all required designs present; no page errors.
Verification: Playwright load of library.html, DOM counts, screenshot.
Known blockers: fonts.googleapis.com blocked in this sandbox (fallback fonts only).

## Post-work

Canonical owner: StudioHubConfirmedPrimitiveCatalog (source); library.html is a generated specimen.
Files changed: as above.
Before/after screenshots: after opened (lib-top.png): header, search, jump nav, size controls, Redesigned Modules (Daily Oracle, Icon + Title split-left) render. Old file had stale hand-copied rows.
Tests/build/runtime evidence: build ok (0 errors); library.html DOM: 100 representative designs, 17 jump groups with no empty ones, the 5 removed names have 0 specimens, 0 string hits in the file; only console error is the blocked Google Fonts request.
Fixed: stale library; build pipeline now repo-relative and reproducible; jump nav no longer lists empty nested headings.
Remaining: glyphs use the offline icon stand-in; rebuild with real icon packages for exact glyphs.
Blocked/at-risk: none.
Exact next action: user opens library.html and checks.
