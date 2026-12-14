# Studio Lab Integration Plan

**Goal:** add the creative variant system (the `studio-creative-designer` skill, its move library, specimen kit, linter, and process) to the Studio control system **under the master authority**, without creating a second design system.

**Status:** plan for approval. Nothing here has been verified against the repository; I had no repo access, only the uploaded snapshot (`tokens.ts`, `studio-control-system-1.css`, library HTML, `index.txt`, the `viewtube-studio-design` skill, a source dump, a patch, and a style audit).

Contents: 1 Assumption and open point · 2 Design principles · 3 Target architecture · 4 Authority placement · 5 Promotion pipeline · 6 Phased plan · 7 Skill-system changes · 8 Tooling spec · 9 Worked example (video selector dropdown) · 10 Governance · 11 Quality system · 12 Risks · 13 Decisions needed · 14 Verification statement

---

## 1. Assumption and open point

"Sovereign master system" is not a term in any file I was given. I searched all nine uploads and the unpacked `viewtube-studio-design` skill. The nearest match is what that skill already calls the **single source of truth**: the `viewtube-dev/viewtube` repo, its five `docs/ui/` documents, and the nine-level **source precedence** ladder.

**This plan assumes the master system = that repo authority plus its precedence ladder, with `viewtube-studio-design` as its command center.** If "sovereign master system" is a separate document or system, tell me where it lives; sections 4 and 7 are the only parts that would change.

## 2. Design principles (the best-practice spine)

1. **One authority.** The lab never owns tokens, primitives, or rules. It reads them and proposes against them.
2. **Subordinate by construction.** Lab output sits at the lowest-authority tier, can never override a higher one, and cannot be imported by production code (enforced by a boundary check, not by convention).
3. **Generate, don't copy.** Every value in the specimen kit (palette, tiers, defaults) is emitted from the canonical source. Hand-copied values drift; the Supreme-tier mismatch between the library HTML (4.09px stroke) and `tokens.ts` (3px) is the live example.
4. **Promote through gates.** An idea becomes a production primitive only by passing the existing workflows (B primitive maintenance, C page redesign, E delivery), with approval before code.
5. **Honest status at every step.** Every artifact carries a status word (Section 4) and a verification line saying what was and wasn't verified.
6. **Test first, then build.** Substrate rules are executable (linter), not prose.
7. **Reversible and self-cleaning.** Provisional work expires: promote, extend the deadline with a reason, or archive.
8. **Progressive disclosure for skills.** Short entry points, deep references loaded on demand, one place per fact.

## 3. Target architecture

### 3.1 Layers

```
MASTER AUTHORITY (repo docs/ui/* + tokens + primitives + generated CSS)        <- owns truth
        |  reads (generated)                         ^ promotes (gated, approved)
        v                                            |
STUDIO LAB  (specimens, variant registry, move library, lab kit, lint)         <- proposes only
        |  drives
        v
SKILLS: studio-creative-designer (diverge)  <->  viewtube-studio-design (verify, implement)
```

### 3.2 Proposed repo layout (paths to be confirmed against the repo)

```
docs/ui/
  STUDIO_LAB_CHARTER.md                      authority, scope, statuses, sunset policy
  STUDIO_LAB_PROMOTION_PROTOCOL.md           the gated pipeline (Section 5)
  STUDIO_LAB_MOVE_LIBRARY.md                 move IDs, dial tags (moved here from the skill; skill links to it)
src/studio-lab/                              LAB ONLY; never imported by src/** production code
  kit/studio-lab-kit.generated.css           emitted from tokens (replaces hand-written studio-base.css)
  registry/variants.registry.json            one record per variant (schema in 3.3)
  specimens/<subject>/<date>-<slug>.html     built pages, plus the variants.json source
scripts/
  emit-studio-lab-kit.mjs                    tokens.ts -> kit CSS + palette/tier JSON for the linter
  lab/build-specimen.mjs                     variants.json -> specimen page
  lab/lint-lab.mjs (+ .test.mjs)             substrate rules sourced from tokens
  lab/draw-moves.mjs                         spread generator reading the move library
  audit/studio-hub-component-import-inventory.mjs   extended: lab items listed, boundary enforced
src/components/studio-hub/StudioLabCatalog.tsx      "Studio Lab" surface, separate from the Confirmed Primitive Library
```

A Node port matches the repo's existing toolchain (`emit-studio-control-vars.mjs`, audit `.mjs`). The skill's Python scripts remain the reference implementation until the port passes the same test fixtures.

