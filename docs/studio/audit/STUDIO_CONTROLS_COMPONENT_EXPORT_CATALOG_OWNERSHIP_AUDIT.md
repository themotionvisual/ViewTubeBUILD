# Studio Controls — Component, Export & Catalog Ownership Audit

**Branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Status:** Static source audit; no production implementation changes in this commit.  
**Scope:** Public barrel, `StudioControls.tsx`, `StudioValueToggles.tsx`, dedicated field primitives, taxonomy, catalog and audit scripts.

## Executive summary

The system has a useful separation between dedicated primitive implementations, a compatibility-oriented aggregate module, the public barrel, taxonomy metadata and rendered catalog specimens. The current structure nevertheless creates avoidable coupling and several competing definitions of what “catalog coverage” means.

The most important source-level finding is a circular module relationship:

- `StudioControls.tsx` re-exports value-toggle symbols from `StudioValueToggles.tsx`.
- `StudioValueToggles.tsx` imports `StudioSplitShell` from `StudioControls.tsx`.

This is a confirmed source dependency cycle. It is not, by itself, proof of a runtime failure; the exact impact depends on module initialization and when imported bindings are read. It is still a high-priority architecture issue because it makes the aggregate module both a consumer and a re-export hub for a module that depends back on it.

## Findings register

### COMP-001 — Circular dependency between aggregate controls and value toggles
**Severity:** High  
**Evidence:**
- After PR #243, `src/studio-ui/primitives/StudioControls.tsx` imports and re-exports only the canonical `StudioTextInput` and `StudioTextArea`; the duplicate `StudioInput` and `Studioarea` aliases have been retired.
- At its end, `StudioControls.tsx` re-exports `StudioArrowToggle`, `StudioSideToggle`, `StudioDoubleSideToggle`, `StudioBarToggle` and `STUDIO_VALUE_TOGGLE_VARIANTS` from `./StudioValueToggles`.
- `StudioValueToggles.tsx` imports `StudioSplitShell` from `./StudioControls`.
**Classification:** Confirmed circular dependency; runtime failure not established.  
**Risk:** Module initialization order, fragile refactors, unclear primitive ownership and tests that depend on import path.  
**Recommendation:** Move `StudioSplitShell` and any other shared low-level split primitives needed by value toggles into a dependency-neutral module (for example, a focused split-shell module). Make both modules import that shared implementation. Keep compatibility re-exports temporarily if production consumers still import value toggles from `StudioControls`; migrate consumers to the dedicated module/public barrel and remove the compatibility re-export only after consumer inventory and tests prove it safe.

### COMP-002 — Duplicate correction stylesheet import at the public barrel
**Severity:** Medium  
**Evidence:**
- `src/studio-ui/index.ts` imports `../styles/studio-control-entry.css`.
- The same barrel separately imports `../styles/studio-control-corrections-10-31.css`.
- `studio-control-entry.css` already imports `./studio-control-corrections-10-31.css`.
**Classification:** Confirmed duplicate source import edge.  
**Risk:** Redundant dependency declaration and misleading ownership/order documentation. Bundlers commonly deduplicate identical module imports, so duplicate runtime CSS injection is not asserted without inspecting the production module graph.  
**Recommendation:** Remove the direct correction-sheet import from the barrel only after checking whether it was intended as a deliberate post-entry ordering guarantee. If ordering is required, encode that guarantee once in the entry stylesheet and test it there.

### COMP-003 — Aggregate primitive module is also a compatibility facade
**Severity:** Medium  
**Evidence:** `StudioControls.tsx` now imports and re-exports only the canonical `StudioTextInput` and `StudioTextArea` implementations; the duplicate field aliases were removed in PR #243. It also defines many other controls and re-exports the value-toggle family. The public `src/studio-ui/index.ts` then exports many of these names from the aggregate module.
**Classification:** Confirmed mixed responsibility, not necessarily duplicate implementation.  
**Risk:** A 167KB aggregate file is both a large implementation surface and a compatibility export hub. New primitives may be added there by habit even when they have dedicated files.  
**Recommendation:** Treat `StudioControls.tsx` as a legacy compatibility facade during migration, not the default location for new components. Move independent implementations only in isolated, tested changes. Preserve stable public names through the barrel while direct implementation ownership becomes explicit.

### COMP-004 — Public barrel and catalog use multiple import routes
**Severity:** Medium  
**Evidence:** The catalog imports some components from `../../studio-ui`, others directly from `../../studio-ui/primitives/StudioControls`, and others directly from individual primitive modules such as `StudioValueToggles`, `StudioDropdown`, `StudioTagInputEditor`, and `StudioDataVisualModule`.
**Classification:** Confirmed inconsistent import policy.  
**Risk:** Catalog coverage can accidentally validate a direct implementation import while the public barrel is missing or mis-exports that component. Conversely, direct imports can conceal broken compatibility paths.  
**Recommendation:** Use the public barrel for public API specimens. Permit direct imports only for explicitly classified internal/local compositions, and label those exceptions in the taxonomy. Add a test that checks every catalog specimen's import origin as well as its marker.

