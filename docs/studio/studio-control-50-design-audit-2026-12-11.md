# Studio Control System — 50 Highest-Priority Designs to Create, Redesign, or Migrate

**Repository:** `ViewtubeConor/Viewtube`
**Audit date:** 2026-12-11
**Scope:** Studio Controls primitives, compositions, modules, layout/navigation systems, collections, application surfaces, and the documentation/standalone-HTML systems that render them.
**Method:** Static source inspection of `src/studio-ui`, `src/styles/studio-control-*`, `src/components/studio-hub`, `src/components/subtoolbox`, `src/views`, and the `docs/ui`, `docs/studio`, `docs/domains` authorities. File/line and import counts below are measured in this clone unless marked "estimated".
**Status:** Source-level planning audit. It is not a rendered visual certification; no browser, computed-style, or test run was performed in this pass.

---

## How to read each entry

Every one of the 50 designs uses the same ten fields:

- **Type** — primitive, composition, module, layout, system, collection, page, or document.
- **Priority** — P0 (fix now: correctness/authority drift that corrupts every migration), P1 (next: high-traffic surfaces and missing catalog designs), P2 (breadth migration and documentation).
- **Function** — what it does for the user.
- **Location** — canonical source path today, and where it will live / appear.
- **Design** — how it should be built and which building blocks it composes.
- **Preserve** — what must survive the migration.
- **Update** — what must be redesigned, restyled, or reconciled.
- **Footprint** — measured or estimated number of locations and the pages that render it.
- **Design prompt** — one short, layout-aware sentence that can seed a build.
- **References** — two existing code or documentation sources that make the build correct.

---

## Baseline: the studio control system everything must align to

| Contract | Canonical value | Source |
|---|---|---|
| Size ladder | Supreme 60/3/6/52 · Standard 44/3/6/38 · Compact 28/2/4/24 · Mini 20/1.5/3/17.5 · Micro 12/1/2/10 (height/stroke/radius/type) | [`tokens.ts`](src/studio-ui/tokens.ts) |
| Palette | 12 colors: Rose, Coral, Orange, Yellow, Lime, Green, Teal, Cyan, Royal, Purple, Magenta, Pink | [`toolboxPalette.ts`](src/styles/toolboxPalette.ts) |
| Color roles | `--pair-a` primary / `--pair-b` secondary; no black widget text/stroke/border; palette-colored caret; white focus fill | [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md) |
| Typography | Inter, weight 1000, uppercase, `-0.02em`, line-height 1 (textarea 0.85) | [`STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md`](docs/ui/STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md) |
| Split anatomy | One shared `StudioSplitShell`; square 1:1 rails; exactly one divider per split, two for double | [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) |
| Public API | 67 export statements through one barrel | [`src/studio-ui/index.ts`](src/studio-ui/index.ts) |
| Catalog | 16 families, ~70 modules in the Confirmed taxonomy; the legacy component index header cites 76 registered families over a 62-family enumerated baseline plus migrated compound patterns | [`confirmedCatalogTaxonomy.ts`](src/components/studio-hub/confirmedCatalogTaxonomy.ts) |

### Five drift findings that drive the priorities

1. **Black vs palette.** The 2026-12-09 user override mandates no black widget text/strokes/borders and white focus fill, but [`tokens.ts`](src/studio-ui/tokens.ts) still defines `borderColor: "#000000"`, `focusTextColor: "#000000"`, and 50%/15% fill opacities, and `studio-control-system.css` still resolves focus text to `#000`. Existing source is a migration gap, not approval.
2. **Letter-spacing.** The contract fixes `-0.02em`; [`tokens.ts`](src/studio-ui/tokens.ts) still sets `letterSpacing: 0` both globally and in all five tiers.
3. **Override stacking.** [`studio-control-entry.css`](src/styles/studio-control-entry.css) imports 21+ sheets including `studio-control-distill-overrides.css`, `studio-control-recovery-overrides.css`, `studio-control-corrections-10-31.css`, `studio-field-parity.css`, and a 575-line "final layer" refinements sheet that itself reintroduces `#000` in places.
4. **Stylesheet size.** [`studio-control-system.css`](src/styles/studio-control-system.css) is 7,094 lines, mixing global contracts, family rules, and recovery behavior in one file.
5. **Adoption gap.** 70 TSX files still use `text-black`/`bg-black`; only 41 TSX files reference `data-vt-studio-control`. The design system exists but is not yet the default rendering path for most pages.

---

## 1. Foundations and systems

### 1. Five-tier size bracket token system
**Type:** System · **Priority:** P0
**Function:** The single authority for every control's height, stroke, radius, type size, icon size, text stroke, and focus-outline width across five tiers.
**Location:** [`src/studio-ui/tokens.ts`](src/studio-ui/tokens.ts) (`STUDIO_CONTROL_SIZE_BASE`), emitted to [`studio-control-vars.generated.css`](src/styles/studio-control-vars.generated.css) by `scripts/emit-studio-control-vars.mjs`.
**Design:** Keep one TypeScript source; generate CSS variables; let `studio-control-system.css` own the tier selectors. No hand-edited generated values.
**Preserve:** The exact five-tier ladder and the 44px/28px confirmed anchors; Mini 17.5px type; Micro 1px/2px and 0.65px outline.
**Update:** Reconcile `letterSpacing: 0` to the contract's `-0.02em`; remove any black stroke/fill defaults superseded by the 2026-12-09 override; prove every family reads the tier token rather than a hard-coded pixel.
**Footprint:** Global — every Studio control on every page; the ladder is referenced by all 16 catalog families.
**Design prompt:** "Build the five-tier size ladder as a single token source that emits CSS variables and drives every control's height, stroke, radius, and type from one place, with vertical rhythm preserved across tiers."
**References:** [`tokens.ts`](src/studio-ui/tokens.ts) · [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md)

### 2. VT12 12-color palette and semantic pair mapping
**Type:** System · **Priority:** P0
**Function:** Supplies the only permitted product colors and binds each surface to a primary/secondary pair (`--pair-a`/`--pair-b`).
**Location:** [`src/styles/toolboxPalette.ts`](src/styles/toolboxPalette.ts) (12 stops), re-exported by [`src/studio-ui/palette.ts`](src/studio-ui/palette.ts); consumed as semantic pair variables.
**Design:** Resolve every control foreground, border, stroke, caret, and focus outline through the active pair. Keep the 12 stops in fixed order and map metrics to them by index.
**Preserve:** All 12 hex values and the metric-to-color order used by data visuals.
**Update:** Remove page-local hex literals and catalog-only color fallbacks; ensure no widget resolves black where a pair color is required.
**Footprint:** Global — all controls, widgets, charts, and badges; 12 stops mapped across 12 metric keys.
**Design prompt:** "Map every control and widget to the active 12-color semantic pair, laying color roles out as primary fill, secondary rail, and palette focus, with no stray hex values anywhere in the tree."
**References:** [`toolboxPalette.ts`](src/styles/toolboxPalette.ts) · [`palette.ts`](src/studio-ui/palette.ts)

