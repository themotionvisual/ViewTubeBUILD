# Studio Controls — Consolidated Outstanding Work Register

**Date:** 2026-12-11  
**Class:** DOMAIN_WORK_REGISTER / RECONCILIATION  
**Owner:** Studio Controls  
**Authority:** [Studio Controls Domain Authority](../STUDIO_CONTROLS.md)  
**Machine-readable task status:** [Studio work ledger](../../ui/studio-work/tasks.json)  
**Purpose:** Reconcile user-requested changes, the current Studio task ledger, the 50-design audit, and the 100-design improvement register without creating a competing task system.

> **Status rule:** This register is a navigation and reconciliation layer, not a second status database. The `docs/ui/studio-work/tasks.json` ledger remains the source of task status. A design being listed in an audit/register is not proof that it was implemented. A code change is not visually certified until the required runtime evidence exists.

## 1. Executive finding

Studio Controls is not yet fully reconciled or certified. The current workbook contains 54 tasks. Twenty-one remain open, in progress, blocked, or awaiting verification. The latest eleven-item user punch list is recorded as STUDIO-54 with status `needs-verification`; its receipt remains OPEN and explicitly lacks rendered before/after screenshots. The December 11 50-design audit is a static planning audit, not a runtime certification. The December 9 100-design register is an improvement and redundancy backlog, not an authorization to create 100 new primitives.

The highest-risk gaps are:

1. The documented VT12 no-black contract is not consistently reflected in token and CSS source.
2. The control CSS cascade still contains overlapping override layers and duplicate ownership.
3. Confirmed Primitive Library module/representative parity and catalog test reconciliation are incomplete.
4. The latest punch-list changes have not passed full runtime/browser screenshot verification.
5. Several earlier requests remain blocked or need verification, including Layout Builder coverage, dropdown stacking, navigation, responsive size classes, and analytics wiring.
6. The 50-design audit, 100-design register, workbook ledger, and domain authority need to remain cross-linked without duplicating task state.

## 2. Reconciled status vocabulary

Use the status in the machine-readable workbook, interpreted as follows:

- **open:** work has not been completed.
- **in-progress:** implementation or reconciliation is underway.
- **needs-verification:** source changes may exist, but required evidence is incomplete.
- **blocked:** a decision, dependency, or technical constraint prevents safe implementation.
- **done:** completion evidence exists in the task receipt and/or commits; this does not automatically certify unrelated runtime states.
- **superseded:** a later approved instruction replaces the earlier requirement; retain provenance.

Do not convert `needs-verification` to `done` based only on source inspection, a green static assertion, or an implementation note.

## 3. Current workbook tasks requiring attention

This table is a human-readable snapshot of the 2026-12-11 ledger. The JSON ledger remains authoritative and must be refreshed before any later status changes.