### COMP-005 — Catalog taxonomy duplicates rendered catalog structure
**Severity:** Medium-high  
**Evidence:** `confirmedCatalogTaxonomy.ts` defines family IDs, family metadata/order, module inventory titles, required exports, non-specimen dispositions and classification helpers. `StudioHubConfirmedPrimitiveCatalog.tsx` separately renders family JSX and module titles/specimens.
**Classification:** Confirmed duplicated metadata responsibility; some duplication is necessary to connect data and presentation.  
**Risk:** A family or module can be added in one place but omitted, renamed or assigned differently in the other. The existing coverage script attempts to catch drift using title matching, but string matching is not a typed single source of truth.  
**Recommendation:** Move module identity, family assignment, canonical title, specimen role and export disposition into one typed manifest. Render family groupings and inventory rows from that manifest where practical. Keep complex specimen JSX in TSX. Do not merge taxonomy and the full catalog renderer into one giant file.

### COMP-006 — Specimen marker is overloaded across identities and compositions
**Severity:** Medium-high  
**Evidence:** Catalog code and the coverage script use `data-vt-library-component`, `data-vt-library-module` and `data-vt-library-specimen` as a broad marker set. Nested component markers, compound compositions and variant/state labels can all appear in the specimen tree.
**Classification:** Confirmed schema ambiguity; exact collision rate needs registry output.  
**Risk:** A nested child or composition can be counted as the specimen for a public export, while a variant/state marker may look like a separate primitive.  
**Recommendation:** Formalize marker dimensions:
- `data-vt-library-component`: canonical primitive/composition identity.
- `data-vt-library-variant`: visual or structural variant.
- `data-vt-library-state`: interactive state.
- `data-vt-library-composition`: named multi-primitive composition.
- `data-vt-library-role`: `standalone`, `nested`, `representative`, or `internal`.
Keep old markers temporarily as compatibility aliases while the registry migrates.

### COMP-007 — Two catalog coverage scripts measure different contracts
**Severity:** High  
**Evidence:**
- `scripts/audit/confirmed-catalog-coverage.mjs` checks required exports, specimen markers, taxonomy inventory titles, family titles, retired names and representative-row hygiene.
- `scripts/audit/studio-public-export-catalog-matrix.mjs` independently extracts Studio re-exports, searches for direct JSX representatives and requires `StudioConfirmedNewDesignSpecimens` to be mounted.
- `scripts/audit/studio-primitive-registry.mjs` uses the TypeScript compiler API and PostCSS to build a richer source/export/consumer/stylesheet graph.
**Classification:** Confirmed overlapping audit responsibilities with different algorithms and pass criteria.  
**Risk:** Multiple audit commands can disagree while each appears authoritative. The regex-only matrix does not resolve aliases or implementation chains as rigorously as the TypeScript registry.  
**Recommendation:** Make the TypeScript/PostCSS registry the canonical report generator. Keep focused smoke tests, but have them consume the registry's structured output or validate narrowly scoped invariants. Publish one canonical command and one canonical summary; do not delete tests until equivalent coverage is demonstrated.

### COMP-008 — Public export matrix has an empty exception register
**Severity:** Medium  
**Evidence:** `studio-public-export-catalog-matrix.mjs` declares `const dispositions = {}`. A Studio-prefixed value export without a matching representative is therefore always classified as `unresolved-gap`; no documented exception can currently be represented through that object.
**Classification:** Confirmed incomplete disposition mechanism.  
**Risk:** Utility exports, local compositions, layout helpers and intentionally non-visual public exports can be reported as missing specimens, or force developers to add inappropriate visual examples.  
**Recommendation:** Replace the empty object with typed disposition records (reason, owner, category, review date). Better: consume the canonical taxonomy/registry disposition data so exceptions are not maintained twice.

### COMP-009 — Coverage matching is string/regex based and can produce false confidence
**Severity:** Medium-high  
**Evidence:** The coverage script extracts names from barrel source with regular expressions, checks specimen marker strings, uses a prefix fallback in `exportedOrVariant`, and compares module titles as strings. The public-export matrix searches source text for JSX tag patterns.  
**Classification:** Confirmed limitations in static matching.  
**Risk:** Aliases, re-exports, nested markers, imported components, dynamic component references and name-prefix collisions can be misclassified. A marker's presence does not prove the component renders at runtime or that its interactions work.  
**Recommendation:** Use TypeScript AST symbol resolution and the registry's import/export graph for identity. Use browser/runtime checks for actual mounted specimens and interaction coverage. Keep regex checks only as fast smoke tests.

