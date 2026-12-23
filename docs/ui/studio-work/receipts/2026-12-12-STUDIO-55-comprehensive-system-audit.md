# Comprehensive Studio Controls system audit and consolidation

- Receipt: R-2026-12-12-01
- Status: BACKFILLED
- Tasks: STUDIO-55
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ 2d71eeef60f07ef2f080d371e6dffbc6a615364d (default branch continuation)

## Pre-work (backfilled from the initiating conversation)

Prompt (verbatim, include notebook/screenshot descriptions):
"Since we're running a complete audit, we should accomplish other tasks at the same time. For example, instances of important, instances of overrides, conflicting, contradicting rules, complete system structure and layout, all the bugs with it, codes that have to be combined and merged and optimized and reduced like the likely contradicting complete confirmed primitive catalog and confirmed primitive catalog TSX files, etc. Create a list of 20 more things that we should include while doing the complete and full audit. Give me your best possible ideas"

Follow-up instruction: "Go"

**Receipt timing note:** This is a backfilled recovery receipt. The audit branch and initial source/document changes had already been created in the preceding conversation before the current continuation established this work-system receipt. It is intentionally not represented as a pre-edit receipt.

Target:
Complete the source-backed Studio Controls audit while performing safe, directly supported fixes and architectural consolidation planning on a dedicated branch/PR. Preserve production behavior unless a defect is reproduced and a narrow fix is justified.

Existing authorities read:
- docs/domains/STUDIO_CONTROLS.md
- docs/ui/studio-work/README.md
- docs/ui/studio-work/AGENT_PROMPT.md
- docs/ui/studio-work/receipts/_TEMPLATE.md
- docs/ui/STUDIO_CONTROLS_AUTHORING_GUIDE.md
- docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md
- docs/governance/TASK_AUTHORITY.md
- docs/governance/TASK_INDEX_OPERATING_GUIDE.md
- docs/recovery/task-index/PROVENANCE.md

Existing work checked (prior art, ledger, ideas, open PRs):
- Existing Studio work ledger through STUDIO-54.
- Existing canonical Task Index IDs vt-2657, vt-2662–vt-2666, vt-2680, vt-2708, vt-2720, vt-2847, vt-2855.
- PR #81 on the audit branch.
- PR #45 merged baseline and current recovery branch.
- Existing AST registry, confirmed-catalog coverage audit, regex export matrix, CSS audit tests, and component specimens.

Convergence decision (which canonical owner; nothing parallel created):
Keep primitive implementations in src/studio-ui, rendered specimens in family TSX modules, classification/coverage metadata in a future typed manifest, and CSS in component/family-owned stylesheets. Keep the hardcoded, migration, and confirmed library tracks distinct until lifecycle/retirement evidence supports change. Extend existing audit tooling rather than create a competing registry. Task Index remains the canonical task workspace; this workbook receipt is subordinate evidence only.

Files likely affected:
- src/studio-ui/primitives/
- src/studio-ui/index.ts
- src/styles/
- src/components/studio-hub/
- scripts/audit/
- .github/workflows/release-gates.yml
- docs/studio/audit/
- docs/domains/STUDIO_CONTROLS.md
- docs/recovery/task-index/
- docs/ui/studio-work/

Acceptance criteria:
1. All public Studio exports and local exported declarations are inventoried and mapped to implementation files.
2. Every visual export is represented in the confirmed library or has a documented, evidence-backed disposition.
3. All meaningful variants, sizes, states, and responsive behaviors are recorded.
4. CSS import ownership, declarations, !important usage, at-rule context, and selector/property collision candidates are reportable.
5. Catalog, taxonomy, generated library, and coverage tools have one documented ownership/consolidation plan.
6. Baseline bugs are separated from current branch fixes and unrelated repository CI failures.
7. Narrow fixes have regression tests; no completion claim without current CI and browser evidence.
8. Task Index links are updated without changing canonical task IDs or lifecycle/status fields.
9. No direct default/production branch modification, merge, or deployment.

Verification to run:
- npm run test:studio-primitive-registry
- npm run audit:studio-primitive-registry
- npm run audit:confirmed-catalog
- npm run test:confirmed-library-layout
- npm run test:studio-controls
- npm run typecheck
- focused split-field foundation and CSS ownership tests
- production build and full CI
- desktop/mobile browser inspection and computed-style/screenshot evidence

Known blockers:
- No local repository checkout/network access in this session; local test commands cannot be run here.
- Earlier CI runs were cancelled during rapid branch updates; the most recent available release-gate run was against an earlier audit head.
- Browser screenshots/computed-style inspection have not yet been completed.
- PostCSS selector/property overlaps are syntactic candidates, not proof of visual conflict.