### 3. Global defaults contract reconciliation (the no-black override)
**Type:** System · **Priority:** P0
**Function:** Defines font, weight, case, tracking, line-height, fill, border, caret, and focus behavior that apply before any size tier.
**Location:** [`STUDIO_GLOBAL_DEFAULTS`](src/studio-ui/tokens.ts) in `tokens.ts`; documented in the Global Defaults index; rendered through `studio-control-system.css`.
**Design:** One defaults object, one CSS consumer, one override ledger. Resting inputs use a very light pair tint with a saturated pair border and colored caret; focus uses white fill, bright pair outline, soft glow, colored caret, zero offset.
**Preserve:** Weight 1000, uppercase, line-height 1, row-fill width, zero shell movement, 4px external-only gap.
**Update:** Replace `#000000` border and focus text in tokens and system CSS with palette roles; change 50%/15% fill opacities to the very-light-tint / white-focus contract; fix tracking to `-0.02em`.
**Footprint:** Global — every primitive inherits it; currently contradicted in at least three files (`tokens.ts`, `studio-control-system.css`, refinements sheet).
**Design prompt:** "Rewrite the global defaults so every widget reads palette text, palette strokes, and a white focused fill from one contract, laying rest and focus states side by side with no black anywhere."
**References:** [`tokens.ts`](src/studio-ui/tokens.ts) · [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md)

### 4. Studio control CSS architecture and override consolidation
**Type:** System · **Priority:** P0
**Function:** Renders all control geometry, states, typography, motion, and focus.
**Location:** [`src/styles/studio-control-system.css`](src/styles/studio-control-system.css) (7,094 lines) plus the entry and override layers.
**Design:** One owner per concern: tokens → system → family sheets → registered exceptions. Delete superseded layers only after each rule is traced to an owner and covered by a test.
**Preserve:** Working family anatomy, split geometry, and state behavior; the `[data-vt-studio-control]` scoping boundary.
**Update:** Collapse `distill`, `recovery`, `corrections`, `parity`, and the 575-line refinements sheet into their true owners; remove duplicate tier declarations; stop late overrides from silently winning.
**Footprint:** Global — 21+ imported sheets; the single largest correctness risk in the system.
**Design prompt:** "Consolidate the control stylesheet into ordered layers where each rule has exactly one owner, laying the cascade out from tokens to family rules with no late override patching a symptom."
**References:** [`studio-control-system.css`](src/styles/studio-control-system.css) · [`studio-control-entry.css`](src/styles/studio-control-entry.css)

### 5. Single import source and public barrel audit
**Type:** System · **Priority:** P1
**Function:** Guarantees every Studio primitive is imported from one public surface, preventing duplicate implementations.
**Location:** [`src/studio-ui/index.ts`](src/studio-ui/index.ts) (67 export statements).
**Design:** Public value exports flow through the barrel; compatibility aliases are labeled and delegate; internal-only symbols stay unexported.
**Preserve:** All currently public symbols, including the five reconciled ones (`StudioNumberInput`, `StudioVerticalWordToggle`, `StudioBrainStatusIndicator`, `StudioSplitLeftDropdown`, `StudioDoubleSplitSlider`).
**Update:** Verify every catalog import resolves to the barrel; mark owner-disposition-required symbols; ensure no page imports a deep primitive path that bypasses the single source.
**Footprint:** Global — 41 TSX files already consume Studio controls; every future migration depends on this surface.
**Design prompt:** "Route every primitive import through one barrel, laying exports out by family with compatibility aliases clearly separated from canonical components."
**References:** [`src/studio-ui/index.ts`](src/studio-ui/index.ts) · [`STUDIO_DESIGN_INTELLIGENCE_AND_PRIMITIVE_REGISTRY.md`](docs/ui/STUDIO_DESIGN_INTELLIGENCE_AND_PRIMITIVE_REGISTRY.md)

### 6. Global exception registry
**Type:** System · **Priority:** P1
**Function:** Records every legitimate departure from shared defaults so exceptions cannot leak into unrelated components.
**Location:** `STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS` in [`tokens.ts`](src/studio-ui/tokens.ts); documented in the Global Defaults index; surfaced in the Confirmed catalog.
**Design:** Each exception names one owner, one exact scope, one rationale, and one regression test.
**Preserve:** Registered exceptions such as the Vault spectrum tag, closeable-badge height, Brain LED badge densities, counter 2:1 value area, and bar-toggle overflow.
**Update:** Re-audit exceptions that now conflict with the no-black override; ensure every exception appears in the index and catalog, and none exists only in CSS.
**Footprint:** Global — a small set of named exceptions across tags, badges, counters, and status.
**Design prompt:** "List every approved exception in one registry with scope and test, laying them out as a table so no local CSS can quietly invent a new one."
**References:** [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md) · [`tokens.ts`](src/studio-ui/tokens.ts)

### 7. Split shell and split-rail geometry system
**Type:** System · **Priority:** P0
**Function:** Owns the shared left/right/double rail anatomy, dividers, square icon rails, and size-tier geometry used by split buttons, badges, and split fields.
**Location:** `StudioSplitShell` in [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); rules in [`studio-control-split.css`](src/styles/studio-control-split.css) and `studio-split-foundation.css`.
**Design:** One shell owns perimeter, rails, dividers, radius, clipping, and label centering; consumers supply faces only.
**Preserve:** Exactly one divider per single split, two for double; zero internal gap; secondary rail default; label centered against the outer shell.
**Update:** Eliminate forked rail/divider rules; make split-right and double-split badges consume the same shell; stop icon geometry from being shared incorrectly between square and circle buttons.
**Footprint:** High — every split button, split badge, split field, counter, and slider; dozens of instances across Studio Hub and tool pages.
**Design prompt:** "Build one split shell that owns rails, dividers, and label centering for left, right, and double layouts, laying a square rail flush against a flexible face with a single shared stroke."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`studio-control-split.css`](src/styles/studio-control-split.css)

### 8. Studio control entry import order
**Type:** System · **Priority:** P1
**Function:** Defines the deterministic cascade for generated variables, shared contracts, family sheets, and refinements.
**Location:** [`src/styles/studio-control-entry.css`](src/styles/studio-control-entry.css).
**Design:** Order by authority, not by patch recency: variables → shared focus → system → family → fields → motion → registered refinements last and minimal.
**Preserve:** The variables-first and focus-contract placement that already works.
**Update:** Document why each sheet sits where it does; remove sheets whose rules have migrated; prevent a "final layer" from becoming a permanent override dump.
**Footprint:** Global — one entry imported once; ordering affects every control on every page.
**Design prompt:** "Lay the stylesheet imports out in strict authority order from generated variables to minimal refinements, with a comment block stating the owner of each layer."
**References:** [`studio-control-entry.css`](src/styles/studio-control-entry.css) · [`STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md`](docs/ui/STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md)

### 9. Confirmed Primitive Catalog coverage (Component Library source of truth)
**Type:** System / documentation · **Priority:** P1
**Function:** The production-backed specimen and provenance registry that proves each primitive exists, is exported, and is styled by its owner.
**Location:** [`StudioHubConfirmedPrimitiveCatalog.tsx`](src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx), taxonomy in [`confirmedCatalogTaxonomy.ts`](src/components/studio-hub/confirmedCatalogTaxonomy.ts).
**Design:** Every public value export gets one `data-vt-library-component` specimen that renders the real primitive; 16 families in fixed order.
**Preserve:** The six-category taxonomy discipline, provenance metadata, and the rule that specimens never reimplement markup.
**Update:** Close the six missing modules and three variant gaps (see items 13–18 and 31); reconcile the "76 families" header against the 62-family baseline plus migrated patterns.
**Footprint:** One catalog route (`/studio` Component Library) but it certifies all ~70 modules used site-wide.
**Design prompt:** "Render one real production specimen per public primitive, laying families out in the fixed six-category order with provenance captions under each example."
**References:** [`StudioHubConfirmedPrimitiveCatalog.tsx`](src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx) · [`STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md`](docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md)

---

## 2. Documentation and standalone HTML systems

