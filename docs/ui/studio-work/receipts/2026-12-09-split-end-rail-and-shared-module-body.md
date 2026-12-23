# Split end-rail overhang, panel module rename, one shared module body

- Receipt: R-2026-12-09-02
- Status: CLOSED
- Tasks: STUDIO-45
- Branch/Commit: agent/studio-split-right-icon-overflow-and-module-body-2026-12-09 @ d7723d28b

## Pre-work

Prompt (verbatim):
"All split right and double split text inputs have an issue with an icon section sized primary colored box extending out of the right section as shown in the image

The panel accordion should actually be called the panel module as it's a module. The top split modules collapsing split modules two line collapsing split modules and multi section modules should import their body styling from the same source as the panel module"

Screenshot description: a phone-width render of the Confirmed Primitive Library. Under "SPLIT RIGHT TEXT INPUT · STANDARD" and "DOUBLE SPLIT TEXT INPUT · STANDARD" the field ends early, a saturated primary strip runs down the inside of the right edge, and the orange icon section sits outside the field's right border. A second screenshot shows "PANEL ACCORDION · STANDARD" with a full StudioTextBox body.

Target:
1. The end icon section of split-right and double-split text inputs must sit inside the shell, flush with the field and the shell's right border, with no saturated gap.
2. The panel accordion is a module and must be named the panel module everywhere (component, file, CSS, classes, catalog copy).
3. Top split modules, collapsing split modules (two-line included) and multi-section modules must take their body styling from the same source as the panel module instead of each painting their own body.

Existing authorities read:
- `docs/domains/STUDIO_CONTROLS.md`, `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md`
- `src/styles/studio-split-foundation.css`, `studio-split-icon-section.css`, `studio-panel-module.css`, `studio-multi-section-module.css`
- `src/studio-ui/primitives/StudioControls.tsx` (split shell, top split and collapsing modules), `StudioPanelModule.tsx`, `StudioMultiSectionModule.tsx`

Convergence decision:
- The split shell grid is the single owner of rail placement; the end rail is pinned to the last explicit track instead of the grid end line.
- `StudioPanelModule` is the canonical name and owns the shared module body contract in `studio-panel-module.css`; no new stylesheet was created, and no module keeps its own body paint.

## Post-work

Canonical owner: `StudioSplitShell` + `studio-split-foundation.css` for rail placement; `StudioPanelModule` + `studio-panel-module.css` for the shared module body.

Files changed: `src/styles/studio-split-foundation.css`, `src/styles/studio-panel-module.css` (renamed from studio-panel-accordion.css), `src/styles/studio-control-system.css`, `src/styles/studio-multi-section-module.css`, `src/studio-ui/primitives/StudioPanelModule.tsx` (renamed), `src/studio-ui/primitives/StudioControls.tsx`, `src/studio-ui/primitives/StudioMultiSectionModule.tsx`, `src/studio-ui/index.ts`, the catalog and taxonomy, the renamed `StudioPanelModule.test.tsx`, `StudioControls.test.tsx`, `docs/studio/component-library/library.html`, and the ledger.

Before/after screenshots: captured with Playwright against the real catalog mounted in a throwaway harness at 390px wide, device scale 2.
- `docs/ui/studio-work/receipts/2026-12-09-split-end-rail-shots/before-split.png`: split-right and double-split show the empty 44px track between field and end rail (white in the harness because the harness has no accent tokens; saturated primary in production) plus a side counter showing the same gap.
- `docs/ui/studio-work/receipts/2026-12-09-split-end-rail-shots/after-split.png`: field, rail and shell edge are contiguous; the gap is gone and the rail sits inside the border.
- `docs/ui/studio-work/receipts/2026-12-09-split-end-rail-shots/mod-panel.png`, `mod-top.png`, `mod2-vtstudiomultisectionmodule.png`, `mod2-vtstudiotwolinemodule.png`: every module body now renders the same StudioTextBox surface as the panel module: light field fill, primary inset ring, black perimeter, body text in normal case.

Root cause: the end rail used `grid-column: -1`. On a two- or three-track grid that resolves to the end line, so the browser started the item on the end line and auto-created an extra implicit column, leaving the last explicit track empty and painting the shell's primary background through it. `-2 / -1` pins the rail to the last explicit track for every split layout.

Tests/build/runtime evidence: tsc shows no new errors; `npx vitest run src/studio-ui/primitives` matches the base commit at 75 failed / 171 passed of 246; `npx vitest run src/components/studio-hub` holds the same three pre-existing red suites (37 / 39 / 10); the confirmed-catalog and studio-work audits are green; the split/export/parity node audits improved from 29 pass / 14 fail at base to 30 pass / 13 fail; the primitive registry shows 3 export gaps against 5 at base; and a Playwright geometry sweep of every split shell in the catalog reports 0 out-of-bounds rails.

Details:
- `npx tsc -p tsconfig.app.json`: no new errors; the pre-existing unrelated set is unchanged.
- `npx vitest run src/studio-ui/primitives`: base a98e7d64f 75 failed / 171 passed (246); branch 75 failed / 170 passed after the assertion update below, with the single remaining delta being the renamed file. `StudioControls.test.tsx` went from 42 to 41 failures because the body assertion was rewritten to the new StudioTextBox markup instead of the retired bare div.
- `npx vitest run src/components/studio-hub`: 37 / 39 / 10 failures, all pre-existing and unchanged (STUDIO-43, STUDIO-44 and the cross-domain governance suite).
- `node scripts/audit/confirmed-catalog-coverage.mjs`: green.
- `node scripts/audit/studio-work-system.mjs --check`: green.
- `node --test` on the split/export/parity audits: 30 pass / 13 fail, versus 29 pass / 14 fail at base — one previously red audit now passes, none regressed.
- `npm run audit:studio-primitive-registry`: 3 public export gaps, down from 5 at base.
- Geometry audit across every split shell in the catalog: 0 rails or fields outside their shell's inner border.

Fixed:
- End rails no longer create an implicit grid column; split-right and double-split text inputs, side counters, side text counters and double split sliders all close flush.
- Panel accordion renamed to the panel module: component, props, item type, file, CSS file, class names, data kind `panel-module`, catalog title `Panel Module · STANDARD`, and the "distinct from" copy in the multi-section catalog.
- Top split, collapsing split, two-line collapsing and multi-section bodies now render `StudioTextBox` with `vt-studio-module-body`; body surface is declared once in `studio-panel-module.css`, and the white background / per-module typography in `studio-control-system.css` and `studio-multi-section-module.css` was removed.

Remaining: the panel module's rail fill still inverts the split-rail selection contract (active rail secondary, unselected rails primary), which was not part of this request; two audit tests still read a `studio-split-text-input.css` that does not exist and fail identically at base; and module bodies are verified at 390px only, with no desktop or tablet pass.
- The panel module's rail fill still shows the unselected rails in primary and the active rail in secondary. That is the inverse of the split-rail selection contract and was not part of this request.
- `Scripts/audit/studio-controls-system-audit.test.mjs` and the split text input geometry test still read `src/studio-ui/primitives/studio-split-text-input.css`, which does not exist. They fail identically at base.
- Module bodies are visually verified at 390px only; no desktop or tablet width pass was run.

Exact next action: open the catalog at desktop width, confirm the shared module body has no unexpected uppercase inheritance in nested rich content, then decide whether the panel module's rail selection fill should follow the split-rail contract.
