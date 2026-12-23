# Square icon group — single geometry owner

- Receipt: R-2026-12-12-02
- Status: OPEN
- Tasks: STUDIO-22, STUDIO-40
- Branch/Commit: `fix/studio-square-icon-group-single-owner-2026-12-12` @ `fix/studio-controls-regression-recovery-2026-10-31` -> current head `8b4ca89179e5e3a97150df117da43a4b27a324c1`; test-first `f84bc94ccf81699e341fefbcdd1d536f8a50f83c`; implementation commits `038a63924be06f2aca449c1e2e74aa7ceae7a151`, `f5f272f7c5b8a42a0a4810dc81f164aca71c80d6`, `e2cd1180940cf796465beb94638f110bb0c8e3e8`, `b0ab46a5ff66869240a82b965536725af28e879d`

## Pre-work

Prompt (verbatim, include notebook/screenshot descriptions):
“Carry on” — continue the Studio Controls source audit and make the next safe implementation change.

Target:
Remove duplicate square-icon-group geometry ownership while preserving the current effective section sizing/divider layout, replace prohibited black group border/divider strokes with a VT12 semantic-pair color, and make the ownership guard part of the dedicated CSS-ownership test command.

Existing authorities read:
- `docs/domains/STUDIO_CONTROLS.md`
- `docs/ui/studio-work/AGENT_PROMPT.md`
- `docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`
- `docs/ui/STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md`
- `src/styles/studio-control-entry.css`
- `src/styles/studio-split-icon-section.css`
- `src/styles/studio-square-icon-group-dividers.css`
- `scripts/audit/split-icon-single-source.test.mjs`
- `scripts/audit/studio-control-css-ownership.test.mjs`
- `src/studio-ui/primitives/StudioControls.tsx`
- `package.json`

Existing work checked (prior art, ledger, ideas, open PRs):
- STUDIO-22 remains in-progress; STUDIO-40 remains needs-verification.
- The React group renders a toolbar div with `data-vt-studio-square-icon-button-group="true"`; children are square-icon buttons with `data-vt-studio-square-icon-button="true"` and `data-vt-icon-section="true"`.
- `studio-split-icon-section.css` contains an earlier legacy group section and a later generic group rule block.
- `studio-square-icon-group-dividers.css` is imported after requested refinements and independently sets the same group sizing, width, and divider properties with `!important`.
- The single-source audit excludes the canonical stylesheet but not the later divider stylesheet; the latter is expected to be reported as an offender by its source scan.
- The package's `test:studio-control-css-ownership` command currently runs only `studio-control-css-ownership.test.mjs`; the single-source audit is not wired into it.

Convergence decision:
Keep `studio-split-icon-section.css` as the only geometry owner. Preserve the later divider sheet's effective sizing rules by moving them into the canonical sheet and loading that owner after requested refinements. Delete the duplicate sheet and its import. Do not alter TSX markup or square/circle icon sizing contracts.

Files likely affected:
- `src/styles/studio-control-entry.css`
- `src/styles/studio-split-icon-section.css`
- `src/styles/studio-square-icon-group-dividers.css` (delete)
- `scripts/audit/split-icon-single-source.test.mjs`
- `package.json`
- This receipt and the Studio workbook ledger

Acceptance criteria:
- Only the canonical split-icon stylesheet owns square icon group geometry.
- Existing group face sizing and total-width arithmetic are preserved.
- Outer and internal group strokes use a VT12 semantic-pair color, not black.
- The duplicate divider stylesheet is not imported and is deleted.
- The dedicated CSS ownership command includes the single-source audit.
- No circle-icon sizing behavior or TSX interaction behavior changes.

Verification to run:
- `npm run test:studio-control-css-ownership`
- `node --test scripts/audit/split-icon-single-source.test.mjs`
- `npm run test:studio-controls`
- `npm run build`
- Browser screenshots at desktop and mobile widths, with selected and focus states.

Known blockers:
- GitHub connector can edit source files but cannot execute npm tests, build/typecheck, or browser screenshot capture in this session. This PR must remain unverified until those commands and visual checks run in an executable environment.

## Post-work — implementation committed; verification remains open

Canonical owner:
- `src/styles/studio-split-icon-section.css` now owns square icon group size-tier variables, shell width/height/border/radius, child sizing, square internal dividers, rounded outer faces, focus outline, disabled state and visible animation overflow.
- `src/styles/studio-control-entry.css` loads the canonical geometry owner after the requested-refinements layer.
- Group-specific geometry blocks were removed from `studio-control-system.css`, including the late legacy black-shell/black-divider block and redundant face/overflow rules.
- `studio-control-distill-overrides.css` remains free of group geometry.
- The retired `studio-square-icon-group-dividers.css` no longer exists or imports.

Files changed:
- `package.json`
- `scripts/audit/split-icon-single-source.test.mjs`
- `src/styles/studio-control-entry.css`
- `src/styles/studio-split-icon-section.css`
- Deleted `src/styles/studio-square-icon-group-dividers.css`
- This receipt and `docs/ui/studio-work/tasks.json`

Before/after screenshots:
- Not captured. Browser/runtime access is unavailable in this session; visual verification remains outstanding.

Tests/build/runtime evidence:
- Test-first changes committed before the CSS implementation.
- Added assertions that the duplicate sheet is absent, group border/divider rules are palette-colored, and the canonical geometry layer follows requested refinements. Updated the system audit, CSS ownership audit, primitive tests, catalog tests and focus/geometry audit to reference the canonical owner instead of the former system/divider layers.
- Wired `split-icon-single-source.test.mjs` into `npm run test:studio-control-css-ownership`.
- Tests were **not executed**; no RED/GREEN result is claimed.
- Build/typecheck and desktop/mobile interaction screenshots were not run.

Fixed in source:
- Consolidated effective square group width arithmetic, face width, divider width, size-tier variables, focus/disabled behavior and button-face layout into the canonical stylesheet. Removed the remaining system-layer group selector clusters (including legacy shell, sizing, radius, state and overflow blocks) so the source scan has one production CSS owner.
- Moved canonical split geometry after the requested-refinements layer so it remains authoritative without a second imported sheet.
- Changed square-group outer border and divider strokes from black to the secondary VT12 semantic-pair color; retained rounded first/last face corners and visible overflow for button effects.
- Removed the duplicate stylesheet and its entry import.
- Kept React markup, group selection behavior and circle icon sizing unchanged.

Remaining:
- Run `npm run test:studio-control-css-ownership`, `npm run test:studio-controls`, and `npm run build`.
- Verify desktop/mobile widths and selected/focus states with analyzed screenshots.
- Confirm actual computed group width and square face geometry at all five size tiers.
- Broader STUDIO-22 override cleanup and remaining STUDIO-40 checklist/split-left work remain open.

Blocked/at-risk:
- No executable repository checkout/browser is available through the current GitHub connector.
- This must remain a draft until tests/build/runtime checks run.

Exact next action:
- Open a draft PR against the actual default branch, then run the listed checks in an executable checkout before requesting merge.
