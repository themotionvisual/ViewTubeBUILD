# ViewTube Studio UI & Controls — 50 Priority Task Changes

**Repository:** `viewtubeconor/viewtube`
**Branch reviewed:** `fix/studio-controls-regression-recovery-2026-10-31` (default branch, HEAD `fcc0d90`)
**Review date:** 2026-12-13
**Scope:** `src/studio-ui`, all `src/styles/studio-*` stylesheets, the Studio Controls token/emitter pipeline, the Confirmed Primitive Library, Studio Hub, and the studio-controls domain docs, audits, tasks, tests, skills, and receipts.

## Surface inventory

| Surface | Measured |
|---|---:|
| `src/studio-ui` files | 77 |
| Studio stylesheets in `src/styles` | 56 (15,677 lines) |
| `studio-control-system.css` | 7,106 lines |
| Studio test files under `src` | 50 |
| Studio audit scripts | 39 |
| Studio-named docs under `docs/` | 92 |
| Studio workbook tasks | 55 |
| Confirmed catalog source | 246 KB |

## Evidence boundary

This review combined static source inspection with the repository's own dependency-free audit scripts. No `npm install` was performed, so Vitest suites, `tsc`, ESLint, the Vite build, and browser/screenshot verification were not run. Findings that depend on those gates are marked as verification work, not confirmed runtime defects. The static audit scripts were executed directly with Node and their failures are reported exactly.

## Executive summary

Studio Controls is a large, genuinely capable system with a documented design contract, a five-tier token ladder, a 12-color palette, a Confirmed catalog, and dozens of focused audit scripts. The problem is no longer missing design; it is authority drift and unverified state. Five systemic issues dominate:

1. **Three authorities disagree.** The 2026-12-09 user override forbids black widget text, strokes, and borders and requires a light rest tint with white focus fill. `src/studio-ui/tokens.ts` still exports black borders and focus text plus 50%/15% fills, `src/styles/studio-control-system.css` still resolves focus text to black and 50%/15% fills, and `src/styles/studio-control-fields.css` contains 23 black hex references. Source drift, not design intent, is the largest visual inconsistency risk.
2. **The cascade is the largest correctness risk.** `studio-control-entry.css` imports 26 Studio sheets, the main system sheet is 7,106 lines, the Studio CSS contains 711 `!important` declarations (313 in the system sheet alone), and four late override layers plus a 600-line "MUST stay last" refinements sheet can silently beat canonical rules.
3. **The verification layer is partly broken.** `test:studio-controls` references five test files that no longer exist, one audit crashes by reading a deleted stylesheet, and eight dependency-free audit suites currently fail 28 assertions. Several of those assertions encode the superseded black-focus contract, so they must be reconciled rather than blindly satisfied.
4. **The public API is not the real consumption path.** The barrel has 74 export statements, yet 62 imports across 29 files reach directly into `src/studio-ui/primitives/*`. Some documented symbols, including `STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS`, `useStudioInteractionFocus`, and `useStudioMenuPresence`, are not exported at all.
5. **The design system is not yet the default rendering path.** `ToolboxUISystem.tsx` alone contains 88 `text-black`, 27 `bg-black`, and 12 `#000` references across 5,489 lines; `PerformanceHub.tsx` is 5,819 lines with 83 black references and no Studio usage. The highest-leverage migrations are the shell and the analytics/dashboard surfaces.

The recommended order is authority first, then cascade ownership, then verification, then primitives, then catalog/docs, then page migration. Migrating pages before the token and cascade repairs would copy the same defects into every new surface.

---

## A. Authority, tokens, and color (1–7)

### 1. Resolve the letter-spacing authority conflict
**Evidence:** `src/studio-ui/tokens.ts:11` and all five tier definitions set `letterSpacing: 0`; `docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md:51,89` specifies `-0.02em`; the outstanding-work register records a conflicting user instruction to set tracking to zero.
**Change:** Get an explicit decision, then make the token, the emitter, the global-defaults index, and the 50-design audit agree. Do not change the token silently in either direction.
**Done when:** One documented value exists, `tokens.ts` matches it, generated CSS is regenerated, and a test asserts the value from the token source.
**Effort:** S · **Risk:** Medium (visual density change across every control).

### 2. Replace black semantic defaults in the token source
**Evidence:** `src/studio-ui/tokens.ts:17-18,20,23-24,30,45-46,49,107,187` still define black borders, focus text, focus glyph strokes, active text, and field text.
**Change:** Replace every prohibited black text/stroke/border with the active VT12 semantic pair. Keep documented black fill exceptions only where a contract explicitly permits them, such as full bar-toggle bars.
**Done when:** A token-level test rejects `#000000` for text, stroke, and border roles; exceptions are named in `STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS`.
**Effort:** M · **Risk:** High if changed without the CSS migration in items 5–6.

### 3. Reconcile the field rest/focus fill contract
**Evidence:** `tokens.ts:17-18` and `studio-control-system.css:27-28` implement a 50% primary rest fill and a 15% primary focus fill. The current contract requires a very light pair tint at rest and a white focused fill (`STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md:14,55,153`).
**Change:** Define one fill token pair for rest and focus, update the TypeScript source and emitter, regenerate CSS, and delete family-level fill overrides that contradict it.
**Done when:** Computed-style checks show light tint at rest and white on focus for text input, textarea, textbox, and editable counters at all five tiers.
**Effort:** M · **Risk:** High (touches every field family).

### 4. Remove black numeral values from generated CSS
**Evidence:** `src/styles/studio-control-vars.generated.css:138-139` emits `--vt-studio-number-active-color: #000000` and `--vt-studio-number-active-stroke: #000000`. The contract says counter numerals must never be black on focus/press/hold.
**Change:** Fix the emitter input in `tokens.ts`, regenerate the file, and add a generated-output assertion that rejects black numeral text/stroke while allowing the documented black full-bar fill.
**Done when:** Regeneration produces no black numeral tokens, and `npm run studio:tokens` plus a diff check passes.
**Effort:** S · **Risk:** Low.

### 5. Remove black focus variables from the system stylesheet
**Evidence:** `src/styles/studio-control-system.css:24-25` sets `--vt-field-text-focus` and `--vt-field-text-stroke-focus` to `#000`. The file also contains 278 black hex references overall.
**Change:** Map these variables to the active pair foreground, then audit the remaining black references in the same file and classify each as prohibited color or documented fill exception.
**Done when:** Field focus variables resolve to palette values at runtime, and the file's black references have a written disposition.
**Effort:** M · **Risk:** Medium.