### 10. Standalone Studio Primitive Library HTML generator
**Type:** Document / build system · **Priority:** P1
**Function:** Produces the offline, shareable primitive library that mirrors the Confirmed catalog.
**Location:** Generated [`docs/studio/component-library/library.html`](docs/studio/component-library/library.html) (~2 MB) by [`docs/studio/component-library/build.mjs`](docs/studio/component-library/build.mjs) and `assemble.mjs`.
**Design:** Generate strictly from the catalog so the HTML can never drift; emit provenance and stable component markers.
**Preserve:** Self-contained rendering, the catalog chrome, and the one-to-one relationship with Confirmed specimens.
**Update:** Regenerate after the missing designs are added; add name-based markers so audits can match components reliably; verify the three unresolved icon names in a browser.
**Footprint:** One generated artifact consumed by designers and agents; currently inherits every catalog gap.
**Design prompt:** "Regenerate the standalone library from the live catalog so every family, size, and state appears in a scrollable specimen grid with provenance under each example."
**References:** [`library.html`](docs/studio/component-library/library.html) · [`build.mjs`](docs/studio/component-library/build.mjs)

### 11. Studio Navigation System Library HTML
**Type:** Document · **Priority:** P2
**Function:** A self-contained reference for the navigation systems (nav shell, menus, quick switcher).
**Location:** [`docs/ui/StudioNavigationSystemLibrary.html`](docs/ui/StudioNavigationSystemLibrary.html) (~12 KB).
**Design:** Rebuild as a studio-aligned specimen page that mirrors production nav components and palette pairs.
**Preserve:** The navigation taxonomy and the system inventory it documents.
**Update:** Re-skin to current tokens and palette; replace any legacy black/gray styling; align with the AdaptiveNavigationShell redesign (item 35).
**Footprint:** One reference doc; should mirror components used on every route.
**Design prompt:** "Rebuild the navigation reference as a palette-driven specimen page laying the nav shell, menus, and quick switcher out in stacked states."
**References:** [`StudioNavigationSystemLibrary.html`](docs/ui/StudioNavigationSystemLibrary.html) · [`navigationContract.ts`](src/components/navigation/navigationContract.ts)

### 12. Studio Controls Design Register HTML and documentation registry
**Type:** Document / system · **Priority:** P2
**Function:** The design register that tracks confirmed vs tentative Studio designs and their status.
**Location:** [`docs/studio/studio-controls-design-register.html`](docs/studio/studio-controls-design-register.html) (~65 KB).
**Design:** Keep it generated or reconciled from the catalog and design-intelligence registry, never hand-drifting.
**Preserve:** Confirmed/tentative status tracking and the design inventory.
**Update:** Sync with the 2026-12-11 uncatalogued-designs audit and the punchlist; restyle to palette and current type scale; link each entry to its canonical source.
**Footprint:** One register covering all Studio designs; the audit trail for the other 49 items.
**Design prompt:** "Align the design register to the current catalog, laying confirmed and tentative designs out as status rows with source links and owner columns."
**References:** [`studio-controls-design-register.html`](docs/studio/studio-controls-design-register.html) · [`studio-controls-uncatalogued-designs-2026-12-11.md`](docs/studio/studio-controls-uncatalogued-designs-2026-12-11.md)

---

## 3. Missing primitives to create

### 13. Split-right badge
**Type:** Primitive · **Priority:** P1
**Function:** A badge whose square action rail sits on the right of a flexible label.
**Location:** `StudioSplitRightBadge` exported from [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); currently has no catalog module.
**Design:** Consume `StudioSplitShell` as the perimeter owner; secondary rail on the right; centered label measured against the full shell.
**Preserve:** Shared rail size, single divider, palette fill, and centered typography.
**Update:** Add a Confirmed catalog module with standard, compact, and micro specimens using the production export.
**Footprint:** Currently zero catalog representation; intended for status/action badges across Studio and Vault.
**Design prompt:** "Lay a split-right badge with a flexible centered label and one square secondary action rail at the right edge, sharing the split shell's single divider."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`studio-controls-uncatalogued-designs-2026-12-11.md`](docs/studio/studio-controls-uncatalogued-designs-2026-12-11.md)

### 14. Double-split badge
**Type:** Primitive · **Priority:** P1
**Function:** A badge with square rails on both sides of a flexible label.
**Location:** `StudioDoubleSplitBadge` exported from [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); no catalog module today.
**Design:** Two 1:1 rails from `StudioSplitShell`, exactly two shared dividers, centered label, both rails secondary by default.
**Preserve:** Double-divider count and label centering against the outer shell.
**Update:** Create the missing Confirmed module for standard, compact, and micro; confirm the shell count matches the contract.
**Footprint:** Zero catalog representation; used where dual actions bracket a status label.
**Design prompt:** "Lay a double-split badge with a centered label between two square secondary rails and exactly two shared dividers, sized to one tier."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md)

### 15. Two-line inter-module
**Type:** Module · **Priority:** P1
**Function:** An inter-module header that carries a two-line title treatment between sections.
**Location:** `StudioTwoLineInterModule` exported from [`StudioInterModule.tsx`](src/studio-ui/primitives/StudioInterModule.tsx); catalog lists only standard InterModule.
**Design:** Reuse InterModule geometry; add a two-line title slot with consistent line-height and flush edges.
**Preserve:** Full-width flush default and square tier rails.
**Update:** Add the catalog module; ensure the two-line type does not change shell height or stroke.
**Footprint:** Zero catalog representation; used in sectioned tool layouts.
**Design prompt:** "Lay a two-line inter-module as a full-width flush header with a stacked title block and no fill or stroke on the body."
**References:** [`StudioInterModule.tsx`](src/studio-ui/primitives/StudioInterModule.tsx) · [`studio-controls-uncatalogued-designs-2026-12-11.md`](docs/studio/studio-controls-uncatalogued-designs-2026-12-11.md)

### 16. StudioNumberInput catalog design
**Type:** Primitive · **Priority:** P2
**Function:** A numeric specialization of the text input for bounded numeric entry.
**Location:** `StudioNumberInput` exported from [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); no numeric module in the Text Fields family.
**Design:** Extend `StudioTextInput` with numeric constraints; same left alignment, caret, and rest/focus palette contract.
**Preserve:** The thin specialization and the shared field states.
**Update:** Add a catalog module showing numeric rest, focus, min/max, and disabled states.
**Footprint:** Zero catalog representation; used in counters and settings.
**Design prompt:** "Lay a numeric text field with left-aligned digits, palette caret, and a white focused fill, sharing the standard text-input states."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`STUDIO_CONFIRMED_COMPONENT_INVENTORY.md`](docs/ui/STUDIO_CONFIRMED_COMPONENT_INVENTORY.md)

### 17. StudioBrainStatusIndicator
**Type:** Primitive · **Priority:** P1
**Function:** A rectangular status indicator with an LED lens for Brain runtime state.
**Location:** `StudioBrainStatusIndicator` exported from [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); no catalog module.
**Design:** 44/28/12 tiers with 6/4/2 radii; 1px palette lens at 65% diameter, white overlay, saturated glow, reduced-motion fallback.
**Preserve:** Rectangular tier geometry and the dark/tinted text variants.
**Update:** Add a Confirmed module; distinguish it from the badge in provenance; verify reduced-motion.
**Footprint:** Zero catalog representation; used across Brain and AI status surfaces.
**Design prompt:** "Lay a rectangular Brain status indicator with a small palette LED lens on the left and a centered label, shown in dark and tinted variants."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md)

