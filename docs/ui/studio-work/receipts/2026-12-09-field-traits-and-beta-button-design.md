# Field traits, tag and badge ladders, shared counter chevrons, beta button design

- Receipt: R-2026-12-09-03
- Status: CLOSED
- Tasks: STUDIO-14, STUDIO-46, STUDIO-47, STUDIO-48, STUDIO-49, STUDIO-50, STUDIO-51, STUDIO-52
- Branch/Commit: agent/studio-field-traits-and-beta-button-design-2026-12-09 (branched from f601be84e)

## Pre-work

Prompt (verbatim): the request arrived as two handwritten notebook pages with no typed text.

Page 1:
- "ELIMINATE INPUT TEXT SPACING ON RIGHT SIDE SO TEXT FLOWS INTO EDGE"
- "CREATE NEW BETA BUTTON DESIGN MODULE W/ INTENT TO REINTRODUCE BUTTON SHADOWS + MOUSE HOVER/CLICK TRANSITIONS. START W/ BUTTON, SPLIT BUTTON, SQUARE ICON BUTTON + CIRCLE ICON BUTTON IN STANDARD SIZE. BUTTONS ARE MOVED UP AND LEFT 3×3 WITH 50% SECONDARY COLOR SHADOWS OCCUPYING THE STANDARD LOCATION. MOUSE HOVER = -1.5² CLICK = -3² FIND CLICK TRANSITION ANIMATION CODE IN OLD BRANCHES"
- page number "15"

Page 2:
- "RETURN THE WIDE CARET FOR ALL TEXT INPUTS + AREAS"
- "CHANGE SPECTRUM TAGS BORDER COLOR TO 50% TEXT COLOR + 50% BG COLOR"
- "IMPORT SQUARE ICON - ICON SIZING FROM SPLIT ICON SOURCE"
- "CHANGE ALL TRACKING FOR TEXT TO 0"
- "IMPORT DOUBLE SPLIT STUDIO COUNTER CHEVRON/BUTTON DESIGN FROM DOUBLE SPLIT WORD COUNTER SOURCE"
- "CHANGE SECONDARY OUTLINE FROM FOCUS TO SIZE + STROKE WIDTH"
- "CHANGE SPECTRUM TAGS TO 16PX HEIGHT W/ 10PX TEXT + ADD 20PX SIZE W/ 16PX TEXT 2PX BORDER"
- "ALIGN CLOSEABLE BADGE TO SIZE SYSTEM. CURRENT 20PX VERSION IS COMPACT SIZE"

Reading decisions (explicit, because the notes are shorthand):
- "moved up and left 3×3" is a 3px `translate(-3px, -3px)` with a `3px 3px` cast in the button's standard location, so the cast fills the space the button left. "50% SECONDARY COLOR SHADOWS" is `color-mix(in srgb, secondary 50%, transparent)`.
- "MOUSE HOVER = -1.5²" is `translate(-1.5px, -1.5px)` with a matching 1.5px cast. "CLICK = -3²" is read as the full 3px lift being spent: the button seats at `0 0` with no cast, which is what a 3px press looks like from a 3px rest.
- "FIND CLICK TRANSITION ANIMATION CODE IN OLD BRANCHES": every branch was searched. The only older press-shadow code is `button.vt-studio-resource-split-button:hover { translate(-1px,-1px); box-shadow: 3px 3px 0 #000 }` and `.is-active { translate(-2px,-2px); box-shadow: 5px 5px 0 #000 }` in `studio-control-system.css` history. No `translate(-3px,-3px)` hover code exists anywhere, so the transition timing is new: 120ms `cubic-bezier(.2,.8,.2,1)` on `translate` and `box-shadow`.
- "SECONDARY OUTLINE FROM FOCUS TO SIZE + STROKE WIDTH": the secondary outline width is now written by the token emitter as `calc(strokepx * focus-width-ratio)` per tier, which reproduces the previous 1.95 / 1.3 / 0.975 / 0.65 constants from the stroke ladder instead of restating them.
- "CURRENT 20PX VERSION IS COMPACT SIZE": the badge gets a dense ladder of 44 / 28 / 20 / 16 / 12 (supreme / standard / compact / mini / micro) and its default variant becomes `compact`, so rendering at the default is unchanged while every tier is one proportional step.

