# Studio Controls Comprehensive System Audit

**Status:** Audit initiated; source inventory, CSS parser, architecture decision, and initial defect repairs in progress  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Baseline branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Scope:** Studio Controls source, catalog, Direct Primitives library, styles, tokens, interactions, tests, documentation, and governance.

## Purpose

This audit expands the design inventory into a complete system investigation. It must establish what exists, how it is connected, which rules govern it, where those rules conflict, what is broken, what is duplicated, what can be consolidated, and how correctness can be continuously enforced.

This document is the audit charter and evidence ledger. It is not a claim that the audit is complete. Findings remain provisional until source references, runtime behavior, and tests support them.

## Audit principles

1. Inventory before changing implementation.
2. Preserve behavior and useful design variants unless removal is explicitly justified.
3. Distinguish intentional variants from accidental duplication.
4. Trace declarations to effective runtime behavior; source presence alone does not prove a rule is active.
5. Record exact file, symbol, and evidence for every finding.
6. Separate observations, hypotheses, confirmed defects, decisions, implementation, and verification.
7. Do not merge or delete competing structures until consumers and compatibility requirements are mapped.
8. Use tests before behavior changes; reproduce reported bugs before fixing them.
9. Keep audit-only work separate from production behavior changes.
10. Do not modify the production/default branch directly.

## The 20 audit workstreams

### A. Architecture and structural integrity

1. **Complete architecture and dependency map** — public exports, internal primitives, wrappers, composition modules, CSS, tokens, catalog, generated library, consumers, and dependency direction.
2. **Duplicate systems and competing implementations** — overlapping components, registries, variant models, duplicated CSS, legacy implementations, and multiple sources of truth.
3. **Contradictory rules** — conflicting defaults, catalog metadata, taxonomy, component props, inline styles, CSS, responsive rules, tokens, and documentation.
4. **Overrides and specificity** — `!important`, inline styles, selector specificity, repeated selectors, global leakage, responsive overrides, and compensating overrides.
5. **Catalog and taxonomy consolidation** — determine the proper boundary between catalog metadata, taxonomy, rendered specimen implementations, generated-library data, and coverage policy; establish one authoritative model where practical.

### B. Code quality and technical debt

6. **Dead code and abandoned implementations** — unused exports, unreferenced components, unused CSS, obsolete variants, stale props, and orphaned files.
7. **Code duplication and shared abstractions** — repeated geometry, split rails, counters, tooltip logic, sizing, state logic, and styling; consolidate only when behavior is genuinely shared.
8. **Component API consistency** — prop names, meanings, defaults, callbacks, boolean combinations, controlled/uncontrolled contracts, and redundant configuration.
9. **TypeScript integrity** — unsafe casts, `any`, duplicated types, incorrect unions, missing contracts, and type/runtime mismatches.
10. **State and interaction integrity** — controlled state, synchronization, reset behavior, stale state, rerenders, keyboard/pointer parity, disabled states, and nonfunctional affordances.

### C. Visual system and behavior

11. **Design tokens and styling ownership** — hardcoded values, duplicated tokens, palette compliance, typography, spacing, borders, radii, and components bypassing the token system.
12. **Responsive layout and breakpoints** — desktop/tablet/mobile behavior, fixed sizing, overflow, wrapping, nested scrolling, split layouts, grids, and breakpoint conflicts.
13. **Visual consistency and primitive parity** — geometry, padding, icon alignment, split proportions, badge sizing, focus/hover/disabled states, and justified family differences.
14. **Accessibility and usability** — semantic controls, accessible names, keyboard navigation, focus management, screen readers, contrast, touch targets, and hover-only information.
15. **Performance and rendering efficiency** — rerenders, expensive calculations, DOM queries, catalog rendering cost, event listeners, effects, layout instability, and dependency weight.

### D. Reliability, testing, and maintainability