### 18. StudioBrainStatusBadge
**Type:** Primitive · **Priority:** P1
**Function:** A borderless status pill with a compact LED and six tone variants.
**Location:** `StudioBrainStatusBadge` exported from [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); referenced but without a dedicated module.
**Design:** 24/20/12 badge surfaces with 10/8/5 LEDs; saturated-LED dark fill and tinted palette-text variants; 8-second ripple.
**Preserve:** Six tones, density variants, and the rule that labels describe state, never actions.
**Update:** Add the confirmed module and verify the LED does not change layout size.
**Footprint:** Zero catalog representation; used in Brain status rows.
**Design prompt:** "Lay a borderless Brain status pill with a small saturated LED left of an uppercase label, shown dark and tinted across all six tones."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`studio-controls-uncatalogued-designs-2026-12-11.md`](docs/studio/studio-controls-uncatalogued-designs-2026-12-11.md)

---

## 4. Primitives to fix and redesign

### 19. Circle icon button
**Type:** Primitive · **Priority:** P0
**Function:** A circular 1:1 icon action, distinct from the square icon button.
**Location:** `StudioCircleIconButton` in [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); reported regressions in the 2026-12-11 punchlist.
**Design:** Circular face at the selected tier; palette variants matching the square button; glyph centered and inset by the named preset.
**Preserve:** 1:1 footprint, palette variant system, and reduced-motion behavior.
**Update:** Fix the refresh control to be a borderless standard split-rail section with the animated double-arrow that spins on click and no circle border or off-color background; stop sharing icon box sizing with the square button.
**Footprint:** Two sizes (44/28) across icon action rows; the refresh instance is the reported regression.
**Design prompt:** "Lay a circular icon button with a centered glyph and no decorative ring, showing its animated refresh state spinning inside a plain split rail."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`2026-12-11-studio-controls-punchlist.md`](docs/ui/studio-work/receipts/2026-12-11-studio-controls-punchlist.md)

### 20. Square icon button and group dividers
**Type:** Primitive · **Priority:** P0
**Function:** A square 1:1 icon action and a five-face joined group.
**Location:** `StudioSquareIconButton` / `StudioSquareIconButtonGroup` in [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx).
**Design:** Outer square geometry owned by the button shell; effects operate only on inner layers; group owns one perimeter with square internal dividers.
**Preserve:** 44/28 outer geometry, V1–V4 skins, opt-in effects, overflow-visible behavior for badges and tooltips.
**Update:** Stop importing circle icon sizing; use split-rail icon sizing per tier; remove corner radius from interior vertical dividers; keep the group's fixed five-face width.
**Footprint:** Two sizes; 20+ interaction effects; used in toolbars and card headers across Studio.
**Design prompt:** "Lay a square icon button with a centered per-tier glyph and an opt-in activation effect, and show the five-face group with square internal dividers and one shared perimeter."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`SQUARE_ICON_BUTTON_VARIANTS_AUDIT_2026-10-15.md`](docs/ui/SQUARE_ICON_BUTTON_VARIANTS_AUDIT_2026-10-15.md)

### 21. Closeable badge
**Type:** Primitive · **Priority:** P0
**Function:** A content-width badge with a circular close control.
**Location:** `StudioCloseableBadge` in [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); cataloged at the global 60/44/28/20/12 tiers.
**Design:** Intrinsic width from label plus close control; no pill ratio; circular 1:1 close face at the badge tier.
**Preserve:** Height parity with the tag editor and the close-control alignment.
**Update:** Remove the border; inherit global typography, stroke, radius, and weight from the size bracket, overriding only text color and text stroke.
**Footprint:** Five global size brackets; used in tag rows and metadata chips. Editable companion adds a leading pencil/check action and inline rounded text input.
**Design prompt:** "Lay a borderless content-width badge with an uppercase label and a circular close control at the right, inheriting type from its size bracket."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`2026-12-11-studio-controls-punchlist.md`](docs/ui/studio-work/receipts/2026-12-11-studio-controls-punchlist.md)

### 22. Text input block caret
**Type:** Primitive state · **Priority:** P0
**Function:** The insertion caret for all single-line fields, text areas, and editable text counters.
**Location:** [`studio-text-caret.css`](src/styles/studio-text-caret.css) with field rules in `studio-control-fields.css` / `studio-control-system.css`.
**Design:** One block-caret declaration, single-sourced, applied to every editable field; palette-colored; no fake overlay.
**Preserve:** The field rest/focus fill, inset, and outline contract.
**Update:** Re-establish the wide block caret that regressed to a skinny primary caret; remove overriding declarations; document the Safari limitation (`caret-shape: block` unsupported) and the Chrome 144+ native support.
**Footprint:** Every text field, textarea, and editable counter site-wide.
**Design prompt:** "Lay an editable field with a wide block caret at the text baseline, showing the same caret across input, textarea, and counter states."
**References:** [`studio-text-caret.css`](src/styles/studio-text-caret.css) · [`2026-12-11-studio-controls-punchlist.md`](docs/ui/studio-work/receipts/2026-12-11-studio-controls-punchlist.md)

### 23. Bar toggle split-number readout
**Type:** Primitive · **Priority:** P1
**Function:** Displays a percentage readout in the bar toggle's split-number section.
**Location:** `StudioBarToggle` in [`StudioValueToggles.tsx`](src/studio-ui/primitives/StudioValueToggles.tsx).
**Design:** Share the slider's split-number readout rule and import source; bar height follows type size at 2.5:1; percentage tooltip only on focus.
**Preserve:** 50% white/primary empty bars, black full bars, slight corner radius, and the flexible center track between square rails.
**Update:** Replace the bar's divergent readout styling with the shared slider readout so both read from one source.
**Footprint:** Five sizes; used in volume/weight controls across tools.
**Design prompt:** "Lay a bar toggle whose split-number readout matches the slider exactly, with a focused percentage label floating above the rightmost filled bar."
**References:** [`StudioValueToggles.tsx`](src/studio-ui/primitives/StudioValueToggles.tsx) · [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md)

### 24. Studio Video Catalog Dropdown
**Type:** Primitive/composition · **Priority:** P1
**Function:** A searchable video picker with thumbnail rows and filter toggles.
**Location:** [`StudioVideoCatalogDropdown.tsx`](src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx); styles in `studio-video-catalog-dropdown.css`.
**Design:** Reuse the dropdown family shell and menu contract; a primary search row holds two compact toggles beneath the field; rows carry a 16:9 split-left thumbnail and right-aligned equal-width stat badges.
**Preserve:** Search behavior, 16:9 stand-in graphic, menu open/close animation, and tier sizing.
**Update:** Re-establish the 16:9 split-left thumbnail section; move the two compact toggles under the search bar inside the primary row; align three badges right at equal width with 3-character views, M/D/YY date, and HH:MM:SS time.
**Footprint:** One dropdown used wherever a video is selected (publisher, director, manager, packaging).
**Design prompt:** "Lay a video catalog dropdown with a search bar and two compact toggles beneath it, then full-width rows pairing a 16:9 thumbnail with three right-aligned equal-width stat badges."
**References:** [`StudioVideoCatalogDropdown.tsx`](src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx) · [`2026-12-11-studio-controls-punchlist.md`](docs/ui/studio-work/receipts/2026-12-11-studio-controls-punchlist.md)

### 25. StudioSideTextCounterIcon (split-field replacement)
**Type:** Primitive · **Priority:** P1
**Function:** The active editable text field with one right-side icon rail, replacing the quarantined split text-input family.
**Location:** `StudioSideTextCounterIcon` in [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx); documented in the catalog under Split & Icon-Rail Text Fields.
**Design:** Centered editable text, persistent primary inset, palette caret, one square icon rail from the split shell.
**Preserve:** Centered text, single rail, and the field rest/focus contract.
**Update:** Ensure no page still imports the quarantined split text inputs or their stylesheet; route those consumers here.
**Footprint:** Five sizes; the sanctioned replacement for multiple legacy split-field variants.
**Design prompt:** "Lay an editable field with centered text and a single square icon rail at the right, keeping a persistent inset and palette caret."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md)

