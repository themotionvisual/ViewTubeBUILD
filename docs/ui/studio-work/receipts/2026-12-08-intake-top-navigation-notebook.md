# Intake: sliding-accordion top navigation (notebook, 2026-12-08)

- Receipt: R-2026-12-08-01
- Status: OPEN
- Tasks: STUDIO-33, STUDIO-34, STUDIO-35, STUDIO-36
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ intake only (no code changed)

## Pre-work (intake; written before any code)

Prompt (verbatim transcription of the notebook photo; the message had no typed text):
- Top of page: "4 SIZES WITH DEFAULTS + SETTINGS AND OPTIONS TO CHANGE". Sketch table, rows MOBILE / TABLET / SCREEN / BIG-SCREEN with columns that read: "NO SCROLL BAR" | "ONE SUB, COLUMN WIDE" | "1 WIDGET", "2 WIDGETS" | "TOP NAV ACCORD" + "SIDE OR TOP BUTTONS OR ACCORD"; SCREEN "12 SUBS" -> "4"; BIG-SCREEN "12 1/2 + 3 SUBS" -> "4 ORS" (handwriting partly ambiguous; two phone/tablet outline sketches at left).
- Wireframe of a bar: [back chevron] [VIEW TUBE logo] [4-square dashboard icon] [DASHBOARD] [calculator-like icon] [clapperboard icon] [video/door icon] [ACCOUNT v] [3-line menu icon], with a thin connected strip of small tab marks underneath.
- "CHANGE TOP NAVIGATION TO SLIDING ACCORDIAN DESIGN WITH CONNECTED SMALL NAV MAP CONNECTED UNDER THAT SHOWS ALL BUTTONS + HIGHLIGHTS SELECTED. APX. 2:1 RECTANGLE. VIEW TUBE LOGO FIXED LEFT + ACCOUNT DROPDOWN BOX + "GREEN LINES" ICON BUTTON FOR OPENING LARGE VERTICAL NAVIGATION FIXED RIGHT"
- "ADD NEW "MOUSE HOVER" DESIGN VARIANT / VERSION OF THE COMPONENT TO THE STUDIO UI SYSTEM + CPL THAT OPENS SECTION WHEN ICON IS HOVERED. TEXT AND OR ICON TURNS BLACK WHEN SELECTED. ADD SMALL SMOOTH POP / SIZE GROWTH ANIMATIONS TO TEXT/ICONS FOR HOVER + CLICK"
Target: new Studio UI primitive (sliding accordion top navigation + nav map + hover variant) in the primitive system and the Confirmed Primitive Library; later production wiring into the app top bar.
Existing authorities read: workbook, studio-work README/AGENT_PROMPT.
Existing work checked (prior art): `StudioSplitAccordion`, `StudioPanelAccordion`, `StudioMultiSectionModule` (accordion primitives); production top bar is `src/components/navigation/AdaptiveNavigationShell.tsx` (+ `adaptive-navigation.css`, `ApplicationAccountMenu.tsx`, `navigationContract.ts`) which already has top/sidebar layouts and a mobile mode. No existing sliding-accordion top-nav primitive.
Convergence decision: extend `StudioSplitAccordion` (new `variant="hover"` + `openOnHover`), reuse `makeViewTubeNavigationItems()` for the specimen; do not fork the shell or create a new primitive. Production wiring is a separate gated task.
User clarification (2026-12-08, answer to scope question): "The original design already exists: StudioSplitAccordion — TSX src/studio-ui/primitives/StudioSplitAccordion.tsx, CSS src/styles/studio-split-accordion.css, 44px / 28px / 12px, secondary icon rails, primary content panels, buildTri staggered train; specimens src/components/studio-hub/StudioSplitAccordionCatalogSpecimens.tsx". => Do NOT build a new primitive; extend StudioSplitAccordion.
Pass 1 scope (this pass): STUDIO-34 only — add the mouse-hover design variant + pop/size-growth animations to StudioSplitAccordion and a CPL specimen. STUDIO-33 (nav map, fixed-left logo / fixed-right account + menu composition), STUDIO-35 (four size classes) and STUDIO-36 (production wiring) stay open.
Open questions (superseded/answered above, kept for the record): (1) primitive + CPL specimen only, or also wire into the live top bar now; (2) meaning of the 4-size table columns; (3) what the "small nav map" shows when the bar is collapsed; (4) icon for the "green lines" button (existing hamburger?).
Acceptance criteria (STUDIO-34): hovering a rail icon with a mouse opens that section (touch/keyboard unchanged); selected icon and text are black on the pair fill while unselected ones are coloured on black; icon and label pop (small smooth size growth) on hover and on click/selection; reduced-motion disables it; a Standard and a Compact specimen appear in the CPL; before/after screenshots analyzed.
Known blockers: none; waiting on scope answers.

## Post-work (fill when done; set Status: CLOSED)

Canonical owner:
Files changed:
Before/after screenshots (paths + what was seen when opened):
Tests/build/runtime evidence (commands and results; baseline comparison):
Fixed:
Remaining:
Blocked/at-risk:
Exact next action:

## Progress log (pass 1, STUDIO-34) — receipt stays OPEN: STUDIO-33/35/36 not started

Canonical owner: `StudioSplitAccordion` (`src/studio-ui/primitives/StudioSplitAccordion.tsx`, `src/styles/studio-split-accordion.css`); specimens in `StudioSplitAccordionCatalogSpecimens.tsx`.
Files changed: the three above + `StudioSplitAccordion.test.tsx` (+2 tests), this receipt, `tasks.json`.
What shipped: `variant="hover"` and `openOnHover` (default on for the hover variant; mouse pointers only, 70ms hover intent via `hoverIntentMs`; click, touch and arrow keys unchanged); black rail with coloured icons/text, selected icon and text black on the pair fill; hover scale 1.16, press 0.92, selection pop keyframes; `prefers-reduced-motion` disables them; two CPL specimens (Standard, Compact) reusing `makeViewTubeNavigationItems()`.
Screenshots analyzed (scratchpad lib2): `hov-real.png` (hover Standard/Compact with real SVG icons + unchanged saturated control): closed icons coloured on black, hovered section opened with pair-fill icon rail and black icon/text, saturated default unchanged. `hov-1.png` (real catalog): selected panel black text on lime; icons blank only because the harness stubs the icon libraries.
Runtime evidence (Playwright, real catalog bundle): hover opens the hovered section after the intent delay; fast sweep does not open every icon passed; click still selects; computed colours selected trigger rgb(63,238,86)/#000, panel rgb(192,242,64)/#000, closed trigger #000/coral; hover scale 1.16 then settles to 1; no page errors.
Not run: vitest and tsc (dependencies unavailable in the sandbox); audit matrix test unchanged (see commit message).
