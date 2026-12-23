# CPL divergence audit - 2026-12-10

**Evidence boundary:** remote source, PR bodies and receipts only. No build, test run, or browser capture. Causes below are hypotheses until the Phase 0 probe confirms them.

## Established from source
- Barrel `src/studio-ui/index.ts` and `CONFIRMED_CATALOG_REQUIRED_EXPORTS` agree on required exports.
- `CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS` lists `STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS` and `useStudioInteractionFocus`; neither is exported from the barrel.
- `useStudioMenuPresence` (PR #32) and the layout stack skeleton grid cage (PR #33) are not in the barrel or the required list.
- Red suites at base: StudioHubConfirmedPrimitiveCatalog.test.tsx 37/72, SubToolboxDesignGovernance.test.ts 39/64, StudioHubComponentLibraryMobileRegression.test.ts 10/17 (STUDIO-43, STUDIO-44). `test:studio-controls` references removed test files.
- 33 pre-existing `tsc` errors, including StudioValueToggles.tsx, StudioLayoutBuilder.tsx, StudioWordCounter.test.ts.
- CSS layers under `src/styles/`: studio-control-system.css (~320 KB), studio-control-recovery-overrides.css, studio-control-distill-overrides.css, studio-control-corrections-10-31.css, studio-control-requested-refinements-2026-12-09.css, studio-side-rail-unify.css, studio-field-parity.css, plus `!important` use.
- AUD-012: two split-text-input stylesheets with overlapping selectors; two audit tests read a file that does not exist.
- AUD-014: classifier fallback to Compositions. AUD-016: matrix checks presence, not variants or states.

## Hypotheses to confirm with the probe
1. Modules and Representatives are separate hand-written JSX with independent props (PR #28 fixed prop drift, which supports this).
2. Override layers decide the final computed style differently per context.
3. `studio-confirmed-catalog-modules.css` restyles specimens beyond placement for `.vt-confirmed-direct-representatives`.
4. Toggle fixes were applied per family rather than at the shared owner.
5. Several catalogs plus the standalone HTML are hand-synchronized.

## Task ledger candidates
Track in `docs/ui/studio-work/tasks.json` through the receipt process; do not treat these ids as Task Index ids.