Target:
1. No right inset on single-line fields and textareas; the wide block caret back on every input, area, counter and contenteditable.
2. Spectrum tags: 50/50 text+fill border, 16px default at 10px type, plus a 20px size at 16px type with a 2px border.
3. Square icon buttons take their icon sizing from the split icon source.
4. All Studio text tracking at 0.
5. Studio counter chevrons imported from the double-split word counter design.
6. Secondary outline derived from size and stroke width.
7. Closeable badge aligned to a real size ladder.
8. A new beta button design module that reintroduces shadows and hover/press travel without changing canonical buttons.

Existing authorities read: `docs/domains/STUDIO_CONTROLS.md`, `src/studio-ui/tokens.ts`, `scripts/emit-studio-control-vars.mjs`, `src/styles/studio-control-entry.css`, `studio-control-system.css`, `studio-text-input.css`, `studio-text-caret.css`, `studio-split-icon-section.css`, `studio-control-value-toggles.css`, `src/studio-ui/primitives/StudioControls.tsx`, `StudioValueToggles.tsx`, `scripts/audit/split-icon-single-source.test.mjs`, and the confirmed catalog + taxonomy.

Convergence decision:
- Every trait is resolved by moving ownership to the sheet that already owns it rather than adding another correction layer. Task 1 extends `studio-text-input.css` (the declared last field layer). Task 3 extends `studio-split-icon-section.css` (the declared single icon-geometry owner). Task 5 extends the word-counter block in `studio-control-value-toggles.css` (the declared source of the chevron action design).
- The beta button design is a scoped exception, not a new default: a new stylesheet and module under `.vt-studio-beta-button-design`, guarded by its own audit.

## Post-work

Canonical owners: `src/styles/studio-text-input.css` (right inset), `src/styles/studio-text-caret.css` (caret), `src/styles/studio-split-icon-section.css` (all icon geometry), `src/styles/studio-control-value-toggles.css` (counter chevron action), `src/styles/studio-control-system.css` (spectrum tag and closeable badge ladders), `scripts/emit-studio-control-vars.mjs` (secondary outline derivation), and `src/styles/studio-beta-button-design.css` + `src/styles/studio-beta-button-design-module.css` (the beta scope).

Files changed: `src/studio-ui/tokens.ts`, `src/studio-ui/primitives/StudioControls.tsx`, `src/studio-ui/primitives/StudioTagInputEditor.tsx`, `src/studio-ui/primitives/StudioBetaButtonDesignModule.tsx` (new), `src/studio-ui/index.ts`, `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`, `src/components/studio-hub/confirmedCatalogTaxonomy.ts`, `src/features/resource-library/ResourceDocumentRenderer.tsx`, `scripts/emit-studio-control-vars.mjs`, `src/styles/studio-control-vars.generated.css`, `src/styles/studio-control-entry.css`, `src/styles/studio-beta-button-design.css` (new), `src/styles/studio-beta-button-design-module.css` (new), `src/styles/studio-control-system.css`, `src/styles/studio-control-value-toggles.css`, `src/styles/studio-text-input.css`, `src/styles/studio-text-caret.css`, `src/styles/studio-split-icon-section.css`, `src/styles/studio-control-recovery-overrides.css`, `src/styles/studio-control-corrections-10-31.css`, `src/styles/studio-extended-primitives.css`, the twenty other `src/styles/studio-*.css` files whose literal tracking was zeroed, `scripts/audit/studio-text-tracking.test.mjs` (new), `scripts/audit/studio-beta-button-scope.test.mjs` (new), `scripts/audit/split-icon-single-source.test.mjs`, `scripts/audit/studio-counter-primitives.test.mjs`, `scripts/audit/studio-control-parity.test.mjs`, `src/studio-ui/primitives/StudioControls.test.tsx`, `src/studio-ui/primitives/studio-control-contract.test.ts`, `docs/domains/STUDIO_CONTROLS.md`, and this ledger and receipt.

