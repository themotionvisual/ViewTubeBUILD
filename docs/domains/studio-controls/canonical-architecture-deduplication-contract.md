# Studio Controls canonical architecture and deduplication contract

Date: 2026-12-19
Status: implementation contract

## Purpose

Remove duplicate implementations from the Studio Controls source system and the Confirmed Primitive Library (CPL). A visual or behavioral variation must not create a second primitive file when it can be represented as a variant or composition of existing building blocks.

This is a source-level migration: update imports, public exports, catalog registrations, direct primitive representatives, stylesheets, tests, documentation, and consumers. Hiding a duplicate from the CPL is not sufficient.

## 1. Taxonomy

### Element

An element is a building block used inside another primitive or composition. It is not a standalone catalog primitive and must not receive an independent primitive specimen or independent design-system ownership.

Classify these as elements:
- Split icon section / icon rail
- Floating label and fixed label
- Up/down chevron button
- Tooltip
- Reset button
- Bar-toggle cell
- Closeable-badge X button
- Other equivalent adornments, rails, cells, handles, and micro-actions

Elements may have focused source modules when that improves maintainability, but their catalog kind is `element`, not `primitive`. They inherit geometry and tokens from their host unless an explicit contract says otherwise.

### Primitive

A primitive is one reusable, self-contained control with one canonical implementation. Functional, visual, size, and state differences should be expressed through typed variants or props on that implementation.

### Composition

A composition is a layout assembled from multiple elements and/or primitives. A composition may combine controls from different size brackets in one design. It owns arrangement, spacing, alignment, and shell behavior—not duplicate implementations of the child controls.

Examples:
- Interactive checklist: standard and compact inputs, checkboxes, tags, progress indicator, and task actions.
- Video catalog dropdown: controls from multiple size brackets in one menu composition.
- Counter + side toggle: a left counter and right toggle placed in a reusable split shell.
- Other split designs: generic split-shell compositions, not one-off primitive families.

## 2. Canonical duplicate resolution

| Duplicate family | Canonical survivor | Remove from public system and CPL |
| --- | --- | --- |
| `StudioInput` / `StudioTextInput` | `StudioTextInput` | `StudioInput` alias/API, duplicate registrations and styles |
| Studio area alias / `StudioTextArea` | `StudioTextArea` | `Studioarea` alias/API, duplicate registrations and styles |
| `StudioButton` / `StudioActionButton` | `StudioButton` | `StudioActionButton` standalone implementation/API (already retired); use `StudioButton` variants for all actions |
| Two-line button / regular button | `StudioButton` with adaptive text layout | `StudioTwoLineButton`, `StudioSplitTwoLineButton` as separate primitive implementations/files/registrations |
| Play/pause / split-left button | `StudioSplitLeftButton` | Standalone `StudioPlayPauseButton` implementation/file; preserve play/pause behavior as a typed split-left variant |
| Resource Library split button / Resource split button | Existing canonical Resource split button design | Legacy Resource Library split-button implementation; migrate every import and consumer to the canonical Resource split button |
| Counter-side-toggle and other named split designs | Generic split-shell composition | One-off design component/file/CSS and duplicate design-system sections |

Canonical decisions should be verified against the current import graph before deleting any source. If a legacy name is still consumed, migrate that consumer in the same change before deleting the export or file.

## 3. Adaptive text layout is a global default

Single-line primitives must adapt their internal text presentation when the available label region cannot safely contain the content.

- Keep one primitive file and one canonical API.
- Use a measured/available-width-aware layout rule to switch from one line to a two-line stack when the label would overflow.
- Do not require callers to select a separate two-line component.
- Preserve icon rails, hit target, outer dimensions, divider geometry, and size bracket while changing only the text layout.
- Apply the same policy to buttons, badges, dropdown triggers, module headers, and equivalent single-row controls.
- Do not use clipping, ellipsis, or overflow that hides required text as a substitute for adaptive layout.
- Respect explicit opt-outs only when a specific component contract documents why wrapping is unsafe.

The implementation must avoid hydration/layout instability and must have deterministic tests for short labels, long labels, narrow widths, and all supported size brackets.

## 4. Split-shell composition

Split geometry is a reusable layout contract, not a standalone named primitive for every pairing.

- A split shell owns outer perimeter, center divider, rail sizing, and split layout.
- Child primitives own their own semantics, interaction, and content.
- A composition declares which child goes in each region.
- A counter + side toggle is simply a counter in the left region and a side-toggle primitive in the right region.
- Remove bespoke files such as `StudioCounterSideToggleDesign.tsx` and duplicate CSS once their consumers use the generic split-shell composition.
- Do not fork the split shell to support another combination of controls.

## 5. Alignment exception for double/split shells

Global centered alignment defaults must not override split-shell alignment.

For numeric, character, word, text, and similar values in double/split-shell compositions:
- Align the relevant content to the center divider, not to the center of the entire combined shell.
- Preserve intentional padding/margins between the content and the divider.
- The left region's content should resolve against the divider-facing edge of the left region; the right region should resolve against the divider-facing edge of the right region.
- Keep the alignment rule at the split-shell/composition layer so all child primitives inherit it consistently.
- Add regression coverage for asymmetric content lengths and every supported split orientation.

## 6. CPL and Direct Primitives catalog rules

- Elements must not appear as standalone primitive representatives.
- Primitives appear once per canonical family; variants are shown within that family.
- Compositions appear in the composition section and identify the primitives/elements they assemble.
- Remove duplicate rows and obsolete names after consumers and exports have migrated.
- The Direct Primitives section must label elements distinctly and must not imply they are standalone components.
- The CPL must represent the source architecture, not preserve legacy aliases for historical convenience.

## 7. Migration and verification sequence

1. Inventory every export, source file, import, CSS selector, test, layout-builder entry, CPL row, Direct Primitives row, and documentation reference for the duplicate families above.
2. Add regression tests for canonical exports, forbidden duplicate exports, adaptive text behavior, play/pause split-left behavior, resource split-button consumer migration, element classification, and split-divider alignment.
3. Migrate consumers to canonical APIs and generic compositions.
4. Consolidate styles and token ownership; remove duplicate files and dead selectors only after references are gone.
5. Update the public barrel, layout builder, CPL, Direct Primitives catalog, manifests, and documentation.
6. Run focused tests, typecheck, full test suite, and production build. Capture desktop and mobile CPL screenshots for review.
7. Verify there are no remaining imports, exports, catalog rows, or runtime registrations for removed APIs.

## 8. Acceptance criteria

- Exactly one regular single-line text input primitive: `StudioTextInput`.
- Exactly one multiline text area primitive: `StudioTextArea`.
- Exactly one general-purpose button primitive: `StudioButton`; no duplicate action-button implementation.
- Play/pause is a behavior/presentation variant of `StudioSplitLeftButton`, not a separate component file.
- One canonical Resource split button is used everywhere; the legacy Resource Library split button is absent.
- Elements are classified as elements, not standalone primitives/components.
- Two-line text is adaptive behavior of the canonical one-line controls, not a second primitive family.
- Split layouts are generic compositions using a shared shell.
- Double/split-shell content aligns relative to the center divider with intentional spacing.
- No removed API remains in imports, exports, runtime code, styles, tests, or the CPL.