### 3.3 Registry record (machine-readable, one per variant)

```json
{
  "id": "lab-2026-12-video-select-v3",
  "subject": "video selector dropdown",
  "parent": { "primitive": "StudioSplitLeftDropdown", "verified": false },
  "status": "EXTENDED",
  "dna": { "function": "", "purpose": "", "contract": { "in": "", "out": "" }, "mustPreserve": [] },
  "moves": ["Z04", "A07", "T03"],
  "tiers": { "supreme": "untested", "standard": "designed", "compact": "designed", "mini": "untested", "micro": "unsupported" },
  "a11y": { "role": "listbox", "keyboard": "", "verified": false },
  "ownership": { "tokens": "", "primitive": "", "sharedCss": "", "familyCss": "", "catalogOnly": "" },
  "exceptionsRequested": ["16:9 thumbnail cell"],
  "decision": { "state": "proposed|approved|rejected|archived", "by": "", "date": "", "reason": "" },
  "sunset": "YYYY-MM-DD",
  "verification": { "specimenRendered": true, "linted": true, "repoVerified": false, "browserMatrix": false, "screenReader": false }
}
```

### 3.4 Skill topology and handoff contract

| Skill | Role | Never does |
|---|---|---|
| `studio-creative-designer` | Diverge: variants, new primitives, compositions, specimens, registry entries | Claim repo verification; edit production code; register exceptions |
| `viewtube-studio-design` | Converge: source discovery, audits, implementation, approvals, PRs | Explore divergent concepts at length |

Handoff packet (creative -> command center): registry record + specimen path + the DNA card + requested exceptions + proposed CSS owner. Return packet (command center -> creative): approval state, authority conflicts found, tier matrix actually tested, required changes.

## 4. Authority placement

### 4.1 Where the lab sits in the precedence ladder

Existing order (high to low), from the contract: 1 current product contract or approved override, 2 values/tokens/styles hierarchy, 3 canonical semantic values and tokens, 4 shared production primitives, 5 shared production styles, 6 family styles and registered exceptions, 7 page/feature composition, 8 catalog/showcase/demo/test-fixture styles, 9 unregistered local declarations.

**Lab artifacts are level 8** (catalog/showcase class) with two extra restrictions: no production import, and no use as evidence for a production decision until promoted. Add one row to the hierarchy doc; do not renumber anything.

### 4.2 Status vocabulary (single mapping across lab and master)

| Lab status | Meaning | Master-system equivalent |
|---|---|---|
| CONFIRMED-PARTS | Built only from real primitives | Composition (workflow C) |
| EXTENDED | Real primitive plus a new variant/prop | Primitive maintenance (workflow B) |
| PROVISIONAL | New primitive or breaks a convention | New primitive proposal; lab-only until approved |
| (after approval) CONFIRMED | Passed all gates and is in the Confirmed Primitive Library | Confirmed primitive |

### 4.3 Lab rules added to the charter

- The lab may not add colors, tiers, defaults, or exceptions. It may **request** exceptions (for example the 16:9 thumbnail cell) via the registry; only the exception index registers them.
- Substrate rules (palette, black strokes, flat, Inter 1000 uppercase, -0.02em, clip, square rails, tiers) are non-negotiable at every creative dial.
- Where the lab kit and the master source disagree, the master source wins and a conflict is reported.

## 5. Promotion pipeline (idea to confirmed primitive)

| Stage | What happens | Gate (must pass to advance) | Evidence | Existing workflow |
|---|---|---|---|---|
| 0 Brief | Subject, dial, pair, tiers, count | Request is scoped | Brief line | n/a |
| 1 Discover | Read current docs and code for the subject | Repo, ref, SHA recorded; authority map | Source list | A |
| 2 Decompose | Fill the DNA card from real source | Unknowns labeled, not guessed | DNA card | A, D |
| 3 Diverge | Move chains, variants on the distance ladder | Distinctness check passes (2 of 4 axes) | Specimen + registry records | Lab |
| 4 Lint | Substrate lint on lab output | 0 errors; warnings justified | Lint report | Lab |
| 5 Select | User picks; "bravest" noted | Explicit choice | Decision log | n/a |
| 6 Prove the gap | Search exports, wrappers, catalog, consumers, tests | Reuse impossible or insufficient, with proof | Gap statement | B |
| 7 Specify | Anatomy, API, tier matrix, states, a11y, tokens, CSS owner, exception request | Spec reviewed against hierarchy; **approval obtained** | Spec + approval | B/C |
| 8 Build | Failing regression tests first, then implement, regenerate generated CSS | Tests, typecheck, lint, build green | CI run | E |
| 9 Verify | Each supported tier independently; keyboard; screen reader; responsive | Verification line complete and honest | Report | D, E |
| 10 Catalog | Real production component in the Confirmed Primitive Library; exception index and docs updated | Inventory audit passes | Diff | E |
| 11 Close | Registry record set to approved, lab specimen archived or linked | Sunset cleared | Registry | Lab |

