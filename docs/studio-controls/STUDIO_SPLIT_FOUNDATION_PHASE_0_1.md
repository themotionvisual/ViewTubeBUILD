# Studio Controls split foundation — Phase 0 audit and Phase 1 implementation

## Scope

This change completes the split-foundation audit and establishes one shared owner for split-shell grid geometry. It does not implement word-counter unification (Phase 4), numeric StudioCounter variants (Phase 2), or StudioSlider variants (Phase 3).

## Phase 0 — confirmed source inventory

| Concern | Existing owner | Audit result |
| --- | --- | --- |
| React composition and DOM contract | `src/studio-ui/primitives/StudioControls.tsx` — `StudioSplitShell` and `StudioSplitIconSection` | Keep as the only React composition API. It emits left/right/double layouts, optional face-only composition, field slots, and start/end rails. |
| Shared split grid, shell perimeter, rail divider, label placement | Previously mixed into `src/styles/studio-control-split.css` | Extracted to `src/styles/studio-split-foundation.css` in Phase 1. |
| Split icon section width, centering, SVG sizing/stroke, square icon-group corners | `src/styles/studio-split-icon-section.css` | Remains the only icon-section geometry owner. Do not duplicate its width/height/icon sizing rules in the foundation. |
| Side-toggle and counter stepper stack geometry, internal horizontal divider, interaction | `src/styles/studio-side-rail-unify.css` | Separate family concern; not the shared left/right/double shell. Keep it separate. |
| Five control size tiers | `src/studio-ui/tokens.ts` and `scripts/emit-studio-control-vars.mjs` | Existing height/stroke/radius tokens are sufficient. No parallel split token table is needed. |
| Cascade registration | `src/styles/studio-control-entry.css` | Keep generated tokens first; load the split foundation immediately after the split-family sheet and before field/family refinements. |
| Double-split slider field slot | `src/styles/studio-control-split.css` | Keep as a slider-specific exception, not part of generic shell geometry. |
| Button face, badges, play/pause and top split module adjustments | `src/styles/studio-control-split.css` | Retain narrowly scoped family adaptations; do not move unrelated component behavior into the foundation. |

## Confirmed consumers and constraints

- `StudioSplitLeftButton`, `StudioDoubleSplitButton`, `StudioSplitRightButton`, and `StudioSplitTwoLineButton` compose face-only split anatomy inside a `StudioButton`.
- `StudioSplitTextInput` uses `StudioSplitShell` with a field slot and has its own native-editing/focus geometry. The foundation must not position its label absolutely when `data-vt-studio-split-input="true"` is present.
- Split badges and the play/pause control retain their own component-level perimeter/face rules.
- Icon rail width and SVG size belong to the icon-section stylesheet; the foundation only defines the shell grid and divider ownership.
- Side-toggle and side-counter stepper stacks are not interchangeable with the split icon rails despite sharing square rail proportions.

## Phase 0 — duplication and risk findings

1. The split shell grid, perimeter, rail divider, and label positioning were all colocated in `studio-control-split.css` with slider- and button-specific overrides. This made the foundational ownership boundary difficult to audit.
2. The split shell perimeter was declared both by the generic split shell rule and by a later grouped badge/shell rule. Phase 1 removes the shell from the latter group.
3. Split icon section sizing is intentionally handled by a separate single-source stylesheet. Re-declaring rail width, height, or icon size in the new foundation would create a second owner and is prohibited.
4. `studio-side-rail-unify.css` governs vertically stacked increment/decrement controls, not split-shell layout; it is intentionally not merged into the split foundation.
5. The existing five-tier token architecture already supplies control height, stroke, and radius. A new token generator or duplicate size table would be redundant.

## Phase 1 — implementation contract

- One stylesheet, `studio-split-foundation.css`, owns shared left/right/double shell layout, the shell perimeter, interior rail dividers, and generic label placement.
- `studio-control-split.css` retains slider field-slot rules and component-specific button/badge/play-pause/module refinements only.
- `studio-split-icon-section.css` remains the only owner of split rail dimensions, icon alignment, icon sizing, and icon-group outer-corner geometry.
- `studio-side-rail-unify.css` remains the owner of side-toggle/counter vertical stacks and their interaction states.
- Existing five-tier variables are consumed directly; no new token architecture is introduced.
- Split text inputs keep their field-slot and focus behavior. No numeric counter, slider variant, or word-counter implementation is changed.

## Validation

Run:

```sh
node --test scripts/audit/studio-split-foundation.test.mjs
npm run test:studio-split-text-input-geometry
npm run test:studio-control-css-ownership
npm run test:studio-controls
npm run typecheck
npm run build
```

The repository checkout was not available in the authoring runtime, so those commands must be run in CI or a local checkout before this change is merged.
