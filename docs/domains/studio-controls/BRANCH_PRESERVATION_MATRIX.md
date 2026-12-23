# Studio Controls Branch Preservation Matrix — Initial Inventory

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09 (lineage cross-check against Beta source; current default head `5dadc3ea068969b86bc8885eaea79b1e1d8a6c1f`)  
**Class:** AUDIT / SOURCE INVENTORY  
**Status:** PARTIAL — 12 high-signal candidates sampled from a 563-name discovery pool; full branch/PR provenance and patch review remain open  
**Owner:** Studio Controls  
**Current integration base:** `fix/studio-controls-regression-recovery-2026-10-31` at `00570fcb5689ba9323de5d8ee8055fbb1753e170`  
**Active governance PR:** [#4](https://github.com/ViewtubeConor/Viewtube/pull/4)

## Executive result

A fully paginated search for `studio` returned **563 unique candidate branch names**. This is deliberately a broad discovery pool, not 563 verified Studio Controls branches. Twelve high-signal candidates were compared against the current recovery base. The inventory separates branches with unique commits from branches already behind the base with no unique commits.

**Branch-comparison note:** individual candidate counts below are historical snapshots at their stated base SHAs. The default-branch snapshot used for this review was `5dadc3ea068969b86bc8885eaea79b1e1d8a6c1f` and has since advanced; refresh every candidate comparison against the actual current default before making an integration decision.

**No runtime code from these donor branches has been imported by PR #4.** PR #4 is limited to domain registration, documentation/skills/workflows, and provenance. Runtime changes require a separate bounded repair/integration PR after file-level comparison and owner review.

## Candidate branch inventory

| Candidate branch | Ahead / behind | Compare changed files | Initial disposition | Main feature family / reason |
|---|---:|---:|---|---|
| `fix/studio-controls-unified-repair-from-1031-2026-11-15` | 10 / 259 | 5 | `SUPERSEDED_BY_CURRENT_BASE_CONTRACT` | Focused full-row selection/toggle catalog modules, row-fill ownership, family-title and specimen tests. Small, coherent donor, but 259 commits behind. |
| `fix/studio-calendar-global-primitive-alignment-2026-11-15` | 96 / 194 | 23 | `PARTIALLY_SUPERSEDED / DESIGN_CONFLICT` | Calendar global tokens, Project Planner/MiniCalendar alignment, Resource Split Button, Panel Accordion, field/word-counter shared styles, thumbnails and Studio catalog. Contains style decisions that conflict with current ViewTube design constraints (see below). |
| `codex/studio-controls-recovery-complete-2026-10-24` | 53 / 3,191 | 16 | `HISTORICAL_DONOR_SELECTIVE_REVIEW` | Five-tier stroke/token work, split text input, dropdown/number-input consumer migration, full-width catalog specimens, focus glyph contract, generated CSS token script. Extremely stale relative to base. |
| `feat/vault-studio-controls-consolidation` | 5 / 4,739 | 5 | `EQUIVALENT_BASE_MIGRATION_EXISTS` | Vault/Studio Hub migration onto Studio Controls; migration regression tests and CreatorVaultOS consumer changes. Very stale; preserve as a focused donor only. |
| `codex/vault-studio-control-source-migration` | 1 / 4,752 | 1 | `HISTORICAL_DONOR` | Single stylesheet source migration; very stale, no direct merge. |
| `fix/studio-controls-unified-repair-2026-11-15` | 52 / 807 | 29 | `SELECTIVE_REVIEW` | Broader Studio repair line; overlaps with Studio, Brain, docs, and test work. |
| `integration/reconciled-master-studio-2026-11-15` | 69 / 807 | 39 | `AUDIT_AND_DOCUMENTATION_DONOR` | Master Studio integration audits, 113-path preservation ledger, capability-home audit, analytics/calendar/Brain/Vault reconciliation and handoff evidence. |
| `integration/studio-1031-systems-reconciliation-2026-11-14` | 34 / 807 | 21 | `AUDIT_AND_DOCUMENTATION_DONOR` | Studio source reconciliation, Brain Gemini context audit/tests, product strategy and partner intelligence, Studio global-default/source-of-truth docs. |
| `fix/studio-calendar-resource-reconciliation-2026-11-16` | 0 / 160 | 0 | `ANCESTOR_NO_UNIQUE_COMMITS` | No commits unique to this branch relative to current base. Retain only as historical provenance unless a reverted feature is identified. |
| `codex/studio-controls-consolidated-source-and-catalog` | 0 / 3,236 | 0 | `ANCESTOR_NO_UNIQUE_COMMITS` | No unique commits relative to current base. |
| `studio-controls-system-consolidation-v5` | 0 / 1,063 | 0 | `ANCESTOR_NO_UNIQUE_COMMITS` | No unique commits relative to current base. |
| `feat/brain-controls-canonical-studio-controls-2026-10-28` | 0 / 2,575 | 0 | `ANCESTOR_NO_UNIQUE_COMMITS` | No unique commits relative to current base; Brain/Studio boundary still belongs to the respective owners. |

Ahead/behind figures are GitHub compare snapshots against the current recovery base. A branch with zero ahead commits is an ancestor of the base by commit graph; this does not prove that every old behavior remains present if later commits reverted it.

## High-signal commit provenance

### Full-row selection/toggle catalog repair

Source: `fix/studio-controls-unified-repair-from-1031-2026-11-15`  
Head: `7c0b7432b00f013e5c33839605a0a82bd2a1b7eb` · merge base: `8b6c01d8a5a702f851f091858c29f6762202179d`

Ten commits, all focused on the same bounded issue:

- `412832567e30` — test full-row toggle catalog modules.
- `336362747603` — individual full-row selection-control modules.
- `26044164cf3a` — remove intrinsic-width overrides.
- `d8986ec05240` — make selection primitives full-row by default.
- `5518a6ed491a` — stack toggle specimens as full-row modules.
- `2382d386b3c8` — identify word-toggle variant rows.
- `0da0c74fad13` — one specimen per word-toggle row.
- `39295fcb6507` — assert canonical row-fill ownership.
- `04e9e0cca20f` — match individual selection-family titles.
- `7c0b7432b00f` — assert dedicated selection-family titles.

**Review:** likely a useful focused regression donor. Compare its final catalog/CSS against the current 30-file PR base and current catalog contract before porting. Do not import its whole branch history.

### Calendar and shared primitive alignment

Source: `fix/studio-calendar-global-primitive-alignment-2026-11-15`  
Head: `511f2035311d6af42d9f9e47aa40ffec88762551` · merge base: `8c4871fe62f3c58bbd88cb6599b30052bd4a6d43`

Ninety-six commits across 23 changed files. High-signal commits include:

- `9e040c672f61`, `bd3cf548befe`, `14fe338d4004`, `1675ee983249` — bind calendar primitives/chips/media rails to global Studio size tokens.
- `52828a902a38`, `7f09ec4268c7`, `3198baec825d` — reusable Resource Split Button primitive and export.
- `1eff7200d947` — standalone Panel Accordion module and thumbnail artwork.
- `900bc5ddc65c`, `7a2372dc2662` — shared Word Counter value-style ownership.
- `c10f2bbee172` — unify textarea focus glyphs and text-box defaults.
- `a70d8d5d228f` — real thumbnail graphics when no project image exists.

**Conflict warning:** the same branch also contains later commits that explicitly set TextBox text/strokes and textarea focus glyphs to black (`f0ad3d4373ec`, `69c2ad2bcb99`, `105b10dff6a4`, `fd2a0c970deb`, `b077fafe7e8a`). Those decisions conflict with the current ViewTube design requirement for colored, palette-driven strokes and no black widget text/strokes/borders. Exclude or rework those commits; do not import the branch wholesale.

### Five-tier stroke and consumer migration recovery

Source: `codex/studio-controls-recovery-complete-2026-10-24`  
Head: `399c806eff225ec91d85ab03df3fc7f43c5667f2` · merge base: `0e509d693a914831c65ae205ee0419beef8c8c96`

Fifty-three commits across 16 changed paths. Representative work:

- `57d691411a43` — align Supreme and Micro stroke systems.
- `bacea962ee5e` — expose split text input in the confirmed library.
- `744f8f7cb26d` — migrate consumers to canonical dropdown and input.
- `bff5b3621696` — remove superseded simple dropdown and number input.
- `b0a02f1afc44`, `570f7efd31f3` — make primitive representatives full width.
- `00ab7a9f0b16`, `ff42ad71ba44` — preserve primary glyph stroke on focus.
- `3efa67c9fe99` — nested intermodule edge alignment.

**Review:** old donor; compare token semantics, generated CSS, consumer imports and test coverage against current canonical primitives. Preserve useful migration lineage, not stale source snapshots.

### Vault consumer migration

Source: `feat/vault-studio-controls-consolidation`  
Head: `ca754ed9d0476b057e97e6291e87b8da889aa4bc` · merge base: `8c64f72862f4ea9b23378924f92d39790284a9d5`

Five commits consolidate Vault and Studio Hub onto Studio Controls and add `StudioControls.migration.test.tsx`, with a corresponding `CreatorVaultOS.tsx` consumer migration. The branch is 4,739 commits behind the current base. Treat as a test/implementation donor; compare current Vault component imports and migration tests before any selective port.

## Branch-family relationships

- `fix/studio-controls-unified-repair-2026-11-15` is 18 commits ahead / 0 behind `integration/studio-1031-systems-reconciliation-2026-11-14`; it extends that branch's Studio, documentation and integration work.
- `integration/reconciled-master-studio-2026-11-15` is 19 ahead / 2 behind `fix/studio-controls-unified-repair-2026-11-15`; it carries additional audit/handoff material and is not an identical alias.
- `docs/beta-launch-readiness-master-resource-2026-11-16` versus `integration/reconciled-master-studio-2026-11-15` is 71 ahead / 19 behind, with 23 changed-file records. This is a distinct Beta/account/billing donor line, not a Studio branch to merge into this domain.
- The current base already contains canonical `StudioResourceSplitButton` and `StudioPanelAccordion` files; their older donor implementations should not be reintroduced merely because a donor commit originally added them.

## Required integration constraints

1. Current canonical Studio Controls authority and the current recovery base take precedence over stale branch snapshots.
2. Keep the user's palette rule: no black widget text, strokes or borders; use the approved VT12 palette and colored outline/focus contracts. A branch commit that conflicts must be adapted or rejected, not merged as-is.
3. Preserve one source of truth for primitives, tokens, generated CSS, specimen/catalog declarations and consumer migrations.
4. Keep tests with every selective code port; do not treat a branch's old passing tests as current-base verification.
5. Separate Studio-owned UI changes from Vault, Calendar/Projects, Brain and Beta/Account/Billing ownership. Coordinate only where a real shared interface or consumer dependency exists.
6. No wholesale merge, branch deletion, reset, force-push, or production write. Runtime code belongs in a separate bounded PR with explicit review.

## Next review order

1. Full-row selection/toggle catalog repair (10 commits / 5 files).
2. Calendar/global primitive branch: select token/calendar/resource/accordion improvements, exclude black focus/text/stroke changes, and reconcile current canonical components.
3. Five-tier stroke/consumer migration donor: compare generated token ownership and migration state.
4. Vault migration donor: validate current consumer imports and migration tests.
5. Master Studio audit/handoff donor: reconcile the 113-path preservation ledger and capability-home/audit docs with current registry and owners.
6. Expand the remaining 551 candidate branches by grouping duplicate heads, merged PR ancestry and shared merge bases before opening more code reviews.

This matrix is an initial triage artifact, not a final feature disposition or authorization to port code.


## Current-base equivalence and conflict check — 2026-12-09

A source comparison against recovery-base commit `00570fcb5689ba9323de5d8ee8055fbb1753e170` narrows the earlier candidate dispositions:

- The full-row toggle donor's central behavior is already covered by current-base test `renders exactly five full-width, single-specimen rows in each value-toggle module`; the current catalog also declares separate Word Toggle and Vertical Word Toggle families. Do not port the old branch wholesale. Retain its 10-commit history as provenance and port only a demonstrably missing assertion.
- The Vault donor's migration goal is already represented in the current base: `CreatorVaultOS.tsx` imports canonical Studio Controls and `CreatorVaultOS.studioControlsMigration.test.ts` exists. No whole-branch port is justified; compare only missing safety assertions.
- The current base already has canonical `StudioResourceSplitButton` and `StudioPanelAccordion`; `ResourceLibrary.tsx` imports the split button. The calendar donor's older inline implementation should not replace these modules. `MiniCalendarWidget.tsx` is byte-identical across the calendar donor and current base; the donor's `ProjectPlannerCalendar.tsx` snapshot is older and differs from the current implementation.
- The calendar donor includes explicit black TextBox/textarea focus/text/stroke changes. Exclude those. The current base itself still has black field styles, which is a separate user-contract violation to fix through the P1 palette/field-state workstream, not a reason to adopt another black-style donor.
- The 53-commit recovery donor overlaps current base's split-input, token, CSS and catalog architecture. Treat it as historical source for tests/lineage; require file-by-file evidence before any selective port.

This is source-level equivalence inspection, not a runtime or visual certification pass.


## Additional lineage deduplication — 2026-12-09

A targeted comparison identified `studio/confirmed-value-toggle-five-tier-modules-2026-11-15` as a mixed integration-line ancestor of the Beta readiness source, not an independent Studio-only donor:

- Against recovery base `00570fcb5689ba9323de5d8ee8055fbb1753e170`: 114 commits ahead / 807 behind, 48 changed-path records.
- Compared with Beta source head `9447dcec06900940f2721c18f13c8c810868440d`: the Studio-named branch is an ancestor; the Beta source is exactly 7 commits ahead / 0 behind it.
- Those 7 additional commits change only `docs/programs/INTEGRATED_APPLICATION.md`, `docs/references/VIEWTUBE_BETA_LAUNCH_READINESS_MASTER_RESOURCE.md`, and `docs/registry.json`.

**Disposition:** treat the 114-commit history as shared lineage already inventoried in the Beta feature matrix. Do not count it as a second independent set of Studio features, and do not route its Account/Billing or Brain work into Studio Controls merely because the branch name begins with `studio/`. Studio-owned UI patches remain Studio candidates; Account/Billing and Brain features retain their existing owners. This is a provenance/deduplication finding, not authorization to merge or port code.


## Targeted branch checks beyond the initial 12 — 2026-12-09

Four additional high-signal candidates were compared against recovery base `00570fcb5689ba9323de5d8ee8055fbb1753e170` and their final CSS or commit histories inspected:

| Candidate | Ahead / behind | Changed paths | Evidence and disposition |
|---|---:|---:|---|
| `fix/studio-input-defaults-primary-strokes-2026-10-14` | 11 / 8,021 | 4 | Final `studio-control-system.css` contains multiple literal black borders, black text and black text fill. **REWORK / HISTORICAL** — do not port the final stylesheet as-is; only inspect isolated geometry/default assertions if they solve a still-open requirement. |
| `codex/studio-controls-regression-recovery` | 8 / 3,211 | 21 | History includes black-stroke commits and a later primary-inline-stroke restoration; final CSS still contains literal black text/borders. **HISTORICAL / SELECTIVE REVIEW** — useful provenance for prior regressions, not a clean source snapshot. |
| `fix/studio-controls-typecheck-and-followup-2026-10-15` | 9 / 7,566 | 7 | Mixed Studio typography/metadata changes plus unrelated publication transaction, schedule, and mobile slip-control changes. Final CSS retains black text/borders. **MIXED DONOR / REWORK** — separate Studio-owned patches from Publishing/Calendar work; no wholesale port. |
| `fix/studio-controls-visual-audit-2026-10-15` | 1 / 7,728 | 1 | Its final shared control stylesheet retains black text and border rules. **SUPERSEDED / REWORK** — no clean current-base delta demonstrated. |

Additional branch-family deduplication:
- `fix/studio-bar-toggle-tooltip-anchor-75-10-31` is 0 / 309 (no unique commits).
- `fix/studio-value-toggle-modules-tooltips-10-31` is 0 / 317 (no unique commits).
- `fix/studio-confirmed-catalog-six-family-audit-20261030` is 0 / 1,496 (no unique commits).
- `fix/studio-controls-library-ci-followup` is 0 / 4,186 (no unique commits).
- These are historical ancestors of the current base, not missing donors. The current failing bar-toggle and confirmed-catalog checks therefore need current-base repair work, not branch resurrection.

The comparisons are commit-graph and source-text checks only. They do not certify runtime behavior or screenshots. Keep each capability with its existing owner and do not create a cross-domain framework for these branch families.