### 26. StudioTextArea floating-label parity
**Type:** Primitive · **Priority:** P2
**Function:** The multiline field with simple, floating, and fixed label presentations.
**Location:** [`StudioTextArea.tsx`](src/studio-ui/primitives/StudioTextArea.tsx); rules in `studio-control-fields.css`.
**Design:** Left-aligned, top-starting text with 0.85 line-height; 18px raised label for every field type and size; 92px minimum surface.
**Preserve:** The multiline typography exception (18/14, 0.5/0.35 stroke) and vertical resize.
**Update:** Prove the raised label sits 48% above the outer border using the shared offset token, identical to the text input; remove any hard-coded per-field values.
**Footprint:** Two sizes across content and metadata forms.
**Design prompt:** "Lay a multiline field with a raised 18px floating label sitting just above the colored border and text starting at the top of a 92px writing surface."
**References:** [`StudioTextArea.tsx`](src/studio-ui/primitives/StudioTextArea.tsx) · [`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`](docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md)

---

## 5. Compositions and modules

### 27. Module family bodies (Top Split, InterModule, Collapsing, Multi-Section)
**Type:** Module family · **Priority:** P1
**Function:** Structural headers and collapsible section containers used to organize tool pages.
**Location:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) modules plus [`StudioInterModule.tsx`](src/studio-ui/primitives/StudioInterModule.tsx), `StudioMultiSectionModule.tsx`.
**Design:** Full-width flush bodies, one continuous bottom divider under rails and title, no body fill or inline stroke.
**Preserve:** Split rail geometry, open/closed divider behavior, and the one-header-divider contract.
**Update:** Remove the recently added primary body background and inline stroke; ensure collapsed and expanded states use the correct single bottom edge.
**Footprint:** Many instances across Studio Hub, tool pages, and dashboards.
**Design prompt:** "Lay a module with a split header over rails and title, a single continuous bottom divider, and a completely unfilled body."
**References:** [`StudioInterModule.tsx`](src/studio-ui/primitives/StudioInterModule.tsx) · [`2026-12-11-studio-controls-punchlist.md`](docs/ui/studio-work/receipts/2026-12-11-studio-controls-punchlist.md)

### 28. StudioComponentGrid and Component Grid Lab
**Type:** Composition/layout · **Priority:** P2
**Function:** A grid/cell/row composition for arranging Studio components into dashboards and layouts.
**Location:** [`StudioComponentGrid.tsx`](src/studio-ui/primitives/StudioComponentGrid.tsx); lab at `src/components/ComponentGridLab.tsx`; catalog module under Accordions & Layout.
**Design:** `minmax(0,1fr)` columns, `min-width:0`, 4px external gap; cells own placement only.
**Preserve:** Grid/cell/row API and equal-width behavior.
**Update:** Align lab styling to tokens; remove any catalog-only geometry; prove responsive placement does not change primitive size.
**Footprint:** One primitive family; used by layout builders and dashboard grids.
**Design prompt:** "Lay a component grid of equal-width cells with a 4px external gap, showing each cell holding a full-row primitive without overflow."
**References:** [`StudioComponentGrid.tsx`](src/studio-ui/primitives/StudioComponentGrid.tsx) · [`studio-component-grid.css`](src/styles/studio-component-grid.css)

### 29. Studio Publishing Card
**Type:** Composition · **Priority:** P2
**Function:** An assembled publishing panel combining metadata fields, dropdowns, and actions.
**Location:** [`StudioPublishingCard.tsx`](src/studio-ui/compositions/StudioPublishingCard.tsx); cataloged under Compositions.
**Design:** Compose real primitives (fields, dropdowns, split buttons) inside a card shell; dropdowns remain Dropdowns in the taxonomy.
**Preserve:** The publishing workflow's field order, metadata options, and size system.
**Update:** Ensure nested controls are production exports and the card adds only layout; restyle to palette and current tier.
**Footprint:** One composition; used in the publishing cockpit and video publisher.
**Design prompt:** "Lay a publishing card that stacks metadata fields and dropdowns in a labeled column with a split action row pinned at the bottom."
**References:** [`StudioPublishingCard.tsx`](src/studio-ui/compositions/StudioPublishingCard.tsx) · [`studio-publishing-card.css`](src/styles/studio-publishing-card.css)

### 30. Chat composition (composer dock, response shell, meta row)
**Type:** Composition · **Priority:** P1
**Function:** The message composer, assistant response container, and metadata row for Brain chat.
**Location:** [`StudioChatComposerDock.tsx`](src/studio-ui/primitives/StudioChatComposerDock.tsx), [`StudioChatResponseShell.tsx`](src/studio-ui/primitives/StudioChatResponseShell.tsx), `StudioResponseMetaRow.tsx`.
**Design:** Composer dock with field plus action icons; response shell owns the action slot; meta row for timestamps and sources.
**Preserve:** Message layout, action slot, and accessible roles.
**Update:** Align field, caret, and buttons to the current palette and no-black contract; remove any duplicate chat-action group.
**Footprint:** Three primitives; used on `/ai-brain` and Brain surfaces.
**Design prompt:** "Lay a chat composer with a full-width input and trailing action icons above a response shell that reserves a metadata row for time and sources."
**References:** [`StudioChatComposerDock.tsx`](src/studio-ui/primitives/StudioChatComposerDock.tsx) · [`StudioChatResponseShell.tsx`](src/studio-ui/primitives/StudioChatResponseShell.tsx)

### 31. Calendar composition primitives
**Type:** Composition family · **Priority:** P2
**Function:** Event chips, multi-day bars, thumbnail chips, and a media rail for calendar and scheduling surfaces.
**Location:** [`StudioCalendarPrimitives.tsx`](src/studio-ui/primitives/StudioCalendarPrimitives.tsx); catalog module "Calendar Event Chips & Multi-day Bars · Mini Representatives".
**Design:** Mini-tier chips with palette fills; media rail as a horizontal thumbnail strip; thumbnail chip adds a 16:9 image.
**Preserve:** Mini geometry, multi-day bar spanning, and compact density.
**Update:** Add named catalog coverage for the media rail and thumbnail chip variants that exist but are not documented; verify chip color roles.
**Footprint:** One family; used on the project calendar and publishing schedule.
**Design prompt:** "Lay a mini calendar event chip with a centered label beside a multi-day bar, and show the media rail as a horizontal strip of 16:9 thumbnail chips."
**References:** [`StudioCalendarPrimitives.tsx`](src/studio-ui/primitives/StudioCalendarPrimitives.tsx) · [`studio-calendar-primitives.css`](src/studio-ui/primitives/studio-calendar-primitives.css)

### 32. Beta Button Design Module
**Type:** Module · **Priority:** P1
**Function:** A beta-status module whose button alignment and transition signal availability.
**Location:** [`StudioBetaButtonDesignModule.tsx`](src/studio-ui/primitives/StudioBetaButtonDesignModule.tsx); styles in `studio-beta-button-design.css`.
**Design:** Palette-driven beta button inside a module shell with aligned label and a deliberate travel transition.
**Preserve:** The beta signal meaning and the module shell.
**Update:** Double the alignment and transition distances (6px/3px instead of 3px/3px) as specified; confirm no shadow geometry compensation.
**Footprint:** One module; used where beta features are announced.
**Design prompt:** "Lay a beta module with a label and a button that travels a doubled 6px on alignment, showing rest and activated positions side by side."
**References:** [`StudioBetaButtonDesignModule.tsx`](src/studio-ui/primitives/StudioBetaButtonDesignModule.tsx) · [`studio-beta-button-design.css`](src/styles/studio-beta-button-design.css)