| Task | Status | Original request / remaining work |
|---|---|---|
| STUDIO-02 | in-progress | Consolidate duplicate, contradictory, outdated and low-value Studio documentation, skills, plans and handoffs with a no-loss receipt. |
| STUDIO-09 | in-progress | Confirm every supported design, including side/arrow toggle variants, is available in Layout Builder. |
| STUDIO-12 | needs-verification | Reproduce or conclusively close the collapsed-module “Rvs-” label leak; it was not found in source or reproduced. |
| STUDIO-16 | in-progress | Verify dropdown menus render above shell/page stacking contexts in runtime. |
| STUDIO-20 | in-progress | Enforce source, focused tests, build, desktop/mobile, interaction-state and screenshot verification for each change. |
| STUDIO-21 | needs-verification | Verify reusable building-block composition, particularly square icon button integration; tag editor exists. |
| STUDIO-22 | in-progress | Remove redundant/contradictory overrides only after ownership and computed-style proof; residual `!important` layers remain. |
| STUDIO-25 | in-progress | Replace selected-row double-outline treatment with the approved single selected-state treatment. |
| STUDIO-28 | needs-verification | Verify shared focus contract for arrow/side/double-side toggles and counter families; screenshots pending. |
| STUDIO-29 | needs-verification | Verify bar-toggle, double-split slider and left-word slider use the shared secondary-outline source. |
| STUDIO-30 | needs-verification | Complete unified Data Visual module and wire a real Analytics consumer. |
| STUDIO-32 | in-progress | Close floating-label rise/reverse animation verification and ensure no overshoot or visible black gap. |
| STUDIO-33 | blocked | Build the requested sliding-accordion top navigation primitive; dependent design details and approval remain unresolved. |
| STUDIO-35 | blocked | Confirm the breakpoint table/meaning for mobile, tablet, screen and big-screen before implementing responsive size classes. |
| STUDIO-36 | blocked | Integrate the new navigation into AdaptiveNavigationShell only after the primitive and responsive behavior are verified. |
| STUDIO-37 | needs-verification | Verify missing production primitives/overlays, VideoStandIn and open-menu geometry; Publishing Card clipping remains open. |
| STUDIO-38 | needs-verification | Verify removal of excessive light focus fill and shared counter-identical toggle focus in rendered states. |
| STUDIO-40 | needs-verification | Verify square icon-group black-strip correction, checklist palette pairing and square split-left geometry. |
| STUDIO-43 | open | Reconcile the legacy Confirmed Primitive Library test suite test-by-test against current taxonomy and markup; do not delete assertions merely to clear failures. |
| STUDIO-44 | open | Split and reconcile cross-domain Toolbox/SubToolbox/Script Architect test ownership before changing assertions. |
| STUDIO-54 | needs-verification | Complete the December 11 eleven-item punch list and produce the missing-design audit; rendered screenshot verification is pending. |

**Important baseline caveat:** STUDIO-43 records 36/72 source-text assertions red at its stated baseline. STUDIO-44 records 49 cross-domain failures at its stated baseline. Those figures are historical baseline observations, not a fresh test run on the current default branch.

## 4. STUDIO-54 — latest user punch list

The original prompt and acceptance criteria are preserved verbatim in [the December 11 receipt](../../ui/studio-work/receipts/2026-12-11-studio-controls-punchlist.md). The eleven requested changes are:

1. Borderless refresh/reset control using a standard split rail, secondary-color split and spinning double-arrow icon.
2. Restore the wide block caret across text inputs, fields and text areas.
3. Remove borders from closeable badges; inherit global size-bracket typography except text color and text stroke.
4. Decouple square icon-button icon sizing/styles from circle icon buttons.
5. Make interior vertical dividers in square icon-button groups square-cornered.
6. Remove primary body fill and inline stroke from module bodies.
7. Make the bar-toggle split-number readout share the slider split-number source and styling.
8. Restore the 16:9 split-left thumbnail in video dropdown menus.
9. Put the two compact toggles underneath the search bar inside the primary-colored search row.
10. Right-align three equal-width video-row badges; use the requested date/time formats and prioritize three-character view counts.
11. Double beta-button travel/alignment distances from 3px to 6px, with matching transition treatment.

**Evidence and blockers recorded in the receipt:**

- Status remains OPEN; the post-work section is incomplete.
- No rendered before/after screenshots have been captured and analyzed.
- Dependencies were not installed in the cited clone, so Vitest suites could not run there.
- Node test batches matched the recorded base-commit failure set (5/5 and 16/16 identical failures); this is not proof that the visual changes are correct.
- The receipt explicitly notes that native `caret-shape: block` is unsupported in Safari/iOS. Do not claim the CSS-only block-caret request is complete on Safari. Preserve the no-fake-overlay constraint and record browser-specific behavior.

## 5. Highest-priority design-system gaps from the 50-design audit

Source: [Studio Control System — 50 Highest-Priority Designs](../../studio/studio-control-50-design-audit-2026-12-11.md). The audit says it is based on static source inspection and explicitly does not claim browser, computed-style or test certification.

### P0 — fix authority drift before broad migration

