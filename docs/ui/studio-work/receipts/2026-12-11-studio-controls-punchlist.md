# Studio Controls eleven-item punch list

- Receipt: R-2026-12-11-01
- Status: OPEN
- Tasks: STUDIO-54
- Branch/Commit: fix/studio-controls-punchlist-2026-12-11 @ 00b632d -> pending

## Pre-work (write and save BEFORE editing code)

Prompt (verbatim, include notebook/screenshot descriptions): "Viewtubeconor/viewtube repo default branch / Component library confirmed primitives toolbox on the development page. / make a list of all designs. Which are not included in the direct primitives section? Or in the library altogether. That are in the Studio Control System code / fix the circle refresh button. And some of the double split control components and primitives. It should not have a border. It should just be a standard split rail section with a standard icon. Sizing? Above a secondary colored split. Sectionuse the double arrow circle. Animated icon that's in the animated square icon button variants. That spins when you. Click it. It should have no circle border around it or different color. Background / Reestablish the wide character width block style caret cursor for all text input, text fields, text areas, etc. That used to be on the branch. Currently it is showing a primary colored skinny caret on both mobile Safari and Chrome. Eliminate whatever overrides might be causing this and reestablish the block caret / Remove the border from the closable badge designs / Make sure the closable badges are importing the global default settings for text size, text weight, stroke width, font, and other settings for its size bracket. The only thing it shouldn't be importing is the color of the text and the text stroke / Make sure the square icon button is not importing the same icon styles and sizing as the circle icon button. But instead uses the global defaults for the split rail sections and icon sizings for its size bracket / Remove the corner radius from the border stroke on the interior vertical dividers of the square icon button group / Remove the primary colored body background and inline stroke recently added to module body sections / make sure that the bar toggle— Split number section uses the same import source and styling as the— Slider controls split number sections do / Reestablish the sixteen by nine thumbnail split left section in the video dropdown menus. Also add the two compact toggles below the search bar to the space underneath the search bar component within the primary colored background row Ensure all three badges in the video rows are aligned to the right and the same width. Use the X slash X slash XX date styling and the X colon XX colon XX time styling. Prioritize the use of three characters in the views badge whenever possible. For example, 100 views or 1.1K views or 22M views, etc / Double the distances in the beta button alignment and transition styling. For example 6x6 instead of 3x3"

Target: fix eleven reported Studio Controls regressions and produce the missing-design audit list.

Existing authorities read: AGENTS.md, CLAUDE.md, docs/ui/studio-work/AGENT_PROMPT.md, docs/ui/studio-work/tasks.json, studio-control-entry.css import order, studio-split-icon-section.css, studio-control-system.css, studio-control-requested-refinements-2026-12-09.css, studio-text-caret.css, studio-video-catalog-dropdown.css, studio-beta-button-design.css, confirmedCatalogTaxonomy.ts.

Existing work checked (prior art, ledger, ideas, open PRs): ledger STUDIO-01 records a red-test baseline (104 failures at the base commit); existing refinements sheet 2026-12-09 owns several of the reported regressions; no open duplicate for this punch list.

Convergence decision (which canonical owner; nothing parallel created): extend the existing owners — studio-control-requested-refinements-2026-12-09.css for the regression layer, studio-control-system.css for badge typography and the shared slider/bar readout, studio-split-icon-section.css for icon geometry, studio-video-catalog-dropdown.css for the catalog, studio-beta-button-design.css for beta travel.

Files likely affected: the five CSS files above, StudioControls.tsx, StudioVideoCatalogDropdown.tsx, studio-control-contract.test.ts, plus governance files.

Acceptance criteria: refresh reset uses a borderless standard split-rail section and a spinning double-arrow icon; caret remains a single-source block declaration; closeable badges are borderless and take typography from the shared bracket tokens except text colour and text stroke; square icon button no longer shares the circle icon box; icon-group interior dividers are square; module bodies have no fill/stroke; bar-toggle readout shares the slider readout rule; video rows keep a 16:9 split-left thumb, filters sit in the primary search row, the three statistic badges are equal width and right aligned with 3-character views, M/D/YY date and HH:MM:SS time; beta travel doubles to 6px/3px.

Verification to run: node --test on split-icon-single-source, studio-text-field-contract, studio-beta-button-scope, studio-controls-requested-change, studio-counter-primitives, studio-dropdown-counter-slider-contract, studio-control-css-ownership, studio-counter-dropdown-regression; npm run audit:studio-work -- check; rendered before/after screenshots.

Known blockers: node_modules is not installed in this clone, so vitest suites cannot run here. `caret-shape: block` has no Safari/iOS support and the domain contract forbids simulating text insertion with a fake overlay, so the block caret cannot be produced in Safari by CSS; Chrome 144+ supports the property natively.

## Post-work (fill when done; set Status: CLOSED)

Canonical owner: pending verification
Files changed: pending verification
Before/after screenshots (paths + what was seen when opened): pending — needs rendered capture
Tests/build/runtime evidence (commands and results; baseline comparison): node --test batches match the base-commit failure set exactly (5/5 and 16/16 identical failures before and after), so no new failures introduced
Fixed: pending verification
Remaining: pending verification
Blocked/at-risk: rendered screenshot verification and vitest runs
Exact next action: install dependencies, capture rendered before/after screenshots, then close this receipt
