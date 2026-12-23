# Studio Controls Audit — Phase 2 Export, Catalog, and CSS Edge Matrix

**Audit branch:** `fix/studio-controls-regression-recovery-2026-10-31` (repository default branch)  
**Audit date:** 2026-12-12  
**Baseline integration:** comprehensive audit documentation merged by PR #96 at `bec3b9c24af9da56e98d9d6b61909fe991628420`  
**Method:** static source inspection through GitHub file reads and deterministic text parsing. This is not a TypeScript compiler run, npm test, build, browser test, or generated AST/PostCSS report.

## 1. Phase 2 result

The current default-branch source reconciles the core Confirmed Catalog contract cleanly at the name-presence level:

| Surface | Current count | Interpretation |
|---|---:|---|
| Confirmed taxonomy family metadata | 16 | Active display families |
| Confirmed module inventory | 65 | Rendered inventory records, including the representatives group |
| Required public specimen names | 100 | Unique required component names |
| Explicit named re-export statements in `src/studio-ui/index.ts` | 72 | Parsed named re-export blocks |
| Explicit public names in those blocks | 274 | Unique named bindings in this parse |
| Whole-catalog `data-vt-library-component` marker occurrences | 270 | Marker instances, not distinct components |
| Distinct whole-catalog marker values | 105 | Includes five non-required marker identities |

All 100 required specimen names were found in both the public Studio UI barrel and the confirmed catalog's marker set. This confirms name-level presence only. It does not prove that every state, size, interaction, composition, or responsive arrangement is represented or reachable in the browser.

## 2. Export → catalog name reconciliation

### 2.1 Confirmed result

- Required exports missing from `src/studio-ui/index.ts`: **0**.
- Required exports missing from `StudioHubConfirmedPrimitiveCatalog.tsx` marker values: **0**.
- Required export names: **100**, with **100 unique** values.
- Marker values not in the required-export list: **5**:
  - `ResourceLibrarySplitButton`
  - `StudioConfirmedModuleLayoutBuilder`
  - `StudioDropdown-disabled`
  - `StudioChatComposerDock-toolbar`
  - `StudioCollapsingSplitModule-compact`

These five are not automatically redundant or erroneous. They may encode a composed specimen, disabled state, layout-specific composition, or compact variant. The current marker schema overloads one field with component identity and specimen identity. Keep these markers until a separate component/variant/state/composition schema is implemented and validated.

### 2.2 Barrel export concentration

The explicit public barrel has 274 unique named bindings across 72 named re-export blocks. The largest concentration is the canonical `./primitives/StudioControls` module:

- 53 value exports are re-exported from that module.
- 56 type exports are re-exported from that module.
- The source file is approximately 3,629 lines / 167 KB in the inspected default-branch revision.
- The barrel also exposes dedicated primitives, layouts, recipes, compositions, calendar/chat modules, overlays, data-visual modules, and Toolbox-owned shell wrappers.

This is an export concentration, not proof that all declarations belong in one implementation file. The existing dedicated files that only re-export compatibility names should not be treated as duplicate implementations. Any future extraction from `StudioControls.tsx` must preserve public names, import paths, CSS ownership, and cascade order.

### 2.3 Non-Studio exports and domain boundaries

The barrel includes non-`Studio*` visual recipes and Toolbox shell/layout exports. The audit registry must model these explicitly rather than filtering the graph to names beginning with `Studio`. Keep Toolbox-owned shell wrappers distinguishable from Studio Controls primitives; their presence in the barrel does not transfer their implementation ownership to Studio Controls.

## 3. Export-to-implementation-to-style edge matrix

| Public export group / source module | Implementation edge | Styling edge | Audit classification |
|---|---|---|---|
| Core controls (53 values + 56 types) | `src/studio-ui/primitives/StudioControls.tsx` | Imports `studio-control-entry.css`; uses text input/textarea and focus/menu hooks | Canonical implementation concentration; extraction candidate only after dependency mapping |
| Value toggles | `primitives/StudioValueToggles` | Shared entry + family toggle rules | Dedicated primitive family; verify each toggle state and split variant |
| Tooltip / labeled toggle / tag editor box | Dedicated primitive files | Shared entry plus component-specific styles | Preserve as independent public specimens |
| Component Grid | `primitives/StudioComponentGrid` | `studio-component-grid.css` through ordered entry | Verify public prop boundaries, responsive columns, full-width row metadata |
| Layout Builder | `primitives/StudioLayoutBuilder` | Shared entry and builder-specific rules | Distinct production builder; do not conflate with confirmed-catalog layout composition |
| Data Visual Module | `primitives/StudioDataVisualModule` | `studio-data-visual-module.css` is loaded in the shared ordered entry | Dedicated module chrome; canvas styling remains a separate ownership question |
| Chat / calendar / overlays / publishing composition | Dedicated primitive or composition modules | Shared entry plus module-specific CSS imports | Map each composition's internal primitive and stylesheet dependencies |
| Recipes | `./recipes` | Recipe-owned and shared control styles | Non-`Studio*` export coverage must remain in the AST registry |
| Toolbox shell wrappers | `SubToolboxPrimitives`, `SubToolboxSplitPrimitives`, `layouts` | Toolbox entry/shell styling | Separate domain ownership; do not fold into Studio primitive taxonomy |