### 33. Tag system (SpectrumTag, TagEditor, TagInputEditor)
**Type:** Composition family · **Priority:** P2
**Function:** Colored metadata tags, an editable tag row, and a closeable spectrum tag input.
**Location:** `StudioSpectrumTag`, `StudioTagEditor` in [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx), [`StudioTagInputEditor.tsx`](src/studio-ui/primitives/StudioTagInputEditor.tsx).
**Design:** Intrinsic-width tags with alphabetical spectrum mapping; square plus/check actions; consistent height with closeable badges.
**Preserve:** Alphabetical spectrum color identity, content width, and heavy centered labels.
**Update:** Unify tag editor and closeable badge heights; remove pill ratios; ensure actions use compact 28px geometry.
**Footprint:** One family; used in vault metadata, video metadata, and SEO tools.
**Design prompt:** "Lay a spectrum tag row where each tag takes its alphabetical palette color, with square add and remove actions aligned to one baseline."
**References:** [`StudioControls.tsx`](src/studio-ui/primitives/StudioControls.tsx) · [`StudioTagInputEditor.tsx`](src/studio-ui/primitives/StudioTagInputEditor.tsx)

### 34. Upload frame
**Type:** Primitive · **Priority:** P2
**Function:** A 16:9 drop/upload surface with preview and filename.
**Location:** [`StudioUploadFrame.tsx`](src/studio-ui/primitives/StudioUploadFrame.tsx); styles in `studio-upload-frame.css`.
**Design:** 16:9 frame with centered prompt/filename; image and video defaults; multiple-file callback; keyboard interaction.
**Preserve:** Preview URL cleanup, keyboard support, and the 16:9 canvas.
**Update:** Align border, fill, and focus to the palette contract; ensure geometry comes from the tier and no local overrides.
**Footprint:** One family, two sizes; used in vault, thumbnail, and video uploads.
**Design prompt:** "Lay a 16:9 upload frame with a centered filename prompt and a preview thumbnail appearing after drop, keeping a palette border and focus ring."
**References:** [`StudioUploadFrame.tsx`](src/studio-ui/primitives/StudioUploadFrame.tsx) · [`studio-upload-frame.css`](src/styles/studio-upload-frame.css)

---

## 6. Layout and navigation systems

### 35. AdaptiveNavigationShell
**Type:** Layout/system · **Priority:** P1
**Function:** The global app chrome: primary navigation, drawer, and responsive shell around every route.
**Location:** [`AdaptiveNavigationShell.tsx`](src/components/navigation/AdaptiveNavigationShell.tsx), mounted in [`AppShell.tsx`](src/app/AppShell.tsx).
**Design:** Rebuild shell surfaces from studio palette and type tokens; nav items as small tier controls; preserve responsive morphing.
**Preserve:** Route destinations, mobile landscape edge navigation, prefetching, and the layout morph behavior.
**Update:** Remove black/gray styling; align icons and labels to tier type; ensure active state uses secondary pair.
**Footprint:** One global mount; affects all 60+ routes.
**Design prompt:** "Lay the global navigation shell with a palette-driven active item, stacked desktop rail and drawer variants sharing the same item components."
**References:** [`AdaptiveNavigationShell.tsx`](src/components/navigation/AdaptiveNavigationShell.tsx) · [`navigationContract.ts`](src/components/navigation/navigationContract.ts)

### 36. Global quick switcher and application menu
**Type:** Layout/system · **Priority:** P2
**Function:** Command palette and account/application menus for fast navigation and settings actions.
**Location:** [`GlobalQuickSwitcher.tsx`](src/components/navigation/GlobalQuickSwitcher.tsx) and [`applicationMenuContract.ts`](src/components/navigation/applicationMenuContract.ts).
**Design:** Use dropdown menu contract: 8px detached gap, 4px inset, palette border, tier-height rows, 3px inter-row gap.
**Preserve:** Command catalog, keywords, and account actions.
**Update:** Align menu styling to the shared dropdown defaults; remove separate menu color/spacing overrides; reconcile menu destinations against routes.
**Footprint:** Two surfaces; available from every route via the shell.
**Design prompt:** "Lay the quick switcher as a detached palette search field over a tier-height result list, with the account menu using the same row and border contract."
**References:** [`GlobalQuickSwitcher.tsx`](src/components/navigation/GlobalQuickSwitcher.tsx) · [`applicationMenuContract.ts`](src/components/navigation/applicationMenuContract.ts)

### 37. Toolbox shell (Toolbox and ToolboxUISystem)
**Type:** Layout/system · **Priority:** P0
**Function:** The collapsible tool container that hosts nearly every studio tool page.
**Location:** [`Toolbox.tsx`](src/components/Toolbox.tsx) (1,460 lines) and [`ToolboxUISystem.tsx`](src/components/ToolboxUISystem.tsx) (5,489 lines, 120 black references).
**Design:** Compose Studio modules (top split, collapsing, inter-module) and Studio controls for the tool header; layout-only page CSS.
**Preserve:** Collapse behavior, tool headers, and the scaffold API used by 30 files.
**Update:** Replace black/gray internals with palette and tier tokens; migrate bespoke buttons/fields to Studio primitives; remove duplicate control implementations.
**Footprint:** Measured 30 TSX files import `ToolboxScaffold` — the highest-leverage migration surface in the app.
**Design prompt:** "Lay a toolbox shell with a split header, collapsible body, and studio-styled controls, showing the collapsed and expanded states sharing one divider."
**References:** [`Toolbox.tsx`](src/components/Toolbox.tsx) · [`ToolboxUISystem.tsx`](src/components/ToolboxUISystem.tsx)

### 38. SubToolbox primitive legacy layer
**Type:** System/primitives · **Priority:** P1
**Function:** The Toolbox/SubToolbox-only primitive set that predates Studio Controls.
**Location:** [`SubToolboxPrimitives.tsx`](src/components/subtoolbox/SubToolboxPrimitives.tsx) (2,255 lines) with `subtoolbox-system.css`.
**Design:** Compatibility exports must delegate to Studio Controls; no second implementation, no duplicate style block.
**Preserve:** Toolbox-only primitives that genuinely have no Studio equivalent, and compatibility export names.
**Update:** Move any Studio-equivalent implementation to `StudioControls.tsx`; strip duplicate CSS; verify consumers import through the barrel.
**Footprint:** 2,255 lines consumed across Toolbox-based pages; a known duplicate-authority risk.
**Design prompt:** "Lay the toolbox primitive set as thin compatibility wrappers that render studio controls, with no parallel styling block behind them."
**References:** [`SubToolboxPrimitives.tsx`](src/components/subtoolbox/SubToolboxPrimitives.tsx) · [`STUDIO_CONTROLS_AUTHORING_GUIDE.md`](docs/ui/STUDIO_CONTROLS_AUTHORING_GUIDE.md)