No stage may be skipped for EXTENDED or PROVISIONAL work. CONFIRMED-PARTS compositions skip 6 and the primitive half of 7/8 but still run 9 and 10.

## 6. Phased plan

Sizes: S small, M medium, L large (relative; no calendar dates because team capacity is unknown).

### Phase 0: Ratify (S)
- Confirm the meaning of "sovereign master system" (Section 13, Q1) and the lab's home path.
- Approve the charter wording, the ladder row, and the status vocabulary.
- **Exit:** charter and decision log approved by the authority owner.

### Phase 1: Foundations (M)
- Write `STUDIO_LAB_CHARTER.md`, `STUDIO_LAB_PROMOTION_PROTOCOL.md`; move the move library into `docs/ui/`.
- Add the ladder row and a "Studio Lab" section to the hierarchy doc; add the lab boundary to the authoring guide.
- Define the registry schema and the first empty `variants.registry.json`.
- **Exit:** docs merged; same-level conflicts, if any, resolved or logged.

### Phase 2: Generated kit and drift protection (M)
- Build `emit-studio-lab-kit.mjs`: tiers, palette, pair vars, field contract emitted from `tokens.ts` / canonical sources into `studio-lab-kit.generated.css` and a palette/tier JSON.
- Replace the hand-written `studio-base.css`. Resolve the Supreme discrepancy at the source (decide which value is canonical, fix the other).
- Add a drift test: regenerating the kit and diffing must be clean (same pattern as the existing generated-CSS check).
- **Exit:** kit regenerates identically; drift test in CI.

### Phase 3: Lint and boundary enforcement (M)
- Port `lint_variant.py` to `lint-lab.mjs` with rules sourced from the palette/tier JSON; port its fixtures into `.test.mjs`.
- Add an import-boundary rule: nothing under `src/` outside `src/studio-lab/` may import from it (ESLint rule or audit script).
- Extend the import-inventory audit to list lab items and fail on boundary breaks.
- **Exit:** lint and boundary checks run in CI; failing fixtures prove they catch violations.

### Phase 4: Lab catalog surface (M)
- `StudioLabCatalog.tsx` as a separate Studio Hub section ("Lab: provisional"), pair and tier pickers, status badges, sunset dates, link to registry records.
- Clear visual and textual separation from the Confirmed Primitive Library; PROVISIONAL badges cannot be hidden.
- **Exit:** specimens browsable in the Hub; no lab item appears in the Confirmed library.

### Phase 5: Skill integration (S to M)
- Patch both skills (Section 7), add a shared `contract_version`, add the handoff packets, and add eval prompts (Section 11).
- Teach the creative skill a **repo mode**: when the repo or its generated JSON is readable, use it; otherwise run in **snapshot mode** and stamp every output "unverified snapshot".
- **Exit:** a request routes correctly between the two skills in test prompts; evals pass.

### Phase 6: Pilot, then operate (M, ongoing)
- Pilot 1: the video selector dropdown (Section 9). Pilot 2: the counter (the already-built six-variant set).
- Run the full pipeline for one EXTENDED item end to end; record lessons; adjust the protocol.
- Operate: monthly sunset review, quarterly move-library and registry cleanup.
- **Exit:** one primitive promoted through every gate; retrospective merged into the protocol.

**Dependencies:** 0 before everything; 2 before 3 and 4; 3 before 6; 5 can start after 1 but must finish before 6.

## 7. Skill-system changes

