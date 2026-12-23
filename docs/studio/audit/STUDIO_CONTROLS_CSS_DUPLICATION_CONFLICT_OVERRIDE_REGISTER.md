# Studio Controls — CSS Duplication, Conflict & Override Register

**Branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Audit status:** Static source review; preliminary register, not a computed-style/browser verdict.  
**Scope reviewed:** `studio-control-entry.css`, `studio-control-system.css`, `studio-control-core.css`, `studio-control-distill-overrides.css`, `studio-control-corrections-10-31.css`, and `studio-control-requested-refinements-2026-12-09.css`. The entry file's full ordered import chain was inspected, but this register does not claim every imported stylesheet has been parsed or runtime-tested.

## Executive finding

The stylesheet architecture is a deliberately layered cascade, not a flat collection of interchangeable files. The entry file documents several explicit ownership and ordering contracts. Those contracts are valuable, but the number of correction layers and repeated declarations means the system needs a selector/property ownership map before consolidation.

Known source counts from the earlier static inventory:
- `studio-control-system.css`: 1,192 selector blocks; 313 `!important` declarations.
- `studio-control-corrections-10-31.css`: 31 selector blocks; 79 `!important` declarations.
- `studio-control-distill-overrides.css`: 21 selector blocks; 4 `!important` declarations.
- `studio-control-core.css`: 12 selector blocks; no `!important` declarations.

Counts are raw source indicators, not defect counts. A repeated selector can be an intentional state, responsive, or late-layer override. Each candidate must be evaluated by selector specificity, property, media/supports context, cascade order, and component ownership.

## Import-order and ownership register

| Layer / file | Declared role | Audit assessment | Priority |
|---|---|---|---|
| `studio-control-vars.generated.css` | Generated size-tier variables | Must remain before consumers; verify generator is the only source of generated values. | P1 |
| `studio-control-shared-focus-contract.css` | Shared focus contract | Contract-level layer; check for later duplicate focus declarations. | P1 |
| `studio-control-system.css` | Legacy/shared control rules and tokens | Largest and highest override density. Split by ownership only after full selector map and visual parity evidence. | P0 |
| `studio-control-core.css` | Canonical defaults and split geometry | Strong candidate for canonical ownership; avoid re-declaring its geometry in later family sheets unless documented. | P1 |
| `studio-control-split.css`, `studio-split-foundation.css` | Split family behavior/foundation | Potential overlapping ownership with core and later split geometry sheets; compare exact properties before merging. | P0 |
| `studio-control-fields.css`, `studio-field-parity.css`, `studio-text-input.css` | Field anatomy and parity | Multiple field layers are intentional today, but text alignment/padding/focus need a single property owner per variant. | P0 |
| `studio-control-motion.css` | Motion | Keep isolated from geometry; verify reduced-motion coverage across later animation layers. | P2 |
| `studio-control-distill-overrides.css` | Cross-family corrections | Repeated legend/floating-field declarations are candidates for consolidation with later requested refinements. | P0 |
| `studio-control-recovery-overrides.css` | Recovery layer | Must be reviewed against final corrections and requested refinements; preserve only still-required regressions fixes. | P0 |
| `studio-side-rail-unify.css`, `studio-component-grid.css` | Side rail and composition grid | Explicit geometry/layout ownership; ensure generic controls do not restyle composition-only layout. | P1 |
| `studio-control-word-counter.css` | Word-counter family | Family-specific layer; check for duplicate counter declarations in corrections and system sheet. | P1 |
| `studio-control-corrections-10-31.css` | Numbered regression corrections | 79 important declarations across 31 blocks. Highest-priority override audit; convert only after proving which base declarations can be corrected at source. | P0 |
| `studio-beta-button-design.css` | Opt-in beta button visual design | Scoped opt-in is appropriate; verify selectors never leak to canonical buttons. | P2 |
| `studio-split-icon-section.css`, `studio-split-button-geometry.css`, `studio-text-caret.css` | Final geometry owners | Entry comments explicitly designate these as final owners. Preserve order until ownership tests prove safe changes. | P1 |
| `studio-data-visual-module.css` | Data Visual module chrome | Composition layer; preserve separation from canvas geometry and base control styling. | P1 |
| `studio-control-requested-refinements-2026-12-09.css` | Latest requested anatomy refinements | Large late layer; includes important declarations and redefines several concerns already present in distill/recovery layers. | P0 |
| `studio-closeable-badge-text.css` | Closeable badge text contract | Dedicated narrow owner; ensure it does not reintroduce perimeter/border styling. | P1 |
| `studio-square-icon-group-dividers.css`, `studio-square-icon-face-alignment.css` | Square icon group dividers and glyph alignment | Separate responsibilities are sensible; compare with earlier split-icon geometry for duplicate declarations. | P1 |