## Post-work (current progress; not closed)

Canonical owner:
Studio Controls Domain Authority; implementation remains in canonical primitive, catalog, and stylesheet source locations.

Files changed:
- Catalog specimen wiring, taxonomy and coverage tests.
- Split-field CSS root transparency.
- StudioTagEditorBox marker ownership and regression test.
- AST/PostCSS source/CSS registry and tests.
- CI workflow source/CSS report step and artifact upload.
- Audit charter, architecture decision, duplication register, CI defect baseline, CSS initial audit, source-of-truth and dependency map.
- Task Index detail cross-links and provenance.
- Studio Controls Domain Authority audit registration.

Before/after screenshots:
None yet. Browser verification remains open.

Tests/build/runtime evidence:
Baseline run #790 recorded the original catalog, split-field and TypeScript failures. Targeted fixes and new tests are committed, but a fresh current-head CI result and browser verification are still required. No local test run is claimed.

Fixed or changed on branch:
- Three previously missing public exports now have required, mounted specimens and reachability checks.
- Split-field outer shells explicitly remain transparent.
- StudioTagEditorBox now preserves a caller-supplied compound-component marker; standalone use defaults to its own marker.
- AST registry now records local declarations, export-chain implementation sources, and stylesheet imports.
- PostCSS scanner now records CSS rules/declarations, !important, custom properties, variable references, @import edges, at-rule contexts, and potential selector/property collisions.
- Catalog architecture recommendation and lifecycle distinctions are documented.
- Existing Task Index task records now link to PR #81 without lifecycle/status edits.

Remaining:
- Obtain and inspect the current-head source/CSS report artifact.
- Complete browser and computed-style verification.
- Finish full variant/state inventory and component/consumer graph.
- Resolve remaining typecheck/test failures on current head.
- Decide and implement the typed catalog manifest only after parity tests.
- Complete governance/task-index reconciliation and close this receipt only with required evidence.

Blocked/at-risk:
Fresh current-head CI and browser verification. Do not mark STUDIO-55 done until acceptance criteria and verification are met.

Exact next action:
Run the source-governance, focused-contract, static-quality and build checks on the latest PR head; inspect the generated registry artifact and use its evidence to prioritize CSS conflicts and missing specimen coverage.


## Additional progress after the first CI run

