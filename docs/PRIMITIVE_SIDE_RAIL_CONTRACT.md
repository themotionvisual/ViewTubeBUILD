# Primitive-level side-rail button contract

**Scope:** Global Studio Controls primitives, not grid-only.

Applies to side counters, side toggles, double side toggles, arrow toggles, bar toggle arrows, and dropdown chevron rails. The Component Grid composes primitives only and never redefines rail width, chevron size, or press animation.

## Canonical metrics

- `--vt-side-rail-size` aliases the active `--vt-studio-control-height`.
- Rail width equals the control height: supreme 60px, standard 44px, compact 28px, mini 20px, micro 12px.
- Stroke and radius come from the active size tokens. Supreme uses the standard stroke/radius system; micro follows mini stroke/radius.

## Chevron size and weight (revised 2026-12-16 / 2026-12-17)

One chevron weight everywhere: the left/right chevron button used by bar toggles (owned by `studio-chevron-button.css`) is the reference. Rendered line weight is the same stroke 2.5 on every chevron.

- **Left/right bar-toggle chevron buttons:** glyph box 82% of the control height, stroke 2.5.
- **Stacked up/down chevrons** (side counter, side toggle, double side toggle, double-split bar toggle): a smaller version of the same chevron. The glyph stays the half-cell size (0.41 of the control height) and its stroke is `2.5 * .82 / .41` (about 5 viewBox units) so the rendered weight equals the left/right chevron. The older rule (about 62% of the rail, stacked glyphs 72% of that, default stroke) is retired.
- **Spinning dropdown chevrons** (StudioDropdown, StudioSplitLeftDropdown, chevron dropdowns, legend multi dropdown, collapsing module head, video catalog dropdown): glyph box 82% of the control height and stroke 2.5, via `--vt-chevron-glyph-ratio` and `--vt-chevron-stroke` in `studio-chevron-motion.css`. Rotation, drop-and-rise open motion and easing also live in that sheet.

## Click pop

- Side-counter, side-toggle and bar-toggle chevron buttons share `vt-studio-counter-pop` on `:active`; reduced-motion disables the animation.
- Every chevron button (including the spinning dropdown chevrons) also pops on click through `studioChevronPop.ts` (imported by `src/studio-ui/index.ts`). One delegated `pointerdown` listener sets `data-vt-chevron-pop` on the pressed button's chevron glyphs for about 220ms, and `studio-chevron-pop.css` runs `vt-studio-chevron-click-pop` (scale 1, 1.24, 1 over 180ms). This does not depend on `:active`, which is skipped or too brief on touch browsers.
- The listener finds glyphs by lucide class names (`lucide-chevron-up`, `-down`, `-left`, `-right`, `lucide-chevrons-up-down`) and by the known dropdown, legend and collapsing-module chevron containers. A chevron button built from a custom SVG must be added to the selector list in `studioChevronPop.ts`.
- `StudioValueToggles.tsx` keeps `StudioSplitShell`; arrow buttons must not set inline dimensions.

## Ownership

1. `studio-side-rail-unify.css`, loaded from `studio-control-entry.css`, owns shared rail geometry after legacy family styles.
2. `studio-chevron-button.css` owns the left/right chevron button and the stacked chevron stroke; `studio-chevron-motion.css` owns the spinning dropdown chevron size, weight and motion; `studio-chevron-pop.css` + `studioChevronPop.ts` own the click pop.
3. `studio-control-system.css` must not retain the old hard-coded 38px arrow rail or SVG sizing.
4. `StudioControls.tsx` and `StudioValueToggles.tsx` retain production primitive markup and interaction.
5. `studio-component-grid.css` owns placement, gaps, equal-height rows, and optional square corners only.

## Acceptance

Verify without any grid present: standard side-counter rail width and standard side-toggle arrow column are both 44px; compact 28px; mini 20px; micro 12px; supreme 60px. Check that a stacked up/down chevron, a left/right bar-toggle chevron and a dropdown chevron have the same visual line weight, and that each pops on a quick tap on a phone. Check the confirmed catalog, Brain, Settings, and Hub. Grid specimens must use real Studio primitives, not demo shells.