## Concrete conflict / duplication candidates

### CSS-001 — Legend trigger text is defined in multiple layers
**Files:** `studio-control-distill-overrides.css`; `studio-control-requested-refinements-2026-12-09.css`  
**Evidence:** The distill layer defines `.vt-studio-legend-trigger-text` as an inline-flex, clipped text/count container. The later requested-refinements layer targets the same class inside `.vt-studio-legend-trigger` and changes it to an absolutely positioned grid with centering and reserved inline padding.  
**Classification:** Intentional late override is plausible; duplicated ownership is confirmed.  
**Risk:** Medium. Future edits to the earlier rule may have no visible effect under the later selector, and selector specificity makes the final contract less obvious.  
**Action:** Move the final trigger-text layout into one canonical legend stylesheet. Keep only genuinely shared typography/overflow properties in the earlier layer. Add a contract test for centered label and protected trailing count/chevron space.

### CSS-002 — Legend count badge has competing declarations
**Files:** `studio-control-distill-overrides.css`; `studio-control-requested-refinements-2026-12-09.css`  
**Evidence:** Distill defines display, alignment, minimum width, height, padding, radius, black fill, white text and typography for `.vt-studio-legend-count-badge`. The later layer redefines its box geometry, border, dimensions, margins, font sizing and z-index.  
**Classification:** Confirmed repeated ownership; some declarations may be purposeful refinements.  
**Risk:** Medium. The earlier fixed sizing and later tier-derived sizing can diverge.  
**Action:** Establish one tier-derived count-badge rule. Preserve the count badge's own visible border only if that is part of its design contract; do not confuse it with closeable badges, whose perimeter is intentionally borderless.

### CSS-003 — Floating field label styling uses forceful late declarations
**Files:** `studio-control-distill-overrides.css`; field/focus layers in the import chain.  
**Evidence:** Distill applies `!important` to floating-label font size, text stroke and color for focused/non-empty fields.  
**Classification:** High-specificity correction; exact competing declarations in all field layers still require full-chain parsing.  
**Risk:** Medium. It can mask component-level typography and complicate tier scaling.  
**Action:** Identify the canonical floating-label owner and move the final values there. Retain `!important` only if an external/legacy selector demonstrably requires it.

### CSS-004 — Split text input geometry is corrected after the field layer
**Files:** `studio-control-entry.css` import order; `studio-control-corrections-10-31.css`; `studio-text-input.css`.  
**Evidence:** Entry imports `studio-text-input.css` before `studio-control-corrections-10-31.css`. The correction sheet then forces left alignment, left padding, zero right padding and zero margin for split text inputs using `!important`. Its own comment says this is necessary because the correction sheet loads after the field layer.  
**Classification:** Confirmed intentional override; likely ownership inversion.  
**Risk:** High for future field variants. A late correction sheet owns basic field geometry instead of the field-family source.  
**Action:** Move split-field-specific geometry into the split-text-field family stylesheet or a dedicated split-field contract loaded with that family. Keep the regression test, then remove duplicate declarations from the numbered correction sheet after parity verification.

### CSS-005 — Multiple split geometry owners
**Files:** `studio-control-core.css`, `studio-control-split.css`, `studio-split-foundation.css`, `studio-split-icon-section.css`, `studio-split-button-geometry.css`, plus correction/refinement sheets.  
**Evidence:** Entry comments describe core split geometry, family behavior, and final geometry owners in separate positions. The latest refinement sheet explicitly defers square icon group and split section geometry to `studio-split-icon-section.css`.  
**Classification:** Ownership overlap candidate; not yet a proven property conflict.  
**Risk:** High because split-button borders, icon sections and rails have a history of regression.  
**Action:** Build a property-level owner matrix for shell perimeter, rail width, face grid, divider, icon face, focus ring and text caret. Preserve single-source tests and add missing tests before removing any layer.

