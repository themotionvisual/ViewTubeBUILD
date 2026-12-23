# Studio Controls System Structure and Dependency Map

**Status:** Initial source-backed architecture map  
**Baseline:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`

## 1. High-level architecture

```text
ToolboxUIReferenceLibrary
│
├── HARD-CODED TRACK
│   └── StudioHubCompletePrimitiveCatalog
│       └── legacy/hardcoded comparison specimens
│
├── PRIMITIVE / MIGRATION TRACK
│   ├── StudioHubPrimitiveMigrationCatalog
│   └── StudioHubProductionButtonCatalog
│       └── production primitive migration and button comparison
│
└── CONFIRMED TRACK
    └── StudioHubConfirmedPrimitiveCatalog
        ├── confirmedCatalogTaxonomy
        ├── ConfirmedCatalogChrome
        ├── ConfirmedCatalogModules
        ├── ConfirmedSpecimenGrid
        ├── StudioSplitAccordionCatalogSpecimens
        ├── StudioMultiSectionModuleCatalogSpecimen
        ├── StudioConfirmedModuleLayoutBuilder
        └── direct primitive representatives + family specimens


Studio public component surface
└── src/studio-ui/index.ts
    ├── tokens.ts
    ├── palette.ts
    ├── states/
    ├── primitives/
    ├── layouts/
    ├── recipes/
    └── compositions/
        │
        └── component implementations consume CSS/tokens
            ├── studio-control-entry.css
            ├── shared system/core/split/field sheets
            ├── correction/recovery/distillation sheets
            └── component/family-specific styles