| Audit item | Required reconciliation |
|---|---|
| 1. Five-tier size bracket | Keep one token source and generated CSS; verify all families consume the canonical tier values. |
| 2. VT12 palette and semantic pairs | Resolve all text, border, stroke, caret and focus colors through the approved semantic pair. |
| 3. Global defaults / no-black override | Replace superseded black defaults and incorrect resting/focus fills; reconcile typography tracking conflict before changing tokens. |
| 4. CSS architecture and override consolidation | Trace rules to one owner; remove duplicate layers only with tests and computed-style evidence. |
| 7. Split-shell geometry | Keep one shared left/right/double shell, correct square rails and one divider per boundary. |
| 19–24. Regression sweep | Cross-reference the 2026-12-11 punch list, selected-row, floating-label, dropdown, video and field corrections. |
| 37 and 40. High-traffic shell and Studio Hub surfaces | Migrate only after canonical primitives and catalog specimens are certified. |

### P1 — public API, catalog and reusable foundations

- Audit the single public barrel and deep imports.
- Create/verify a global exception registry with owner, scope, rationale and regression test.
- Document and enforce the CSS entry import order.
- Complete Confirmed Primitive Catalog coverage and the standalone HTML library.
- Verify missing or underrepresented text/split fields, toggles, counters, sliders, overlays and video states.
- Keep feature-specific behavior with its owning domain; Studio Controls owns reusable presentation and primitive contracts.

### P2 — breadth and documentation

- Reconcile standalone navigation library with production navigation.
- Align the design register HTML and documentation registry.
- Migrate page/collection surfaces only after the primitive layer is stable.
- Finish the Analytics, Vault, Resource Library, Settings and Brain control-surface audits identified by the 50-design source.

**Do not convert all 50 audit entries into new primitive tasks.** Many are systems, page migrations, verification items or consolidations. Allocate them to existing STUDIO tasks or the owning feature domain where possible.

## 6. 100-design register — interpretation and redundancy decisions

