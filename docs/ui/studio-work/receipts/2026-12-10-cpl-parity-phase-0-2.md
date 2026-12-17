# CPL parity phases 0-2 groundwork

- Receipt: R-2026-12-10-01
- Status: OPEN
- Tasks: STUDIO-22, STUDIO-37, STUDIO-43, STUDIO-44 (advance only; none closed here)
- Branch: agent/studio-controls-cpl-parity-phase-0-2-2026-12-10
- Base: fix/studio-controls-regression-recovery-2026-10-31 @ 8be5415ffa51ee8c67329babd1f5b71fbd4acad6

## Pre-work
Prompt (verbatim): "Complete phase is 0. 1 and 2. Add all the documentation and plans and tests under the Studio Controls domain."

Target: Phase 0 baseline and probe, Phase 1 decisions register, Phase 2 specimen registry.
Authorities read: docs/domains/STUDIO_CONTROLS.md, docs/ui/studio-work/README.md, src/studio-ui/index.ts, confirmedCatalogTaxonomy.ts, tasks/studio-controls-audit/plan.md, receipts 2026-12-09-cpl-accuracy-and-task-closeout.md.

## Done in this commit
- Plan, divergence audit, decisions register (docs/domains/studio-controls/).
- Probe script scripts/audit/cpl-parity-probe.mjs (written, NOT yet run).
- Static checks scripts/audit/cpl-parity-static.test.mjs (written, NOT yet run).

## Not done
- Phase 0 execution: no build, tsc, tests, probe run or screenshots (no checkout or browser in this session).
- Phase 1: all decisions open.
- Phase 2: `confirmedSpecimenRegistry.ts` and the CPL migration are not written. The 185 KB catalog was not edited remotely because it cannot be built or tested here.

## Next action
Run the probe and the static test locally, attach the matrix and screenshots, then close D1-D7 and start Phase 2 by family.

## Phase 0 execution addendum - measured-tier matching

- Execution commit under review: `dbf2decb219d91db18c86b0a776c244fe6170c0b` (PR #38 head).
- Follow-up branch: `fix/cpl-parity-measured-tier-matching-2026-12-10`.
- Route: `/development`, confirmed track `data-vt-library-track="confirmed"`.
- Pairing key: `data-vt-library-component` + the measured control's computed CSS height. Authored `data-size` / level attributes are no longer used as the tier key.
- Measurement: component-specific semantic target first, explicit control marker second. Wrapper fallbacks are retained as `UNVERIFIED_TARGET`, never counted as parity.
- Collapsed `details` groups are expanded before measuring.
- Static tests: 9 passed, 0 failed (`node --test scripts/audit/cpl-parity-static.test.mjs`).
- Browser probe: passed at 1280px and 390px.

| Viewport | Representatives | Modules | Match | Missing module tier | Module-only tier | Unverified target | Mismatched target | Divergent |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1280px | 110 | 270 | 69 | 20 | 183 | 35 | 2 | 1 |
| 390px | 112 | 275 | 64 | 26 | 190 | 38 | 3 | 1 |

### Interpretation

- `MISSING_IN_REPRESENTATIVES` rows are additional module tiers not demonstrated in Representatives; they are coverage information, not automatic defects.
- `MISSING_IN_MODULES` rows mean no module specimen was found at that exact measured tier. Some are genuine coverage gaps; others are composite/module specimens whose overall height is not a control-size tier. They remain unclassified until target mapping is reviewed.
- `UNVERIFIED_TARGET` rows have no semantic target or explicit control marker and are excluded from parity claims.
- `MISMATCHED_TARGET` rows have different semantic targets at the same component/tier and are excluded from style-drift claims.
- Initial measured-tier pass reported StudioUploadFrame as a divergence; the follow-up target/context audit below supersedes that classification.
- No production CSS or primitive implementation was changed. No screenshot certification was performed.

Matrix summary: `docs/ui/studio-work/receipts/2026-12-10-cpl-parity-matrix-summary.json`. The full raw browser matrix was retained in the isolated audit workspace; the checked-in summary preserves status counts, remaining divergences, target mismatches and representative-tier gaps.

### Next

Review the single `StudioUploadFrame` divergence and improve semantic target mappings for the 35/38 unverified specimens. Only after that should remaining missing-tier rows be classified as intentional variants or actual coverage gaps. Phase 2 import-first implementation remains separate.


## Phase 0 follow-up - semantic target and composition-context audit

- Added semantic target selectors for all 18 previously unverified component families.
- Added size, spectrum, shape, tone, appearance, status and active-state semantics to matching.
- Added composition-context matching. The Publishing Card upload modifier is no longer compared as a standalone primitive style.
- Static tests: 11 passed, 0 failed.
- Browser probe passed at 1280px and 390px.

| Viewport | Representatives | Modules | Match | Missing module tier | Module-only tier | Mismatched target | Style divergence | Context mismatch | Unverified | Wrapper fallback |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1280px | 111 | 276 | 75 | 28 | 199 | 6 | 1 | 1 | 0 | 0 |
| 390px | 113 | 280 | 68 | 35 | 210 | 8 | 1 | 1 | 0 | 0 |

### Findings

1. **StudioUploadFrame:** composition-only difference, now classified as CONTEXT_MISMATCH. The representative uses vt-studio-publishing-card__upload; its border, radius and outline are owned by studio-publishing-card.css. This is not primitive drift.
2. **StudioCloseableBadge:** the only remaining measured divergence, but source inspection traced it to a catalog CSS leak, not primitive CSS. The broad `.vt-confirmed-variant > span:not([data-vt-studio-control="true"])` label rule also styles the badge root when it is a direct span child. It changes the representative to 10px / weight 800 while the module remains 18px / weight 1000. PR #51 narrows this rule to the first child label span; browser re-probe is pending.
3. **CloseableBadge CSS ownership conflict:** the documented exception and canonical rule specify a borderless full pill with proportional heavy typography; studio-control-requested-refinements-2026-12-09.css reintroduces a control border/radius and fixed control-height. Resolve this conflict before certification.
4. Mismatched targets differ in selected state, spectrum identity, status/appearance, event kind/status, or alert role/tone. They are excluded from style-drift claims.
5. The 28/35 representative-only tiers remain coverage questions. The 199/210 module-only tiers are additional variants, not automatic defects.
6. All prior unverified specimens now have semantic targets: zero unverified rows and zero wrapper fallbacks at both viewports.

Updated matrix summary: docs/ui/studio-work/receipts/2026-12-10-cpl-parity-matrix-summary.json.

### Next

Resolve the CloseableBadge CSS ownership conflict, classify the representative-only tiers, then begin Phase 2 import-first work with toggles. No production CSS or primitive implementation was changed in this audit.


## Follow-up correction - catalog label selector

Source inspection established that the remaining StudioCloseableBadge typography difference is caused by the Confirmed catalog label rule applying to every direct span child, including span-based component roots. PR #51 scopes the rule to the first child span, which is the label. The matrix in this receipt predates that correction; re-run the browser probe after PR #51 is available on the target branch before closing the parity finding.