### 39. Studio Hub page shell and accordion modules
**Type:** Page layout · **Priority:** P1
**Function:** The `/studio` production hub that stacks Video Manager, Concept Scene, Video Director, publishing cockpit, and generators into collapsible modules.
**Location:** [`src/views/StudioHub.tsx`](src/views/StudioHub.tsx) (123 lines).
**Design:** Page header and module stack built from Studio typography and modules; layout-only Tailwind.
**Preserve:** Module order, collapsible state, palette index per tool, and lazy loading.
**Update:** Replace the `text-black` header and arbitrary Tailwind typography with Studio type tokens; swap ad-hoc wrappers for Studio module primitives.
**Footprint:** One route that composes 8+ tools.
**Design prompt:** "Lay the studio hub as a centered page title over a vertical stack of collapsible studio modules, each with a split header and consistent gap."
**References:** [`StudioHub.tsx`](src/views/StudioHub.tsx) · [`StudioHubConfirmedPrimitiveCatalog.tsx`](src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx)

---

## 7. Application surfaces needing migration

### 40. Dashboard widget system
**Type:** System/collection · **Priority:** P0
**Function:** The configurable dashboard of widgets (KPI, chart, task, uploader, and editorial widgets) with a picker and shell.
**Location:** `src/views/dashboard/` — [`WidgetShell.tsx`](src/views/dashboard/WidgetShell.tsx), [`WidgetPickerPanel.tsx`](src/views/dashboard/WidgetPickerPanel.tsx), [`WidgetPrimitives.tsx`](src/views/dashboard/WidgetPrimitives.tsx), plus ~25 `widget*.css` layers and 61 widget TSX files.
**Design:** Every widget composes Studio primitives and modules; one widget shell owns frame and header; no per-widget primitive forks.
**Preserve:** 190-widget catalog intent, presets, drag/layout persistence, and per-widget data hooks.
**Update:** Collapse the ~25 competing widget CSS layers into owned widget families; replace bespoke buttons/fields with Studio controls; remove black styling; align widget headers to split modules.
**Footprint:** Measured 62 TSX files reference `WidgetShell`; the largest single design surface in the app.
**Design prompt:** "Lay a dashboard grid of studio-framed widgets, each with a split header and a body built only from studio primitives, shown across two density presets."
**References:** [`WidgetShell.tsx`](src/views/dashboard/WidgetShell.tsx) · [`widgetPrimitiveSystem.css`](src/views/dashboard/widgetPrimitiveSystem.css)

### 41. PerformanceHub
**Type:** Page · **Priority:** P1
**Function:** The performance analytics and optimization workspace.
**Location:** [`src/views/PerformanceHub.tsx`](src/views/PerformanceHub.tsx) — 5,819 lines, 71 black styling references, zero Studio control usage.
**Design:** Rebuild page chrome and controls from Studio modules and primitives; keep charts in the chart system but frame them with Studio surfaces.
**Preserve:** Analytics calculations, chart composition, filters, and data hooks.
**Update:** Replace all black/gray Tailwind styling; migrate inputs, dropdowns, toggles, and buttons to Studio controls; align headers to split modules.
**Footprint:** One large route; the most styling-dense page in the repository.
**Design prompt:** "Lay the performance hub as a palette-driven analytics page with a split-module filter bar above chart panels framed in studio surfaces."
**References:** [`PerformanceHub.tsx`](src/views/PerformanceHub.tsx) · [`STUDIO_DESIGN_SYSTEM_REFERENCE_MAP.md`](docs/ui/STUDIO_DESIGN_SYSTEM_REFERENCE_MAP.md)

### 42. CreatorVaultOS
**Type:** Page/collection · **Priority:** P1
**Function:** The creator asset vault: grid/masonry browsing, collections, inspector, metadata, and asset operations.
**Location:** [`src/views/CreatorVaultOS.tsx`](src/views/CreatorVaultOS.tsx) — 4,502 lines with an extensive test suite (`CreatorVaultOS.*.test.ts`).
**Design:** Vault chrome, filter bar, collection rails, and inspector controls from Studio primitives; asset cards as a vault composition family.
**Preserve:** Every tested behavior — collections, metadata filters, compare, lineage, brand kit, deep links, and operations.
**Update:** Replace bespoke controls and black styling; align asset cards and collection chips to Studio tags/badges; standardize the inspector fields.
**Footprint:** One route with the largest test surface; dozens of sub-behaviors.
**Design prompt:** "Lay the vault as a filter and collection rail above a masonry asset grid, with a right-side inspector built from studio fields and split buttons."
**References:** [`CreatorVaultOS.tsx`](src/views/CreatorVaultOS.tsx) · [`vault-asset-module.css`](src/styles/vault-asset-module.css)

### 43. AIBrainCommandInterface and Brain surfaces
**Type:** Page/system · **Priority:** P1
**Function:** The Brain command center, chat, and runtime control surfaces.
**Location:** [`src/views/AIBrainCommandInterface.tsx`](src/views/AIBrainCommandInterface.tsx) — 2,220 lines, 25 black references; Brain components under `src/components/brain/`.
**Design:** Compose chat dock, response shell, status badges/indicators, and studio controls; one Brain status language.
**Preserve:** Runtime capability routing, prompt library, chat behavior, and status semantics.
**Update:** Replace black styling; adopt `StudioBrainStatusBadge`/`Indicator`; align composer and menus; ensure status labels report real state.
**Footprint:** Multiple Brain routes and panels; 8 Studio references already present.
**Design prompt:** "Lay the Brain command surface as a chat column with a composer dock, status badge row, and a right-side control rail built from studio primitives."
**References:** [`AIBrainCommandInterface.tsx`](src/views/AIBrainCommandInterface.tsx) · [`AI_BRAIN_STUDIO_REDRAW_IMPLEMENTATION_CONTRACT.md`](docs/ui/AI_BRAIN_STUDIO_REDRAW_IMPLEMENTATION_CONTRACT.md)

### 44. ScriptArchitect
**Type:** Page · **Priority:** P2
**Function:** Script writing and multi-section timeline editing.
**Location:** [`src/views/ScriptArchitect.tsx`](src/views/ScriptArchitect.tsx) — 1,000 lines, 22 black references.
**Design:** Script sections as Studio modules; the multi-section script bar as a registered compound pattern; fields and toggles as Studio controls.
**Preserve:** Section weighting, timeline segments, and script data behavior.
**Update:** Replace black styling and bespoke controls; adopt the Multi-Section Script Bar pattern from the registry.
**Footprint:** One route; source of the Multi-Section Script Bar pattern now used by production.
**Design prompt:** "Lay the script architect as stacked section modules with a weighted timeline bar at the top and studio text fields inside each section."
**References:** [`ScriptArchitect.tsx`](src/views/ScriptArchitect.tsx) · [`STUDIO_HUB_COMPONENT_LIBRARY_COMPONENT_INDEX.md`](docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_COMPONENT_INDEX.md)

### 45. ReferenceStudio
**Type:** Page · **Priority:** P2
**Function:** The internal reference and specimen browser for charts, components, and tool previews.
**Location:** [`src/views/ReferenceStudio.tsx`](src/views/ReferenceStudio.tsx) — 1,506 lines, 19 black references; routed at `/reference-studio/:tabId`.
**Design:** Reference chrome should itself model the design system: Studio tabs, modules, and type scale.
**Preserve:** All tab routes (charts gallery, component catalog, component grid, stuff) and specimen content.
**Update:** Replace black styling; align tab controls and headers to Studio; ensure specimens import production components.
**Footprint:** One route with many tabs; the internal proving ground for the system.
**Design prompt:** "Lay the reference studio as a tabbed specimen browser with a studio module header over a scrollable grid of component examples."
**References:** [`ReferenceStudio.tsx`](src/views/ReferenceStudio.tsx) · [`STUDIO_DESIGN_SYSTEM_REFERENCE_MAP.md`](docs/ui/STUDIO_DESIGN_SYSTEM_REFERENCE_MAP.md)

