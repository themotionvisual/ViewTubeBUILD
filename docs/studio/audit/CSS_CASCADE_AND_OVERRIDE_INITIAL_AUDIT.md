# Studio Controls CSS Cascade and Override — Initial Audit

**Status:** Initial static source inspection; PostCSS audit runner added; generated report and computed-style/browser verification pending  
**Baseline:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`

## Executive finding

The Studio Controls styling architecture is layered and historically accumulated. It has a central 7,095-line system stylesheet, multiple dedicated family sheets, and several correction/recovery/distillation layers. The entry stylesheet explicitly documents an ordered cascade in which later sheets refine or correct earlier ones.

This is not enough evidence to declare the system broken or to delete overrides. It is enough to make CSS ownership, duplicate loading paths, selector collisions, and the cascade order high-priority audit workstreams.

## Source inventory snapshot

The recursive repository tree on the audit branch currently contains:

| Area | Files discovered |
|---|---:|
| `src/studio-ui/` | 79 |
| `src/studio-ui/primitives/` | 63 |
| `src/components/studio-hub/` | 32 |
| Studio-related files under `src/styles/` | 57 |
| Studio-related audit scripts/tests under `scripts/audit/` | 38 |

The 57 style-area files include CSS and style-related test files. These counts are a path inventory, not counts of unique components or runtime-loaded stylesheets.

## Main CSS entry chain

`src/styles/studio-control-entry.css` contains 25 explicit `@import` statements. Its comments describe the intended cascade:

1. Generated size-tier variables.
2. Shared focus contract.
3. Shared system and core rules.
4. Split foundation and field behavior.
5. Distillation and recovery override layers.
6. Side-rail and component-grid geometry.
7. Word-counter and text-input final layers.
8. Numbered interaction corrections and additional family styling.

The stylesheet's comments are useful architecture evidence, but they do not prove that each layer remains necessary or that its selectors still have a single owner.

## Large and override-heavy files

Literal source counts from the baseline branch:

| Stylesheet | Lines | `!important` occurrences |
|---|---:|---:|
| `studio-control-system.css` | 7,095 | 313 |
| `studio-control-recovery-overrides.css` | 461 | 131 |
| `studio-control-corrections-10-31.css` | 296 | 79 |
| `studio-control-fields.css` | 347 | 26 |
| `studio-control-requested-refinements-2026-12-09.css` | 576 | 23 |
| `studio-text-input.css` | 167 | 16 |
| `studio-control-value-toggles.css` | 591 | 7 |
| `studio-component-grid.css` | 116 | 6 |
| `studio-control-distill-overrides.css` | 138 | 4 |
| `studio-control-word-counter.css` | 54 | 4 |
| `studio-split-button-geometry.css` | 130 | 2 |
| `studio-control-motion.css` | 91 | 2 |
| `studio-side-rail-unify.css` | 128 | 1 |

The counts are literal string counts, not a computed-cascade severity score. A selector with `!important` can be intentional; the audit must establish why it exists, whether it still wins, and whether it is compensating for incorrect ownership elsewhere.

## Confirmed duplicate import path to investigate

- `src/studio-ui/index.ts` directly imports `../styles/studio-control-corrections-10-31.css`.
- `src/styles/studio-control-entry.css` also imports `./studio-control-corrections-10-31.css`.

This is a duplicated source import path. The bundler may deduplicate the emitted stylesheet through its module graph, so do not call it a confirmed duplicate runtime injection until build output is inspected. The direct import in the barrel is nevertheless redundant if the entry sheet is guaranteed to be loaded first.

## First-pass selector overlap scan

A source-text selector scan was run against the first 20 of the 25 imported stylesheets:

- 10,161 stylesheet lines scanned.
- 603 literal `!important` occurrences in those 20 files.
- 2,018 distinct normalized selector strings.
- 84 selector strings appeared in more than one stylesheet.
- 89 selector/property pairs had different literal values across files.

The remaining five imported sheets add 49 more `!important` occurrences, bringing the current 25-sheet entry chain to **652 literal `!important` occurrences**.

Representative overlap candidates include:

| Selector | Files involved | Differing declarations observed |
|---|---|---|
| `.vt-studio-legend-label` | system + dated corrections | position, dimensions, padding, border, radius, fill, typography |
| `.vt-studio-44-choice` | system + motion | transition declarations |
| `.vt-studio-44-switch` | system + motion | transition declarations |
| `.vt-studio-floating-field > :is(input, textarea):not(:placeholder-shown) + .vt-studio-floating-field-label` | system + fields + distillation | text stroke and label geometry |
| `.vt-studio-counter` | shared focus + system | outline offset and transition |
| `.vt-studio-dropdown.is-split-left button[data-dropdown-trigger="true"] [data-vt-studio-split-label]` | system + recovery | padding |
| `.vt-studio-side-counter__actions` | system + side-rail unification | width, min-width, row geometry |

**Interpretation warning:** This was a first-pass regex scan, not a PostCSS cascade evaluator. It does not fully preserve nested `@media` / `@supports` / keyframe ancestry, selector specificity, source order, inheritance, or `!important` precedence. Some differences may be intentional responsive or reduced-motion variants. These are candidate ownership conflicts, not confirmed visual bugs.

**Progress:** The audit branch now includes a PostCSS parser in `scripts/audit/studio-primitive-registry.mjs`. It records rules, selectors, properties, values, source lines, `!important`, custom-property declarations/references, stylesheet `@import` edges, parse errors, and enclosing at-rule context. Exact selector/property repeats are classified as same-context overlaps or cross-context variants. The report deliberately does not claim computed cascade precedence.

**Next step:** Run the generated report on the current PR head, inspect the artifact, then compare the highest-risk declarations using actual stylesheet load order, selector specificity, cascade layers, and computed browser styles at the supported viewport/state matrix.

## Other stylesheet clusters requiring ownership review

The tree includes several related naming clusters that should be compared at selector and behavior level:

- Control base/system: `studio-control-system.css`, `studio-control-core.css`, `studio-control-entry.css`.
- Recovery/correction: `studio-control-recovery-overrides.css`, `studio-control-corrections-10-31.css`, `studio-control-requested-refinements-2026-12-09.css`, `studio-control-distill-overrides.css`.
- Split geometry: `studio-control-split.css`, `studio-split-foundation.css`, `studio-split-button-geometry.css`, `studio-split-icon-section.css`, `studio-side-rail-unify.css`.
- Field geometry: `studio-control-fields.css`, `studio-field-parity.css`, `studio-text-input.css`, `studio-text-caret.css`, `studio-closeable-badge-text.css`.
- Upload geometry: `studio-upload-frame.css`, `studio-upload-frame-geometry.css`, `studio-upload-geometry.css`.
- Family/component sheets: component grid, word counter, value toggles, dashboard primitives, dropdown geometry, tag editor box, and other module-specific sheets.

These clusters may contain legitimate separation of concerns. They are also the highest-value places to search for duplicated selectors, repeated declarations, and overrides that should be moved back to their owning component/family sheet.

## Required next audit actions

1. Parse every stylesheet with PostCSS (or the repository's existing CSS parser) and extract selectors, declarations, at-rules, source order, and `!important` usage.
2. Build a selector-to-file ownership map.
3. Identify duplicate selectors across files and compare their declarations and import order.
4. Identify selectors that target the same primitive through different class/data-attribute paths.
5. Trace CSS imports from the public Studio barrel, component modules, and application entry points to determine actual runtime load paths.
6. Inspect the production build's emitted CSS to verify whether duplicate import paths are deduplicated.
7. Compare generated tokens with handwritten declarations and component-level inline custom properties.
8. Verify the no-black rule only on dashboard/widget CSS UI components and primitives. Do not apply it to Studio Controls; evaluate Studio Controls against its separate component-specific visual contracts.
9. Replace compensating overrides with correct ownership only after a regression test demonstrates the expected behavior.
10. Preserve the order of necessary layers until browser-level parity tests prove a safe consolidation.

## Initial risk assessment

- **P1 investigation:** central system stylesheet has substantial size and override density; establish which declarations are authoritative.
- **P1 investigation:** recovery and dated correction files may encode essential regression fixes; reconcile them with their original bug reports and commits before any cleanup.
- **P2 investigation:** duplicated correction stylesheet import path in the barrel and entry sheet.
- **P2 investigation:** similarly named split, field, and upload geometry sheets may overlap.
- **P2 investigation:** source order and specificity may conceal contradictory declarations that ordinary static tests do not detect.

The initial source-count/regex scan did not itself change CSS. A separate narrow regression repair on the audit branch added the explicit transparent outer-shell rule to `studio-control-fields.css`; this is pending current-head CI and browser verification.
