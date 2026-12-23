# Studio Controls Audit — Initial Source Findings

**Baseline inspected:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Status:** Source-level discovery; runtime and full test execution not yet performed.

## 1. Confirmed Direct Representatives coverage

The confirmed catalog source contains a `data-vt-confirmed-representatives` container. Its complete matching `div` region was extracted by balancing nested `div` elements, rather than stopping at the first nested close tag.

- The Representatives container is approximately 42.7 KB of TSX source.
- It contains 102 unique `data-vt-library-component` marker values.
- It includes explicit specimens for both `StudioBarToggleTooltip` and `StudioTagEditorBox`.
- It includes explicit specimens for `StudioComponentGrid`, `StudioComponentGridCell`, and `StudioComponentGridRow`.
- It includes both `StudioLayoutBuilder` and `StudioConfirmedModuleLayoutBuilder` as distinct specimens.
- The tooltip is shown in a labelled “Bar Toggle Tooltip · 40%” specimen with a positioned anchor.
- The tag editor box is shown as a labelled “Tag Editor Box · STANDARD CONTAINER” specimen wrapping a tag editor.
- The component grid specimen composes a 2×2 grid with a cell and a full-width row.

**Conclusion:** These designs are not absent from the Direct Representatives source. The earlier concern that the tooltip, tag-editor container, or grid designs might have been omitted is not supported by this source inspection. Their exact visual quality, interaction behavior, responsive behavior, and parity still require browser verification.

## 2. Taxonomy and public export relationship

The taxonomy currently defines:
- 16 family metadata entries.
- 66 module inventory entries.
- 100 required export entries (count of declared string entries).
- 29 non-specimen export/exclusion entries (count of named exclusion keys).

The Studio UI barrel contains 127 exported names in the inspected export declarations.

A static name-set comparison found:
- Every name in the required-export list is present as a `data-vt-library-component` marker somewhere in the catalog TSX.
- Every required-export name is present in the Studio UI barrel's exported names.
- Five catalog specimen marker values are not in the required-export list:
  - `ResourceLibrarySplitButton`
  - `StudioConfirmedModuleLayoutBuilder`
  - `StudioDropdown-disabled`
  - `StudioChatComposerDock-toolbar`
  - `StudioCollapsingSplitModule-compact`

These five should not automatically be treated as redundant. They may represent an alias, a composition, a state, or a size variant. Their classification needs an explicit policy and trace to their owning component.

**Important limitation:** The count of required entries is not necessarily the count of unique required names. The next pass should calculate duplicate keys, normalize aliases/casing, and compare export names by resolved module rather than regex alone.

## 3. Catalog architecture observations

The taxonomy and rendered catalog have distinct responsibilities:

- `confirmedCatalogTaxonomy.ts` holds family IDs, family metadata, module inventory titles, required exports, non-specimen exclusions, and classification/ordering helpers.
- `StudioHubConfirmedPrimitiveCatalog.tsx` holds actual rendered family components, specimens, state, example composition, and catalog presentation.
- `src/studio-ui/index.ts` is the public export barrel.

This is a valid separation of concerns in principle. The risk is manual duplication between inventory titles, family assignment, required export names, non-specimen exclusions, and the rendered `Family` JSX. The correct consolidation target is a shared typed manifest and automated validation, not necessarily merging the taxonomy and large TSX catalog into one file.

## 4. Specific nested designs verified in source

| Design | Direct Representatives specimen | Initial disposition |
|---|---|---|
| `StudioBarToggleTooltip` | Yes | Retain; verify tooltip geometry, anchor behavior, accessibility and all states |
| `StudioTagEditorBox` | Yes | Retain; verify standalone container design and nested editor composition |
| `StudioComponentGrid` | Yes | Retain; expand coverage for supported columns, rows, spans, gaps and responsive behavior |
| `StudioComponentGridCell` | Yes, nested in grid specimen | Retain; add independent edge-case specimens if the public contract requires them |
| `StudioComponentGridRow` | Yes, nested in grid specimen | Retain; add independent edge-case specimens if the public contract requires them |
| `StudioLayoutBuilder` | Yes | Retain; distinguish from confirmed-module layout builder |
| `StudioConfirmedModuleLayoutBuilder` | Yes | Retain; determine whether its name/contract is public or catalog-internal |

## 5. Potential catalog policy issue

A single `data-vt-library-component` marker currently appears to be used for several semantically different things:
- Public component identity.
- Nested component identity.
- Variant/state identity (e.g. disabled, compact).
- Alias/compatibility identity.
- Composition identity.

That may be convenient for the probe but weakens the meaning of “component coverage.” The audit should introduce explicit dimensions such as:
- `data-vt-library-component` — canonical component identity.
- `data-vt-library-variant` — visual/behavioral variant.
- `data-vt-library-state` — state specimen.
- `data-vt-library-composition` — composition/recipe specimen.
- `data-vt-library-role` — nested/standalone/representative context.

Do not implement these attributes until the probe and catalog consumers are mapped. The goal is to avoid conflating component count with variant and composition count.

## 6. Redundancy is not yet proven

No component should be declared redundant solely because:
- It appears inside another component.
- It shares a visual shell with another component.
- It is not in the required-export list.
- It has a similar catalog title.
- It has a second implementation or alias name.

For every proposed duplicate, compare public API, rendered structure, interaction semantics, CSS ownership, consumers, and compatibility obligations. Record whether it is an alias, wrapper, variant, composition, legacy implementation, or true duplicate.

## 7. Next source-audit actions

1. Parse the full export barrel with the TypeScript compiler API and resolve each export to its source file and symbol.
2. Parse the taxonomy and produce unique/duplicate counts for family IDs, inventory titles, required exports, and exclusions.
3. Parse the catalog JSX to associate each specimen marker with its nearest module title, family, parent marker, props, and source location.
4. Cross-reference all public exports with all component implementations, all consumers, and all specimens.
5. Trace every CSS import from primitives and catalog modules; identify duplicate selectors and ownership conflicts.
6. Inspect the 5 extra specimen markers and classify each as alias, variant, state, or composition.
7. Inspect the tooltip and tag-box CSS and their parent components to verify visual and interaction behavior.
8. Run existing catalog coverage, primitive registry, public-export matrix, CSS ownership, and Studio Controls test scripts from a local checkout or CI runner.
9. Run the updated PR #38 CPL parity probe against the actual `/development` page, not the retired standalone component-library build.
10. Compare the full viewport matrices and distinguish true unmatched designs from pairing/measurement failures.

## 8. Evidence boundary

This report is based on source-file retrieval and static parsing of the named files on the baseline branch. It does not claim:
- The React app builds successfully.
- Existing tests pass.
- The browser renders the specimens as expected.
- The CPL parity probe has been run in this audit session.
- Any styling defect has been confirmed or fixed.
- Any design is safe to remove.