### 6. Clean black borders and focus text from field styles
**Evidence:** `src/styles/studio-control-fields.css` contains 23 black hex references, including a 3px black field border and black focused text/`-webkit-text-fill-color` (documented in the register's December 12 source inspection).
**Change:** Move the field border, focus text, and text-fill color to palette tokens; remove any `-webkit-text-fill-color` override that forces black.
**Done when:** Field rest and focus states render palette text, palette border, palette caret, and white focus fill in a browser check.
**Effort:** M · **Risk:** Medium.

### 7. Fix black artwork in the video catalog dropdown
**Evidence:** `src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx:62-65` hard-codes `stroke="#000"` on the thumbnail stand-in outline and a `fill="#000"` play triangle.
**Change:** Drive the stroke and glyph from the active palette/currentColor, and keep the stand-in recognizable at 16:9.
**Done when:** The SVG contains no black literal, and the thumbnail passes visual review in light and dark contexts.
**Effort:** S · **Risk:** Low.

---

## B. CSS architecture and cascade (8–16)

### 8. Decompose the 7,106-line system stylesheet
**Evidence:** `src/styles/studio-control-system.css` is 7,106 lines and mixes global contracts, tier selectors, family anatomy, and recovery behavior.
**Change:** Split by ownership into token consumption, shared shell, fields, split anatomy, toggles/counters, and motion. Move rules without changing declaration order semantics, and verify with computed-style snapshots before and after.
**Done when:** Each resulting sheet has one stated owner, the entry order is documented, and a visual regression pass shows no unintended change.
**Effort:** L · **Risk:** High (cascade-sensitive).

### 9. Reduce the 711 `!important` declarations
**Evidence:** Studio CSS contains 711 `!important` declarations; `studio-control-system.css` alone has 313, `studio-control-recovery-overrides.css` 121, and `studio-control-corrections-10-31.css` 79.
**Change:** Eliminate `!important` by fixing selector ownership and load order, starting with the highest-count files. Add an ESLint/stylelint budget that fails on new unregistered `!important`.
**Done when:** Counts fall materially with a documented allowlist for genuine overrides, and the budget guard runs in CI.
**Effort:** L · **Risk:** High.

### 10. Retire the four late override layers into true owners
**Evidence:** `studio-control-entry.css` imports `studio-control-distill-overrides.css` (137 lines), `studio-control-recovery-overrides.css` (460), `studio-control-corrections-10-31.css` (295), and `studio-control-requested-refinements-2026-12-09.css` (600), the last marked "MUST stay last."
**Change:** Trace every selector to its canonical owner, port the rule, add regression coverage, then delete the override. Do not delete by count or assumption.
**Done when:** Each deleted rule has a mapped destination and a passing test; no sheet is retained solely because it loads last.
**Effort:** L · **Risk:** High.

### 11. Resolve square icon-group double ownership
**Evidence:** `studio-split-icon-section.css` defines group geometry in two sections, and `studio-square-icon-group-dividers.css` independently redefines group width, section sizing, and black divider borders. The single-source guard excludes the canonical split sheet but not the divider sheet.
**Change:** Make one sheet own perimeter and divider geometry, reduce the other to tokens or delete it, and extend `split-icon-single-source.test.mjs` to cover the divider sheet.
**Done when:** One selector owner exists for group width, divider, and section geometry, and the guard fails if a second owner appears.
**Effort:** M · **Risk:** Medium.

### 12. Enforce a deterministic global CSS import order
**Evidence:** `studio-control-entry.css` imports 26 Studio sheets, while 29 other Studio sheets are imported outside the entry point, mostly by components, so effective cascade order depends on the module graph.
**Change:** Decide which sheets are global and which are component-scoped, document the order, and import global layers from one entry. Remove component-level imports of globally owned sheets.
**Done when:** A build-order test or manifest asserts the layer order, and no component imports a globally owned control sheet.
**Effort:** M · **Risk:** Medium.

### 13. Unify menu and overlay stacking
**Evidence:** Studio CSS uses z-index values 0, 1, 2, 3, 4, 5, 20, 60, 600, 610, 900, plus `var(--vt-studio-menu-layer)` and an `!important` variant. STUDIO-16 remains in progress on dropdown stacking.
**Change:** Define a small named layer scale in tokens, replace raw values, and verify dropdowns render above shell and page stacking contexts.
**Done when:** No raw z-index above the base scale remains in Studio sheets, and a runtime test opens a dropdown inside each shell context.
**Effort:** M · **Risk:** Medium.

### 14. Deduplicate size-tier selector declarations
**Evidence:** Studio sheets contain 51 `data-size="standard"` blocks, 31 of them in `studio-control-system.css`, alongside generated tier variables.
**Change:** Let generated variables and one tier selector own tier values; convert family blocks to consume variables rather than restating height, stroke, radius, and type.
**Done when:** Tier values appear once per concern, and a test fails if a family hard-codes a tier pixel value.
**Effort:** L · **Risk:** High.

### 15. Extend the CSS ownership guard to fills and geometry
**Evidence:** `scripts/audit/studio-control-css-ownership.test.mjs` currently fails 2 assertions, including the icon-group base rule appearing zero times where one is expected, and the 50% white empty-bar fill check.
**Change:** Expand the guard from selector presence to ownership: one owner per fill, divider, perimeter, and tier concern, with an explicit exception registry.
**Done when:** The ownership suite passes and rejects a newly introduced second owner in a fixture test.
**Effort:** M · **Risk:** Low.

### 16. Audit catalog-only CSS for production leakage
**Evidence:** `src/styles/studio-confirmed-catalog-modules.css` is 566 lines and restyles specimens beyond placement, including 29 `!important` declarations. The CPL divergence audit flags catalog sheets restyling representatives.
**Change:** Restrict catalog CSS to layout and provenance chrome; any specimen appearance must come from the production primitive.
**Done when:** Removing the catalog sheet from the catalog route changes layout only, not primitive appearance.
**Effort:** M · **Risk:** Medium.

---

## C. Tests and verification (17–25)

### 17. Repair `test:studio-controls` missing files
**Evidence:** The `test:studio-controls` script references five nonexistent files: `StudioInlineStepper.test.tsx`, `StudioHubConfirmedInlineStepperCatalog.test.tsx`, `StudioSplitTextInput.test.tsx`, `StudioHubCertification.test.tsx`, and `SubToolboxSplitStepper.test.tsx`.
**Change:** For each, decide restore, replace with the current equivalent, or remove from the script with a recorded rationale. Do not leave the command guaranteed to fail.
**Done when:** Every path in the script resolves, and the command runs to completion.
**Effort:** S · **Risk:** Low.

### 18. Fix the audit that reads a deleted stylesheet
**Evidence:** `scripts/audit/studio-controls-system-audit.test.mjs` crashes with `ENOENT` on `src/studio-ui/primitives/studio-split-text-input.css`, which no longer exists.
**Change:** Point the audit at the current field ownership source or retire the obsolete assertion through the no-loss process.
**Done when:** The suite runs and its remaining assertions reflect current source.
**Effort:** S · **Risk:** Low.

### 19. Reconcile audit assertions that encode the old black contract
**Evidence:** `studio-controls-text-contract.test.mjs` test 2 asserts "StudioTextBox uses black glyphs"; `studio-control-parity.test.mjs` test 7 asserts black focus text/glyph stroke. Both contradict the 2026-12-09 override.
**Change:** Rewrite these assertions to the palette contract rather than changing code to satisfy stale tests.
**Done when:** The tests assert palette text/stroke and pass against migrated source.
**Effort:** S · **Risk:** Low.

### 20. Fix the six parity-suite failures
**Evidence:** `studio-control-parity.test.mjs` fails tests 7–10, 13, and 15: focus color, floating-label token pair, double-side divider/catalog variants, adaptive bar width, 2.5:1 bar ratio, and Micro tier ownership.
**Change:** Treat each as either a source regression or a stale expectation, record which, and fix the authoritative side.
**Done when:** The suite is green with each expectation traced to the current contract.
**Effort:** M · **Risk:** Medium.

### 21. Fix the seven focus/toggle/slider failures
**Evidence:** `studio-focus-double-toggle-slider-contract.test.mjs` fails tests 3, 4, 7, 8, 9, and 13 plus one more: split inset continuity, local stroke overrides, percentage fill blending, toggle focus background, slider numeral blend, and bar-toggle tooltip.
**Change:** Resolve the shared focus and fill ownership first, then update the assertions that describe superseded behavior.
**Done when:** The suite passes and toggle focus changes glyph color without replacing the resting face.
**Effort:** M · **Risk:** Medium.

### 22. Fix the five fill/catalog-cleanup failures
**Evidence:** `studio-control-fill-and-catalog-cleanup.test.mjs` fails tests 1, 2, 4, 5, and 6: side-counter divider centering, double-split slider readout padding, action-button idle fill, four shared skins, and word-toggle motion.
**Change:** Correct the shared owners and verify the catalog specimens consume them.
**Done when:** All six assertions pass without catalog-only overrides.
**Effort:** M · **Risk:** Medium.

### 23. Fix the six motion/ownership failures
**Evidence:** `studio-control-motion.test.mjs` fails tests 5, 7, and 8 (import dependency order, 500ms outline fade, tooltip on hover and keyboard focus); `studio-control-css-ownership.test.mjs` fails tests 5 and 8 (icon-group base rule count, 50% white empty bars).
**Change:** Fix the entry order and motion token source, then correct the two ownership regressions.
**Done when:** Both suites pass and reduced-motion coverage is asserted for each animated control.
**Effort:** M · **Risk:** Medium.

### 24. Fix the requested-change and dropdown failures
**Evidence:** `studio-controls-requested-change.test.mjs` fails tests 4 and 8 (six focus consumers where four are expected; video catalog export/library/representative coverage). `studio-dropdown-shared-menu.test.mjs` fails test 4 (subsequent row corner radius).
**Change:** Reconcile the focus-consumer inventory and add the missing video catalog representative; restore the row radius from the tier token.
**Done when:** All three assertions pass with current source.
**Effort:** S · **Risk:** Low.

### 25. Build a browser verification harness for Studio Controls
**Evidence:** STUDIO-54 remains `needs-verification`; its receipt has no before/after screenshots. Nine tasks are `needs-verification`. The repository requires screenshot evidence for visible UI work.
**Change:** Add a Playwright (or equivalent) capture script for a fixed control matrix at desktop and mobile widths, covering rest, hover, focus, pressed, disabled, open-menu, and selected states. Store artifacts per task receipt.
**Done when:** STUDIO-54's eleven items each have analyzed before/after captures, and the harness runs in CI or a documented local command.
**Effort:** L · **Risk:** Low.

---

## D. Primitives and components (26–35)

### 26. Fix StudioPanelModule ARIA relationships
**Evidence:** `src/studio-ui/primitives/StudioPanelModule.tsx:55-63` gives every rail button `aria-controls` pointing at `${id}-panel-${index}`, but only the active panel is rendered (`:77-81`). Inactive buttons therefore reference nonexistent IDs, and each button sets both `aria-expanded` and `aria-pressed`.
**Change:** Render all panels and hide inactive ones, or point `aria-controls` only at the rendered panel. Choose one state model, remove the redundant pressed/expanded pairing, and add keyboard tests for arrow navigation, disabled items, and controlled/uncontrolled behavior.
**Done when:** Every ARIA reference resolves in the DOM, and the accessibility tests pass.
**Effort:** M · **Risk:** Medium.

### 27. Complete the refresh/reset split-rail control
**Evidence:** STUDIO-54 item 1 requires a borderless standard split rail with a secondary split and a spinning double-arrow. The register records that presets exist but the dedicated implementation was not located.
**Change:** Trace the catalog specimen and consumer, implement the control from the shared split shell, and trigger the spin on activation with reduced-motion fallback.
**Done when:** The control appears in the catalog with rest, hover, active, and spinning states, verified in browser.
**Effort:** M · **Risk:** Low.

### 28. Enforce a single-source block caret
**Evidence:** `studio-text-caret.css` declares `caret-shape: block`, but Safari/iOS lacks native support and several sheets still set caret color. The receipt warns not to fake an overlay.
**Change:** Keep one caret declaration, remove competing caret rules, document per-browser support, and add a feature-detection or graceful fallback note. Do not claim Safari completion.
**Done when:** Chromium shows the wide block caret on input, textarea, and editable counters; Safari behavior is documented from an actual check.
**Effort:** M · **Risk:** Medium.

### 29. Share the bar-toggle split-number readout with the slider
**Evidence:** STUDIO-54 item 7 requires the bar toggle's split-number section to consume the slider readout source. The register records that the exact shared owner was not established.
**Change:** Extract or reuse the slider readout component/style, and delete the bar-specific divergence.
**Done when:** One readout implementation serves both, verified at all five tiers.
**Effort:** M · **Risk:** Medium.

### 30. Decouple square icon sizing from circle buttons
**Evidence:** STUDIO-54 item 4 requires square icon buttons to stop inheriting circle icon sizing; `studio-split-icon-section.css` reportedly assigns the shared split-rail icon box while circle buttons keep an 80% inset.
**Change:** Give each button family its own tier-based icon box and add a regression test that a change to circle inset does not move the square glyph.
**Done when:** 44/28 square and circle variants render with independent, correct glyph sizing.
**Effort:** S · **Risk:** Low.

### 31. Finalize the borderless closeable badge
**Evidence:** STUDIO-54 item 3 requires no border and inheritance of global size-bracket typography except text color and stroke. `studio-control-requested-refinements-2026-12-09.css` sets border 0 and `studio-closeable-badge-text.css` inherits weight/stroke, but rendered parity is unverified.
**Change:** Verify at the global 60/44/28/20/12 tiers, remove any residual border or fixed type, and confirm the close control stays circular.
**Done when:** Screenshots at all five tiers show borderless badges with inherited type and correct close alignment.
**Effort:** S · **Risk:** Low.

### 32. Remove module body fill and inline stroke
**Evidence:** STUDIO-54 item 6 asks to remove primary body fill and inline stroke. The refinements sheet removes borders and pseudo-element strokes but sets body background to white, leaving the intended neutral surface ambiguous.
**Change:** Confirm the approved body surface, then make module bodies unfilled and stroke-free at the shared owner. Apply to Top Split, InterModule, Collapsing, and Multi-Section modules.
**Done when:** Open and collapsed module states share one bottom divider and no body fill/stroke, verified visually.
**Effort:** M · **Risk:** Medium.

### 33. Finalize beta-button travel and transition
**Evidence:** STUDIO-54 item 11 doubles travel from 3px to 6px. Both the beta sheet and refinements sheet define 6px rest and 3px hover with press returning to zero, but runtime transition is unverified.
**Change:** Keep one owner for the beta travel values, ensure the transition timing matches the motion contract, and confirm the exception stays scoped to `.vt-studio-beta-button-design`.
**Done when:** Rest, hover, and press positions are captured and no canonical button inherits the travel.
**Effort:** S · **Risk:** Low.

### 34. Finish video catalog dropdown geometry and formats
**Evidence:** STUDIO-54 items 8–10 require a 16:9 split-left thumbnail, two compact toggles inside the primary search row, and three equal-width right-aligned badges with M/D/YY, HH:MM:SS, and compact view counts.
**Change:** Verify each at narrow and standard widths, ensure the formatter emits three-character views where possible, and fix the thumbnail ratio if the row track overrides it.
**Done when:** Screenshots show the 16:9 thumbnail, toggles in the search row, and aligned badges with correct formats.
**Effort:** M · **Risk:** Medium.

### 35. Close the floating-label animation
**Evidence:** STUDIO-32 remains in progress on floating-label rise/reverse, overshoot, and a visible black gap.
**Change:** Use the shared offset token, remove per-field hard-coded values, and verify the label rises 48% above the outer border without overshoot.
**Done when:** Input and textarea labels animate identically at every tier with no gap or overshoot in captured frames.
**Effort:** M · **Risk:** Medium.

---

## E. API, catalog, and documentation (36–44)

### 36. Reconcile the public barrel with the documented export inventory
**Evidence:** `src/studio-ui/index.ts` has 74 export statements. `CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS` lists `STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS` and `useStudioInteractionFocus`, but neither is exported; `useStudioMenuPresence` is also absent.
**Change:** Either export each documented symbol or classify it as internal in the registry. Ensure every non-specimen entry describes something the public API actually exposes.
**Done when:** A test compares the registry against the barrel and fails on any unexplained mismatch.
**Effort:** S · **Risk:** Low.

### 37. Eliminate deep primitive imports
**Evidence:** 62 imports across 29 files bypass the barrel and import from `src/studio-ui/primitives/*`, including production views such as `CreatorVaultOS.tsx` and Vault workbenches.
**Change:** Route consumers through `src/studio-ui`, add any missing public exports, and add a lint rule or audit that rejects new deep imports outside `src/studio-ui`.
**Done when:** Zero production deep imports remain and the guard is enforced.
**Effort:** M · **Risk:** Medium.

### 38. Add the missing Confirmed catalog modules
**Evidence:** The 50-design audit identifies missing module coverage for split-right badge, double-split badge, two-line inter-module, StudioNumberInput, StudioBrainStatusIndicator, StudioBrainStatusBadge, and calendar media-rail/thumbnail variants.
**Change:** Add one production-backed specimen per missing primitive with size and state coverage, using real exports only.
**Done when:** Each new module renders the production primitive, carries provenance, and appears in the standalone library after regeneration.
**Effort:** M · **Risk:** Low.

### 39. Enforce catalog taxonomy and one-representative discipline
**Evidence:** The catalog header counts 76 families against a 62-family baseline plus migrated patterns; the audit records six missing modules and three variant gaps. The export matrix checks presence, not variant completeness.
**Change:** Reconcile the counts, require one canonical representative per primitive, and label additional specimens as variants or states rather than separate families.
**Done when:** Family counts match the taxonomy source, every eligible export has exactly one representative, and a coverage test asserts it.
**Effort:** M · **Risk:** Medium.

### 40. Reconcile the Confirmed catalog test suite test-by-test
**Evidence:** STUDIO-43 records 36 of 72 source-text assertions red at its baseline; the suite must not be cleared by deleting assertions.
**Change:** Run the suite against the current branch, classify each failure as stale expectation, taxonomy drift, or real markup regression, and fix the authoritative side.
**Done when:** The suite passes with every changed assertion documented in the receipt.
**Effort:** L · **Risk:** Medium.

### 41. Split cross-domain Toolbox/SubToolbox test ownership
**Evidence:** STUDIO-44 records 49 cross-domain failures at its baseline; the tests span Toolbox, SubToolbox, and Script Architect ownership.
**Change:** Assign each test to its owning domain before changing assertions, then reconcile expectations against that owner's contract.
**Done when:** Each suite belongs to one domain owner and passes on the current branch.
**Effort:** L · **Risk:** Medium.

### 42. Consolidate duplicate Studio documentation and skills
**Evidence:** STUDIO-02 remains in progress. Two authoring guides coexist (`docs/Studio-Controls-Authoring-Guide.md` at 12.5 KB and `docs/ui/STUDIO_CONTROLS_AUTHORING_GUIDE.md` at 5.8 KB), the skill has a Claude and a Codex mirror, and 92 studio-named docs exist across `docs/`.
**Change:** Designate the active guide, preserve the donor through lossless consolidation, reconcile the skill mirrors to one canonical file, and register the result. Produce a no-loss receipt.
**Done when:** One active authoring guide and one skill entry point remain, with archived provenance and a passing documentation audit.
**Effort:** L · **Risk:** Low.

### 43. Integrate the 100-design register correctly
**Evidence:** The 2026-12-09 register lives on a donor branch that is three commits ahead and 566 behind; merging the branch wholesale is unsafe.
**Change:** Port only the register document onto a fresh branch from the default branch, reconcile its action vocabulary with the current ledger, and link it to the domain register.
**Done when:** The document is present on the default branch with reviewed provenance and no unrelated donor changes.
**Effort:** M · **Risk:** Low.

### 44. Certify the domain authority and refresh the ledger
**Evidence:** The domain authority reports `Last Audited Main SHA: null`. The task ledger contains 55 tasks: 33 done, 8 in progress, 9 needs-verification, 3 blocked, 2 open.
**Change:** Record the audited SHA, refresh the register snapshot from `docs/ui/studio-work/tasks.json`, and reconcile the 22 unfinished tasks against this list so no work is double-counted.
**Done when:** The authority names a current SHA and the register and ledger agree on every open task.
**Effort:** S · **Risk:** Low.

---

## F. Shell and surface migration (45–50)

### 45. Migrate the Toolbox shell
**Evidence:** `src/components/ToolboxUISystem.tsx` is 5,489 lines with 88 `text-black`, 27 `bg-black`, and 12 `#000` references; `Toolbox.tsx` is 1,460 lines with 18 black references. The audit measures 30 files importing the scaffold.
**Change:** Replace black/gray internals with palette and tier tokens, migrate bespoke buttons and fields to Studio primitives, and keep page CSS layout-only. Do this after items 2–6 so migrated controls inherit the corrected contract.
**Done when:** No prohibited black styling remains in the shell, and the highest-traffic tool page renders with Studio controls verified visually.
**Effort:** L · **Risk:** High.

### 46. Consolidate the dashboard widget system
**Evidence:** `src/views/dashboard/` contains 16 widget stylesheets and a 99-line `WidgetShell`; the 50-design audit describes roughly 25 competing CSS layers and 62 files referencing `WidgetShell`.
**Change:** Collapse widget CSS into owned families, make `WidgetShell` the single frame/header owner, and migrate widget controls to Studio primitives.
**Done when:** Widget families share one shell contract and no widget redefines primitive anatomy.
**Effort:** L · **Risk:** High.

### 47. Migrate PerformanceHub
**Evidence:** `src/views/PerformanceHub.tsx` is 5,819 lines with 83 black references and no Studio control usage.
**Change:** Rebuild page chrome and filter controls from Studio modules and primitives while preserving analytics calculations and chart composition.
**Done when:** The page uses Studio fields, dropdowns, toggles, and split modules, with charts unchanged, verified at desktop and mobile.
**Effort:** L · **Risk:** High.

### 48. Migrate Studio Hub, Settings, and Brain control surfaces
**Evidence:** `StudioHub.tsx` (123 lines) still uses black header styling; `Settings.tsx` (405 lines) and `BrainControlsPage` use bespoke form controls; the Brain surfaces have a documented Studio redraw contract.
**Change:** Adopt Studio type tokens and modules for page chrome, replace bespoke form controls with Studio switches, choices, and fields, and use the Brain status badge/indicator family.
**Done when:** Each surface renders only Studio controls and passes visual and interaction checks.
**Effort:** L · **Risk:** Medium.

### 49. Align Vault and Resource Library collections
**Evidence:** `CreatorVaultOS.tsx` is 4,502 lines; the Resource Library has a known two-line spacing defect and local primitive styling. Vault requires the registered spectrum-tag exception to be applied deliberately.
**Change:** Compose asset cards and resource rows from Studio upload frames, tags, split actions, and badges; fix two-line spacing; document the spectrum-tag exception at the use site.
**Done when:** Both surfaces use production primitives and the exception appears only where registered.
**Effort:** L · **Risk:** Medium.

### 50. Migrate navigation and unblock responsive decisions
**Evidence:** `AdaptiveNavigationShell.tsx` is 988 lines and still contains residual black styling references; STUDIO-35 and STUDIO-36 are blocked on breakpoint meaning and navigation integration, and STUDIO-09 is in progress on Layout Builder coverage.
**Change:** Resolve and document the breakpoint table first, then rebuild shell surfaces from Studio tokens with active states using the secondary pair. Verify every supported design, including side/arrow toggle variants, appears in Layout Builder.
**Done when:** The breakpoint contract is approved, the navigation shell is palette-driven, and Layout Builder coverage is verified against the catalog.
**Effort:** L · **Risk:** High.

---

## Recommended execution order

1. **Authority decisions (1, 44).** Settle tracking and record the audited SHA before touching values.
2. **Token and color migration (2–7).** One coherent PR series with regenerated CSS and token tests.
3. **Cascade ownership (8–16).** Start with the ownership guard (15), then split the system sheet (8) and retire overrides (10).
4. **Verification repair (17–25).** Fix the broken commands and stale assertions before relying on the suite as a gate.
5. **Primitive regressions (26–35).** Clear the punch list and the ARIA defect, then capture evidence.
6. **Catalog and docs (36–44).** Close API, module, taxonomy, and documentation drift.
7. **Surface migrations (45–50).** Only after steps 1–6, so migrated pages inherit a corrected system.

## What was not verified

Vitest, TypeScript, ESLint, the Vite build, and browser rendering were not run because dependencies are not installed in this checkout. The 28 failing assertions and the two audit crashes reported above come from dependency-free Node audit scripts and are reproducible. Catalog test baselines of 36/72 and 49 are historical figures from the task register, not fresh runs. Runtime claims in the audit documents were treated as unverified until matched to source.