### 46. Video production tools (VideoManager, VideoPublisher, MetadataMaster)
**Type:** Page cluster · **Priority:** P1
**Function:** Managing, publishing, and tagging videos with metadata and thumbnails.
**Location:** [`VideoManager.tsx`](src/views/VideoManager.tsx) (868), [`VideoPublisher.tsx`](src/views/VideoPublisher.tsx) (1,103), [`MetadataMaster.tsx`](src/views/MetadataMaster.tsx) (867).
**Design:** Shared table/list row composition, Studio fields and dropdowns, split action rows; consistent metadata form patterns.
**Preserve:** Publishing workflow, metadata validation, and table behaviors.
**Update:** Replace bespoke inputs/dropdowns with Studio primitives; align video rows and badges (with the 3-character views rule); remove black styling.
**Footprint:** Three core production routes sharing row and form patterns.
**Design prompt:** "Lay a video manager as a studio-styled data table with 16:9 thumbnail rows, right-aligned equal-width stat badges, and split action controls."
**References:** [`VideoManager.tsx`](src/views/VideoManager.tsx) · [`StudioVideoCatalogDropdown.tsx`](src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx)

### 47. Analytics and chart surfaces (Channelytics, GraphsPage, UnifiedChartModule, DataDashboard)
**Type:** Page/system cluster · **Priority:** P2
**Function:** Chart rendering and analytics dashboards across the product.
**Location:** [`Channelytics.tsx`](src/views/Channelytics.tsx) (535), [`GraphsPage.tsx`](src/views/GraphsPage.tsx) (244), [`UnifiedChartModule.tsx`](src/components/UnifiedChartModule.tsx) (215), [`DataDashboard.tsx`](src/components/DataDashboard.tsx) (288).
**Design:** Charts keep their own encoding system but sit inside Studio module frames; controls use Studio dropdowns and toggles; palette comes from the 12-color metric order.
**Preserve:** Metric color ordering, chart interactions, and legends.
**Update:** Remove black chart chrome and bespoke controls; align filter bars to Studio; ensure chart tooltips and legends follow palette roles.
**Footprint:** Multiple analytics routes and components.
**Design prompt:** "Lay an analytics page as a studio-styled filter bar above chart cards whose series use the fixed 12-color metric order, with a legend in studio tags."
**References:** [`UnifiedChartModule.tsx`](src/components/UnifiedChartModule.tsx) · [`toolboxPalette.ts`](src/styles/toolboxPalette.ts)

---

## 8. Collections

### 48. Vault asset module and collection UI
**Type:** Collection · **Priority:** P1
**Function:** Asset cards, collection chips, and asset metadata used across the vault.
**Location:** [`VaultAssetModule.tsx`](src/components/subtoolbox/VaultAssetModule.tsx) (485) with [`vault-asset-module.css`](src/styles/vault-asset-module.css).
**Design:** Asset card as a composition of Studio upload frame, tags, split actions, and status badges; collection chips as closeable badges.
**Preserve:** Asset operations, card controls, and deep-link behavior.
**Update:** Align card controls and chips to Studio primitives; apply the registered Vault spectrum tag exception deliberately; remove bespoke styling.
**Footprint:** Measured 8 TSX files reference `VaultAssetModule`; used in vault and resource flows.
**Design prompt:** "Lay a vault asset card with a 16:9 preview, a spectrum tag row, and split action controls beneath, plus a horizontal collection chip rail above the grid."
**References:** [`VaultAssetModule.tsx`](src/components/subtoolbox/VaultAssetModule.tsx) · [`vault-asset-module.css`](src/styles/vault-asset-module.css)

### 49. Resource Library
**Type:** Collection/page · **Priority:** P2
**Function:** Browsable library of resources with rows, tags, and actions.
**Location:** [`ResourceLibrary.tsx`](src/features/resource-library/ResourceLibrary.tsx) (290) with [`resource-library.css`](src/features/resource-library/resource-library.css).
**Design:** Resource rows as a two-line button/module composition; tags as SpectrumTag; actions as split buttons.
**Preserve:** Resource data, filtering, and row actions.
**Update:** Fix two-line vertical spacing; align rows to Studio module/button geometry; remove local styling that redefines primitives.
**Footprint:** One route (`/resources`) plus embedded uses.
**Design prompt:** "Lay the resource library as stacked two-line rows with a leading icon rail, a title and subtitle, and trailing split actions aligned to one baseline."
**References:** [`ResourceLibrary.tsx`](src/features/resource-library/ResourceLibrary.tsx) · [`2026-12-11-studio-controls-punchlist.md`](docs/ui/studio-work/receipts/2026-12-11-studio-controls-punchlist.md)

---

## 9. Settings control surface

### 50. Settings and Brain Controls page
**Type:** Page · **Priority:** P1
**Function:** User account, app preferences, integrations, and Brain control settings.
**Location:** [`Settings.tsx`](src/views/Settings.tsx) (405) and [`BrainControlsPage.tsx`](src/views/BrainControlsPage.tsx); routed at `/settings`, `/account`, `/brain-controls`.
**Design:** Settings groups as Studio modules; each toggle, switch, radio, and field as a Studio control; consistent label and row rhythm.
**Preserve:** Every setting's runtime effect, auth modes, and validation.
**Update:** Replace bespoke form controls with Studio switches/choices/fields; remove black styling; align section headers to split modules; verify live effect of each setting.
**Footprint:** Three routes sharing control patterns.
**Design prompt:** "Lay a settings page as stacked labeled sections where each row pairs a studio label with a switch or field aligned to a single right-hand control column."
**References:** [`Settings.tsx`](src/views/Settings.tsx) · [`BrainControlsPage.tsx`](src/views/BrainControlsPage.tsx)

---

## Priority summary

| Priority | Count | Items |
|---|---:|---|
| P0 — fix now | 11 | 1, 2, 3, 4, 7, 19, 20, 21, 22, 37, 40 |
| P1 — next | 25 | 5, 6, 8, 9, 10, 13, 14, 15, 17, 18, 23, 24, 25, 27, 30, 32, 35, 38, 39, 41, 42, 43, 46, 48, 50 |
| P2 — then | 14 | 11, 12, 16, 26, 28, 29, 31, 33, 34, 36, 44, 45, 47, 49 |

**Total: 50 items.**

## Recommended execution order

1. **Authority first (items 1–4, 7).** Fix the token/palette/defaults/CSS/split-shell drift before any page migration, or every migrated page inherits the same defects.
2. **Regression sweep (items 19–24).** Clear the 2026-12-11 punchlist so the primitives pages will consume are correct.
3. **Catalog completeness (items 13–18, 31, 9–10).** Add the missing modules and regenerate the standalone library.
4. **Shell and high-traffic pages (items 37, 40, 35, 41–43, 46, 50).** Migrate the surfaces that carry the most styling debt.
5. **Breadth and documentation (remaining items).** Finish page and collection migration, then align the HTML registers and navigation library.

## Key risks to track

- **Black-vs-palette contradiction** between the 2026-12-09 override and `tokens.ts`/system CSS is the single largest source of visual inconsistency; treat it as a migration gap, not a design choice.
- **Override stacking** in `studio-control-entry.css` means late sheets can silently beat canonical rules; consolidation must be rule-traced, not deletion-by-assumption.
- **Legacy duplication** in `SubToolboxPrimitives.tsx` and `ToolboxUISystem.tsx` can reintroduce forked primitives unless compatibility exports are forced to delegate.
- **Catalog drift** means the offline library under-represents the real system; regenerate it only from the catalog after gaps close.
- **No "creative moves" source** exists in the repository; the per-item design prompts are the intended vehicle for creative direction. No rendered browser or test certification was performed in this audit.