A release-gate run (#854, tested commit `6c2dea94`) exposed four Studio-related defects in the audit branch:
- Invalid regex escaping in the CSS custom-property reference parser.
- Incorrect `displayName` identifier in the newly connected specimen module.
- Duplicate split-badge perimeter declaration in the family stylesheet despite `StudioSplitShell` already owning it.
- A mismatch between the Chat Composer Dock layout API and Brain's toolbar layout, which owns Send inside the field.

Follow-up branch commits corrected all four:
- CSS parser regex corrected.
- Specimen displayName corrected.
- Duplicate split-badge root border/radius/overflow rule removed.
- Composer Dock now requires action for inline-actions but permits no dock action for toolbar-actions; a focused test covers this case.

Run #854 passed production build, local smoke, calendar contracts, Gemini governance, Brain quality loop and conversation handoff. It failed source governance, static quality, focused contracts, and the full suite as documented in CI_AND_DEFECT_BASELINE_REGISTER.md. The first three Studio findings were fixed after that run; the unrelated AI-credit/provider-usage failures remain separate. Current-head verification is still pending.


### Additional parser and consumer-contract review

- Resolved public Studio exports are now traced through intermediate named re-export modules to the implementation file, with the chain included in the JSON/Markdown report.
- Added tests for public export chains, report rendering, and at-rule-aware CSS variants.
- Corrected both CSS parser regexes (custom-property var() references and CSS @import URL parsing); the earlier CI run caught the first, and a subsequent source review caught the second.
- Restored the registry's public export row builder after a report-formatting edit had targeted the wrong occurrence; a real-repository buildRegistry test and Markdown render test now cover the data path.
- The split-badge family stylesheet no longer declares a second root perimeter; StudioSplitShell remains the single owner.
- StudioChatComposerDock now uses a discriminated layout/action contract, and its test is included in the Studio Controls test command.

No current-head test result is available yet. This receipt remains BACKFILLED and open; it must not be closed until the new source-governance, focused-contract, static-quality, and browser checks pass or are explicitly dispositioned.


### Final parser review notes

The source/CSS report now resolves nested public export chains and nested catalog specimens, preserves media/support at-rule contexts for CSS comparisons, and has an explicit Markdown-render test. Review also corrected the CSS @import regexes and restored the structured public-export mapping after a report-formatting edit. These changes are documented in the CI defect register. The receipt remains open pending current-head CI and browser evidence.


## Continuation — Phase 1 source reconciliation

Latest audit head after this continuation: `a46f62fa4431ed04d13a39ad89677db540100cbb`.

Added `docs/studio/audit/PHASE_1_SOURCE_FINDINGS.md` with source-backed findings for the tooltip, tag-editor box, component grid, layout builders, and audit-tool overlap.

Important correction recorded: an initial narrow scan of the main catalog TSX alone appeared to show that `StudioBarToggleTooltip` and `StudioTagEditorBox` lacked specimens. Following the import graph showed that both already have independent specimens in `StudioConfirmedNewDesignSpecimens.tsx`, which is mounted by the active Confirmed catalog and included in coverage source lists. The SSR test checks both tooltip states and all five tag-box size tiers. These are therefore not current source-coverage gaps; browser and CI verification remain open.

Component Grid source contract reconciled:
- 1–5 columns; 1–3 rows.
- Five size tiers; radius/square corners; optional numeric gap.
- Cells expose row/column placement and spans; row helper intends full-width behavior.
- Production grid docs, catalog specimens, CSS tests, and responsive library tests already exist.
- Remaining gap is focused runtime/component testing of prop boundaries and a metadata question: the row helper currently sets `colSpan=5` while applying `gridColumn: 1 / -1`. Verify whether `data-col-span="5"` is relied upon when the parent grid has fewer than five columns before changing it.

Existing PR reconciliation:
- This audit branch is the head branch of PR #81; no parallel PR was opened.
- PR #81 body was refreshed to the current head and now links the Phase 1 findings.
- GitHub reports PR #81 open, unmerged, and `mergeable=false` / `mergeable_state=dirty`.
- Current head `a46f62fa` has zero check runs. Run #854 is historical and tested `6c2dea94`, not the current head.
- No fresh CI, local tests, browser screenshots, or computed-style verification are claimed.
- Do not merge until base conflicts are reconciled and current-head gates pass.

Next actions:
1. Run current-head CI and inspect the generated AST/PostCSS artifact.
2. Add or extend focused Component Grid prop-contract tests if the runtime coverage audit confirms they are missing.
3. Perform desktop/mobile browser verification for the newly connected specimens and Component Grid.
4. Continue exhaustive public/local declaration, variant/state, CSS ownership, override, and consumer inventory.


## Continuation — AST registry and CSS audit completeness review

Reviewed the current branch versions of:
- `src/studio-ui/primitives/StudioControls.tsx`
- `src/studio-ui/index.ts`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`
- `src/components/studio-hub/confirmedCatalogTaxonomy.ts`
- `scripts/audit/studio-primitive-registry.mjs`
- `scripts/audit/studio-primitive-registry.test.mjs`
- `src/styles/studio-control-entry.css`
- `src/styles/studio-control-system.css`

### Confirmed conclusions

1. The AST registry is a useful extraction foundation: it parses TS/TSX with the TypeScript compiler API, resolves named export chains, traces direct named imports and aliases, follows reachable active catalog modules, records specimen markers, and parses CSS with PostCSS.
2. It is not yet a complete visual-export/consumer graph. Its public export and catalog binding filters use the `Studio` prefix, so the recipe exports `MetadataEditorRecipe` and `SearchResultsRecipe` are outside those rows even though the taxonomy requires them. Namespace imports/JSX members and full consumer re-export chains are not represented. Same-file JSX presence does not prove runtime reachability or variant coverage.
3. The source declaration list contains exported `Studio*` declarations, not all internal declarations or every TypeScript export form.
4. The CSS report detects exact selector/property repetitions and records at-rule context. It does not compute selector specificity, selector-list overlap, import execution order, cascade-layer precedence, inheritance, or browser computed styles. A repeated pair is a candidate, not a verdict.
5. The entry CSS imports a long ordered set of base, family, recovery, correction, parity, and refinement layers. Any consolidation/removal must be based on ordered cascade analysis plus computed-style/browser evidence, not a simple count of duplicate declarations.

### Documentation updates committed

- `docs/studio/audit/PHASE_1_SOURCE_FINDINGS.md`: added SC-AUD-009 (AST registry scope limits) and SC-AUD-010 (CSS scanner semantic-cascade limits).
- `docs/studio/audit/EXPANDED_COMPONENT_AND_DESIGN_INVENTORY.md`: added explicit inventory policy for corroborating AST, taxonomy, text-matrix, component-test, and browser evidence.
- No production component, CSS, or behavior was changed in this continuation.

### Verification status

- Source inspection only; no local command execution is claimed.
- No new CI workflow result or generated registry artifact was available for this exact source state.
- No browser screenshots, computed-style captures, accessibility tree, or desktop/mobile interaction verification were produced.
- PR #81 remains open/unmerged and the branch remains 134 commits ahead / 83 behind its base at the last compare. Integration remains blocked pending deliberate reconciliation and current-head CI.

### New follow-up work

- Extend AST fixtures for non-`Studio*` visual recipe exports, namespace imports/JSX, `export *`, export assignments, destructured declarations, and consumer re-export chains.
- Model composition JSX edges and statically recoverable variants separately from runtime/browser coverage.
- Build an ordered CSS import traversal with specificity, selector-overlap candidates, cascade layers, and explicit evidence statuses.
- Preserve existing coverage checks until AST parity is demonstrated.


## Continuation — canonical implementation versus compatibility shim reconciliation

Reviewed the 3,634-line / 167,308-byte `StudioControls.tsx` alongside the dedicated dropdown and split-input entry points.

Confirmed:
- `StudioDropdown.tsx` and `StudioSimpleDropdown.tsx` are deprecated compatibility re-export files pointing back to the implementations in `StudioControls.tsx`.
- `StudioSplitTextInput.tsx` is a documented re-export facade for the split/left/right/double variants implemented in `StudioControls.tsx`.
- `StudioIconRailTextInput.tsx` is a deprecated alias layer mapping legacy icon-rail names to the same split-input implementations.
- These are not duplicate implementations and should not be removed just to reduce file count.
- The real maintainability candidate is the very large canonical implementation module. Any extraction should be family-based, dependency-aware, preserve public names through a facade, and avoid moving style imports or altering CSS cascade order.

Added SC-AUD-011 to `PHASE_1_SOURCE_FINDINGS.md` and a canonical-owner/compatibility-shim matrix to `EXPANDED_COMPONENT_AND_DESIGN_INVENTORY.md`.

Latest GitHub state after these documentation commits:
- PR #81 remains open, unmerged, and not mergeable.
- Head: `9284695747fe2c128138e7b62a7b4e79b5de1c80`.
- Base compare: `139` commits ahead / `101` behind; still `diverged`. The base branch advanced again during this work.
- Zero pull-request workflow runs are associated with the exact head.
- No source-code behavior was changed; no tests/build/browser results are claimed.


## Continuation — taxonomy type drift

A further source audit found that the active Confirmed catalog has 16 ordered family IDs/display titles, but the exported `ConfirmedCatalogFamilyName` type still contains only seven broad legacy labels. The catalog module re-exports this type. Repository code search found no active in-repository consumer of the type itself; external/downstream use is unknown.

Added SC-AUD-012 to `PHASE_1_SOURCE_FINDINGS.md` and a type-drift note to the expanded inventory. This is a stale public type-contract finding, not a reason to collapse the 16-family taxonomy. The safe next step is a type-level regression test and a downstream-compatibility check before changing the exported union. No code was changed because the current session cannot run the required RED/GREEN type-test loop or downstream compatibility verification.


## Default-branch continuation — 2026-12-12

The audit documentation was integrated without importing the divergent branch's production-code changes:
- PR #96 merged the 12-document audit package into `fix/studio-controls-regression-recovery-2026-10-31` at `bec3b9c24af9da56e98d9d6b61909fe991628420`.
- Added `docs/studio/audit/PHASE_2_EXPORT_CATALOG_CSS_EDGE_MATRIX.md` with current default-branch counts and export/catalog/CSS edge findings (commit `11473390bc1e9d26501f5e6256ff77bb48a266b7`).
- Corrected `docs/domains/STUDIO_CONTROLS.md`: the no-black rule is for dashboard/widget CSS UI components and primitives, not the Studio Controls system.
- Superseded the prior `VT12_COLOR_ROLE_MIGRATION_PLAN.md` because it incorrectly extended that policy to Studio Controls. No Studio Controls color migration is authorized or required by the dashboard/widget rule.
- Updated the CSS cascade audit to state the correct policy boundary.

Verification status: documentation/source reconciliation only. No npm tests, TypeScript checks, production build, browser screenshots, computed styles, or CPL parity probe were run. Task STUDIO-55 remains in progress until AST/CSS graph work and the required executable/browser verification are complete.
