# Studio Controls notebook fixes, 2026-12-16 / 2026-12-17

Record of the seven handwritten notebook items, the follow-up decisions made while implementing them, the owning files, and what is still unverified. Receipt: `docs/ui/studio-work/receipts/2026-12-16-notebook-fixes-chevrons-upload-catalog.md` (R-2026-12-16-01, still OPEN).

Pull requests: #176 (item 4, items 5-7), #179 (upload frame item 1, tag registration, CPL), #181 (items 2 and 3 stylesheets, draft).

**Verification status for every item:** authored through remote GitHub edits only. No typecheck, test run, build or screenshots have been done. Treat all visual values below as intent until checked on phone and desktop.

## 1. Upload frame (`StudioUploadFrame`, in `StudioControls.tsx`)

- The production frame is the ringed, layered canvas in `StudioControls.tsx`. The separate `StudioUploadFrame.tsx` file is an unused rewrite candidate with a different DOM and API; it is not the owner and must not be exported or imported.
- Left badge rail shows an upload icon, right rail an image icon. The badge shows the uploaded file name and switches to the global two-line style (half size, up to two lines, badge grows) only when the name does not fit on one line.
- After upload the centre circle is 110% of the frame height (`68.75cqw` on the 16:9 frame), stays centred and is clipped slightly at the top and bottom. Badge placement is unchanged. The Publishing Card keeps its own `has-img` sizing.
- Several files: each thumbnail shows for 3s, then cross-fades over 0.5s (reduced motion: no fade). Preview URLs are revoked on replace and unmount.
- Owners: `studio-upload-frame-thumbnails.css` (new layer on top of the geometry sheets), markup and timers in `StudioControls.tsx`.
- Check: disc size where `cqw` resolves, badge growth direction, Publishing Card unchanged.

## 2. Closeable badges (`StudioCloseableBadge`, `StudioEditableCloseableBadge`)

- One design across the size ladder 60 / 44 / 28 / 20 / 12. There is no separate "compact" badge outside the compact tier; the standalone compact specimens are removed from the CPL and the editable badge is shown in the ladder.
- Content width, never auto or full width. Gap between text and close button is twice the tier stroke (6 / 6 / 4 / 3 / 2px).
- Icons are 30% heavier (stroke 1.8 to 2.34).
- Editable badge: in edit mode the whole badge becomes a pill text input at the badge height with full radius, using the text input recipe (50% white / 50% primary fill, primary text, black stroke, primary inset stroke; focus 15% primary fill, black text, secondary outline at 65% of the stroke).
- Owner: `studio-closeable-badge-unified.css` (imported from `StudioControls.tsx`).
- Exception register: `closeableBadge` in `STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS` still describes the 0px border and the 80% close control; update it when the editing state is verified.

## 3. Multi-section module header

- Header text sits about 0.1em lower: the label gets `padding-top: 0.2em` (about 3.7px at the standard tier), measured from a phone render where the cap top was about 3.7px from the header top and the baseline about 10.7px from the bottom. The rail icon is unchanged.
- Owner: `studio-multi-section-module-header.css` (imported from `StudioMultiSectionModule.tsx`).

## 4. Chevrons

See `docs/PRIMITIVE_SIDE_RAIL_CONTRACT.md`. Stacked up/down chevrons match the left/right bar-toggle weight at a smaller size, every spinning dropdown chevron uses the same 82% box and stroke 2.5, and every chevron button pops on click through the delegated listener in `studioChevronPop.ts`.

## 5. Video catalog tags (`StudioSplitLeftSpectrumTag`)

- Views = eye icon + number only (for example `1.2K`, no word "views"). Length = clock icon, `m:ss`, hours only when present (`1:30`, not `00:01:30`). Date = calendar icon.
- Design (revised 2026-12-17): the simple Spectrum Tag with no icon section and no divider. The icon sits at the left inside the single tinted body, in the text colour with a matching heavy stroke (2.75). 16px and 20px brackets, 2px border, same colour recipe as `StudioSpectrumTag` (35% fill, 50% border blend).
- The component name still says "SplitLeft" although it no longer has a split. Renaming it (for example to `StudioIconSpectrumTag`) needs a local `git mv` plus barrel, specimen and test updates.
- Owners: `StudioSplitLeftSpectrumTag.tsx`, `studio-split-left-spectrum-tag.css`; exported from `src/studio-ui/index.ts`; specimen in `StudioConfirmedNewDesignSpecimens.tsx`; audit test `scripts/audit/studio-split-left-spectrum-tag.test.mjs`.
- Not done: add to `CONFIRMED_CATALOG_REQUIRED_EXPORTS` (needs a coordinated edit of `confirmedCatalogCoverage.test.ts`, which hard-codes the nested-specimen names), and add an entry to the Global Defaults exception index (16px / 20px brackets, same as the `vaultSpectrumTag` exception).

## 6. Row number badge

- Black badge, white number, flush top-left of each thumbnail. Height 16px; width 14px minimum, growing only for two-digit numbers; number 12px; bottom-right corner radius 4px.
- The number is the row position in the current sorted and filtered list.

## 7. Video title typography and 3-line titles

- Row and two-line trigger titles use the `SORT BY:` label type of the labeled double side toggle: 0.42 of the control type size, weight 1000, line height 1, no tracking, 0.35px text stroke, uppercase.
- Row titles may use up to three lines. Rows keep the base height and grow for a third line; the thumbnail then covers the taller cell.
- Owner: `studio-video-catalog-dropdown.css`.

## Open items

- Run `npm run test:studio-controls`, `npm run typecheck`, `npm run build`, `npm run audit:studio-work -- check`, then take and review desktop and phone screenshots for every item above.
- Add the STUDIO-56 row to `docs/ui/studio-work/tasks.json` with a full-file edit made locally.
- Wire the two #181 imports, update the CPL specimens for closeable badges, and close the receipt once verified.
