# Notebook fixes: upload frame, closeable badges, module header, chevrons, video catalog dropdown

- Receipt: R-2026-12-16-01
- Status: OPEN
- Tasks: STUDIO-56 (proposed; ledger row pending, see Known blockers)
- Branch/Commit: fix/studio-controls-notebook-fixes-2026-12-16 @ latest branch head (upload-frame integration and CPL follow-up committed 2026-12-17)

## Pre-work (write and save BEFORE editing code)

Prompt (verbatim, include notebook/screenshot descriptions):
User instruction 2026-12-16: "use studio controls skills and docs make sure changes are reflected in cpl" and "Branch all 7". Two handwritten notebook pages (transcribed):

Page 1 "FIXES"
1. UPLOAD FRAME: add upload + thumbnail icons to currently empty icon sections. Have double split badge show uploaded file title + change to two line text format if file name doesn't fit. Increase center circle size + formatting to show thumbnail & become 110% of frame height after upload, staying at 0x-0y centering and being slightly cut off at top + bottom. Badge placement doesn't change. For multiple files show thumbnail 3 seconds then fade animation 0.5 seconds to next image.
2. CLOSEABLE BADGES: unify design (no global/ladder/compare only). Add spacing between text + X button.
3. MULTI SECTION MODULE title/header text is too high.
4. Increase the weight of the chevrons in the divided up/down button design imported by side toggles + others to match the weight of the left/right button chevrons in bar toggles. They should look like a smaller version. Bring back the 'pop' growth animation on click for all chevron buttons. Make the dropdown spinning chevron weight + size = the left/right button chevron.

Page 2 "VIDEO CATALOG DROPDOWN"
5. Design split-left spectrum tags for the catalog dropdown views / length / date tags: views = eyeball icon, '#N' only in text area, remove 'views' text. Length = clock icon; 1 min 30 secs video = '1:30' not '00:01:30'. Date = simple calendar icon.
6. Add 16px square black badge with white #'s to top left of thumbnails in menu rows.
7. Make video title text styling match the 'SORT BY:' text styling in standard sized labeled double side toggle.

(Items 1-4 on page 1 count as items 1-4 of 7; page 2 bullets are items 5-7.)
Target: Studio Controls production primitives/CSS and the Confirmed Primitive Library (CPL) catalog, on this branch only.
Existing authorities read: AGENTS.md; .claude/skills/viewtube-studio-design/SKILL.md; docs/ui/studio-work/README.md, AGENT_PROMPT.md, tasks.json (through STUDIO-55; list truncated in read), receipts/_TEMPLATE.md.
Existing work checked (prior art, ledger, ideas, open PRs): STUDIO-17 (StudioVideoCatalogDropdown), STUDIO-50 (shared counter chevron design), STUDIO-52 (closeable badge size ladder), STUDIO-54 (video catalog row badges/filters, borderless closeable badges), STUDIO-45 (module body). Still to check: ideas.json, open PRs, Global Defaults exception index.
Convergence decision (which canonical owner; nothing parallel created): EXTEND existing owners only. Chevron weight: studio-control-value-toggles.css single chevron design (STUDIO-50). Video dropdown: StudioVideoCatalogDropdown. Badges: existing closeable badge module. Upload frame: existing upload frame primitive (to be located). No new primitive or stylesheet unless a gap is proven.
Files likely affected: src/studio-ui/primitives/ (video catalog dropdown, closeable badge, upload frame, chevron/split buttons), src/styles/studio-control-*.css, src/studio-ui/tokens.ts (only if values change; regenerate via emitter), confirmedCatalogTaxonomy.ts and StudioHubConfirmedPrimitiveCatalog.tsx, docs/domains/studio-controls/, docs/ui/studio-work/tasks.json.
Acceptance criteria: each of the 7 items matches the transcription above; CPL specimens render the changed production components; no hand-edited generated CSS; no black widget text/strokes except the explicitly requested black number badge.
Verification to run: npm run studio:tokens; npm run test:studio-controls; typecheck; build; npm run audit:studio-work -- check; before/after screenshots opened and analyzed at desktop and phone width.
Known blockers: Authoring session has GitHub remote access only: no checkout, browser, test runner or screenshot capture. Therefore verification status will be at most 'source inspected' and the ledger status must be needs-verification. tasks.json could not be safely rewritten from a truncated read; ledger row STUDIO-56 must be added with a full-file edit or locally. Ambiguity: notebook says closeable badges 'no global/ladder/compare only' (read as: unify the Compare-only closeable badge design, excluding Global and Ladder); confirm.

## Progress (2026-12-16 to 2026-12-17, remote edits only, nothing run or screenshotted)

- Item 4 (chevrons): studio-chevron-button.css (stacked up/down stroke = 2.5*.82/.41), studio-chevron-motion.css (dropdown/collapsing/legend chevrons 82% box + 2.5 stroke + vt-studio-chevron-pop), studio-side-counter-chevron-centering.test.mjs updated. Commit 2755929.
- Items 6, 7 (video catalog rows): row number badge + SORT BY: title typography in StudioVideoCatalogDropdown.tsx and studio-video-catalog-dropdown.css. Commit 9ea3578.
- Item 5 (split-left tags): NEW StudioSplitLeftSpectrumTag.tsx + studio-split-left-spectrum-tag.css + scripts/audit/studio-split-left-spectrum-tag.test.mjs; video catalog rows use Eye / Clock / Calendar tags with value-only text and m:ss length. Commit de8c1eb. Registered in the public barrel (src/studio-ui/index.ts) and given a tagged specimen (data-vt-library-specimen) in StudioConfirmedNewDesignSpecimens.tsx, which the Direct Primitive Representatives section mounts.
- Gap recorded: the new tag is not yet in CONFIRMED_CATALOG_REQUIRED_EXPORTS (confirmedCatalogTaxonomy.ts) and has no Global Defaults / exception-index entry; the catalog test hard-codes nested-specimen names, so adding it needs a coordinated edit of the taxonomy and confirmedCatalogCoverage.test.ts. Item 1 (upload frame): wired `studio-upload-frame-thumbnails.css` into `StudioControls.tsx`; added image/video file-list selection, per-image object URLs with cleanup, 3-second thumbnail cycling, 0.5-second cross-fade classes, oversized centered image disc, upload/image badge rail icons, and measured two-line filename treatment. Existing single-file callback remains first-file semantics; `onFilesChange` continues to receive the original FileList. Commits 4d0f3a2 (regression contract), 021d3c5 (implementation), 3cff297 (CPL update); 09b9d62 (preserve original badge positioning by keeping the badge inside the center layout container).
- CPL: expanded the existing Upload Frame family with the multiple-image specimen and updated its documented behavior/provenance to include the new stylesheet.
- Items 2, 3 not started.

## Post-work (fill when done; set Status: CLOSED)

Canonical owner:
Files changed:
Before/after screenshots (paths + what was seen when opened):
Tests/build/runtime evidence (commands and results; baseline comparison):
Fixed:
Remaining:
Blocked/at-risk:
Exact next action:
