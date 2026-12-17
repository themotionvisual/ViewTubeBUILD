# Studio Controls Catalog Architecture Decision

**Decision status:** Recommended architecture accepted for the audit workstream; implementation staged  
**Scope:** Confirmed Primitive Library, taxonomy, specimen modules, public export inventory, and coverage tooling  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`

## Decision

Do not wholesale merge `confirmedCatalogTaxonomy.ts` and `StudioHubConfirmedPrimitiveCatalog.tsx`.

They contain different kinds of information and have different responsibilities:

- The taxonomy file owns classification metadata and policy: family IDs/order, module inventory, required public exports, explicit non-specimen dispositions, and title/family classification.
- The catalog TSX owns actual React rendering: production component imports, specimen composition, stateful examples, family galleries, layout and visual grouping.

Combining them into one enormous TSX file would reduce the number of files while increasing coupling, duplication, render complexity, and review risk. Keeping two separately hand-maintained inventories is also not acceptable. The target is one typed manifest for catalog metadata and coverage policy, with specimen JSX kept in small family-oriented render modules.

## Current verified architecture

1. `ToolboxUIReferenceLibrary.tsx` selects three distinct tracks:
   - Hardcoded baseline: `StudioHubCompletePrimitiveCatalog`.
   - Primitive/migration surface: `StudioHubPrimitiveMigrationCatalog` and `StudioHubProductionButtonCatalog`.
   - Confirmed library: `StudioHubConfirmedPrimitiveCatalog`.
2. The hardcoded and migration tracks have separate lifecycle purposes; they are not automatically duplicate production catalogs.
3. `confirmedCatalogTaxonomy.ts` contains family metadata, ordering, module inventory, required-export and non-specimen policy.
4. `StudioHubConfirmedPrimitiveCatalog.tsx` contains the rendered family and Direct Representatives specimens.
5. The metadata arrays are re-exported by the catalog module, but the catalog's JSX is not generated from those arrays.
6. `StudioConfirmedNewDesignSpecimens.tsx` was disconnected on the baseline; the audit branch now mounts it inside Direct Representatives and adds reachability checks.
7. Coverage is currently split among the TypeScript AST registry, confirmed-catalog audit, regex public-export matrix, and component-render tests.

## Target ownership model

| Concern | Canonical owner | Must not own |
|---|---|---|
| Stable specimen ID and title | Typed catalog manifest | JSX implementation details |
| Family membership and order | Typed catalog manifest | CSS styling |
| Public export disposition | Typed export/coverage policy | Specimen visual markup |
| Required variants and states | Typed specimen coverage metadata | Runtime control state |
| Actual production component implementation | `src/studio-ui/primitives/` and related layers | Catalog classification policy |
| Specimen JSX and interactive setup | Family specimen TSX modules | Duplicated hand-maintained inventory |
| Family navigation and module listing | Derived from manifest | Separate hardcoded title lists |
| Coverage report and source graph | AST-backed registry/audit | Regex-only assumptions |
| Styling and geometry | Component/family CSS with explicit ownership | Catalog-specific corrective overrides |

## Proposed manifest shape

The eventual schema should be typed and validated, with fields equivalent to:

```ts
type StudioCatalogSpecimen = {
  id: string;
  title: string;
  familyId: string;
  exportName: string;
  specimenModule: string;
  required: boolean;
  disposition?: "visual-specimen" | "nested-only" | "non-visual" | "compatibility-alias" | "internal";
  variants: Array<{
    id: string;
    required: boolean;
    states: string[];
    sizeTiers: string[];
  }>;
};
```

The exact schema must be refined from the completed source inventory. Do not invent specimen variants or mark an export non-visual merely to make the matrix pass.

## Rendering architecture

Keep the top-level confirmed catalog as a small composition shell. Move or retain specimen rendering in bounded modules grouped by coherent family:

- Inputs and text fields.
- Split fields and rails.
- Buttons and icon buttons.
- Tags, badges and tag-editor compositions.
- Switches, toggles and counters.
- Sliders and selectors.
- Modules, panels, accordions and grids.
- Tooltips, popovers, dialogs and feedback.
- Data, media and higher-level recipes.

The manifest drives which modules/families exist and their metadata. Family TSX modules render the real production controls and their meaningful states. The Direct Representatives section remains a compact cross-family view, not a second complete gallery inventory.

## Coverage-tool consolidation

The audit should converge on one AST-backed evidence model:

1. Extend `studio-primitive-registry.mjs` to inventory local exported declarations, public re-export chains, imports/consumers, JSX specimens, CSS import edges, and unresolved dependencies.
2. Use that model to compare public exports, catalog manifest records, rendered specimen reachability, and consumer usage.
3. Keep the confirmed-catalog runner as the policy gate that validates manifest completeness and explicit dispositions.
4. Keep component-level Vitest tests for actual runtime rendering and interactions.
5. Keep regex checks only as temporary low-cost smoke checks until the AST-backed matrix reaches parity; then retire duplicated assertions with a documented comparison.
6. Generate JSON/Markdown/HTML audit views from the same evidence model. Do not hand-maintain a second HTML list.

## Lifecycle of the three library tracks

- **Hardcoded baseline:** frozen comparison artifact. No new production primitives should be added. Retire only after its comparison purpose is explicitly no longer needed and historical reference is preserved.
- **Primitive/migration:** transitional migration surface. Retire by family only when every required control is represented and verified in the confirmed track.
- **Production button catalog:** decide whether this remains a focused button migration/reference surface or can become a family section in the confirmed track. Do not delete it until parity and consumer dependencies are proven.
- **Confirmed library:** canonical approved production reference library and source of visual coverage evidence.

Do not merge these tracks simply because they are all called catalogs.

## Migration sequence

1. Finish source/export/specimen/variant inventory and identify all exceptions.
2. Build and validate the typed manifest from verified evidence.
3. Add a parity test comparing manifest entries with the current taxonomy and JSX.
4. Derive family navigation, required-export policy and module inventory from the manifest.
5. Move specimen modules into family-oriented TSX files without changing rendered designs.
6. Switch coverage checks to manifest + AST reachability.
7. Compare generated catalog structure and visual output against the current library at desktop and mobile widths.
8. Retire redundant taxonomy arrays, duplicated regex checks, and static HTML only after parity.
9. Decide the hardcoded/migration track retirement plan separately from the confirmed catalog refactor.

## Non-goals and safeguards

- Do not rewrite every specimen while changing catalog architecture.
- Do not combine CSS into a single giant stylesheet.
- Do not merge the hardcoded baseline into the confirmed library.
- Do not silently normalize component-specific size exceptions.
- Do not remove public exports without consumer and compatibility analysis.
- Do not mark a specimen complete solely because its parent renders it.
- Do not delete duplicate-looking code until behavior, variants, consumers, and stylesheet ownership are compared.
- Keep the refactor behavior-preserving and split it into reviewable commits/PR phases.

## Acceptance criteria

- One typed manifest owns all confirmed catalog metadata and explicit coverage policy.
- Every required public visual export resolves to a production implementation and a reachable specimen or a documented exception.
- Every specimen has stable identity, family, variant/state coverage, and source evidence.
- Family navigation and coverage lists are derived rather than manually duplicated.
- The confirmed catalog TSX is a composition layer, not the metadata database.
- The AST registry reports source declarations, public export status, consumers, CSS imports, and specimen reachability.
- No rendered design changes without visual approval and screenshot evidence.
- All existing audit/test responsibilities are accounted for before any old check is removed.
