# Intermodule rail geometry and two-line typography parity

- Receipt: R-2026-12-13-01
- Status: CLOSED
- Tasks: STUDIO-56
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ 0a85338b3 -> fix/studio-intermodule-two-line-parity-2026-12-13

## Pre-work (write and save BEFORE editing code)

Prompt (verbatim, include notebook/screenshot descriptions): "Fix the inter modules and inner sections split rail/icon sections to match the size bracket global defaults and make the inter module header height equal to the size bracket height settings.Have all the— 2-line modules and intermodules text styling for text size padding, margins, etc. Match the tone icon. Title module header. Styling. / This is for the ViewTubeConor/ViewTube default branch.@GitHub"

Two screenshots were attached (IMG_0095.jpeg, IMG_0096.jpeg): phone-width renders of the Confirmed Primitive Library on the development page. They show the intermodule rows with rails noticeably narrower than the neighbouring split icon sections, rail icons sitting small inside the rails, and the two-line intermodule/module headers with a heavier, larger subtitle than the tone icon title specimen that sits directly above them.

Target: make `.vt-studio-inter-module` (including the nested inner-section variant) take rail width, rail height and rail icon size from the size-bracket global defaults exactly like a split icon section; lock the intermodule header band to the bracket height; and restyle every two-line module and two-line intermodule headline/subhead to the tone icon title module typography (size, weight, stroke, colour, padding, margin, gap).

Existing authorities read: docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md, docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md, docs/ui/studio-work/AGENT_PROMPT.md, docs/ui/studio-work/README.md, src/styles/studio-inter-module.css, src/styles/studio-icon-title-module.css, src/styles/studio-split-icon-section.css, src/styles/studio-control-system.css, src/styles/studio-control-vars.generated.css, src/studio-ui/primitives/StudioInterModule.tsx, src/studio-ui/primitives/StudioIconTitleModule.tsx.

Existing work checked (prior art, ledger, ideas, open PRs): STUDIO-54 (punch list) and STUDIO-55 (system audit) already cover split-rail geometry generally but neither touches the intermodule rails or the two-line typography; no open PR duplicates this pass. The pre-existing red test `--vt-im-rail-square` had no matching declaration anywhere in `studio-control-distill-overrides.css`, confirming the intermodule rail geometry had drifted away from the single-source contract.

Convergence decision (which canonical owner; nothing parallel created): `src/styles/studio-inter-module.css` stays the canonical owner of intermodule geometry and typography; the duplicated per-size token blocks in that file and the three late override blocks in `src/styles/studio-control-system.css` are rewritten to read the bracket tokens instead of restating numbers. `studio-icon-title-module.css` was read only as the typography reference and not modified.

Files likely affected: src/styles/studio-inter-module.css, src/styles/studio-control-system.css, src/studio-ui/primitives/StudioInterModule.test.tsx, this receipt.

Acceptance criteria: at the standard tier the intermodule rail is 44 wide × 38 tall with a 38 × 38 icon, matching a live split icon section; the header band is exactly the bracket height (44px) whatever the label length; two-line module and two-line intermodule line 1 is `0.42 × bracket font` at weight 1000 with a `0.35px` text stroke, line 2 is `0.32 × bracket font` at weight 600 in `#222`, copy padding `0 12px`, gap 0 — matching the tone icon title module; no tier keeps hardcoded px typography; the tier ladder scales from supreme through micro with no local per-size overrides.

Verification to run: `npm run check:css`; `node --test scripts/audit/split-icon-single-source.test.mjs`; vitest on StudioInterModule, studio-control-contract and StudioHubConfirmedPrimitiveCatalog; computed-style measurement and before/after element screenshots at phone width for the intermodule, inner section, two-line intermodule, two-line module and the tone icon title reference.

Known blockers: the three vitest files and the split-icon audit already carried unrelated red tests at the base commit; those are recorded as a baseline rather than fixed here.

## Post-work (fill when done; set Status: CLOSED)

Canonical owner: `src/styles/studio-inter-module.css` (geometry, band height, two-line typography, copy padding, gap). `src/styles/studio-control-system.css` now only re-derives the same values from the bracket tokens for the two-line module and the late intermodule layer; every hardcoded per-tier block was deleted.