The table is a group-level edge map. The next tooling iteration must produce one row per public binding, resolve aliases and re-export chains to concrete implementation files, and link the full consumer and stylesheet graph.

## 4. CSS entry order and ownership observations

The current `src/styles/studio-control-entry.css` contains **25 ordered imports**. Its documented sequence is intentional and includes generated variables, shared focus contracts, system/core rules, split and field foundations, parity and recovery layers, primitive geometry, counter/text-input refinements, numbered corrections, beta-button styling, split geometry, caret behavior, data-visual module chrome, and later refinements.

Important observations:

1. The entry file explicitly documents several order-sensitive layers as final or late cascade owners. Import order is part of the contract; duplicate selector/property counts alone cannot justify deleting a sheet.
2. `src/studio-ui/index.ts` imports `../styles/studio-control-entry.css`, and `StudioControls.tsx` also imports `../../styles/studio-control-entry.css`. This is a duplicate source-level edge to the same CSS entry. It may be deduplicated by the bundler's module graph, but that has not been proven here. Verify all public entry points and emitted CSS before removing either import.
3. The data-visual module stylesheet is included late in the ordered control entry. Keep its module-chrome ownership distinct from the canvas styling and from the controls used inside its controller row.
4. CSS files such as `studio-control-fields.css` and `studio-control-split.css` contain black borders/strokes. This is not a Studio Controls violation: the user's no-black rule applies to dashboard/widget CSS UI components and primitives, not to the Studio Controls system. Do not apply the dashboard/widget rule to this domain.
5. The CSS entry includes base, family, recovery, correction, parity, and refinement sheets. Treat same-selector/property pairs as candidates; require specificity, import order, layer context, and browser-computed style evidence before classifying them as conflicts.

## 5. Audit tooling gaps confirmed by this pass

The current source registry is useful but must not be treated as a complete graph until it handles:

- Public visual exports that do not start with `Studio`, including recipes.
- Namespace imports and JSX member expressions.
- `export *`, default exports, aliases, export assignments, and re-export chains.
- Consumer re-export chains and cross-module composition edges.
- Component identity separately from specimen variant, state, and composition identity.
- Statically recoverable prop/variant/state metadata without treating JSX tag presence as runtime proof.
- Ordered CSS import traversal, including nested imports, specificity, selector-list overlap, cascade layers, and source order.
- A distinction between syntactic duplicate declarations, probable selector overlap, and browser-confirmed computed-style conflicts.

Retain the independent catalog coverage checks until AST-based parity is demonstrated. A marker match is evidence of source presence, not visual or interaction verification.

## 6. Next execution sequence

1. Extend the TypeScript AST registry fixtures first (RED), covering non-`Studio*` exports, namespace imports, export-star/default/assignment forms, re-export consumers, and JSX composition edges.
2. Implement the graph extension (GREEN) and assert deterministic output for the new fixtures.
3. Generate a machine-readable export/implementation/consumer/specimen graph and a readable Markdown matrix.
4. Extend CSS analysis to walk ordered imports and report selector specificity, selector-list overlap candidates, at-rule/layer context, and source order.
5. Add a classification layer: exact syntax duplicate, possible cascade overlap, and browser-confirmed conflict.
6. Run the catalog audit, registry tests, CSS ownership tests, focused component contracts, full Studio Controls suite, production build, and desktop/mobile browser verification in a checked-out working tree.
7. Only after parity and browser evidence, propose catalog/type changes or CSS removals. Do not merge audit-branch production-code changes based on this static report.

## 7. Source snapshot and limitations

Inspected default-branch source files:

- `src/studio-ui/index.ts` — SHA `e4b00f43bf499ee0430522c1de49463d993459a5`
- `src/components/studio-hub/confirmedCatalogTaxonomy.ts` — SHA `0fedc0fb801454010bfe9046dd2931d13e00e2f0`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` — SHA `a3dd5172eea78e47f1d9a43bc11affef4be8d02c`
- `src/studio-ui/primitives/StudioControls.tsx` — SHA `7c23847e6fd8e1893600c415afc7e12d6b51953b`
- `src/styles/studio-control-entry.css` — inspected for ordered imports
- `src/styles/studio-control-fields.css` — SHA `b391edb31d70b848a8d10a6e664f50f0f0c52f87`
- `src/styles/studio-control-split.css` — SHA `6559fe661fe77a14e9a77ce62547b7891f6b4352`
- `scripts/audit/studio-primitive-registry.mjs` — SHA `d3a61614fee464cd2d3fe58499d56cf285806849`

The CSS entry SHA and exact generated-report output were not recorded in this pass. No test, build, runtime, screenshot, accessibility, or computed-style result is claimed.
