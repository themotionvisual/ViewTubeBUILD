# CPL parity Phase 4 - override removal plan

**Date:** 2026-12-10
**Domain Authority:** `docs/domains/STUDIO_CONTROLS.md`
**Parent plan:** `CPL_PARITY_IMPLEMENTATION_PLAN.md`
**Base:** `fix/studio-controls-regression-recovery-2026-10-31`
**Status:** PLAN. Nothing in this document has been executed. No CSS is changed by this document.

## Scope
Retire `src/styles/studio-control-requested-refinements-2026-12-09.css` (13 sections) by moving each section into its owning sheet, one slice per PR, gated by the CPL parity probe. This file declares itself the final layer that must stay imported last from `studio-control-entry.css`, so it wins over the family, distill and recovery sheets. That ordering dependency is the override cascade this phase removes.

## Rules (from the parent plan)
- One owner per primitive. Catalog CSS controls placement only.
- Nothing is deleted without computed-style proof; archive instead (see `archive/stale-studio-root-duplicates-2026-12-09/MANIFEST.json`).
- One small PR per slice. Generated CSS comes from the emitter only.
- No visual certification claim without rendered, opened screenshots.
- Each PR reverts independently.

## Preconditions (Gate 3 to 4)
1. Phase 3 complete: catalog CSS is placement-only.
2. Phase 2 complete: Representatives and family modules render one specimen definition; probe shows zero props-drift rows, zero unverified targets, zero wrapper fallbacks.
3. Representatives-only tiers (28 desktop / 35 mobile in the latest matrix) are classified as pairing failures or real coverage gaps.
4. Desktop and 390px screenshots exist for every affected family.
5. A baseline matrix is recorded for this file's selectors with the sheet loaded.

## Section disposition
| Section | Content | Proposed owner | Risk |
|---|---|---|---|
| 1 | Split-menu reveal/conceal animation | Shared dropdown/menu sheet | Low |
| 2 | Menu row alignment and spacing (uses `!important`) | Dropdown and legend family sheets | Medium |
| 3 | Legend multi trigger, count badge, CLEAR ALL (uses `!important`) | Legend multi sheet | Medium |
| 4 | Legend multi checkbox rows | Legend multi sheet | Medium |
| 5 | Video catalog closed height (`!important`), filters, tag column | Video catalog sheet | Medium |
| 6 | Module body stroking (four `!important`) | Module shell sheet | High |
| 7 | Secondary focus outlines | Shared focus layer | Low |
| 8 | Beta button doubled shadow offsets | Beta button sheet | Low |
| 9 | Square icon buttons | `studio-split-icon-section.css` (already the declared single source) | Low |
| 10 | Resource library two-line spacing | Resource split button sheet | Low |
| 11 | Closeable badge and tag editor height | `studio-control-system.css` | High |
| 12 | Checkbox geometry (`!important` radius) | Checkbox family sheet | Medium |
| 13 | Double split counter and bar toggle anatomy | Counter and toggle sheets | Medium |

## PR order
1. **PR A - section 11 (closeable badge).** The only section tied to a measured divergence: `StudioCloseableBadge` close button computes 10px / weight 800 in Representatives versus 18px / weight 1000 in modules. Remove the fixed height, min/max-height, border-width and border-radius rules and the `--vt-badge-h` rule. Keep tier height owned by `studio-control-system.css` (`data-size`: supreme 44, standard 28, compact 20; mini 16 and micro 12 per the size system). Add proportional close-button type at all five tiers. Resolve the border/radius conflict with the documented borderless full pill. Gate: probe shows MATCH at every tier and both viewports; add a static test that no fixed badge height remains in the sheet. Before editing, confirm the hypothesis by comparing computed `--vt-badge-h` and `data-size` on both specimens.
2. **PR B - sections 9, 10, 8.** Lowest risk; section 9 already has a documented target.
3. **PR C - sections 1, 7.** Shared global behaviour. Test reduced-motion and focus-visible states.
4. **PR D - sections 12, 13.** Deletion only. Requested design changes to the double split bar toggle (reuse the slider number section, centred cells, tooltip changes) ship in a separate design PR.
5. **PR E - sections 2 to 6.** Remove each `!important` only with a before/after computed-style comparison; check specificity interactions with the `html body` prefixed family selectors.
6. **PR F - retire the file.** Archive with a manifest entry and remove its import from `studio-control-entry.css`.

## Gate for every PR
- Probe at 1280px and 390px shows no new DIVERGENT or MISMATCHED_TARGET rows versus baseline.
- `tsc` at or below the 33 known errors; no new failures in the three red suites.
- Opened screenshots for each affected family.
- Receipt updated with matrix before and after.
- Rollback note: revert the PR.

## Known limits
The probe does not measure rail geometry, icon size, SVG stroke, pseudo-elements or child positions. PRs B, D and E need screenshot or extra computed-style checks for those. Decision D3 (selected-row treatment, STUDIO-25) is open and may affect sections 2 and 4.
