# ViewTube Studio Controls — Complete System Audit & Optimization Report

**Repository:** `Viewtubeconor/viewtube` (default branch)
**Audit date:** 2026-12-13
**Scope:** `src/components/studio-hub`, `src/studio-ui`, `src/styles`, `docs/ui/studio-work`, `docs/plans/studio-hub-tool-prompts`, `docs/plugins/viewtube-studio-design`, `docs/domains/studio-controls`, `.claude/skills/viewtube-studio-design`, `.codex/skills/viewtube-studio-design`, `tasks/`, `scripts/audit` (studio-related), plus the referenced governance docs.
**Purpose:** Complete structural, CSS, component, token, catalog, tooling, documentation, and skills audit with a concrete consolidation and optimization plan.

---

## 1. Executive summary

The Studio Controls system is **large, heavily governed, and functionally mature**, but it has accumulated structural debt in five predictable places: an order-dependent CSS cascade layered with hundreds of `!important` overrides, oversized single-file implementations, multiple parallel catalog tracks with manually synchronized metadata, fragmented audit/test tooling, and documentation sprawl across many overlapping locations.

The important conclusion is that **most of this is not a failure of design intent** — it is the natural residue of a fast, evidence-driven system where each fix landed as a new correction layer on top of the last. The prior in-repo audit (STUDIO-55) already reached the same high-level diagnosis and explicitly recommends consolidating **data ownership and validation first**, then splitting oversized files along stable family boundaries. This report confirms those findings against the current default branch, quantifies them, and turns them into a sequenced, low-risk plan.

### Headline numbers (measured on this branch)

| Metric | Value | Signal |
|---|---:|---|
| `!important` declarations across `src/styles` | **1,420** | Cascade is being forced, not resolved |
| `!important` in `studio-hub-primitive-catalogs.css` | **675** | Catalog CSS is fighting the system |
| `!important` in `studio-control-system.css` | **300** | The "core" stylesheet itself overrides |
| Duplicate selector blocks inside `studio-control-system.css` | **111** (of 1,019) | Same selectors declared twice in one file |
| CSS `@import` statements in `studio-control-entry.css` | **27** | Strictly ordered, fragile cascade |
| `StudioControls.tsx` | **3,605 lines**, ~129 exports | Monolith implementation module |
| `StudioHubConfirmedPrimitiveCatalog.tsx` | **2,497 lines / 239 KB** | Monolith specimen catalog |
| Primitives `.tsx` files | **48**, no barrel `index` | Flat folder, single giant barrel instead |
| `src/studio-ui/index.ts` public export statements | **66** lines, ~272 symbols | Barrel is the only entry surface |
| Studio-related audit scripts | **39 of 68** in `scripts/audit` | Tooling fragmentation |
| Markdown docs mentioning "studio" | **~407** | Documentation sprawl |
| Audit package in `docs/studio/audit` | **20 files** | Overlapping audit artifacts |

### Overall verdict

| Area | Grade | One-line status |
|---|---|---|
| Token / values pipeline | **A−** | Canonical, generated, CI-guarded — the strongest layer |
| Primitive behavior / contracts | **B** | Sound contracts; trapped in monolith file(s) |
| CSS architecture | **D+** | Works, but override-driven and order-fragile |
| Catalog architecture | **C** | Real duplication risk; tracks need lifecycle metadata |
| Public API surface | **B−** | Complete, but flat and hard to navigate |
| Testing / audit tooling | **C+** | Broad coverage, fragmented and slow to run |
| Documentation | **C** | Authoritative but sprawling and redundant |
| Skills / agent instructions | **B−** | Good hierarchy, duplicated trees |

---

## 2. System map — how the layers actually stack

```
Sovereign order (from docs/ui/studio-work/README.md)
  1. User's explicit current instruction
  2. STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md   (ownership/precedence)
  3. tokens.ts  ->  studio-control-vars.generated.css    (canonical values)
  4. src/studio-ui/primitives/  +  src/studio-ui/index.ts (implementations + public API)
  5. src/styles/studio-control-*.css                      (production cascade)
  6. STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md
  7. STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md      (family contracts)
  8. docs/ui/studio-work/  (ledger, ideas, receipts — state & evidence, not rules)
  9. Evidence only: library.html, donors, screenshots, transcripts
```

Physical layers and their weight:

