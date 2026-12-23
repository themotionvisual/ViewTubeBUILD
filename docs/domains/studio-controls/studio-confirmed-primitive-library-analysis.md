# Confirmed Primitive Library — Direct Representatives vs Component Modules

**Repository:** `viewtubeconor/viewtube`  
**Branch:** `fix/studio-controls-regression-recovery-2026-10-31` at `fcc0d90`  
**Scope:** `StudioHubConfirmedPrimitiveCatalog.tsx`, `confirmedCatalogTaxonomy.ts`, the `src/studio-ui` barrel, and the Studio Controls audit corpus  
**Evidence boundary:** static source inspection only. No `node_modules`, so no typecheck, Vitest, build, or browser/computed-style run. Measured numbers quoted from audit receipts are documents, not re-verified here.

---

## 1. What "direct primitives section" means

Two different definitions are in circulation, and the ambiguity matters:

| Definition | Source | What it covers |
|---|---|---|
| The whole Confirmed Primitive Catalog is the "direct primitives section" | `docs/studio/studio-controls-uncatalogued-designs-2026-12-11.md:8` | Every family and representative in the CPL |
| The specific `Direct Imported Primitive Representatives · Standard` family | `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx:524` | One standard-size row per primitive, before the detailed family galleries |

This report uses the second, narrower definition for coverage counts and says "catalog-wide" when referring to the first. Most older audit findings become much less alarming once the distinction is applied, because a design can be absent from the standard representative strip while still having a full family gallery.

---

## 2. Executive answer

### Direct section coverage is complete

Every one of the **101 public `Studio*` value exports** from `src/studio-ui/index.ts` has a `data-vt-library-component` marker inside the Direct Representatives family (lines 524–728). There are **zero** public Studio primitives missing from the direct section.

The direct section contains **105 unique marker names** across **274 total marker occurrences** in the catalog. The four marker names present in the catalog but not in the direct section are child-state or variant identities, not standalone primitives:

- `StudioDropdown-disabled`
- `StudioChevronDropdownFamily`
- `StudioCollapsingSplitModule-compact`
- `StudioChatComposerDock-toolbar`

So the answer to "which designs are in the Studio Control System but aren't imported into the direct primitives section" is: **none of the public primitive exports**. This supersedes the direct-import reading of the December 11 uncatalogued-designs audit.

### Dedicated module coverage is not complete

Three public designs have **no CPL family module at all**; their only catalog appearance is the direct row:

| Design | Direct evidence | Other CPL occurrence | Status |
|---|---|---|---|
| `StudioNumberInput` | catalog:541 | None in the CPL; only `StudioHubPrimitiveMigrationCatalog.tsx:677` outside it | No module |
| `StudioTwoLineInterModule` | catalog:651 | None; `InterModule · Standard` at catalog:2211 covers only the base intermodule | No module |
| `StudioBrainStatusIndicator` | catalog:601 | None; the status family at catalog:2357 covers `StudioLedBadgeTab` and `StudioBrainStatusBadge` | No module |

Two more designs have a family module, but that module renders a separate catalog specimen wrapper rather than the production primitive, so the primitive itself appears only in the direct row:

| Design | Family module | What the module renders |
|---|---|---|
| `StudioSplitAccordion` | `Split Accordion · Train Motion`, catalog:2190 | `<StudioSplitAccordionCatalogSpecimens />` at catalog:2208 |
| `StudioMultiSectionModule` | `Multi Section Module`, catalog:2247 | `<StudioMultiSectionModuleCatalogSpecimen />` at catalog:2270 |

Several other designs have **coverage inside a broader family but no module of their own**. That is a naming/granularity distinction, not an absence:

- `StudioSplitRightBadge` and `StudioDoubleSplitBadge` render inside the combined badge and split-button families at catalog:249–254 and 1153–1154.
- `StudioCalendarMediaRail` and `StudioCalendarThumbnailEventChip` render inside the calendar family at catalog:2390 onward.
- `StudioCheckbox` and `StudioXCheckbox` render through `ConfirmedChoiceVariantRows` inside the 44px choice family at catalog:1670; the helper imports both from `StudioControls.tsx` and maps them at `ConfirmedChoiceVariantRows.tsx:2` and `:14`.
- `StudioBrainStatusBadge` renders inside the LED/status family at catalog:2357, with the first status row at catalog:2369.
- `StudioLabeledDoubleSideToggle`, `StudioTagEditorBox`, and `StudioBarToggleTooltip` have standalone specimens mounted inside the direct section through `ConfirmedNewDesignSpecimens` at catalog:713, not a dedicated family.

### The December 11 gap list is partly stale

The uncatalogued-designs audit named six high-confidence "no module at all" designs. On this branch:

| Audit item | Current branch status |
|---|---|
| A1 Split-right badge | Rendered in combined badge/split families (catalog:249, 1153) — no longer absent |
| A2 Double-split badge | Rendered at catalog:251, 254, 1154 — no longer absent |
| A3 Two-line inter-module | Still only the direct row at catalog:651 — gap remains |
| A4 Number input | Still only the direct row at catalog:541 — gap remains |
| A5 Brain status indicator | Still only the direct row at catalog:601 — gap remains |
| A6 Brain status badge | Rendered in the status family at catalog:2357+, but has no module of its own |

Its medium-confidence variant gaps are also resolved in source: calendar media rail and thumbnail chips are in the calendar family, and checkbox/X-checkbox are in the choice family through the variant helper. The audit's title-only method missed combined modules; the inventory still lists only "Split-left Badge" even though the `combined: true` record and the title classifier cover right and double orientations (`confirmedCatalogTaxonomy.ts:60`, `:195`).

---

## 3. How the catalog is actually constructed

The catalog is **68 `<Family>` blocks** rendered as hand-authored JSX. The taxonomy holds **65 module-inventory records** (9 marked `combined`) and **103 required-export entries**, but it does not generate the UI.

`CATALOG_SOURCE_OF_TRUTH_ANALYSIS.md` states this directly: the taxonomy exports metadata and classification policy, while the TSX holds the rendered specimens; the catalog does not use the module inventory or required-export list to generate its specimen UI, and the arrays appear in the catalog mainly as re-exports. The analysis calls this a drift risk and says the two files are not a single executable source of truth.

The `Family` component attaches three identities to each module: `data-vt-confirmed-primitive`, `data-vt-library-component` (from the `primitive` prop), and `data-vt-primitive-title`. That is why marker-based coverage checks can pass while the underlying composition still differs.

The direct section describes its own contract at catalog:527:

> "Standard-size examples are the production components themselves; the catalog only supplies representative content and state."

It also says module and accordion geometry is documented in the dedicated families. That is the clearest in-code statement that the direct strip is intentionally a standard-size, production-import view, while family modules are the detailed variant galleries.

---

## 4. Audits and documents that specifically cover this ground

| Document | What it focuses on | Why it matters here |
|---|---|---|
| `docs/studio/studio-controls-uncatalogued-designs-2026-12-11.md` | Source-level map of exported designs vs catalog modules; A/B/C/D confidence tiers | The most direct prior gap list. Its A1/A2 and B7–B9 findings are stale on this branch; A3–A5 remain |
| `docs/domains/studio-controls/CPL_DIVERGENCE_AUDIT_2026-12-10.md` | Five hypotheses for why modules and representatives compute differently | States modules and representatives are separate hand-written JSX with independent props; override layers and catalog CSS may restyle per context |
| `docs/domains/studio-controls/CPL_PARITY_IMPLEMENTATION_PLAN.md` | Goal and phase gates for module/representative parity | Defines the classification vocabulary: props drift, wrapper CSS, override cascade, intended variant. Phase 2 is one specimen definition per primitive |
| `docs/domains/studio-controls/CPL_PARITY_PHASE2_IMPORT_FIRST_DESIGN.md` | Import-don't-rewrite design | States plainly that the Representatives block and each family module hand-write the same primitive markup separately, so props can drift |
| `docs/domains/studio-controls/CPL_PARITY_PHASE4_OVERRIDE_REMOVAL.md` | Retiring the requested-refinements override sheet | Documents the override cascade that makes the same control compute differently by context. PR A targets the CloseableBadge divergence |
| `docs/ui/studio-work/receipts/2026-12-10-cpl-parity-phase-0-2.md` | Measured browser probe and classification | The only measured module-vs-representative matrix. Also identifies the exact CloseableBadge CSS leak |
| `docs/studio/audit/CATALOG_SOURCE_OF_TRUTH_ANALYSIS.md` | Taxonomy vs TSX authority; TagEditorBox/BarToggleTooltip coverage | Confirms the inventory is metadata, not the rendering engine; records deferred decisions on moving standalone specimens into families |
| `docs/studio/audit/CATALOG_TRACKS_AND_STRANDED_SPECIMENS.md` | Three catalog tracks (Hardcoded, Primitive, Confirmed) | Open question 6 asks whether direct representatives and family modules should come from one manifest or remain separate presentations |
| `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md` | Library contracts, representative completeness, family organization | Line 698 requires a direct representative for every public Studio value export; line 639 calls the list a provenance ledger, not tier certification; line 711 requires variants inside one canonical family |
| `docs/studio/studio-control-50-design-audit-2026-12-11.md` | Broad 50-item design audit | Item 9 covers Confirmed catalog coverage; items 13–18 cover missing primitives |
| `docs/ui/studio-work/receipts/2026-12-08-STUDIO-37-cpl-missing-primitives.md` | Adding nine missing production primitives to the CPL | Shows the historical pattern: overlays were built before catalog rows existed, then added as a new family |
| `docs/domains/studio-controls/CPL_PARITY_DECISIONS.md` | Seven parity decisions | D6 records module-only export dispositions; D4/D7 affect what counts as a specimen vs a non-specimen export |
| `docs/ui/studio-work/tasks.json` (`STUDIO-07`) | "Why Confirmed Primitive Library representatives differ from individual modules; correct the narrowest owner" | Marked done, but the notes field is empty. The explanatory record lives in the parity documents above, not in the task |