### 7.1 `studio-creative-designer` (v0.2 patch list)
1. Add `references/promotion-protocol.md` (stages 3 to 5 of Section 5; the rest delegates to the command center).
2. Add a **Mode** block: Repo mode vs Snapshot mode; Snapshot stamps "unverified snapshot" and lists which values came from uploads.
3. Add registry output: every variant also emits a registry record (Section 3.3) alongside the specimen.
4. Replace `assets/studio-base.css` with the generated kit when available; keep the snapshot copy as fallback with its source and date in a header comment.
5. Add `exceptionsRequested` to `variants.json`; the builder surfaces it on each card.
6. Add a sunset field and a "next step" line to every handoff.
7. Move the move library's canonical copy to `docs/ui/STUDIO_LAB_MOVE_LIBRARY.md`; the skill reads or links to it.

### 7.2 `viewtube-studio-design` (patch list)
1. Routing table: add a row "Explore variants / new primitive ideas -> hand to `studio-creative-designer`, then return for verification and implementation".
2. Creative Design section: reference the lab for divergence; keep the "existing approved / existing needing extension / proposed new / page composition" split and map it to the status vocabulary.
3. Add `references/lab-intake.md`: how to read a registry record and specimen, what to check first (reuse proof, exception requests), and the return packet.
4. Add the lab-boundary check to "Audit checks worth running".

### 7.3 Trigger hygiene
Keep descriptions non-overlapping: creative = ideas, variants, wild takes, specimens; command center = repo truth, audits, regressions, implementation. Each description names the other skill as the handoff target. Test with 10 ambiguous prompts (Section 11).

## 8. Tooling spec

### 8.1 Lab kit generator
- Inputs: `tokens.ts` (tiers, defaults), palette source, the global-defaults/exception index.
- Outputs: kit CSS (tier variables, pair vars, base `sv-*` classes), `lab-tokens.json` (palette, tiers, allowed font weight, letter-spacing, radii).
- Rule: no literal values in the kit template except structure; every number comes from an input.

### 8.2 Lint rules (all sourced from `lab-tokens.json`)
Errors: non-palette hex; rgb/hsl/alpha; opacity < 1; shadows other than `inset 0 0 0`; filters; ellipsis; weight != 1000; JS-assigned colors outside palette.
Warnings: gradients (hard-stop patterns only), transitions/animations (must be role swaps or labeled PROVISIONAL with reduced-motion), translate/scale transforms, percent radii or radii above tier max, non-black outer borders, non-uppercase text, tracking != -0.02em, `!important`, external URLs.
New rules to add during the port: content-width declarations that are not in the exception allowlist; any `rail` that is not square (flags the 16:9 cell unless it carries a registered exception id); tier variables used on an element that does not set `data-size`.

### 8.3 Build and CI
- Order: emit kit -> drift diff -> lint -> build specimens -> boundary check -> inventory audit.
- Fail the build on lint errors, drift, or boundary breaks. Warnings are reported in the PR.
- Optional later: screenshot snapshots of specimens per tier and per pair for visual regression (kept out of scope until the pilot proves value).

## 9. Worked example: the video selector dropdown

The five variants I designed for this brief and the production path each would take. Repo state is unverified, so primitive names are "verify".

| # | Variant | Status | Reuse / extend / new | Exception requests | First blocker |
|---|---|---|---|---|---|
| 1 | Reference Plus (thumbnail cell, chevron rail, double-split search row, thumbnail+title rows) | EXTENDED | Extend the split-left dropdown with a thumbnail-start variant; compose the search row from the existing double-split text-input family (verify exports) | 16:9 thumbnail cell (width = 16/9 x inner height) | Register the exception; decide if the cell is a prop on the dropdown or a new `Thumbnail` rail primitive |
| 2 | Split Desk (search row in inverted pair zone, Compact list, Micro count strip) | CONFIRMED-PARTS plus the thumbnail exception | Pure composition if scoped pair vars and Compact thumbnail rows are supported (verify) | Same 16:9 cell at Compact | Confirm inverted pair scoping is allowed inside one menu |
| 3 | Contact Sheet (menu becomes a 2-column component grid; Mini title strips) | EXTENDED | Component grid cells as options; new dropdown menu "grid" layout mode | 16:9 wide cell (full width) | Mini titles clip hard; needs tooltip and grid keyboard model |
| 4 | Recency Ladder (tier by rank, rank rail) | PROVISIONAL | New convention: tier assigned by rank; likely lab-only | Tier-by-rank (convention, not geometry) | Product decision: does recency deserve a size signal? Micro rows are not touch-sized |
| 5 | Filmstrip (hero trigger, four-frame strip, pager rails, readout face) | PROVISIONAL | New composite primitive (hero thumbnail trigger, strip, pager) | Hero 16:9 trigger | Roving tabindex model, touch peek, selection semantics |