16. **Bug and regression history reconciliation** — reported defects, failed fixes, merged changes, regressions, current status, reproduction steps, and verification evidence.
17. **Automated test coverage** — public exports, catalog mapping, variants, interaction states, responsive behavior, accessibility, CSS ownership, and drift detection.
18. **Build, import, and runtime health** — unresolved imports, circular dependencies, missing exports, parse/type errors, runtime exceptions, console warnings, and build failures.
19. **Documentation and governance reconciliation** — code/docs/index consistency, stale instructions, naming drift, task status, undocumented changes, and missing task-index entries.
20. **System simplification and reduction** — remove unnecessary complexity, redundant wrappers/configuration, duplicated CSS, obsolete variants, excess abstractions, and manual synchronization while preserving meaningful capability.

## Required evidence model

Every finding must include:

- Stable finding ID.
- Workstream and severity.
- Status: `observation`, `hypothesis`, `confirmed`, `decision-needed`, `accepted-risk`, `fixed`, or `verified`.
- Exact file path and symbol/selector.
- Line range or reproducible source reference.
- What the code currently does.
- Expected behavior or governing rule.
- Affected components, variants, consumers, and viewports.
- Reproduction/test evidence, where applicable.
- Proposed action and dependencies.
- Verification evidence after implementation.

Severity levels:

- **P0:** build/runtime failure or broad destructive regression.
- **P1:** core interaction or visual contract broken; major catalog/system integrity failure.
- **P2:** meaningful defect, missing design, responsive/accessibility failure, or substantial maintenance risk.
- **P3:** limited inconsistency, low-impact duplication, or documentation issue.
- **Informational:** observation without a confirmed defect.

## Initial repository observations

These are verified source observations from the baseline branch, not final audit conclusions.

### 1. Catalog metadata and rendered specimens are separate representations

