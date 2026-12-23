# Add missing production primitives to the CPL

- Receipt: R-2026-12-08-37
- Status: CLOSED
- Tasks: STUDIO-37
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ 0ec5158

## Pre-work (write and save BEFORE editing code)

Prompt (verbatim):
> Are there other designs not in the cpl? [assistant listed 9 production components not referenced by the catalog] Go

Target: StudioTooltip, StudioPopover, StudioModal, StudioDrawer, StudioAlert, StudioToastStack, StudioVideoStandIn, StudioChoice, StudioSimpleDropdown each get a catalog specimen importing the production component.
Existing authorities read: AGENT_PROMPT.md, README.md, confirmedCatalogTaxonomy.ts, StudioOverlays.tsx.
Existing work checked: overlays committed in 3aeb928 without catalog rows; scan of studio-ui exports vs catalog found exactly these 9.
Convergence decision: catalog rows only; new "Overlays & Feedback" family in confirmedCatalogTaxonomy.ts; no new primitives.
Files likely affected: StudioHubConfirmedPrimitiveCatalog.tsx, confirmedCatalogTaxonomy.ts, confirmedCatalogRecovery.test.ts.
Acceptance criteria: each of the 9 appears in the catalog with data-vt-library-component, listed in required exports, family classified; rendered with no page errors.
Verification to run: harness render + screenshot, studio audits, audit:studio-work.
Known blockers: vitest offline.

## Post-work (CLOSED)

Canonical owner: StudioHubConfirmedPrimitiveCatalog.tsx + confirmedCatalogTaxonomy.ts (families); dropdown row geometry in src/styles/studio-dropdown-geometry.css.
Files changed: StudioHubConfirmedPrimitiveCatalog.tsx (OverlaySpecimens, DataVisualSpecimens, VideoStandIn family; fixed a ReferenceError I had introduced by placing the Data Visual specimens where their state did not exist; intro paragraph now routed to the header instead of the Unsorted section), confirmedCatalogTaxonomy.ts (new "Overlays & Feedback" family, inventory, required exports, classifiers), confirmedCatalogRecovery.test.ts, StudioControls.tsx (legend menu now carries data-size), studio-dropdown-geometry.css (tier row rules).
Before/after screenshots: Whole catalog rendered in Chrome (harness, 900-1000px). Overlays & Feedback family opened: tooltip and popover triggers, three alert tones with action and dismiss, modal, drawer and toast buttons, toast showing "SAVED / Project updated". Opened modal screenshot showed a pink title with close rail, body text, and CANCEL / DELETE buttons sized to their labels. StudioVideoStandIn and StudioDataVisualModule render (component counts 1 and 3). Unsorted section: only the intro paragraph was in it, now moved out.
Tests/build/runtime evidence: Playwright opened all 63 dropdown triggers in the catalog; menus rendered, in view, 0 page errors. Measured option rows before: legend menus 45-48 / 30-32 / 43-44 / 43-44 px at standard / compact / mini / micro, simple dropdown rows had a 3px stroke and 3px margin on every tier. After: rows are exactly 60 / 44 / 28 / 20 / 12 px with 3 / 3 / 2 / 1.5 / 1 px strokes. Scoped !important on border-width and margin-bottom because option buttons carry data-vt-studio-control. Note the earlier harness lacked studio-dropdown-geometry.css (loaded only by main.tsx); remeasured with it. vitest could not run (offline).
Fixed: nine components added or confirmed; dropdown open-menu row geometry follows tiers; legend menu size attribute.
Remaining: Publishing Card clips its content at the Standard tier (SELECT and +ADD truncated, menus covered by the upload frame inside the card's overflow:hidden); Primitive Grid dropdown cell overlapped by a side counter in my harness (may be harness-only); menus are not portaled (STUDIO-16); StudioSimpleDropdown and StudioChoice are covered in the Complete catalog, not the Confirmed one.
Blocked/at-risk: none.
Exact next action: audit the Publishing Card at all tiers and decide portal vs overflow visible for card dropdowns.

Addendum 2026-12-08 (user report: 27 modules listed under Unsorted on the deployed library): cause was the family classifier matching components by function name, which production builds minify. Reproduced with a minified esbuild bundle of the catalog (Unsorted listed exactly the user's modules), fixed by explicit displayName on the 20 name-classified family components in StudioHubConfirmedPrimitiveCatalog.tsx, re-measured with the minified bundle: Unsorted section empty, all 16 families populated. Regression assertion added in studio-controls-requested-change.test.mjs. The duplicate src/components/StudioHubConfirmedPrimitiveCatalog.tsx is not imported by anything and is left for a consolidation task.