### CSS-006 — Module body reset is broad and uses !important
**File:** `studio-control-requested-refinements-2026-12-09.css`.  
**Evidence:** `.vt-studio-module-body:not(.vt-studio-panel-module__textbox)` force-resets border, outline, background and box-shadow; pseudo-element and focus rules also use `!important`.  
**Classification:** Intentional global composition correction; broad selector.  
**Risk:** Medium-high. Any future module body needing a local stroke or background will be silently flattened unless it uses a special exception.  
**Action:** Scope this reset to the module families whose outer shell owns the perimeter, or formalize a data attribute for shell-owned bodies. Add an explicit exception test for panel module textbox and any other body variants.

### CSS-007 — Focus outline ownership is distributed
**Files:** `studio-control-shared-focus-contract.css`, `studio-control-system.css`, `studio-control-corrections-10-31.css`, `studio-control-requested-refinements-2026-12-09.css`, and family sheets.  
**Evidence:** Entry loads a shared focus contract early and later correction/refinement sheets define focused controls, menu rows, clicked modules and reset buttons.  
**Classification:** Ownership duplication candidate; exact selectors must be normalized and compared.  
**Risk:** High due to focus visibility/accessibility and color/offset consistency.  
**Action:** One shared focus token contract plus component-specific focus geometry. Avoid a universal selector that erases intentional inset/outset distinctions. Verify keyboard-only focus and reduced-motion behavior.

### CSS-008 — Closeable badge perimeter must remain borderless
**File:** `studio-control-requested-refinements-2026-12-09.css`, followed by `studio-closeable-badge-text.css`.  
**Evidence:** The refinement layer sets `.vt-studio-closeable-badge` to `border: 0 !important` and a pill radius; entry then loads the dedicated closeable-badge text sheet.  
**Classification:** Explicit design invariant.  
**Risk:** High if a later shared badge rule adds a border or outline to the closeable badge perimeter.  
**Action:** Keep the borderless closeable-badge contract in its dedicated owner and test computed border width/style across all size tiers and hover/focus/disabled states. Do not apply this rule to unrelated count badges or other badge families without design confirmation.

## Architecture observations

1. The entry stylesheet is the authoritative cascade sequence. Its comments explicitly say some layers must remain last. Reordering imports is a behavior change.
2. The numbered correction sheet is a debt hotspot: 79 `!important` declarations in 31 blocks. Audit each declaration against its original defect and current canonical owner.
3. The latest requested-refinements sheet contains multiple family concerns (menus, video catalog, modules, focus, beta button, icon geometry, tags/badges, counters). It may be split by ownership once tests capture the current output.
4. Do not merge `studio-control-system.css` into `studio-control-core.css` merely because both are shared. Their responsibilities differ: shared token/legacy family behavior vs canonical primitive defaults.
5. Do not remove recovery/correction layers until the specific regression they address has a reproducible test and the replacement rule passes the same test.
6. Do not apply the dashboard/widget “no black” rule to Studio Controls. Studio Controls has its own visual contract.

## Recommended remediation sequence

1. **Freeze current cascade:** capture desktop/mobile screenshots and computed styles for representative field, left/right/double split, badge, count badge, dropdown, legend menu, square icon group, module body and focus states.
2. **Generate a complete CSS ownership report:** parse every imported stylesheet with PostCSS; normalize selector lists; record file, line, at-rule context, selector specificity, property, value, `!important`, and source order.
3. **Group duplicate selector/property pairs:** distinguish exact duplicate values, later intentional override, conflicting value, responsive override, state override and mutually exclusive context.
4. **Assign canonical owners:** one owner per component/property family; document exceptions.
5. **Refactor one family at a time:** begin with legend trigger/count badge and split text fields; preserve all tests and visual specimens.
6. **Reduce `!important` only after proof:** each removal must have a before/after computed-style assertion or screenshot comparison.
7. **Run the actual `/development` CPL probe:** use the live DevelopmentPage/ToolboxUIReferenceLibrary; do not substitute the retired standalone component-library builder.
8. **Run focused tests and production build** after each family; record exact commands, results, commit and screenshots.

## Not yet verified

- Complete PostCSS parse of every imported stylesheet.
- Exact duplicate selector/property pairs across the entire cascade.
- Computed specificity winners for all desktop/mobile/state combinations.
- Browser visual parity, keyboard focus, reduced-motion and touch behavior.
- Production build, component tests, or the live `/development` CPL probe.

This report is a source-grounded register of confirmed duplication candidates and high-risk ownership boundaries, not authorization to delete or merge any stylesheet.
