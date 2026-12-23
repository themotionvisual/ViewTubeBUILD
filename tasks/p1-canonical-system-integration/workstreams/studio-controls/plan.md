# P1-06 Studio Controls Ownership Convergence

**Production Date:** 2026-10-29  
**Last Edited:** 2026-12-09  
**Class:** PROGRAM  
**Status:** ACTIVE — PLANNED / DISCOVERY REQUIRED  
**Concern:** studio controls ownership convergence  
**Owner:** Toolbox UI authority + Studio Controls token/primitive owners  
**Registry ID:** DOC-PLAN-P1-STUDIOCONTROLS  
**Last Audited Main SHA:** 61cfb726db9b32de53b9c89a5a339db696782a11  
**Capabilities:** CAP-WIDGET-SURFACES, CAP-VERIFICATION  
**Domain Authority:** `docs/domains/STUDIO_CONTROLS.md`

## Objective
Certify one ownership chain from semantic token source through generated CSS, primitive styles, catalog presentation and production export. Remove duplicate owners only after parity and consumer proof.

## Chain to verify
src/studio-ui/tokens.ts → scripts/emit-studio-control-vars.mjs → src/styles/studio-control-vars.generated.css → src/styles/studio-control-system.css + explicitly owned family styles → src/studio-ui/** → Studio Hub Component Library source-of-truth/catalog and certification.

Latest simplified contract is a discovery lead, not authority until current code is checked: semantic standard tokens, flat defaults, one token system, field native border + primary inset behavior, current size ladder, split rail geometry, no stale pixel aliases. Current executable token source wins over stale prose until reconciled.

## Phases
0. Reconcile PRs/branches #935, #988, #992 and newer Studio work.
1. Map token, emitter, generated output, CSS ownership, primitive export, catalog, certification and consumer imports.
2. Verify deterministic generation and generated-file ownership.
3. Remove duplicate tokens/CSS only after import/cascade/tests prove no unique behavior is lost.
4. Ensure catalog representatives are production exports; variants live in correct module sections.
5. Certify fields, split controls, toggles, counters, dropdowns, sliders, accordion, composer and responsive behavior.
6. Verify exports/import graph and update Studio authorities/registry.

## Acceptance
One token source/emitter/generated output; CSS layers have explicit ownership; catalog maps to actual production exports; no lost unique behavior; focused parity/geometry/catalog tests pass; desktop/mobile visual proof exists. Commands: studio:tokens, test:studio-controls, test:studio-field-style-ownership, test:confirmed-library-layout, certify:studio-components.


## Corrected live source-of-truth map (2026-10-30)
Current executable token source is `src/studio-ui/tokens.ts`, and `scripts/emit-studio-control-vars.mjs` reads that file to emit `src/styles/studio-control-vars.generated.css`. Do not treat `src/components/subtoolbox/tokens.ts` as the emitter input. The current shared tier-selector owner remains `src/styles/studio-control-system.css`; core/fields/system and remaining family/recovery sheets must be inspected as a cascade, not assumed to be fully consolidated.

Current target tier values read from source: Supreme 60/3/6/52; Standard 44/3/6/38; Compact 28/2/4/24; Mini 20/1.5/3/17.5; Micro 12/1.5/3/10. The current token source still stores focus widths per tier. PR #992's focus-ratio derivation is a donor proposal, not current-main behavior. PR #1203's dropdown token emitter fix is merged. PRs #935/#988/#992 overlap and remain non-mergeable; selective donor harvest only.


## P1 visual palette and field-state reconciliation

**Status:** PLANNED — documentation/skill contract aligned; runtime migration not yet implemented.

**Problem:** current field CSS and primitive defaults still contain black outer borders, black focused text/glyphs, and 50%/50% field fills. These contradict the user's current VT12 palette rule for widgets and controls.

**Implementation sequence:**
1. Inventory every black text/stroke/border declaration in active Studio/Toolbox widget CSS and trace actual imports/consumers; distinguish disabled/contrast/icon artwork from widget chrome.
2. Define token-backed foreground, border, inset stroke, focus outline, glow, and caret roles using existing VT12 semantic pairs; do not add a parallel palette or token hierarchy.
3. Change resting input to a very light active-pair tint with a more saturated colored border; focused input to white fill with bright colored outline, soft outer glow, and colored caret.
4. Update TextBox, TextArea, TextInput, split inputs, counters, dropdowns, toggles, and catalog specimens only through their canonical owners.
5. Update CSS/token emitters and tests together; add computed-style/interaction tests for default/focus/disabled and all supported tiers.
6. Verify desktop and narrow mobile screenshots; preserve title sizes and full-width rows.

**Acceptance:** no black widget text/strokes/borders in active production styles; all colors resolve through VT12 semantic tokens; field default/focus states match the user contract; no layout shift; generated CSS is synchronized; focused tests, typecheck, build, and visual receipts pass.

**Boundary:** this workstream is Studio-owned. Do not create a Studio×Calendar/Vault/Brain integration framework; coordinate only with actual consuming owners when a component API changes.