Coverage / governance
├── confirmedCatalogCoverage.test.ts
├── confirmedCatalogTaxonomy.test.ts
├── confirmed-catalog-coverage.mjs
├── studio-primitive-registry.mjs
├── studio-public-export-catalog-matrix.mjs
├── studio-controls-system-audit.test.mjs
└── package.json audit/test scripts
```

This is a logical map based on source imports and component composition, not a generated full dependency graph. The exact edges among all primitive files, CSS files, and application consumers still need AST-level extraction.

## 2. Public Studio component surface

### Public entry point

`src/studio-ui/index.ts` is the public barrel. It imports top-level style entry files and re-exports the Studio UI vocabulary and components. The audit must distinguish:

- Runtime value exports.
- Type-only exports.
- Compatibility aliases.
- Token/palette/configuration exports.
- Hooks and helper utilities.
- Internal primitives that are exported publicly.
- Exports intentionally excluded from visual specimen coverage.

The barrel is a key contract boundary, but not every exported value is itself a visual control.

### Implementation layers

| Layer | Current source area | Responsibility |
|---|---|---|
| Tokens | `src/studio-ui/tokens.ts` | Size tiers, global defaults, geometry and interaction contracts |
| Palette | `src/studio-ui/palette.ts` and style palette modules | Color vocabulary and palette helpers |
| States | `src/studio-ui/states/` | Shared state/capability types and predicates |
| Primitives | `src/studio-ui/primitives/` | Production controls, inputs, toggles, badges, modules, overlays, grids, tooltips |
| Layouts | `src/studio-ui/layouts/` | Layout compositions |
| Recipes | `src/studio-ui/recipes/` | Higher-level task-specific compositions |
| Compositions | `src/studio-ui/compositions/` | Compound reusable designs |

The boundary between primitive, layout, recipe, and composition should be validated against actual dependency direction and usage rather than relying on folder names alone.

## 3. Reference-library tracks

`src/components/ToolboxUIReferenceLibrary.tsx` is the track-selection shell.

| Track ID | Rendered implementation | Intended lifecycle |
|---|---|---|
| `hardcoded` | `StudioHubCompletePrimitiveCatalog` | Frozen legacy comparison baseline |
| `primitive` | `StudioHubPrimitiveMigrationCatalog` and `StudioHubProductionButtonCatalog` | Transitional migration surface |
| `confirmed` | `StudioHubConfirmedPrimitiveCatalog` | Canonical confirmed production library |

The "Complete" catalog name is potentially misleading: in this architecture it is rendered for the hardcoded comparison track, not as the confirmed catalog. These files should not be merged merely because their names all contain "Catalog."

The audit must establish whether the hardcoded and migration tracks still provide sufficient value to justify their size and maintenance cost, and define objective retirement criteria.

## 4. Confirmed catalog subsystem

| File | Current responsibility |
|---|---|
| `StudioHubConfirmedPrimitiveCatalog.tsx` | Actual confirmed library JSX, Direct Representatives, family specimens, provenance |
| `confirmedCatalogTaxonomy.ts` | Family IDs/order/meta, module inventory, required exports, non-specimen exceptions, title classifiers |
| `ConfirmedCatalogModules.tsx` | Reusable collapsible family/primitive/defaults wrappers |
| `ConfirmedCatalogChrome.tsx` | Size selector context, size matrix state, expand/collapse controls |
| `ConfirmedSpecimenGrid.tsx` | Reusable proportional specimen layout engine |
| `StudioSplitAccordionCatalogSpecimens.tsx` | Dedicated accordion specimen compositions |
| `StudioMultiSectionModuleCatalogSpecimen.tsx` | Dedicated multi-section module specimen |
| `StudioConfirmedModuleLayoutBuilder.tsx` | Catalog-specific module composition builder |
| `StudioConfirmedNewDesignSpecimens.tsx` | New direct specimens; now imported and rendered inside the Direct Representatives module on the audit branch |

### Important ownership observation

The taxonomy currently contains metadata and policy, while the catalog TSX contains actual specimen JSX. The taxonomy arrays are re-exported through the catalog, but the actual specimen rendering is not generated from those arrays. The system therefore has a data model and a separate rendered implementation that must be kept synchronized.

## 5. Styling subsystem

The Studio styling system is not one stylesheet. It is a multi-layer cascade with:

- Generated token variables.
- Shared focus contract.
- Main system and core rules.
- Split and field family rules.
- Recovery/correction/distillation layers.
- Side-rail and component-grid geometry.
- Counter and text-input layers.
- Additional component/family styles imported by component modules.

The import order is part of current behavior. Any consolidation must be based on parsed selectors and computed styles, not file names or line count alone.

## 6. Audit and test subsystem

The current checks have different scopes:

| Tool/test | Apparent scope |
|---|---|
| `confirmed-catalog-coverage.mjs` | Barrel, required exports, exclusions, specimen tags, inventory titles |
| `studio-primitive-registry.mjs` | TypeScript AST imports/exports, component consumers, specimen markers, unresolved local imports, source declarations, and TSX-to-stylesheet import edges |
| `studio-public-export-catalog-matrix.mjs` | Regex-based public export → direct catalog JSX matrix |
| `confirmedCatalogCoverage.test.ts` | Public exports and specimen markers |
| `confirmedCatalogTaxonomy.test.ts` | Family classifier and taxonomy expectations |
| `StudioHubConfirmedPrimitiveCatalog.test.tsx` | Rendered confirmed catalog layout and CSS/source contracts |
| `studio-controls-system-audit.test.mjs` | Detailed token, control, and CSS contracts; not a full system audit runner |

There is existing audit infrastructure worth retaining. The main issue is fragmentation and overlapping evidence models, not absence of tests.

## 7. High-priority architecture questions

1. Which of the three reference-library tracks are still required?
2. Is `StudioHubConfirmedPrimitiveCatalog.tsx` the single authoritative confirmed specimen surface?
3. Does `StudioConfirmedNewDesignSpecimens.tsx` need to remain a combined cross-family specimen module, or should its three specimens later move into their individual family galleries?
4. Should the taxonomy manifest generate family inventory and coverage checks?
5. Should all component specimens have a single registered home?
6. Which public exports are visual designs versus helpers/configuration/hooks?
7. Which component CSS should be imported centrally versus by the component module?
8. Which style layers are canonical and which are temporary compatibility/recovery layers?
9. Can the regex-based audit be replaced by the AST registry without losing important coverage?
10. What are the explicit retirement criteria for hardcoded and migration tracks?

## 8. Next technical deliverables

- Expand the AST dependency graph to resolve re-export chains and map all exported symbols, consumers, and component dependencies.
- Parse CSS selectors and declarations to complement the new TSX-to-stylesheet import graph and establish effective cascade order.
- Public export and consumer map, including local declarations and stylesheet ownership edges.
- Component-to-specimen reachability map.
- Track lifecycle/retirement decision record.
- Canonical catalog manifest proposal.
- Test/audit overlap and consolidation matrix.