- `src/components/studio-hub/confirmedCatalogTaxonomy.ts` defines:
  - `CONFIRMED_CATALOG_MODULE_INVENTORY`
  - `CONFIRMED_CATALOG_REQUIRED_EXPORTS`
  - `CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS`
  - family metadata, ordering, classification matchers, and combined-module title rules.
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` imports taxonomy data and contains actual specimen components, JSX, and rendered `Family` modules.
- These files have complementary responsibilities; they are not automatically contradictory. However, inventory titles, required exports, non-specimen exceptions, classification regexes, and actual JSX specimens form several manually maintained representations. Drift risk must be measured before choosing a canonical data model.
- The catalog's import and rendering behavior must be mapped before merging these files. A single giant TSX file would not automatically be a better architecture.

### 2. Existing audit/test infrastructure is fragmented

The package scripts already include:
- `audit:confirmed-catalog`
- `audit:studio-primitive-registry`
- `test:studio-primitive-registry`
- `test:studio-public-export-catalog`
- `test:confirmed-library-layout`
- `test:studio-controls-system-audit`
- `test:studio-control-css-ownership`
- `test:studio-component-grid-css`
- `test:studio-controls`

The test file `scripts/audit/studio-controls-system-audit.test.mjs` exists, but the correspondingly named `scripts/audit/studio-controls-system-audit.mjs` was not found at the audited path. The test file currently checks concrete token/CSS/control contracts; the name should not be mistaken for an implemented whole-system audit runner.

Existing scripts should be reconciled and reused rather than creating a competing audit framework.

### 3. Important nested designs need explicit inventory treatment

- `StudioBarToggleTooltip` is a standalone component in `src/studio-ui/primitives/StudioBarToggleTooltip.tsx`, imported and used by `StudioValueToggles.tsx`. It has its own CSS file and a specimen-visible variant. It was absent from the baseline required-export list; the audit branch now adds it to required exports and mounts its standalone specimen.
- `StudioTagEditorBox` is a standalone component in `src/studio-ui/primitives/StudioTagEditorBox.tsx`. Its own implementation adds `data-vt-library-component="StudioTagEditorBox"` and it has a dedicated CSS file. It is now used as the outer container of `StudioTagInputEditor`; the audit branch adds its independent specimen and required-export registration. A root-marker ownership bug was confirmed and fixed on the audit branch: the box now preserves the explicit `StudioTagInputEditor` marker while defaulting to `StudioTagEditorBox` when used standalone; a regression test was added.
- `StudioComponentGrid`, `StudioComponentGridCell`, and `StudioComponentGridRow` are explicitly included in taxonomy and catalog coverage. Audit the full 1–5 column, 1–3 row, gap, radius, placement, and span behavior, not only the representative specimen.
- `StudioLayoutBuilder` and `StudioConfirmedModuleLayoutBuilder` are distinct concepts and must not be conflated with Component Grid.

### 4. Existing registry tooling is a useful foundation but not yet a complete audit

- `scripts/audit/studio-primitive-registry.mjs` uses the TypeScript compiler API to inspect source imports, exports, JSX tags, library specimen markers, consumers, and unresolved local imports.
- `scripts/audit/confirmed-catalog-coverage.mjs` checks public exports, specimen tags, required exports, non-specimen exclusions, and module inventory alignment.
- `scripts/audit/studio-public-export-catalog-matrix.mjs` uses a simpler source-text/regex mapping and should be compared with the TypeScript-based registry for false positives and false negatives.
- The audit should converge on a shared, parser-backed evidence layer where possible, rather than proliferating overlapping scripts.

### 5. Existing design register is a snapshot, not a live source of truth

- `docs/studio/studio-controls-design-register.html` identifies itself as a captured register with 67 catalog modules, 16 families, and 9 tentative designs.
- It includes a captured branch label and static data. Its currentness and completeness must be revalidated against the audit baseline before it is treated as authoritative.

## Audit phases and gates

### Phase 0 — Baseline and scope freeze
- Record exact repository, branch, commit SHA, and PR #45 merge ancestry.
- Identify dirty/uncommitted work if a local checkout becomes available.
- Freeze the source list and test commands.
- Record exclusions and inaccessible evidence.

**Gate:** reproducible source baseline.

### Phase 1 — Exhaustive discovery
- Enumerate all Studio public exports and internal exports.
- Enumerate all components, hooks, CSS files, tokens, selectors, and data attributes.
- Enumerate all catalog families, module titles, specimens, and generated outputs.
- Enumerate consumers and dependencies.

**Gate:** no unclassified source files or exports.

### Phase 2 — Design decomposition and coverage
- Separate standalone designs, nested designs, variants, states, and compositions.
- Include tooltip, tag editor box, grid cell/row, rails, labels, overlays, and other embedded treatments.
- Map each design to its actual rendered specimen and CSS ownership.

**Gate:** every design has an explicit coverage disposition.

### Phase 3 — Architecture and rule analysis
- Map catalog/taxonomy duplication and synchronization.
- Trace CSS cascade and token ownership.
- Identify conflicting defaults, overrides, responsive rules, and component API mismatches.
- Map dependency cycles and duplicated implementations.

**Gate:** every architecture finding has source evidence and impact assessment.

### Phase 4 — Defect and quality analysis
- Reconcile bug history.
- Inspect TypeScript, state, accessibility, responsiveness, performance, and runtime reliability.
- Distinguish confirmed defects from risks and hypotheses.

**Gate:** prioritized defect register with reproduction or evidence.

### Phase 5 — Consolidation decisions
- Propose canonical data models and component ownership.
- Identify safe refactors and removal candidates.
- Record migration and compatibility requirements.
- Do not make broad changes before approval of the architecture decision record.

**Gate:** each consolidation has a documented rationale and impact map.

### Phase 6 — Implementation and verification
- Write regression tests before behavior changes.
- Implement in dependency order on this audit branch or scoped child branches.
- Run focused tests, full Studio Controls suite, typecheck, build, and browser verification where available.
- Record before/after evidence.

**Gate:** no fix is marked verified without passing evidence.

### Phase 7 — Governance and closeout
- Update master design register, coverage report, architecture map, bug register, docs, and task index.
- Add automated drift checks.
- Prepare a PR with scope, test results, known limitations, and outstanding decisions.

**Gate:** all findings are closed, deferred with rationale, or assigned as explicit follow-up work.

## Proposed audit artifact set

- `docs/studio/audit/master-design-register.json`
- `docs/studio/audit/master-design-register.md`
- `docs/studio/audit/architecture-and-dependency-map.md`
- `docs/studio/audit/catalog-source-of-truth-analysis.md`
- `docs/studio/audit/conflict-and-override-register.md`
- `docs/studio/audit/duplication-and-dead-code-register.md`
- `docs/studio/audit/bug-and-regression-register.md`
- `docs/studio/audit/api-and-typescript-report.md`
- `docs/studio/audit/responsive-accessibility-report.md`
- `docs/studio/audit/performance-report.md`
- `docs/studio/audit/simplification-and-consolidation-plan.md`
- `docs/studio/audit/verification-ledger.md`

The artifact list is a target structure. Existing reports should be reused or consolidated where they already satisfy the requirement.

## Current status

| Workstream | Status | Next evidence required |
|---|---|---|
| Design inventory | In progress | Current static reconciliation: 129 public value exports, 102 required specimens, 29 explicit exclusions, 67 module titles, 107 specimen marker names, and no unresolved public exports. Finish all source/variant/state discovery. |
| Architecture map | Initial map plus transitive Studio Hub specimen graph committed | Verify cross-directory/path-alias imports, full re-export chains, and browser ownership. |
| Duplicate systems | Initial register committed | Validate each candidate by behavior, consumers, and variant parity before consolidating. |
| Contradictory rules | Confirmed VT12 color-role conflict | Migrate black text/stroke/border roles to semantic palette tokens after contract and contrast tests. |
| Overrides | PostCSS inventory committed | Classify selector/property collisions with specificity, order, media, cascade layers, and browser computed styles. |
| Catalog consolidation | Architecture decision recorded | Implement and validate one typed manifest; keep specimen JSX in family-oriented modules. |
| Dead code | Not started | Complete reachability and consumer analysis before removal decisions. |
| Shared abstractions | Partial | Shared Layout Builder registry identified; compare other duplicated geometry/behavior. |
| API consistency | Partial | Verify baseline type fixes, then audit props/defaults/callback contracts across exports. |
| TypeScript integrity | Baseline Studio fixes committed | Run typecheck and resolve remaining Studio and repository-wide diagnostics. |
| State/interactions | Partial | New specimens and marker regression tests added; complete controlled/uncontrolled and keyboard/pointer audit. |
| Tokens/styling ownership | Migration plan committed | Implement semantic VT 12 color roles and map component/CSS ownership. |
| Responsive behavior | Not started | Desktop/tablet/mobile viewport matrix and browser evidence. |
| Visual parity | Partial | Five-tier specimen coverage added for new controls; full CPL and browser visual verification remains. |
| Accessibility | Not started | Automated and manual keyboard, semantic, focus, and contrast checks. |
| Performance | Not started | Browser render/profile baseline and catalog cost measurement. |
| Bug history | Initial CI/defect register committed | Reconcile historical requests, PRs, regressions, and fixes into one verified ledger. |
| Automated tests | Expanded, execution pending | New SSR tests cover five size tiers, both tooltip states, unique component/specimen markers, and transitive specimen reachability. Run focused and aggregate suites and verify the AST/PostCSS artifact in CI. |
| Build/runtime | Pending verification | Current-head typecheck, build, focused tests, and full suite. |
| Documentation/governance | In progress | Reconcile the official task index and master governance docs with verified status. |
| Simplification | Initial consolidation register and decision committed | Approve only evidence-backed reductions; implement in reviewable phases. |
**Scope note:** This charter is documentation. The existing audit branch and PR contain scoped component, CSS, test, and audit-tool changes; those changes are not considered verified until CI and browser checks pass.


## Initial snapshot superseded

The first 2026-12-11 measurements below were taken from the older recovery branch and are superseded by the current-branch reconciliation and status table above. The audit branch was already present with prior audit and implementation commits; it was not a clean branch created for this pass.


## Progress update — 2026-12-12

### Completed or committed on the audit branch

- Added a catalog architecture decision: metadata/policy belongs in a typed manifest; specimen JSX remains in family-oriented TSX modules; the confirmed catalog remains an orchestrator. The hardcoded, migration, and confirmed tracks are not to be merged wholesale.
- Reconnected the previously stranded new-design specimen module and registered the three missing public exports as required specimens.
- Added specimen reachability checks to the confirmed-catalog and public-export coverage audits.
- Fixed the split-field outer-shell transparency contract.
- Reconciled baseline Studio typecheck defects in the current source: duplicate `StudioVideoOption` ownership, textarea Micro-tier mapping, optional choice-control checked state, square-icon test fixture scope, and word-counter option-count typing.
- Fixed the Tag Editor Box marker-ownership bug and added a dedicated standalone/composition regression test to the Studio Controls test suite.
- Extended the AST registry to inventory locally exported Studio declarations and TSX-to-CSS import edges.
- Added a PostCSS analysis layer that inventories CSS rules/declarations, `!important`, custom properties, variable references, `@import` edges, parse errors, at-rule contexts, and exact selector/property collision candidates.
- Added export-chain resolution so the registry can trace public barrel exports through intermediate re-export modules to their implementation file.
- Corrected the audit parser's CSS-variable regex after CI caught an invalid expression; corrected the new specimen component's displayName; removed the duplicate split-badge perimeter from the family stylesheet; and made the Chat Composer Dock action contract layout-aware so Brain's field-owned Send action does not require an empty dock-level action.
- Added a CI step to generate and upload the machine-readable source/CSS registry report as a short-lived workflow artifact.
- Added the architecture, duplication, CSS, CI defect, and VT12 color-role migration registers.
- Expanded `StudioConfirmedNewDesignSpecimens` to show filled and empty tooltip states plus all five supported size tiers for `StudioLabeledDoubleSideToggle` and `StudioTagEditorBox`; added an SSR regression test and included it in `test:studio-controls`.

### Verification status

- These changes are committed on the audit branch.
- CI run #854 on commit `6c2dea94` passed production build, local smoke, calendar contracts, Gemini governance, Brain quality loop and conversation handoff. It failed source governance on the CSS-variable regex, static quality on the new specimen displayName and Brain composer action contract, focused contracts on the duplicate split-badge perimeter, and full-suite tests on the existing AI-credit/provider-usage failures. The first three Studio findings have been corrected in later commits; a fresh current-head run is still required.
- The current CI workflow is the verification gate. A passing source scan or successful file write is not treated as proof that tests pass.
- The PostCSS collision report identifies candidates, not confirmed visual conflicts. Specificity, source order, media conditions, cascade layers, runtime DOM, and computed styles still require browser-level analysis.
- No broad catalog or CSS refactor has been performed. The audit is deliberately separating evidence gathering from behavior-changing consolidation.

### Next work

1. Obtain the generated AST/PostCSS report and classify the highest-risk selector collisions and import paths.
2. Complete re-export-chain and dependency graph coverage.
3. Reconcile all exported designs and meaningful variants against Direct Representatives and family galleries.
4. Verify all new specimen and marker changes in desktop/mobile browser layouts.
5. Build a measured CSS ownership map and decide which correction layers are still required.
6. Extract the confirmed catalog into family modules only after manifest parity is proven.
7. Update the official task index and master governance documents with verified findings and implementation status.