Source: [100-Design Improvement Register and Confirmed Inventory Redundancy Audit](https://github.com/ViewtubeConor/Viewtube/blob/docs/studio-controls-100-design-register-2026-12-09/docs/domains/studio-controls/STUDIO_CONTROLS_100_DESIGN_REGISTER_AND_REDUNDANCY_AUDIT.md).

The 100 entries are a deduplicated improvement backlog, not 100 mandatory new components. Apply its action vocabulary: Refine, Verify, Consolidate, Add, Route/verify. Before any deletion, inspect public exports, consumers, unique behavior, tests and branch provenance.

### Consolidate as one family with named variants or compatibility wrappers

- StudioInput / StudioTextInput and Studioarea / StudioTextArea — completed in PR #243.
- StudioSimpleDropdown / StudioDropdown.
- Legacy lowercase choice-control aliases.
- Split text input left/right/double variants.
- Round/rectangular StudioSwitch.
- Horizontal/vertical word toggle.
- Arrow/side/double-side value toggles.
- Split-left/right/double-split button and badge variants.
- StudioCounter / StudioSideCounter / StudioLeftCounter.
- Related slider layouts on a shared interaction foundation, without erasing distinct compositions.
- InterModule / TwoLineInterModule.
- ComponentGrid / Cell / Row structural family.
- Spectrum/icon/metric presentations where they share tokens and implementation.
- VideoStandIn as a dropdown fallback state, not a competing video-selector engine.

### Keep semantically distinct

- Checkbox, XCheckbox, Radio and Switch.
- Single-select, multi-select and split-left dropdown behavior.
- TextInput, TextArea, TextBox and NumberInput.
- Numeric side counter versus icon-action side field.
- Tooltip, Popover, Modal, Drawer, Alert and ToastStack.
- Response metadata row versus response shell.
- Publishing Card versus Data Visual module.
- Resource-specific split-button composition while reusing the generic split shell.

### Do not reintroduce retired designs

The 100-design register explicitly excludes retired stepper components, StudioVideoModule/StudioVideoSelector, StudioSelect/StudioSearchInput, StudioChatActionGroup, retired catalog-only specimen compositions and StudioHubCertification. Verify current source and consumer contracts before any future retirement or compatibility change.

## 7. Cross-source conflicts requiring explicit resolution

These are not safe to settle by choosing whichever document is newest without tracing the original user instruction and the actual production contract.

1. **Letter spacing:** STUDIO-49 records the user instruction “set all Studio text tracking to zero.” The domain/global-default authority and 50-design audit specify `-0.02em`, while the audit reports `tokens.ts` still uses zero. Record the original user decision and reconcile the authority documents; do not silently change the token either way.
2. **Black styling:** the 2026-12-09 user override requires no black widget text, strokes or borders. Older black styling in tokens/CSS is a migration defect unless a specifically approved exception is documented.
3. **Focus fill:** current user direction requires lightly tinted resting inputs and white focused inputs. Older 50%/15% fill declarations and family-specific focus fills must be reconciled with the current contract.
4. **Caret:** wide block caret is requested, but Safari/iOS lacks native CSS support for the cited property. Report actual support by browser; do not fake text insertion or mark cross-browser completion without evidence.
5. **Motion:** canonical primitive shells have a no-shadow/no-movement default, while the beta-button design is a named, scoped exception. Keep the exception scoped; do not leak it into global defaults.
6. **Task identity:** STUDIO-* IDs are workbook IDs, not canonical Task Index IDs. Do not invent or repurpose vt-* IDs. Route new canonical task creation through Task Authority's search-before-create and acceptance-criteria process.

## 8. Source branches and integration state

- The December 11 50-design audit is present on this default branch at `docs/studio/studio-control-50-design-audit-2026-12-11.md`. PR [#75](https://github.com/ViewtubeConor/Viewtube/pull/75) was merged on 2026-12-12; it was documentation-only and does not claim runtime verification.
- The December 9 100-design register remains on donor branch `docs/studio-controls-100-design-register-2026-12-09`; it is not present on this default branch and no dedicated PR was found. Treat it as an unmerged donor until its exact contents are integrated and reviewed.
- The Studio workbook task ledger is present on the default branch and currently contains 54 tasks. This register does not replace it.
- The domain authority reports `Last Audited Main SHA: null`; production certification against the current default branch remains outstanding.
- The latest comparison against the actual default branch reports the 100-design donor as 3 commits ahead / 566 behind (diverged). Do not merge that branch wholesale. Port the single required document or reconcile it through a fresh branch based on the actual default branch.

## 9. Execution order

1. Refresh the actual default-branch SHA and task ledger before starting implementation.
2. Resolve the explicit typography/tracking conflict and confirm the canonical no-black/fill/focus contract.
3. Finish the STUDIO-54 punch list with installed dependencies, focused tests, build and opened desktop/mobile screenshots; document Safari caret limitation.
4. Complete the P0 token, palette, global-default, split-shell and CSS ownership repairs in small PRs.
5. Reconcile CPL module/representative parity, missing designs and Layout Builder support.
6. Resolve STUDIO-43 and STUDIO-44 by ownership-aware assertion updates.
7. Complete dropdown stacking, selected-row and floating-label runtime verification.
8. Resolve blocked navigation and responsive size-class decisions before implementation; then wire verified navigation.
9. Complete Data Visual/Analytics and other page/collection migrations.
10. Consolidate the documentation set with a no-loss receipt and regenerate the standalone library from the certified production catalog.

## 10. Completion requirements

A task is complete only when its canonical owner is identified, its acceptance criteria are met, and its evidence is recorded. For user-visible work, evidence must include opened/analyzed before-and-after screenshots at desktop and mobile widths plus relevant interaction states. For code work, include focused tests, build/typecheck results and baseline comparison. For migrations, include consumer/import coverage and rollback/provenance. For blocked work, record the exact decision or technical dependency; do not disguise it as done.

**Next action:** refresh the ledger and source SHA, then execute STUDIO-54's remaining verification and resolve the typography authority conflict before broad CSS migration.


## 11. Fresh default-branch source inspection — December 12

This section records direct source findings from the default branch after the register was opened. These are static inspections only; no browser, build or test run is claimed.

### STUDIO-54 item-by-item source status

| # | Request | Source finding | Classification |
|---:|---|---|---|
| 1 | Borderless refresh/reset split-rail control with spinning double-arrow | The primitive source exports refresh icon/effect presets, but the initial source scan did not locate a dedicated refresh control implementation using the requested double-arrow-circle artwork. Trace the exact catalog specimen/consumer and confirm the animation trigger before calling this complete. | Needs targeted trace + runtime verification |
| 2 | Wide block caret on all editable surfaces | `studio-text-caret.css` declares `caret-shape: block` for generic and named fields. The receipt documents Safari/iOS lack of native support; Chrome support is version-dependent. | Implemented where browser supports it; Safari blocked |
| 3 | Borderless closeable badges with inherited bracket typography except text colour/stroke | `studio-control-requested-refinements-2026-12-09.css` sets badge border to 0; `studio-closeable-badge-text.css` inherits weight and text stroke via tokens/currentColor. The badge is also explicitly recorded as a global-rule exception in `StudioControls.tsx`. | Source implemented; rendered parity still needs verification |
| 4 | Square icon button must not inherit circle icon sizing | `studio-split-icon-section.css` explicitly assigns square icon buttons the shared split-rail icon box and states circle icon buttons retain their own 80% inset. | Source architecture present; verify rendered variants |
| 5 | Square icon-group interior dividers square-cornered | `studio-split-icon-section.css` contains group geometry in both its earlier section 4 and later section 5 rules. `studio-square-icon-group-dividers.css` is also imported after it and independently redefines group width, section sizing and black divider borders. The two sheets therefore compete despite comments declaring one owner. The `split-icon-single-source.test.mjs` guard excludes the canonical split sheet but not the separate divider sheet; its selector/property scan is designed to flag the latter as a second geometry owner. | Geometry present; duplicate ownership and palette contract violations |
| 6 | Remove primary body fill and inline stroke from module bodies | The requested-refinements sheet removes body borders/outlines and pseudo-element strokes, but explicitly sets body background to white. Confirm whether white is the approved neutral body surface; do not mistake “no primary fill” for “transparent background.” | Partially implemented; surface intent needs verification |
| 7 | Bar-toggle split-number section shares slider readout source/styling | Source has shared value-toggle families and a double-split bar-toggle implementation, but the source scan did not establish that the exact bar-toggle split-number section consumes the same readout component/style owner as the slider. | Needs targeted ownership/test trace |
| 8 | Restore 16:9 thumbnail split-left in video dropdown | Component and CSS define a 16:9 trigger and row thumbnail track, with the row/trigger ratio derived from their dimensions. | Source implemented; rendered geometry needs verification |
| 9 | Put two compact filters under search inside primary row | Both compact side toggles are rendered directly below the search input inside `.vt-studio-video-catalog-menu__search`; the search wrapper has primary fill. | Source implemented |
| 10 | Three equal-width right-aligned badges; M/D/YY, HH:MM:SS and compact views | Component formats date, duration and views; CSS makes the tag column fixed-width and its children full-width/right-aligned. The formatter returns short K/M/B forms. | Source implemented; verify representative values and narrow viewport |
| 11 | Double beta button travel from 3px to 6px | Both the dedicated beta stylesheet and requested-refinements sheet define 6px rest and 3px hover travel; press returns to zero. | Source implemented; verify runtime and transition |

### Explicit VT12 no-black contract violations found

The user's no-black instruction is not fully enforced in the current default-branch source. Confirmed examples:

- `src/studio-ui/tokens.ts`: global border, text, glyph and focus defaults still use `#000000`; editable-field focus text/stroke and text-box text/stroke are black.
- `src/styles/studio-control-system.css`: `--vt-field-text-focus` and `--vt-field-text-stroke-focus` resolve to black.
- `src/styles/studio-control-fields.css`: field border is `3px solid #000`; focused text and `-webkit-text-fill-color` are black.
- `src/styles/studio-split-icon-section.css`: square icon group outer and interior divider strokes use black; the file contains two separate group-rule sections.
- `src/styles/studio-square-icon-group-dividers.css`: a later imported sheet independently redefines group geometry and the black interior divider. The single-source guard is not configured to exempt this sheet.
- `src/styles/studio-video-catalog-dropdown.css`: menu perimeter, search-row divider, status text, row text and row dividers include black values.
- `src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx`: the thumbnail stand-in SVG still contains black strokes and a black play glyph, notwithstanding the CSS rule that suppresses SVG strokes.
- `src/styles/studio-control-requested-refinements-2026-12-09.css`: several legacy black legend/count/chevron declarations remain.

These findings show a cross-layer token/CSS/SVG migration, not a one-line field-border fix. The token source also still defines a 50% primary resting fill and 15% primary focus fill, which conflict with the current very-light-tint resting / white focused field contract. A safe correction must update the canonical token values, emitter output, and consuming styles together with regression assertions; do not add another last-loaded override sheet. Distinguish prohibited black text/glyphs/strokes/borders from any separately documented black fill treatment that is outside that explicit prohibition.

### Authority conflict confirmed in source

The user-requested zero-tracking instruction conflicts with older authority values that specify `-0.02em`; the default token file currently sets `letterSpacing: 0` in the global defaults and all five size tiers. Keep zero as the current source value, but reconcile the written authorities so the intended rule is unambiguous before regenerating tokens.

### Test and execution constraints

The repository exposes `npm run test:studio-controls`, `npm run test:studio-control-css-ownership`, `npm run test:studio-control-fill`, `npm run test:studio-input-token-ownership`, and `npm run test:studio-double-split-slider`. These were inspected in `package.json`; they have **not** been run in this session. The GitHub file connector cannot execute repository scripts or capture browser screenshots. Do not mark STUDIO-54 closed until the receipt's dependency, test, build and rendered screenshot requirements have actual evidence.


## 12. Segmented controls family — December 15 implementation

The coordinated segmented-control family has been added on branch `feat/studio-segmented-controls-family`:

- `StudioSegmentedButton` — single-select, standard layout.
- `StudioSegmentedMultiSelect` — independent multi-select, standard layout.
- `StudioSplitLeftSegmentedButton` — single-select, split-left icon rail.
- `StudioSplitLeftSegmentedMultiSelect` — independent multi-select, split-left icon rail.

All four share the global primary text-face fill, lighter primary unselected text, black selected text, and the global secondary split-rail fill. Split-left icon geometry reuses `StudioSplitIconSection`; unselected rail icons use the lighter secondary-pair tint and selected rail icons turn black. All five global size tiers are supported through `STUDIO_CONTROL_SIZE_BASE`.

Production components are registered in `ConfirmedDirectPrimitiveRows` and are exported through `src/studio-ui/index.ts`. The source contract and acceptance checklist are recorded in [Studio Segmented Controls Family](./STUDIO_SEGMENTED_CONTROLS_FAMILY.md).

**Reconciliation:** Treat this as work under existing catalog coverage, verification and parity work (STUDIO-09, STUDIO-20, STUDIO-43). No new task identity or status is created here. Tests, typecheck, build, desktop/mobile screenshots and browser interaction verification remain pending; do not mark the family certified based only on source presence.

---

## 13. Segmented-control visual refinements and icon-only composition — December 15

Follow-up refinements to the segmented-control family are implemented on `feat/studio-segmented-controls-family`:

- Unselected split-left icons use secondary pair mixed 50% with white, matching the lighter primary text tint; selected icons remain black.
- Segmented text now consumes the global size-tier `textStroke` token and weight 1000.
- Pointer focus and keyboard focus both retain the secondary-pair outline until focus leaves, using the global `secondaryFocusOutlineWidth` token.
- Added `StudioSegmentedIconButtonGroup`: exactly five square icon-only faces, content width, single-select; icons stay black, unselected faces use primary fill, selected face uses secondary fill.
- Added its direct production representative to the Confirmed Primitive Library.

The focused test file now covers the fifth component. Runtime tests, full Studio Controls suite, typecheck, build and desktop/mobile visual certification remain pending. Do not mark certified based on source-only evidence.

---