| Layer | Location | Size | Role |
|---|---|---|---|
| Tokens | `src/studio-ui/tokens.ts` (346 lines) → `src/styles/studio-control-vars.generated.css` (145 lines) | small, canonical | Single source of truth for size tiers, fills, focus, motion |
| Primitives | `src/studio-ui/primitives/` (48 `.tsx`) | ~7k lines incl. `StudioControls.tsx` 3,605 | Control implementations + contracts |
| Public API | `src/studio-ui/index.ts` | 239 lines | The entire export surface |
| Compositions | `src/studio-ui/compositions/`, `layouts/`, `states/` | small | Higher-order assembly |
| Catalog/specimens | `src/components/studio-hub/` (37 files) | ~12k lines, 828 KB | Rendered evidence of primitives |
| Production CSS | `src/styles/` (71 files) | 22,669 lines, 1.2 MB | The cascade |
| Docs | `docs/**` studio-related | ~407 files | Authority + evidence + audit |
| Skills | `.claude/skills/`, `.codex/skills/`, `docs/plugins/.../skills` (20) | — | Agent procedure |
| Tooling | `scripts/audit` (39 studio) | — | Verification |
| Task ledger | `docs/ui/studio-work/` + `tasks/` | — | State & planning |

### Token size-tier model (canonical, keep this)

Five explicit tiers drive geometry everywhere — a genuinely good foundation:

| Tier | Height | Stroke | Radius | Font | Text stroke | Focus outline |
|---|---:|---:|---:|---:|---:|---:|
| supreme | 60 | 3 | 6 | 52 | 1 | 1.95 |
| standard | 44 | 3 | 6 | 38 | 1 | 1.95 |
| compact | 28 | 2 | 4 | 24 | 0.5 | 1.3 |
| mini | 20 | 1.5 | 3 | 17.5 | 0.4 | 0.975 |
| micro | 12 | 1 | 2 | 10 | 0.4 | 0.65 |

Fill model is consistent: default fill `primary 50%`, focus fill `primary 15%`, focus text/stroke `#000000`, focus outline `secondary` at 65% of border width. This consistency is the system's spine and should remain the invariant everything else conforms to.

---

## 3. What is already working (protect these)

1. **The token pipeline is exemplary.** `tokens.ts` is the canonical source, `studio-control-vars.generated.css` is generated by `scripts/emit-studio-control-vars.mjs`, and `test:studio-controls` runs `npm run studio:tokens && git diff --exit-code` to **fail CI if generated output drifts**. This is exactly the discipline the rest of the system should copy.
2. **Explicit, documented size tiers and width policy.** `STUDIO_CONTROL_SIZE_BASE`, `STUDIO_CONTROL_SIZE_CONTRACT`, `STUDIO_WIDTH_POLICY`, and `STUDIO_CONTROL_EXCEPTIONS` codify defaults and named exceptions rather than leaving them implicit.
3. **A real governance chain.** There is a documented sovereign order, a domain authority (`docs/domains/STUDIO_CONTROLS.md`), a work protocol with pre-work receipts, and a validator (`npm run audit:studio-work`). Most codebases have none of this.
4. **Catalog specimens import the real primitive.** The rule that a specimen is evidence, not a second implementation, is stated and largely followed — this is what makes the catalog trustworthy.
5. **Broad automated coverage.** Dozens of contract/CSS/visual-regression scripts plus Vitest suites exercise geometry, focus, split fields, dropdowns, counters, and catalog coverage.
6. **Generated-file discipline** (never hand-edit generated output) is explicitly enforced.

The rest of this report is about removing friction without breaking these.

---

## 4. Findings

Severity: **P0** = structural risk / blocks clean work; **P1** = high drag or correctness risk; **P2** = quality / ergonomics.

### A. CSS architecture — the largest single problem area

**AUD-01 (P0) — The cascade is override-driven, not ownership-driven.**
`src/styles/studio-control-entry.css` issues **27 ordered `@import`s**. Its own comments narrate a history of corrections: "Shared contract and legacy family rules… scoped family sheets below refine final anatomy," then distillation overrides, recovery overrides, numbered interaction corrections, requested refinements, and finally "last field layer" patches. Later sheets exist to beat earlier ones. That is the definition of a cascade that has lost single ownership.