### COMP-010 — The aggregate module exports aliases with unclear canonical status
**Severity:** Medium  
**Evidence:** `StudioControls.tsx` no longer defines `Studioarea`; PR #243 also removed `StudioInput`. Remaining compatibility aliases such as `StudioSwitch = Studioswitch` and `StudioWordToggle = Studiotoggle` remain separately classified and are not part of this field deduplication.
**Classification:** Confirmed aliases; whether each is required for compatibility must be determined from consumers.  
**Risk:** Similar-looking public controls can be mistaken for separate implementations, while aliases may have distinct historical semantics or casing relied upon by callers.  
**Recommendation:** Create an alias ledger with canonical target, public status, production/test consumers, catalog role and deprecation decision. Do not delete aliases based on names alone.

## Current architectural map

| Layer | Responsibility | Current source of truth | Required direction |
|---|---|---|---|
| Primitive implementation | Behavior and component markup | Individual primitive files plus `StudioControls.tsx` | One implementation owner per primitive |
| Compatibility exports | Historical import paths | `StudioControls.tsx` and public barrel | Explicit alias/facade ledger |
| Public API | Supported exports | `src/studio-ui/index.ts` | Canonical API contract |
| Catalog metadata | Families, module titles, required exports | `confirmedCatalogTaxonomy.ts` | Typed manifest |
| Catalog presentation | Actual specimen compositions | `StudioHubConfirmedPrimitiveCatalog.tsx` and specimen modules | Render from manifest; keep JSX composition separate |
| Audit tooling | Coverage and dependency analysis | Three overlapping scripts | Registry-backed canonical report + narrow tests |
| CSS loading | Studio styles and cascade | Entry CSS plus per-primitive imports and barrel imports | One authoritative entry chain, explicit exceptions |

## Recommended refactor sequence

1. **Resolve the module cycle without changing the public API:** extract `StudioSplitShell` to a dependency-neutral module; add import/runtime tests; preserve compatibility re-exports until consumer migration is verified.
2. **Normalize public imports:** catalog public specimens should import from `src/studio-ui/index.ts`; internal compositions should be explicitly classified.
3. **Build the alias ledger:** map `Studioarea`, `StudioSwitch`, `StudioWordToggle`, and all other aliases to canonical implementations and actual consumers.
4. **Consolidate audit authority:** promote `studio-primitive-registry.mjs` as the canonical analysis engine; remove duplicated parsing only after tests consume its structured report.
5. **Create a typed catalog manifest:** one identity record per primitive/composition, with family, title, export disposition, specimen role and aliases.
6. **Migrate specimen markers:** distinguish component identity, variant, state, composition and nesting role.
7. **Verify at runtime:** render `/development`, inspect each required specimen at desktop/mobile widths, and exercise controls. Static marker presence is not runtime proof.

## Verification limitations

- No repository checkout or local Node process was available in this audit step; no npm scripts, TypeScript build, unit tests, production build or browser probe were run.
- The dependency cycle is established from source imports/re-exports; whether it currently causes a runtime exception remains untested.
- The duplicate stylesheet import is established at source level; duplicate emitted CSS/runtime injection has not been proven.
- The full consumer graph and the exact production reliance on compatibility aliases must be taken from a fresh execution of the registry script on this branch.
- No components, exports, CSS rules or catalog entries were changed by this report.

## Decision rule

No component, alias, catalog row, export or audit script should be deleted solely because it appears redundant. First classify it as canonical implementation, compatibility alias, wrapper, variant, state, composition, internal helper, utility, retired implementation or true duplicate; then verify consumers and runtime coverage.


## Addendum — cycle resolution and current export matrix (2026-12-12)

The original recommended refactor sequence above predates the minimal value-toggle cycle fix. Do **not** extract `StudioSplitShell` solely to resolve that original cycle: the audit branch removed the value-toggle value/type re-export edge from `StudioControls.tsx`, while preserving direct public exports from `StudioValueToggles.tsx` and keeping `StudioSplitShell` internal. The change was source-checked and committed; full local tests/typecheck/build remain unrun.

For the current symbol-level public API inventory, use `docs/studio/audit/STUDIO_CONTROLS_PUBLIC_EXPORT_OWNERSHIP_MATRIX.md`. It records all 239 Studio-prefixed public symbols (100 value, 139 type) and distinguishes public barrel targets from fully resolved implementation ownership. Continue to preserve compatibility aliases until exact consumers and import chains are resolved.
