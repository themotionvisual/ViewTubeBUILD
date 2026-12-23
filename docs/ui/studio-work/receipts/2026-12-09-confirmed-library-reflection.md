# Reflect the 2026-12-09 design changes in the Confirmed Primitive Library

- Receipt: R-2026-12-09-04
- Status: CLOSED
- Tasks: STUDIO-53
- Branch/Commit: agent/studio-field-traits-and-beta-button-design-2026-12-09 (continues R-2026-12-09-03)

## Pre-work

Prompt (verbatim): "Reflect all design changes and updates in the confirmed primitive library modules and representatives sections"

Target: make the catalog itself report the contract that the code now implements, in both halves of the page — the direct representative ledger and the per-family modules.

Existing authorities read: `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`, `confirmedCatalogTaxonomy.ts`, `StudioHubConfirmedPrimitiveCatalog.test.tsx`, `confirmedCatalogCoverage.test.ts`, `confirmedCatalogRecovery.test.ts`, `confirmedCatalogTaxonomy.test.ts`, `src/studio-ui/primitives/StudioControls.tsx`, `src/styles/studio-control-system.css`, and the R-2026-12-09-03 receipt.

Convergence decision:
- The catalog already renders production components, so most design changes arrived for free. The stale parts were the prose contract (Global Defaults and exceptions list) and the specimen coverage: the spectrum tag only ever showed its 16px bracket, and the closeable badge was still labelled a fixed 20px exception.
- Titles are asserted by the inventory and recovery tests, so the two renamed modules were updated in the taxonomy, the concise-header map, and the test expectation in the same edit.

## Post-work

Modules updated:
- `StudioSpectrumTag · 16px Default + 20px Bracket`: 16px / 10px default grid stays, a 20px / 16px grid is added, and the selected-state row shows both brackets. Notes state the 15px donor height is retired, the 2px perimeter is 50% text + 50% fill, and tracking is 0. The provenance token line was also broken (`height` already carries its unit, so the template was rendering "16px default / 20px expandedpx"); it now interpolates the registry values without an appended unit.
- `StudioCloseableBadge · Size System · 44 / 28 / 20 / 16 / 12`: replaces the fixed-20px module. Shows the full ladder plus the default compact 20px render, and documents that type is 90% of the tier height with 0 tracking.
- Field modules (`Studio Text Input`, `Studio Text Area`, `Studio Text Box`, the five split-input families): each now states the edge-flush right inset, the wide block caret, and — for the split families — that the icon rail is a fixed 1x1 square so the primary fill cannot extend out of the right section.
- `Studio Counters` and `StudioDoubleSplitWordCounter`: the counters module states that the chevron action is imported from the word counter, and the word counter is named the chevron source of record (82% height, 3.75 stroke, transparent faces).
- `Square Icon Button` and `Circle Icon Button`: both state that the icon svg box comes from `studio-split-icon-section.css`.
- `StudioRadio` provenance: the outline is described as derived from size + stroke width (stroke x 0.65) rather than a focus value.
- `Studio Tag Input Editor`: the spectrum spec now describes the 16px and 20px brackets instead of the retired 15px row.
- Global Defaults + Exceptions: tracking corrected from -0.02em to 0; the caret line now records the zero right inset and the wide caret; the vault spectrum tag entry rewritten to the two-bracket contract with the 50/50 border mix; the closeable badge entry rewritten to the 44/28/20/16/12 ladder with compact as the default; the square/circle entry records the shared icon source; the focus line records the stroke-derived outline.

Representatives updated:
- Text Input, Text Area, and Studioarea rows are labelled with the edge-flush and block-caret trait.
- Closeable Badge gets a default-compact row plus a five-tier ladder row.
- Spectrum Tag shows both brackets in one row.

Files changed: `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`, `src/components/studio-hub/confirmedCatalogTaxonomy.ts`, `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.test.tsx`, `docs/ui/studio-work/tasks.json`, and this receipt with its screenshots folder.

Before/after screenshots: the library was mounted in a throwaway harness at 1280px wide, device scale 2, with every `details` element open.
- `2026-12-09-confirmed-library-reflection-shots/spectrum-tag-module.png`: the module now shows the 16px grid, the both-bracket selected row, and the 20px grid, with the corrected provenance line and no ellipsized labels.
- `2026-12-09-confirmed-library-reflection-shots/closeable-badge-module.png`: the ladder row renders 44 / 28 / 20 / 16 / 12 side by side, followed by the unchanged default compact 20px render.
- `2026-12-09-confirmed-library-reflection-shots/closeable-badge-ladder.png`: the ladder at 8x device scale, confirming the micro tier's label and close control do not collide (measured 3.59px gap).

Tests/build/runtime evidence: `npx vitest run src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.test.tsx` fails 37 tests by the same names as base `6cfde9497`; `confirmedCatalogCoverage`, `confirmedCatalogRecovery` and `confirmedCatalogTaxonomy` pass 19/19; `npm run audit:confirmed-catalog` passes including unique representative rows; `npm run audit:studio-work` is ok; the Vite build is green; Playwright measured 87 tags at 16px (10px type, 2px border) and 36 at 20px (16px type, 2px border) with zero overflow, badges at 44 / 28 / 20 / 16 / 12, and module row labels rewritten until `scrollWidth === clientWidth`. Screenshots: `spectrum-tag-module.png`, `closeable-badge-module.png`, `closeable-badge-ladder.png`.

Remaining: the catalog's Global Defaults prose still describes some unrelated older traits (for example the input typography sentence and the shadow policy wording) that were not part of the 2026-12-09 notes; those were left untouched. The `StudioSpectrumTag` provenance imports line still lists `VaultAssetModule`, which is the founding consumer rather than a runtime dependency.

Exact next action: open the PR body update for R-2026-12-09-04 and confirm the spectrum tag and badge modules render correctly in the deployed library at mobile width.