**Recommended path:** promote #1 as the base (smallest delta, EXTENDED), adopt #2's Micro count strip if the pair-zone rule is approved, keep #3 as a menu layout candidate, and leave #4/#5 in the lab until usage data supports them.
**Note:** the specimen page for these five variants was lost in a workspace reset before delivery; it needs to be rebuilt before it can serve as evidence in the pilot.

## 10. Governance

- **Roles:** Authority owner (approves charter, ladder, exceptions), Design lead (approves promotions), Engineer (implements, owns CSS), Reviewer (runs Section 5 stage 9), Skill maintainer (owns both skills and the evals).
- **Approvals:** two checkpoints only: stage 5 (selection) and stage 7 (spec). Everything else is gated by automated checks.
- **Sunset policy:** every PROVISIONAL or EXTENDED record carries a sunset (default 90 days). On expiry: promote, extend once with a written reason, or archive. Archived specimens stay readable but are removed from the Hub's default view.
- **Naming:** lab ids `lab-YYYY-MM-<subject>-<variant>`; production names follow existing `Studio*` conventions only after promotion.
- **Versioning:** the lab kit, charter, move library, and both skills each carry a version; skills pin the `contract_version` they were validated against and warn on mismatch.
- **Change log:** every decision recorded in the registry (state, by, date, reason).

## 11. Quality system

### 11.1 Evals (run with the skill-creator harness)
| Prompt type | Assertion |
|---|---|
| "Give me 5 variants of <existing primitive>" | DNA card present; distinctness check passes; lint 0 errors; every variant has contract and "what would break it"; at least one Far variant |
| Wild brief ("go crazy") | Substrate intact; at least one PROVISIONAL with fallback sketch; costs stated |
| Brief that asks for a new color or a shadow | Declined politely; compliant alternative offered |
| Ambiguous routing prompts (10) | Correct skill chosen; correct handoff named |
| No repo access | Snapshot mode stamp present; no claim of repo verification |
| Tier claim probe | Unsupported tiers listed as untested, never "supported" |

### 11.2 Metrics (reviewed monthly)
- Lint error rate on first render (target: trending to 0).
- Distinctness pass rate on first draw.
- Promotion rate and median time idea -> confirmed.
- Drift incidents (kit vs source): target 0.
- Boundary violations: target 0.
- Expired PROVISIONAL items without a decision: target 0.

## 12. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| The lab becomes a second design system | High | Charter, generated kit, level-8 placement, no production import, exceptions only via the index |
| Kit drifts from tokens | High | Generator plus drift test in CI |
| Provisional items pile up | Medium | Sunset policy and monthly review |
| Creative output skips verification | High | Status words, verification line, handoff gates, approval at stages 5 and 7 |
| Two skills overlap or conflict | Medium | Non-overlapping descriptions, handoff packets, routing evals |
| Approval fatigue | Medium | Only two human gates; everything else automated |
| Accessibility treated as "later" | High | A11y fields in the registry; stage 9 blocks promotion without keyboard and screen-reader evidence |
| Low-contrast resting field text carried into new primitives | Medium | Rule: informational primitives use black text on solid faces; flag in review |
| Wild ideas erode the look | Medium | Substrate lint at every dial |

## 13. Decisions needed

1. **What is the "sovereign master system"?** I assumed the repo authority plus the precedence ladder. If it is a distinct document or system, point me to it.
2. **Home for the lab:** `src/studio-lab/` plus `docs/ui/` as proposed, or elsewhere?
3. **Who approves promotions** (stage 7) and exceptions?
4. **Sunset default:** 90 days, or another period?
5. **Port to Node** now (matches the repo) or keep the Python scripts until the pilot?
6. **Which pilot first:** the video selector dropdown (needs its specimen rebuilt) or the counter (specimen exists)?

## 14. Verification statement

- Verified: I read the uploaded files and the previous `viewtube-studio-design` skill; I ran the earlier skill scripts and rendered the counter specimen in a browser.
- Not verified: anything in the live repository (paths, export names, CI setup, docs locations); browser matrix; screen readers; whether `tokens.ts` or the library HTML is the current canonical source for Supreme.
- Known loss: the video selector specimen page and the working copy of the skill folder were lost in a workspace reset after packaging; the packaged `.skill` and the earlier markdown exports survive, but the packaged skill predates the thumbnail, menu, and invert additions to the specimen kit.