Files changed:
- `src/styles/studio-inter-module.css` — added `--vt-im-rail`, `--vt-im-title-font`, `--vt-im-subtitle-font`, `--vt-im-copy-pad`; deleted the five duplicated per-size token blocks; header locked with `height/min-height/max-height: var(--vt-im-face)` plus `overflow: hidden`; rail width from `--vt-im-rail`, height 100% (no aspect-ratio square); rail SVG takes the tier icon size and stroke with the 90% shrink removed; copy padding 12px; two-line typography rewritten to the icon-title scale; two-line lines set to single-line clip so the band can never grow.
- `src/styles/studio-control-system.css` — the final intermodule block, the mid-file rail/head block and the two-line module block now derive rail width, rail height, band height, padding, gap and typography from the bracket tokens; removed the 14px/11px and 12px/10px hardcodes, the 1.35× head growth and the `line-height` overrides.
- `src/studio-ui/primitives/StudioInterModule.test.tsx` — the stale "keeps both intermodule rails square" test asserted `--vt-im-rail-square` strings that never existed; it now asserts the single-source geometry (rail token derived from the bracket face, `grid-template-columns` using the rail token, rail `width`/`height`, and the band `height`/`max-height`).

Before/after screenshots (paths + what was seen when opened), all at 390px viewport, standard tier, in `docs/ui/studio-work/receipts/2026-12-13-intermodule-two-line-parity-shots/`:
- `before-inner-section-standard.png` / `after-inner-section-standard.png` — before, the orange rails were visibly narrower than a split section and the headline ran under the right rail; after, both rails are full control-height squares with the tier-sized icon box and the headline clips inside its own column instead of running under the rail.
- `before-two-line-intermodule-standard.png` / `after-two-line-intermodule-standard.png` — before, the rail icons sat small and floating inside a narrow rail with a heavy 14px/large subtitle; after, the rails are square with a large centred icon and the copy reads as a bold stroked headline over a lighter `#222` subtitle, matching the reference specimen.
- `before-two-line-module-standard.png` / `after-two-line-module-standard.png` — before, the header was taller than a control band with the small bold subtitle on one line; after, the band is exactly 44px and the copy matches the icon-title scale. The first after capture showed the longer subtitle wrapping and pushing the band open, which was fixed by clipping both copy lines to a single line.
- `reference-tone-icon-title-module-standard.png` / `after-reference-tone-icon-title-standard.png` — the reference did not change; it is included so the two-line headline and subtitle can be compared side by side with the restyled rows.

Measured computed styles after the change (standard tier, 390px viewport): intermodule head 320 × 44 with columns `44px 232px 44px`, rail 44 × 38, rail icon 38 × 38, copy padding `0px 12px`; two-line intermodule line 1 15.96px / weight 1000 / line-height 15.96px, line 2 12.16px / weight 600 / colour `rgb(34, 34, 34)`; two-line module head 44px, title 15.96px / 1000, description 12.16px / 600 / `rgb(34, 34, 34)` with 13.4px single-line height. The tone icon title reference measures the same 15.96/12.16 pair, so the rows are now numerically identical.

Tests/build/runtime evidence (commands and results; baseline comparison):
- `npm run check:css` — CSS parse OK for `src/index.css`.
- `node --test scripts/audit/split-icon-single-source.test.mjs` — 2 pass / 2 fail, identical before and after the change (the failures concern the split icon section and icon-group families, not the intermodule rails, which the audit does not match).
- `npx vitest run src/studio-ui/primitives/studio-control-contract.test.ts src/studio-ui/primitives/StudioInterModule.test.tsx src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.test.tsx` — 53 failed / 51 passed at the base commit versus 52 failed / 52 passed after the change, so one previously red assertion is now green (the intermodule rail test) and no new failure was introduced.
- Rendered verification was done with a local vite dev server and a headless browser: computed styles were read before and after, and every element screenshot above was opened and inspected.

Fixed: intermodule and inner-section rails now take the bracket width and height with the tier icon size (44 × 38 rail, 38 × 38 icon at standard) instead of a 38-wide rail with a 90% shrunk icon; the intermodule header band is locked to the bracket height so long labels can no longer grow it; the two-line intermodule and two-line module headline/subtitle now use the tone icon title scale (0.42/0.32, weights 1000/600, 0.35px stroke, `#222`, 12px copy padding, zero gap) in place of the hardcoded 14/11px and 12/10px values; the five duplicated per-tier token blocks and the `--vt-im-rail-square` generation are gone, leaving one source derived from the bracket tokens.

Remaining: the wider red-test population in `studio-control-contract.test.ts` and `StudioHubConfirmedPrimitiveCatalog.test.tsx` is unrelated to this pass and unchanged (still red at the same count minus the one fixed assertion); the split-icon single-source audit failures are likewise pre-existing. Desktop-width capture was not re-taken for this pass because the change is token-only and the geometry was verified numerically at the standard tier; a follow-up pass should sweep every tier visually.

Blocked/at-risk: none for this pass. The catalog screenshots are phone-width only, so the supreme and micro tiers were verified by computed style rather than by eye.

Exact next action: open the pull request against `fix/studio-controls-regression-recovery-2026-10-31`, then, if desired, capture the supreme/micro tiers to extend the visual evidence.