The `STUDIO-07` entry is worth flagging: the task that literally asks why representatives differ was closed with no written rationale. Anyone searching for the answer will find a checked box, not an explanation. The substantive answer is spread across the CPL parity plan, Phase 2 design, divergence audit, and the Phase 0 receipt.

---

## 5. Why designs differ between modules and the direct section

### 5.1 Intentional presentation difference

The direct section is standard-size only and uses production components with representative content and state (catalog:527). Family modules exist to show size tiers, skins, states, orientations, and compositions. The source-of-truth document reinforces this: the representative list is a provenance ledger, not a guarantee that every tier or state is visually certified (`STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md:639`), and variants belong inside one canonical family rather than duplicate standalone sections (`:711`).

This explains the largest measured category. In the Phase 0 probe at 1280px, there were 111 representatives and 276 module specimens; 75 matched, 199 were module-only tiers, and 28 were representative-only tiers. The receipt classifies the 199 module-only rows as "additional variants, not automatic defects" and the 28 representative-only rows as coverage questions (`2026-12-10-cpl-parity-phase-0-2.md:70`, `:79`). A raw count difference between the two surfaces is therefore expected, not evidence of a bug.

### 5.2 Separate hand-written JSX with independent props

The Phase 2 design document states the structural cause: the Representatives block and each family module hand-write the same primitive markup separately, so props can drift (`CPL_PARITY_PHASE2_IMPORT_FIRST_DESIGN.md:6`). The divergence audit's first hypothesis says the same and cites PR #28 fixing prop drift as supporting evidence (`CPL_DIVERGENCE_AUDIT_2026-12-10.md`, hypotheses section).

This is the deepest reason the two surfaces can diverge: they are not two views of one definition. They are two independently authored compositions that happen to import the same primitives. The proposed fix is import-first: export one canonical specimen per family, have the representative import it, and fail a test if the props differ (`CPL_PARITY_PHASE2_IMPORT_FIRST_DESIGN.md`, approach and guard sections).

### 5.3 Catalog CSS leaks and override cascade

The only measured style divergence in the Phase 0 follow-up was `StudioCloseableBadge`, and source inspection traced it to catalog CSS, not primitive CSS. The broad selector

```css
.vt-confirmed-variant > span:not([data-vt-studio-control="true"])
```

at `src/components/studio-hub/studio-hub-primitive-catalogs.css:1861` applied label typography to span-based component roots. It changed the representative to 10px/weight 800 while the module remained 18px/weight 1000 (`2026-12-10-cpl-parity-phase-0-2.md:76`). A narrowed rule scoped to the first child now exists at `src/styles/studio-confirmed-catalog-modules.css:438`, matching the receipt's description of PR #51.

Both stylesheets are imported by the catalog (`StudioHubConfirmedPrimitiveCatalog.tsx:103–104`). Whether the broad rule still reaches a non-first-child primitive root cannot be settled without computed-style inspection, so treat this as a source-level risk pending browser verification, not a confirmed live defect.

The wider pattern is documented in the Phase 4 plan: `studio-control-requested-refinements-2026-12-09.css` declares itself the final layer and must stay imported last, so it wins over family, distill, and recovery sheets. That ordering dependency is described as the override cascade the phase exists to remove (`CPL_PARITY_PHASE4_OVERRIDE_REMOVAL.md`, scope section). The same control can therefore compute differently depending on which catalog context it sits in.

### 5.4 Composition context, not primitive drift

The probe initially flagged `StudioUploadFrame` as a divergence. Follow-up classified it as a context mismatch: the representative uses `vt-studio-publishing-card__upload`, whose border, radius, and outline are owned by `studio-publishing-card.css`. It is composition geometry, not primitive drift (`2026-12-10-cpl-parity-phase-0-2.md:75`).

This matters for interpretation: some module-vs-representative differences are legitimate because one side sits inside a larger composition with its own layout contract.

### 5.5 Manually synchronized metadata