Before/after screenshots: captured with Playwright against the confirmed primitive library mounted in a throwaway harness at 390px wide, device scale 2.
- `docs/ui/studio-work/receipts/2026-12-09-field-traits-and-beta-button-shots/before-spectrum-tag.png` / `spectrum-tags.png`: the tag grows from a 14px pill with 9px type and a hard orange border to a 16px pill with 10px type and a 2px border mixed from the tag text and fill.
- `before-closeable-badge.png` / `closeable-badge.png`: identical 20px pill; the point is that it is now the Compact tier of a declared ladder rather than a one-off exception.
- `before-double-split-input.png` / `double-split-input.png`: the field geometry is unchanged and the text now reaches the inner edge; the doubled placeholder stroke is identical before and after, so it is pre-existing, not introduced here.
- `field-caret.png`: a plain field with `TEXT RUNS TO THE THE EDGE` typed in; the text runs to the right border with no trailing inset, and computed `caret-shape` is `block` with a primary caret colour.
- `beta-button-design.png`, `beta-button-hover.png`, `beta-button-press.png`: the beta module at rest (3px lift, 3px 50% secondary cast), hover (1.5px lift, 1.5px cast) and press (seated, no cast); the split, square and circle representatives carry the same treatment.

Tests/build/runtime evidence: `npx tsc -p tsconfig.app.json` reports the same 33 pre-existing errors as base and none in the touched files; `npm run build` succeeds; `npx vitest run src/studio-ui/primitives` matches base exactly at 75 failed / 171 passed of 246 (compared test-name by test-name against a worktree at f601be84e); `npx vitest run src/components/studio-hub` also matches base (47 failing test names, unchanged); `node --test scripts/audit/*.test.mjs` goes from 192 pass / 99 fail at base to 199 pass / 98 fail with no new failures and one previously red guard now green; `npm run audit:confirmed-catalog`, `npm run audit:studio-work` and `npm run audit:studio-primitive-registry` are green with the same 3 public export gaps as base.

Details:
- `npx tsc -p tsconfig.app.json`: 33 errors, identical set to base.
- `npx vitest run src/studio-ui/primitives`: 75 failed / 171 passed, test-name identical to base after updating two contract assertions to the new zero-tracking and badge-ladder contracts.
- `npx vitest run src/components/studio-hub`: 51 failing tests / 47 unique names, identical to base after adding the beta module to the inventory-backed representative row.
- `node --test scripts/audit/*.test.mjs`: 297 tests, 199 pass, 98 fail versus 291 / 192 / 99 at base. Six new tests pass; `single sources are imported last by the studio entry and globally by index.css` now passes because its tail-slice assertion was stale (two stylesheets had been appended after the caret layer) and is now an order assertion.
- Rendered checks at 390px: computed `padding-right: 0` on a plain text input, `caret-shape: block`, `letter-spacing: normal`; spectrum tag `16px` tall, `10px` type, `2px` border; closeable badge `data-size="compact"` at `20px`; beta button `translate -3px -3px` at rest, `-1.5px` on hover, `0px` while pressed, `0.12s` transitions.

Fixed:
- Field text no longer stops short of the right edge; the right inset is declared once, in the last field layer, and the split corrections layer now defers to it.
- The wide block caret is back across every named field family, and the caret sheet is still the only place that declares `caret-color` / `caret-shape`.
- Spectrum tags carry the 50/50 text+fill border, a 16px default with 10px type, and a 20px size with 16px type, a 2px border and a 5px radius.
- Square and circle icon buttons take their icon box from the split icon sheet; the recovery sheet no longer guesses an icon size.
- Studio text tracking is 0 everywhere, guarded by an audit over every `studio-*.css` file plus `tokens.ts`.
- The numeric counter imports the double-split word counter chevron design: one 82%-of-height chevron box with a 3.75 stroke, transparent rails, and the value panel owning both joins.
- Secondary outline width is derived from each tier's stroke and the focus ratio, so the size ladder is the only source.
- The closeable badge sits on a five-tier dense ladder, with 20px as Compact.
- The beta button design module exists as a scoped, catalogued, documented exception with rest / hover / press states and reduced-motion support.

Remaining: two audit suites still read a `src/studio-ui/primitives/studio-split-text-input.css` that does not exist (`studio-controls-system-audit.test.mjs`, `studio-split-text-input-geometry.test.mjs`) and fail identically at base; `split-icon-single-source.test.mjs` still reports the `square-icon-button-group` geometry that lives in `studio-control-system.css` instead of the split icon sheet (also identical at base); the panel module rail fill still inverts the split-rail selection contract; and every visual check here is at 390px only, with no desktop or tablet pass.

Exact next action: open the beta button design module at desktop width and confirm the 3px lift and cast never clip against a parent with `overflow: hidden`, then decide whether the icon-group geometry migration (fixing the two remaining `split-icon-single-source` failures) belongs to this branch or its own task.
