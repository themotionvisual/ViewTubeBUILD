# Studio Control System designs absent from the Confirmed Primitive Catalog / library

Date: 2026-12-11
Scope: `src/studio-ui` public exports vs `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` / `confirmedCatalogTaxonomy.ts`, and the generated standalone library (`docs/studio/component-library/library.html`, built by `npm run build:component-library`).

## Method and confidence

The Confirmed Primitive Catalog is the "direct primitives section". Its module inventory is declared in `CONFIRMED_CATALOG_MODULE_INVENTORY` in `confirmedCatalogTaxonomy.ts`. The standalone library is generated from that catalog, so anything missing from the catalog is also missing from the library.

This audit maps each exported `Studio*` component to a catalog module by family and variant coverage. It is a source-level mapping, not a rendered enumeration. Items below are ordered by confidence. Where a family module exists but a named variant is not listed, that is called out as a variant gap rather than a whole missing design.

## A. Designs with no catalog module at all (high confidence)

1. **Split-right badge** — `StudioSplitRightBadge` is exported from `StudioControls.tsx`. The catalog lists only `Split-left Badge · Standard + Compact + Micro`. There is no split-right badge module and no double-split badge module.
2. **Double-split badge** — `StudioDoubleSplitBadge` is exported. Same gap: only the split-left badge orientation appears in the inventory.
3. **Two-line inter-module** — `StudioTwoLineInterModule` is exported. The catalog lists `InterModule · Standard` only, with no two-line variant.
4. **Number input** — `StudioNumberInput` is exported. The Text Fields family lists Studio Text Input, Studio Text Area and Studio Text Box, but no numeric input module.
5. **Brain status indicator** — `StudioBrainStatusIndicator` is exported. The status coverage in the catalog is `Status / navigation · LED badge and tab system` and the spectrum/metric icon module; there is no brain status indicator module.
6. **Brain status badge** — `StudioBrainStatusBadge` is exported. It is referenced in catalog source but has no dedicated module in the inventory, so its 20px rectangular LED contract is not documented as a design.

## B. Variant gaps inside an existing family (medium confidence)

7. **Calendar media rail** — `StudioCalendarMediaRail` is exported. The calendar module is described as `Calendar Event Chips & Multi-day Bars · Mini Representatives`, which does not name a media rail.
8. **Calendar thumbnail event chip** — `StudioCalendarThumbnailEventChip` is exported. The calendar module names event chips and multi-day bars, not the thumbnail chip variant.
9. **Checkbox and X-checkbox** — `StudioCheckbox` and `StudioXCheckbox` are exported. The catalog covers `StudioChoice · Canonical Choice Face · Radio / Check / X` and `StudioRadio`; the standalone checkbox exports are not separately shown, so they may be represented only through StudioChoice.

## C. In the catalog source but not in the generated library by name (low confidence)

The standalone library does not emit `data-vt-library-component` attributes, so a name-based comparison against the HTML is unreliable. Three names appear in the catalog component source but not in the library HTML: `StudioIconBadge`, `StudioMetricIcon` and `StudioSpectrumIcon`. These are likely rendered through differently named wrappers rather than genuinely absent, so treat this as a lead to verify in a rendered browser, not a confirmed gap.

## D. Exported but not a user-facing design (not gaps)

These are exported for composition or compatibility and should not get their own catalog module:

- `StudioSplitIconSection` — internal rail/icon geometry primitive.
- `StudioInput`, `Studioarea`, `Studiotoggle`, `Studioswitch` — compatibility aliases covered by the compatibility export modules.
- `StudioVideoStandIn` — support graphic, already documented under the video catalog module.

## Recommended next action

Render the catalog and the library side by side, then promote items A1–A6 into new catalog modules (or explicitly document that the variant is intentionally not cataloged). Confirm or dismiss B7–B9 after inspecting the calendar and choice modules. Verify C in a browser before changing the library generator.