**AUD-02 (P0) — `!important` is being used as a cascade strategy.**
Measured totals: **1,420** `!important` across `src/styles`, plus **675** in `src/components/studio-hub/studio-hub-primitive-catalogs.css`. Concentration:
- `studio-control-system.css` — 300
- `studio-hub-primitive-catalogs.css` — 675
- `studio-control-recovery-overrides.css` — 121
- `studio-control-corrections-10-31.css` — 79
- `perf.css` — 71
Each `!important` is a place where the author could not win by specificity or order. They are symptoms pointing at an ownership conflict, not solutions.

**AUD-03 (P0) — Duplicate selectors inside a single "system" stylesheet.**
`studio-control-system.css` (6,963 lines) contains **111 selectors declared more than once** out of 1,019 blocks — e.g. `.vt-studio-44-word-toggle`, `.vt-studio-closeable-badge`, `.vt-studio-brain-status-badge__core`. This means even the core file overrides itself, so "which rule wins" depends on position within the file rather than on intent.

**AUD-04 (P1) — Redundant duplicate CSS import path.**
`src/studio-ui/index.ts` imports `../styles/studio-control-corrections-10-31.css` **and** `studio-control-entry.css` also imports the same file. The bundler may dedupe, but the barrel import is redundant and makes load order ambiguous. (This matches the in-repo CSS audit's "confirmed duplicate import path to investigate.")

**AUD-05 (P1) — Correction-sheet accumulation without retirement.**
Five dedicated override/correction sheets coexist: `studio-control-corrections-10-31.css`, `studio-control-distill-overrides.css`, `studio-control-recovery-overrides.css`, `studio-control-requested-refinements-2026-12-09.css`, `studio-field-parity.css`. Nothing retires a correction after the underlying family sheet is fixed, so corrections compound.

**AUD-06 (P2) — Catalog CSS is a second, heavier styling universe.**
`studio-hub-primitive-catalogs.css` (3,502 lines, 675 `!important`) plus `studio-hub-primitive-migration-catalog.css` (445 lines) re-style primitives inside the library. Specimen styling drifting this far from production styling weakens the catalog's value as evidence.

### B. Component / primitives TSX architecture

**AUD-07 (P0) — `StudioControls.tsx` is a 3,605-line monolith.**
It holds ~65 component definitions and ~129 export declarations — buttons, split geometry, text inputs, dropdowns, counters, sliders, badges, toggles, and shared types. Any change requires loading and reasoning about the whole file, review diffs are noisy, and ownership per family is invisible. The in-repo duplication register recommends the correct fix: extract stable families into focused files while keeping `StudioControls.tsx` as a **compatibility facade** so no public import breaks.

**AUD-08 (P1) — No primitives barrel; the folder is flat.**
48 `.tsx` files sit in `src/studio-ui/primitives/` with **no `index.ts`**. All public access funnels through the single 239-line `src/studio-ui/index.ts`. This means (a) internal imports reach deep paths, (b) the one barrel is a merge-conflict hotspot, and (c) there is no per-feature boundary.

**AUD-09 (P1) — Compatibility shims are undocumented as a class.**
`StudioDropdown.tsx`, `StudioSimpleDropdown.tsx`, `StudioSplitTextInput.tsx`, and `StudioIconRailTextInput.tsx` are re-export facades into `StudioControls.tsx`. They are legitimate (not duplicate implementations) but scattered and only explained in prose in an audit doc — not marked in code with consistent deprecation headers.

**AUD-10 (P2) — Naming inconsistency.**
Mixed casing on exports and files: `Studiotoggle`, `Studioswitch`, `Studioarea` (lowercase trailing words) sit beside `StudioSwitch`, `StudioValueToggles`. This causes search confusion and inconsistent auto-imports.

### C. Catalog architecture and duplication

**AUD-11 (P1) — Three catalog tracks are real, but under-labeled.**
`ToolboxUIReferenceLibrary.tsx` mounts four catalogs across three tracks: Hardcoded (`StudioHubCompletePrimitiveCatalog`, frozen), Primitive/Migration (`StudioHubPrimitiveMigrationCatalog` + `StudioHubProductionButtonCatalog`), and Confirmed (`StudioHubConfirmedPrimitiveCatalog`). They are **not** interchangeable duplicates — but nothing in code marks lifecycle status (`frozen` / `migration` / `confirmed` / `retired`), so every newcomer must rediscover this.

**AUD-12 (P1) — Confirmed catalog is a 2,497-line / 239 KB monolith.**
It owns imports, Direct Representatives, state, family specimens, provenance, and composition modules. The in-repo register's recommendation is right: split into per-family specimen components (`ConfirmedTextFieldsFamily`, `ConfirmedChoiceTogglesFamily`, etc.) and keep the catalog as an orchestrator that maps canonical family order to family components — **without creating a new catalog or duplicating the taxonomy**.

**AUD-13 (P2) — Manually synchronized metadata.**
Taxonomy (`confirmedCatalogTaxonomy.ts`), catalog JSX, and coverage tests each encode the family list. They drift (the audit already found a public type union carrying 7 legacy labels against 16 active families). The fix is a **typed catalog manifest** that JSX and tests both consume.

### D. Tokens & values — mostly healthy, one structural note

**AUD-14 (P2) — Size contract duplication by design needs a guard.**
`STUDIO_CONTROL_SIZE_CONTRACT` re-spreads `STUDIO_CONTROL_SIZE_BASE` and re-lists per-tier font sizes. This is fine, but hand-maintained parallel lists invite drift. Add a test asserting derived values equal their base source (a "no hand-copied number" check).

**AUD-15 (P2) — Cross-package token dependency.**
`src/studio-ui/tokens.ts` imports `SUBTOOLBOX_TOKENS` and `TOOLBOX_LEVEL_DNA` from `../components/subtoolbox/tokens`. Core design tokens depending on a feature folder inverts the dependency direction. Long-term, toolbox/subtoolbox level DNA should live in a shared token module that both consume.

### E. Public API surface

**AUD-16 (P1) — One giant flat barrel.**
`src/studio-ui/index.ts` re-exports ~272 symbols in 66 lines with no grouping by domain. It is the single entry point, the single conflict point, and impossible to skim. It needs structure (grouped re-exports or per-domain barrels composed into the root), while preserving the exact public names.

**AUD-17 (P2) — Type/implementation co-location is inconsistent.**
Some types come from `./primitives/StudioControls`, others from their own module. Grouping types with their implementations and re-exporting consistently will simplify the barrel.

### F. Testing & audit tooling

**AUD-18 (P0) — The test entrypoint is an unmaintainable chain.**
`test:studio-controls` in `package.json` chains roughly 40 commands with `&&`. One failure anywhere aborts a multi-minute run with hard-to-parse output; it is impossible to run "just the split-field tests." This is the highest-friction developer-experience item in the repo.

**AUD-19 (P1) — Audit scripts are fragmented (39 studio scripts of 68).**
Many are near-duplicates of one another (multiple CSS parse, contract, and catalog checks). The duplication register already recommends they "share one evidence engine." Consolidate into a small set of parameterized runners with a single report format.

**AUD-20 (P2) — Evidence generation is not first-class.**
The AST/PostCSS registry is a strong foundation but, per its own findings, is not a complete visual-export/consumer graph (it filters on the `Studio` prefix, misses namespace imports and `export *`, and does not compute specificity or cascade order). Treat it as a report generator, not yet a source of truth, and extend deliberately.

### G. Documentation

**AUD-21 (P0) — Severe documentation sprawl.**
~407 Markdown files mention "studio." Authority is split across `docs/domains`, `docs/ui`, `docs/studio/audit` (20 files), `docs/studio-controls`, `docs/plans`, `docs/brain`, `docs/audits`, plus receipts. Many restate the same findings. The work README correctly declares a sovereign order, but the physical layout does not reflect it — readers cannot tell which of several near-identical audit docs is current.

**AUD-22 (P1) — The 20-file audit set overlaps heavily.**
`STUDIO_CONTROLS_COMPREHENSIVE_AUDIT`, `..._INITIAL_SOURCE_FINDINGS`, `PHASE_1_SOURCE_FINDINGS`, `PHASE_2_EXPORT_CATALOG_CSS_EDGE_MATRIX`, `INITIAL_ARCHITECTURE_AND_SOURCE_OF_TRUTH_FINDINGS`, and `SYSTEM_STRUCTURE_AND_DEPENDENCY_MAP` all describe overlapping architecture. This is exactly the fragmentation the docs are supposed to prevent. Consolidate into: one architecture doc, one findings register, one matrices doc, one decision log.

**AUD-23 (P2) — Status metadata is inconsistent.**
Audit docs carry "Status: initial… pending" lines that go stale. Adopt a single front-matter schema (`status`, `owner`, `last_verified`, `supersedes`) so staleness is machine-detectable.

### H. Skills & agent instructions

**AUD-24 (P1) — Skill trees are duplicated across three locations.**
`.claude/skills/viewtube-studio-design/` (canonical), `.codex/skills/viewtube-studio-design/` (16-line pointer — good), and `docs/plugins/viewtube-studio-design/skills/` (**20 skills**). The 20-skill plugin set overlaps conceptually with the single canonical skill and with `docs/ui` authority docs. Decide one home and make the others thin pointers, or the "which skill wins" problem recurs.

**AUD-25 (P2) — The canonical skill points at docs by name, not by verified path.**
`SKILL.md` already warns that "links are starting points, not proof." Codify this: have the audit validator check that every path the skill names exists on the branch.

### I. Repository hygiene & structure

**AUD-26 (P1) — Root-level patch and artifact clutter.**
The repo root contains a dozen `000N-*.patch` files, a 2 MB `Studio Primitive Library.html`, `Recovery.md/yaml`, `Prompt DesignGemini.pdf`, and `ChangeTree`. These are evidence/recovery artifacts living at the top level, which obscures the real project structure and bloats clones.

**AUD-27 (P2) — Two parallel "task" systems.**
`tasks/` (29 entries, ~25k lines) and `docs/ui/studio-work/tasks.json` (STUDIO-nn ledger) coexist with `docs/recovery/task-index`. The work README says workbook IDs are not canonical Task Index IDs — correct — but having three task locations without a single index page is a navigation tax.

---

## 5. Consolidation & optimization plan

Sequenced to be safe: **strengthen the foundation and data ownership first, split files second, simplify CSS third, and only then retire anything.** Every phase preserves public exports and rendered behavior, and ends with verification.

### Phase 0 — Freeze the baseline (1 pass)
- Record current green/red CI state and browser screenshots of the Confirmed catalog at desktop + mobile.
- Add a `docs/studio/audit/README.md` **index** that lists every audit doc, its status, and whether it is authoritative or superseded. This alone fixes the "which doc is current" problem (AUD-21/22).
- Add front-matter schema and a validator check (AUD-23).

### Phase 1 — Consolidate data ownership (highest leverage, low risk)
1. Introduce a **typed catalog manifest** (single source for family ID, title, display order, lifecycle track, specimen IDs). Have `confirmedCatalogTaxonomy.ts`, the catalog orchestrator, and coverage tests all read it. (AUD-13, and fixes the 16-vs-7 type drift.)
2. Add lifecycle status to each catalog track (`frozen` / `migration` / `confirmed`) as an explicit typed field and a code comment banner. (AUD-11)
3. Add a token-parity test that derived contract values equal their `SIZE_BASE` source. (AUD-14)
4. Consolidate the 39 studio audit scripts into ~6 parameterized runners sharing one report schema/format. (AUD-19)

### Phase 2 — Restructure the API and split monoliths (mechanical, guarded)
1. Give `src/studio-ui/primitives/` an `index.ts` barrel; make `src/studio-ui/index.ts` a thin composer of grouped re-exports (buttons, inputs, toggles, dropdowns, counters, badges, modules, overlays). Keep every existing public name. (AUD-08, AUD-16)
2. Extract `StudioControls.tsx` by stable family into focused files; leave it as a re-export facade. Move nothing that changes CSS import order. (AUD-07)
3. Extract the Confirmed catalog's family galleries into per-family specimen components; catalog becomes orchestrator. (AUD-12)
4. Normalize deprecated shims with a standard `/** @deprecated see X */` header so the facade class is self-documenting. (AUD-09)
5. Standardize casing aliases; keep old names as deprecated aliases, add canonical names. (AUD-10)

### Phase 3 — Tame the CSS cascade (highest care, evidence-gated)
1. **Introduce CSS cascade layers** (`@layer reset, tokens, base, family, corrections`). This replaces order-by-import with order-by-intent and is the single highest-value CSS change. Load generated token vars into `tokens`, system/core into `base`, family sheets into `family`, corrections into `corrections`. (AUD-01)
2. Remove the redundant corrections import from `index.ts`, keeping only the entry chain. (AUD-04)
3. For each `!important`, produce a one-line "why it exists" note via the PostCSS report; fix the top offenders by transferring ownership to the correct layer, then delete the `!important`. Target: cut `studio-control-system.css` `!important` from 300 toward near-zero. (AUD-02)
4. De-duplicate the 111 same-file selector repeats in `studio-control-system.css` — merge identical blocks, resolve conflicting ones to one owner. (AUD-03)
5. Retire correction sheets oldest-first (`corrections-10-31` → `distill-overrides` → `recovery-overrides`) as their fixes migrate into family ownership; delete only with computed-style/browser evidence. (AUD-05)
6. Pull catalog styling back toward production primitives so the specimen CSS can shrink; cap catalog `!important`. (AUD-06)

### Phase 4 — Documentation & skills consolidation
1. Collapse the 20-file audit set into **four** living documents: Architecture, Findings Register, Matrices (export/catalog/CSS), Decision Log. Archive the rest under `docs/studio/audit/_archive/`. (AUD-22)
2. Create a single `docs/studio/README.md` map: authority docs vs evidence vs audit vs work ledger, each with one canonical path.
3. Resolve the skill duplication: keep `.claude/skills/viewtube-studio-design` canonical, make `docs/plugins/.../skills` either consolidated sub-skills or thin pointers; keep `.codex` as a pointer. (AUD-24)
4. Add a doc-link validator so named paths in skills/docs must exist. (AUD-25)

### Phase 5 — Tooling & repo hygiene
1. Replace the 40-command `test:studio-controls` chain with a small runner: `test:studio-controls` (all), `test:studio-controls -- css|split|fields|catalog|tokens` (subsets), parallel-safe and with a summary. (AUD-18)
2. Move root patch files, `Recovery.*`, sample PDFs, and the 2 MB library HTML into `archive/` (already a folder) or `docs/studio/component-library/`. (AUD-26)
3. Add one top-level `docs/TASKS_INDEX.md` pointing at the three task systems with their distinct roles. (AUD-27)
4. Long-term: move toolbox/subtoolbox level DNA into a shared token module that both `tokens.ts` and the feature folders import. (AUD-15)

---

## 6. Target-state architecture

### Directory shape (proposed)

```
src/studio-ui/
  tokens/                 # tokens.ts split by concern, re-exported
  primitives/
    index.ts              # barrel
    buttons/  inputs/  toggles/  dropdowns/
    counters/ badges/  sliders/  overlays/  modules/
    StudioControls.tsx    # thin compatibility facade only
  compositions/
  layouts/
  states/
  index.ts                # grouped re-exports composing the domain barrels
src/styles/
  studio/
    entry.css             # @layer declarations + imports only
    tokens/  base/  family/  corrections/
src/components/studio-hub/
  catalog/
    manifest.ts           # typed source of truth
    ConfirmedCatalog.tsx  # orchestrator
    families/             # ConfirmedTextFieldsFamily, ...
    tracks/               # hardcoded / migration / confirmed renderers
docs/studio/
  README.md               # the map
  architecture.md
  findings-register.md
  matrices/
  decisions/
  work/                   # ledger, ideas, receipts
  audit/_archive/
```

### CSS layering model

```css
@layer studio.reset, studio.tokens, studio.base, studio.family, studio.corrections;

@layer studio.tokens { /* studio-control-vars.generated.css */ }
@layer studio.base   { /* system + core + shared focus */ }
@layer studio.family { /* split, fields, dropdowns, counters, modules ... */ }
@layer studio.corrections { /* shrinking, time-boxed, each with a removal TODO */ }
```

Rules: family sheets may not use `!important` against other family sheets; corrections are time-boxed with a linked removal task; no stylesheet is imported by both the barrel and the entry.

### Catalog contract

- One typed `manifest` is the only place family order, titles, lifecycle, and specimen IDs are declared.
- Orchestrator maps manifest order → family components.
- Coverage tests read the manifest, not hand-lists.
- Each track carries an explicit `lifecycle` field.

---

## 7. Metrics, guardrails & definition of done

Track these after each phase; they turn "cleanup" into measurable progress.

| Metric | Now | Target |
|---|---:|---:|
| `!important` in `src/styles` | 1,420 | < 200 |
| `!important` in `studio-control-system.css` | 300 | < 20 |
| Duplicate selectors in `studio-control-system.css` | 111 | 0 |
| Ordered `@import`s in entry | 27 | ≤ 10 (layered) |
| Largest TSX file | 3,605 | < 800 |
| Largest catalog file | 2,497 | < 600 (orchestrator) |
| Studio audit scripts | 39 | ≤ 8 runners |
| Audit docs | 20 | 4 living + archive |
| `test:studio-controls` chain commands | ~40 | runner with subsets |

**Guardrails (add as CI checks):**
- No new `!important` outside `corrections` layer without an inline justification + task link.
- No selector defined twice in one stylesheet.
- Token derived values must equal base source.
- Every catalog family in the manifest must have a mounted specimen.
- Docs/skills named paths must exist.

**Definition of done per change:** public exports unchanged, rendered behavior verified by before/after screenshots at desktop + mobile, focused tests green, generated CSS unchanged unless tokens changed, and a closed work receipt.

---

## 8. Risks & sequencing notes

- **Do not bulk-delete CSS.** The in-repo audit is explicit: a repeated declaration is a *candidate*, not a verdict. Every removal needs computed-style or browser evidence. This is why cascade layers (Phase 3.1) come before deletions.
- **Do file moves before CSS surgery.** Splitting TSX is a rename exercise with low behavioral risk; it de-risks later review. Do it while the cascade is untouched.
- **The manifest is the keystone.** Catalog, taxonomy, and coverage tests all drift today; unifying them first makes later catalog splitting safe.
- **CI reality.** The prior audit repeatedly notes current-head CI and browser verification were outstanding. Any phase should begin by establishing a fresh green baseline on the branch you actually work on.
- **Two-branch divergence.** Prior notes show the audit branch heavily diverged from base (100+ commits each way). Land consolidation in small PRs against the current default branch rather than reviving a stale branch.

---

## 9. Verification still required (honesty notes)

This audit is **static source and metric analysis** of the default branch. It did **not** run the app, execute the test suite, capture browser screenshots, or compute runtime CSS cascade. Specific items that need live confirmation before any destructive change:
- Actual computed cascade winners for the 111 duplicate selectors (static count only).
- Whether the duplicate corrections import changes runtime output (bundler may dedupe).
- Real minimal `!important` set after ownership fixes.
- Browser parity of Confirmed catalog across size tiers and breakpoints.

Everything above is directional and evidence-anchored, but Phase 3 in particular must be executed with live computed-style verification.

---

## 10. Appendix — inventory snapshot

**Largest CSS files**
| File | Lines |
|---|---:|
| `studio-control-system.css` | 6,963 |
| `subtoolbox-system.css` | 4,721 |
| `studio-hub-primitive-catalogs.css` | 3,502 |
| `toolbox-system.css` | 764 |
| `studio-control-requested-refinements-2026-12-09.css` | 600 |
| `studio-control-value-toggles.css` | 590 |
| `studio-confirmed-catalog-modules.css` | 566 |
| `studio-control-recovery-overrides.css` | 460 |

**Largest TSX files**
| File | Lines |
|---|---:|
| `StudioControls.tsx` | 3,605 |
| `StudioHubConfirmedPrimitiveCatalog.tsx` | 2,497 |
| `StudioHubPrimitiveMigrationCatalog.tsx` | 1,318 |
| `StudioControls.test.tsx` | 1,792 |
| `StudioHubConfirmedPrimitiveCatalog.test.tsx` | 1,352 |
| `StudioSplitAccordion.tsx` | 454 |
| `StudioValueToggles.tsx` | 451 |

**Canonical authority docs (verified present)**
- `docs/domains/STUDIO_CONTROLS.md` — 162 lines (bounded owner)
- `docs/ui/STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md` — 345 lines
- `docs/ui/STUDIO_CONTROLS_AUTHORING_GUIDE.md` — 73 lines
- `docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md` — 386 lines
- `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md` — 794 lines
- `docs/ui/studio-work/README.md` + `AGENT_PROMPT.md` + `tasks.json` — work protocol

**Key measured sources:** `src/studio-ui/tokens.ts`, `src/studio-ui/index.ts`, `src/studio-ui/primitives/StudioControls.tsx`, `src/styles/studio-control-entry.css`, `src/styles/studio-control-system.css`, `src/components/studio-hub/*Catalog*.tsx`, `src/components/ToolboxUIReferenceLibrary.tsx`, `package.json`, `docs/studio/audit/*` (20 files), `docs/ui/studio-work/README.md`.

---

*Report compiled from direct inspection of the repository default branch. Prior in-repo findings (STUDIO-55 audit, Duplication & Consolidation Register, CSS Cascade audit) are corroborated and extended, not replaced.*
