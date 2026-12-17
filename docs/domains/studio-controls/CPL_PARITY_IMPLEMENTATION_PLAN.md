# CPL parity implementation plan

**Date:** 2026-12-10
**Domain Authority:** `docs/domains/STUDIO_CONTROLS.md`
**Base:** `fix/studio-controls-regression-recovery-2026-10-31`
**Status:** PLAN. Phase 0-2 groundwork committed; execution evidence pending (see receipt).

## Goal
Make each Confirmed Primitive Library (CPL) family module and its Representatives row render the same production primitive with the same props and the same computed design, remove CSS override layers with proof, and close missing-design gaps.

## Principles
- One owner per primitive. Catalog CSS controls placement only.
- Nothing is deleted without computed-style proof; archive instead (see `archive/stale-studio-root-duplicates-2026-12-09/MANIFEST.json`).
- One small PR per slice. Generated CSS comes from the emitter only.
- No visual certification claim without rendered, opened screenshots.
- Widget/control surfaces follow the user-confirmed no-black contract in the domain authority.

## Phase 0 - Baseline and measurement
1. Record target HEAD, `tsc` (33 known errors), build, and the three red suites as the frozen baseline.
2. Run `scripts/audit/cpl-parity-probe.mjs` against a served CPL to produce the module-vs-representative divergence matrix.
3. Capture desktop and 390px screenshots for every family (unblocks STUDIO-12, 28, 29, 30, 32, 38).
4. Build the override inventory for: studio-control-recovery-overrides, -distill-overrides, -corrections-10-31, -requested-refinements-2026-12-09, studio-side-rail-unify, studio-field-parity, and every `!important`.
Gate 0: matrix and inventory exist; each difference is classed props-drift, wrapper-CSS, override-cascade, or intended-variant.

## Phase 1 - Decisions
See `CPL_PARITY_DECISIONS.md`. Gate 1: every decision recorded in the exception index and source-of-truth doc.

## Phase 2 - One specimen definition per primitive
1. Add `src/components/studio-hub/confirmedSpecimenRegistry.ts` holding canonical props, tiers, variants, states per exported primitive.
2. Render both the Representatives row and the family module from it via one helper; delete duplicated JSX.
3. Migrate by taxonomy order, toggles and counters first.
4. Derive `nonDefaultSettings` and Provenance from the registry.
5. Add a test failing when a module and its Representatives row resolve to different props.
Gate 2: probe shows zero props-drift rows; coverage, recovery, taxonomy suites green.

## Later phases (not started)
3 catalog CSS placement-only; 4 override removal, one file per PR, probe-gated; 5 toggle/control alignment; 6 missing designs; 7 tests/tooling/types; 8 imports/duplicates/docs; 9 final verification.

## Rollback
Each PR is independent. Override deletions are reverted by reverting that PR; archived files restore from the manifest.