The taxonomy's module inventory, required exports, and non-specimen register are maintained by hand alongside the authored JSX. The source-of-truth analysis warns that this creates drift risk and recommends a typed manifest that owns stable IDs, family membership, titles, required exports, and coverage disposition.

The counts already show drift: the December analysis documents 68 module records and 99 required exports on its audited branch, while this branch has 65 inventory records and 103 required-export entries. The analysis itself cautions that these counts are source-text inventory counts and should be rechecked with an AST-based extractor before being used as acceptance criteria.

### 5.6 Documented open decisions

Two decisions directly affect why the surfaces remain separate:

1. `CATALOG_SOURCE_OF_TRUTH_ANALYSIS.md` defers whether `StudioTagEditorBox` and `StudioBarToggleTooltip` should move from Direct Representatives into dedicated family galleries after variant coverage is complete.
2. `CATALOG_TRACKS_AND_STRANDED_SPECIMENS.md` open question 6 asks whether the confirmed catalog's direct representatives and detailed family modules should be generated from one manifest or remain separate presentations of the same source components.

Until those are decided, the duplicate-presentation architecture is deliberate, not accidental.

---

## 6. Contradictions and stale claims to reconcile

| Claim | Where | Current source reality |
|---|---|---|
| Split-right and double-split badges have no catalog module | Uncatalogued designs audit, A1/A2 | They render in combined badge and split-button families at catalog:249–254 and 1153–1154 |
| Calendar media rail and thumbnail chip are variant gaps | Uncatalogued designs audit, B7/B8 | Both render in the calendar family beginning at catalog:2390 |
| Checkbox and X-checkbox may only be represented through `StudioChoice` | Uncatalogued designs audit, B9 | `ConfirmedChoiceVariantRows` imports and renders `StudioCheckbox` and `StudioXCheckbox` directly (`ConfirmedChoiceVariantRows.tsx:2`, `:14`) |
| Inventory has only a split-left badge module | `confirmedCatalogTaxonomy.ts:60` | Title is split-left, but the record is `combined: true` and the classifier at `:195` includes right and double. Title-only auditing produces false gaps |
| 68 module records, 99 required exports | `CATALOG_SOURCE_OF_TRUTH_ANALYSIS.md` | 65 inventory records, 103 required-export entries on this branch |
| The task explaining representative/module differences is resolved | `tasks.json` STUDIO-07 | Status is done, notes are empty; no rationale was recorded there |

These are not all errors. Some reflect code moving after the audits were written; others reflect method limits (title-only matching, marker presence without variant/state checks). Either way, the older lists should not be quoted as current without re-verification.

---

## 7. Recommended next actions

1. **Define "dedicated module" in the taxonomy.** Decide whether a design counts as cataloged when it renders inside a combined family, or only when it has its own `<Family>`. Encode that rule so audits stop producing title-only false gaps.
2. **Add modules for the three real gaps:** `StudioNumberInput`, `StudioTwoLineInterModule`, `StudioBrainStatusIndicator`. Alternatively record an explicit intentional-omission decision for each.
3. **Resolve the specimen-wrapper families.** Either import `StudioSplitAccordion` and `StudioMultiSectionModule` directly in their family modules, or document why the catalog specimen wrapper is the canonical module presentation.
4. **Decide placement for `StudioTagEditorBox`, `StudioBarToggleTooltip`, and `StudioLabeledDoubleSideToggle`.** They currently live as standalone specimens inside the direct section; the source-of-truth analysis already flags this as deferred.
5. **Adopt import-first specimen definitions.** One canonical specimen per family, imported by the representative row, with a test that fails on prop divergence. This addresses the root cause rather than the symptoms.
6. **Verify the catalog label selector in a browser.** Confirm whether the broad `> span:not(...)` rule still reaches primitive roots after the first-child narrowing.
7. **Reconcile inventory counts with an AST-based extractor.** Replace hand-maintained counts and title regexes with one manifest that drives inventory, required exports, and coverage reporting.
8. **Record the rationale in STUDIO-07 or a successor decision record.** The task is closed without notes, which is why this question keeps resurfacing.

---

## 8. Bottom line

The Confirmed Primitive Library's direct section is no longer missing public primitives: all 101 `Studio*` value exports have a standard representative. The real remaining gaps are module-level and narrow — three designs with no dedicated module, two families that render catalog specimen wrappers instead of the production primitive, and several designs intentionally grouped inside broader families or mounted inside the direct section.

The documented reason the two surfaces differ is a combination of intentional presentation scope, separately hand-authored JSX with independent props, catalog CSS and override-cascade effects, composition context, and hand-synchronized metadata. The repository already contains a detailed plan to converge them through import-first specimen definitions and override removal; what it lacks is execution and a single recorded decision on what counts as a dedicated module.
