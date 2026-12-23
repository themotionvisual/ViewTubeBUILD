# Viewtube Vault: Ideas and Implementation Plan

Nov 29, 2026 · @Conor

## Analysis: how the vault works today

Import, tags and groups already exist in the vault but are split across several places and stored three different ways, so the requested changes are mostly consolidation, not new storage. This is a static read of branch `fix/studio-controls-regression-recovery-2026-10-31` at commit `d2fc10b` (2026-11-30). I did not run the app or the tests.

**Structure**

- The page is one 4,254-line component, `src/views/CreatorVaultOS.tsx`. It hosts these panels: Asset Library, Image Workbench, Video Workbench, Compare & Versions, Import & Tags, Text Editor, Workspace Notes, Task Center, Asset Health, Relationships & Duplicates, Inspector, plus Quick Look.
- Panel order and visibility persist in `src/services/vaultWorkspaceState.ts` (localStorage `vt_creator_vault_workspace_v1`).
- Assets live in localStorage (`vt_creator_vault_assets_v1`) behind `src/services/vaultAdapter.ts`. The library reads them through `searchVaultAssets`.
- Import runs `stageFiles`: browser metadata, SHA-256 hash, preview, EXIF, perceptual hash and palette, then a `PendingVaultImport`. Mode is DIRECT or STAGED.
- "Groups" is really three overlapping things: Projects (`asset.projectName`), manual Collections (`vaultManualCollections.ts`, membership stored on the collection as `assetIds`, one can be the Brand Kit) and Smart Collections (saved filters, `vaultCollections.ts`).
- Tags are free strings on `asset.tags`. The library filter holds one tag (`selectedTag`), although `searchVaultAssets` already accepts `tags[]` and `tagMode: "all" | "any"`.
- `StudioLegendMultiDropdown` (`src/studio-ui/primitives/StudioControls.tsx`) already supports multi-select, a clear button and a `+N` badge. Sort, View and State use it today in single mode.

**Problems found**

| # | Finding | Evidence | Effect |
| --- | --- | --- | --- |
| A | The Type dropdown is redundant and wrong in places | `inferVaultAssetKind` sets `kind` from MIME only; the row dropdown then lets the user override it with 9 options, including `template` and `generated`, which no file can be | A .zip or a file with an empty MIME becomes `other`; the manual override adds a step and a way to mislabel |
| B | A hidden default tag | `importTags` starts as `["imported"]`, but the apply bar only renders the 10 `CORE_TAGS` chips | Every import carries a tag the user cannot see or remove from the bar |
| C | Bulk tagging at import is limited | The apply bar offers only `CORE_TAGS`; custom tags are typed per row with Enter | No "add this tag to these 5 files" |
| D | No group at import; project is free text | `importProject` is a string read at ingest time, not stage time, and sets `projectName` only | Changing the field after staging changes every pending item; no link to the `brain.projects` IDs that Group Builder uses |
| E | Group filtering can drop assets | `visibleAssets` calls `searchVaultAssets({ limit: 100 })`, then applies project and collection scoping afterwards | A group whose members fall outside the first 100 sorted results shows incomplete |
| F | Group scope is not remembered | `activeCollectionId` and `explorerProject` are plain `useState`; `selectedTag` is persisted | Reload loses the group view |
| G | Tag case mismatch | Search lowercases tags, but `availableTags` is a case-sensitive `Set` and `selectedTag` matches exactly | "Brand" and "brand" list as two tags |
| H | Unstable hotkeys | Keys 1–9 index into the alphabetical `availableTags` | Adding a tag silently remaps every hotkey |
| I | Tag filter appears in four places | Filters panel, Import & Tags (TAGS mode), the active-filter chip, per-card editor | Same control, different states, extra code |
| J | Weak test coverage for these flows | `CreatorVaultOS.pendingTags.test.ts` and `zoneTag.test.ts` assert that source text contains strings | They would pass with broken behavior |

## 50 ideas to improve the vault

The ideas are grouped by area. Items marked **Plan** are carried into the implementation plan below; the rest are candidates to sequence later. Letters in brackets refer to the problems in the analysis table.

### Import and tagging (1–10)

| # | Idea | Why |
| --- | --- | --- |
| 1 | Remove the per-file Type dropdown and show the detected type as a read-only badge (**Plan**) | Type is inferred already; the override adds a step (A) |
| 2 | Detect type from MIME, then file extension, then the first bytes (magic numbers) (**Plan**) | Fixes .zip, extensionless and empty-MIME files landing in `other` (A) |
| 3 | One "Apply to all" bar for tags, groups and project above the staging tray (**Plan**) | Replaces scattered controls with one place (C, D) |
| 4 | Row checkboxes in staging so tags and groups can target selected rows only (**Plan**) | Gives single and multi-asset tagging at import |
| 5 | Tag chip input with suggestions from existing tags, Enter or comma to add, paste splits on commas (**Plan**) | Replaces the Enter-only text box (C) |
| 6 | Show the default `imported` tag as a removable chip (**Plan**) | Hidden default today (B) |
| 7 | Group multi-select at import, plus an inline "+ New group" field (**Plan**) | No group choice at import today (D) |
| 8 | Replace DIRECT/STAGED with one "Skip review when no duplicates" checkbox (**Plan**) | Two modes for one decision |
| 9 | Per-file progress, retry on failed preflight, and a summary ("12 imported, 2 duplicates, 1 failed") | Failures currently return a bare pending item with no visible reason |
| 10 | Folder drop and paste-from-clipboard import | Faster intake of batches and screenshots |

### Groups (11–20)

| # | Idea | Why |
| --- | --- | --- |
| 11 | Show "Groups" in the UI for manual collections; keep the storage key and Brand Kit role (**Plan**) | One concept instead of three names |
| 12 | Library-top Groups legend multi-select with SHOW ALL as the clear action (**Plan**) | The requested control |
| 13 | Include an "Ungrouped" entry and a live count on every option (**Plan**) | Lets users find assets not yet organized |
| 14 | Apply group filtering before the 100-result cap (**Plan**) | Group views drop assets today (E) |
| 15 | Persist selected groups in workspace state (**Plan**) | Lost on reload (F) |
| 16 | Drag selected assets onto a group in the legend to add them | Faster than the Group Builder form |
| 17 | Remove stale asset IDs from groups when an asset is deleted | Confirmed: deleteVaultAsset removes the asset but not its ID from collections, so counts based on assetIds.length overcount. Group counts must come from live assets. |
| 18 | Collapse Group Builder's 14 controls into create, add, remove, rename, delete | Too many buttons for five actions |
| 19 | Group colors and emoji shown on cards as small badges | Shows membership without opening anything |
| 20 | Group reordering and pinning | Frequently used groups stay on top |

### Tags (21–28)

| # | Idea | Why |
| --- | --- | --- |
| 21 | Library-top Tags legend multi-select with ANY/ALL match switch (**Plan**) | The requested control |
| 22 | Case-insensitive tag identity, one canonical display form (**Plan**) | "Brand" and "brand" today (G) |
| 23 | Migrate the single `selectedTag` to `selectedTags[]` (**Plan**) | Same state, multiple values |
| 24 | Tag counts and "untagged" option in the legend | Shows where tagging is incomplete |
| 25 | Rename or merge a tag across all assets | Fixes typos in one action |
| 26 | Make hotkeys 1–9 follow a pinned, user-ordered set | Alphabetical mapping shifts (H) |
| 27 | Remove the duplicate tag filter from Import & Tags (**Plan**) | Four places today (I) |
| 28 | Accept AI tag suggestions in bulk, using the existing Suggest Tags flow | Reuses `requestVaultTagSuggestions` |

### Library and filters (29–36)

| # | Idea | Why |
| --- | --- | --- |
| 29 | Raise or remove the 100-asset cap with windowed rendering | Silent truncation |
| 30 | One active-filter row showing group, tag, state and kind chips with a single "Clear all" | Filters are scattered |
| 31 | Result count, "N of M" beside the filter row | Users cannot see what is hidden |
| 32 | Empty state that says which filter caused zero results and offers to clear it | Dead end today |
| 33 | Save the current group + tag + sort combination as a named view (extends Smart Collections) | Reuses saved filters |
| 34 | Search with `tag:` and `group:` operators | Power-user shortcut |
| 35 | Debounced search and memoized haystack (the search stringifies all metadata per asset per keystroke) | `JSON.stringify(asset.metadata)` runs inside the filter loop |
| 36 | Keyboard: `G` opens Groups, `T` opens Tags | Matches existing `Cmd+K`/`Cmd+G` pattern |

### Visual communication and controls (37–44)

| # | Idea | Why |
| --- | --- | --- |
| 37 | Active filters change the legend trigger style (filled when something is selected) | Makes "filtered" obvious at a glance |
| 38 | Show a "Filtered: N of M" banner above the grid when any filter is on | Prevents "where did my assets go" |
| 39 | Staging rows show a status strip: READY, DUPLICATE, FAILED, with color and icon, not color alone | Clearer than text lines |
| 40 | Detected-type badge with the same icon set the cards use | Visual consistency |
| 41 | Disable controls with a stated reason (tooltip and `aria-disabled`) instead of silently greying | Matches the workbench capability chips |
| 42 | Mobile sheet for Groups and Tags legends matching the existing filter sheet | Keeps the phone layout usable |
| 43 | Group membership dots on cards | See organization without opening |
| 44 | Consistent button tones: reserve pink for destructive and green for create | Tones are mixed today |

### Integration, optimization and quality (45–50)

| # | Idea | Why |
| --- | --- | --- |
| 45 | Move import, group and tag logic out of the 4,254-line view into pure service functions with unit tests (**Plan**) | Existing tests only check source strings (J) |
| 46 | Batch collection writes: one write per group, not per asset (**Plan**) | addVaultAsset reads and rewrites all stored assets per asset, so a 20-file import does 20 full rewrites |
| 47 | Use `brain.projects` IDs for the import project field | Links to canonical project identity (D) |
| 48 | Surface localStorage usage and warn before the quota is reached | Assets, previews and collections all live there |
| 49 | Record import and group changes in the operation ledger so they appear in Task Center | Reuses `vaultOperationLedger` |
| 50 | Add the new controls to `docs/vault/VAULT_ACTION_CAPABILITY_MAP` and the Studio component inventory | Keeps the capability map truthful |

## Plan 1: simplify Import & Tags and drop file type selection

Import & Tags becomes one flow: drop files, review a staging tray, apply tags and groups to everything or to selected rows, then import. The TAGS/IMPORT toggle, the DIRECT/STAGED toggle and the Type dropdown all go.

**Target flow**

1. Drop or choose files (also still accepted anywhere on the page, as today).
2. Each file is analyzed as today (metadata, hash, preview, EXIF, perceptual hash, palette) and appears as a row with a detected-type badge.
3. An **Apply to all** bar sits above the tray: tag chip input, Groups multi-select, optional project.
4. Rows have checkboxes. With rows checked, a second bar reads **Apply to N selected** with the same tag and group controls. Each row also keeps its own tag chips and group chips.
5. **Import** commits all rows (or only checked rows). A checkbox, **Skip review when no duplicates**, imports unique files immediately and holds duplicates, which is today's DIRECT behavior.

**Changes by file**

| File | Change |
| --- | --- |
| `src/services/vaultImport.ts` | Make `inferVaultAssetKind` async-capable: MIME first, then extension map (zip, md, csv, ttf, otf, woff, psd, etc.), then first-bytes sniff for empty or generic MIME. Add `groupIds: string[]` to `PendingVaultImport`. Add pure helpers: `addTagsToPending(items, ids, tags)`, `addGroupsToPending(items, ids, groupIds)`, `normalizeTag`. Remove `kind` from the patchable fields. |
| `src/services/vaultManualCollections.ts` | Add `addAssetsToVaultCollections(groupIds, assetIds)`, a single read and write for many groups. |
| `src/services/vaultAdapter.ts` | Add `createImportedVaultAssets(inputs[])` that reads and writes storage once for the whole batch; today each asset does a full read and write. |
| `src/views/CreatorVaultOS.tsx` | Delete the Type `SubToolboxDropdownControl` and `importTagsMode` toggle use. Replace `importTags`, `importProject`, `importMode` with a single `importDefaults` object `{ tags, groupIds, projectName, skipReview }`. Apply defaults when staging, not when ingesting, so editing them later does not rewrite staged rows. After ingest, add the new asset IDs to each chosen group. |
| `src/services/vaultWorkspaceState.ts` | Keep `importTagsMode` readable for old saved states, then ignore it. Remove it from the written state after one release. |
| Tag spectrum pane | Remove the TAGS mode; its filter job moves to the library Tags legend (plan 2). Keep Zone Tag: files dropped on a tag chip in the Apply to all bar still call `stageFiles(files, [tag])`. |

**Behavior rules**

- Detected type is final at import. No replacement override is added; a wrong detection is fixed by improving the detector.
- Tags are normalized case-insensitively and trimmed; the first-seen casing is the display form. Empty tags are ignored.
- Applying a tag or group to "all" affects every row that exists now; rows added later get the current defaults.
- A group that was deleted between staging and import is skipped with a notice, not an error.
- Duplicate rows keep today's flow: "Use Existing Duplicate" selects the existing asset.
- A failed preflight shows the error text and a Retry button on the row.

**Acceptance checks**

- A .zip, a .md file with empty MIME and a .ttf import with the expected kind and no Type control on screen.
- Five files staged, three rows checked, tag `sponsor` applied: exactly those three carry it after import.
- Two groups chosen in Apply to all: every imported asset appears in both groups.
- Removing the `imported` chip before import removes the tag from every row.

## Plan 2: Groups and Tags filters at the top of the library

Two `StudioLegendMultiDropdown` controls, **Groups** and **Tags**, go in the library toolbar next to Sort, View and State. Selecting nothing shows every asset; the clear action is labeled **SHOW ALL** and has the same effect as having nothing selected. Groups need no new storage: they are the existing manual collections.

**Decisions made (comment to change any)**

- Groups are the existing manual collections, shown as "Groups" in the UI. The Brand Kit stays a group with its role. Projects remain a separate navigation and are not in this dropdown.
- Several selected groups show the union: assets in any selected group. An **Ungrouped** option shows assets in no group.
- Several selected tags default to ANY. A small ANY/ALL switch beside the Tags control changes it. Groups have no switch.
- The Library navigation sheet keeps Projects and Smart Collections. Its manual-collection buttons are removed so there is one way to pick groups.

**State, storage and search**

| Piece | Plan |
| --- | --- |
| View state | In `CreatorVaultOS.tsx`, replace `activeCollectionId` with `selectedGroupIds` (array) and `selectedTag` with `selectedTags` (array) plus `tagMatch` (any or all). |
| Persistence | Add `selectedGroupIds`, `selectedTags` and `tagMatch` to `VaultWorkspaceState`. On read, migrate an old `selectedTag` string into `selectedTags`, and drop IDs of groups that no longer exist. |
| Search | Extend `VaultAssetSearchInput` with an allow-list of asset IDs and an `ungrouped` flag. The group union is computed from `listVaultCollections()` and applied inside `searchVaultAssets`, before sorting and the 100-result limit. This fixes problem E. |
| Tags | Pass `tags` and `tagMode` (already supported) from `selectedTags` and `tagMatch`. Compare case-insensitively, and build the option list from normalized tags so "Brand" and "brand" collapse into one (problem G). |
| Helpers | New pure module `src/services/vaultLibraryFilters.ts`: `resolveGroupAllowList`, `normalizeTag`, `buildTagOptions`, `migrateSelectedTag`. All unit-tested without React. |

**Controls**

| Control | Behavior |
| --- | --- |
| Groups legend | Label GROUPS, `selectionMode="multiple"`, placeholder ALL GROUPS, `clearLabel="SHOW ALL"`. Options show a live count computed from existing assets, not assetIds.length (deleted assets leave stale IDs), for example `LOGOS · 14`. Ungrouped is the last option. The trigger shows the first selection plus a `+N` badge, as the component does today. |
| Tags legend | Label TAGS, same pattern, placeholder ALL TAGS, `clearLabel="SHOW ALL"`. Options sorted alphabetically with counts; an Untagged option last. ANY/ALL switch beside it. |
| Active-filter row | Each selected group and tag also appears as a removable chip in the existing active-filters row, so the state is visible without opening the menu. A single Clear all there resets groups, tags and the other filters. |
| Filtered banner | When any filter hides assets, show `Showing N of M` above the grid. |
| Mobile | Both legends sit in the toolbar grid; menus use the existing component panel, capped by `maxMenuHeight`. |

**Known component limits to handle**

- `StudioLegendMultiDropdown` has no search box. With many tags the menu scrolls at 280px; if tag counts grow past about 30, add an optional `searchable` prop to the primitive rather than building a second dropdown. This is a change to a shared Studio control, so the control catalog and its tests (`StudioControls.test.tsx`) need updating with it.
- The clear button is disabled when nothing is selected, which fits the SHOW ALL meaning.

**Removals**

- The Spectrum tag buttons in the Filters panel, the Clear Tag button there, and the tag filter in Import & Tags (TAGS mode) are removed. The Tags legend replaces them (idea 27).
- Hotkeys 1–9 keep applying tags to the selection, but index into a stable list: pinned tags first, then alphabetical.

**Acceptance checks**

- Select groups A and B: the grid shows the union, including assets beyond the first 100 results.
- Press SHOW ALL: all assets show and both menus read ALL GROUPS / ALL TAGS.
- Select tags `brand` and `logo` with ANY, then ALL: the count changes as expected.
- Reload: the same groups and tags are still selected; a deleted group is not.
- An asset tagged `Brand` and one tagged `brand` appear under one tag option.

## Build order, tests and open questions

Build in four steps so each can be reviewed and reverted alone. Steps 1 and 2 have no visible change; the user-facing change arrives in steps 3 and 4.

| Step | Work | Done when |
| --- | --- | --- |
| 1. Services | `vaultLibraryFilters.ts`; import helpers and extension and byte-sniff detection in `vaultImport.ts`; batch writes in `vaultAdapter.ts` and `vaultManualCollections.ts`; allow-list and ungrouped support in `searchVaultAssets` | New unit tests pass: type detection table, tag normalization, group union beyond 100 results, batch import writes once |
| 2. Library filters | State migration in `vaultWorkspaceState.ts`; Groups and Tags legends; active-filter chips; Showing N of M banner; remove old tag controls and the collection buttons in Library navigation | Plan 2 acceptance checks pass in the running app |
| 3. Import tool | Remove Type dropdown, TAGS/IMPORT toggle and DIRECT/STAGED toggle; Apply to all bar; row checkboxes and Apply to N selected; group assignment at ingest; retry on failed preflight | Plan 1 acceptance checks pass in the running app |
| 4. Close-out | Update `docs/vault/VAULT_ACTION_CAPABILITY_MAP_2026-11-24.md`, the Studio control inventory if the primitive changed, and the Vault task entries | Docs match the code; no capability listed that is not wired |

**Tests that will need attention**

Several existing Vault tests read `CreatorVaultOS.tsx` as text and assert that strings appear, for example `CreatorVaultOS.pendingTags.test.ts` ("Pending tags for") and `CreatorVaultOS.zoneTag.test.ts` (`stageFiles(event.dataTransfer.files, [tag])`). Moving code will break them without a real regression. For each one touched, replace the text check with a behavior test against the new pure functions, or update the string if the behavior is unchanged. Others that read the view (`selection-toolbar`, `tagHotkeys`, `collectionMembership`, `manualCollections`, `toolOwnership`) should be run first to see which fail.

**Verification before calling it done**

- Run the Vault service and view tests, the TypeScript check and the production build. The repo has about 1,800 known lint errors, so lint is compared against the baseline, not expected to be clean.
- Run the app and exercise import (mixed file types, duplicates, a failed file), group filtering and tag filtering on desktop and phone widths, and look at screenshots. The repo's rules say screenshots alone do not count; each acceptance check above is walked through by hand.
- Existing saved workspaces and collections load without error after the migration.

**Risks**

- `CreatorVaultOS.tsx` is shared by many branches and is very large; keep each commit narrow to limit merge conflicts.
- Renaming "Collection" to "Group" in the UI touches labels that tests and the capability map reference.
- Everything is stored in localStorage; importing hundreds of files with previews could reach the quota (idea 48).

**Open questions**

- Should "Collection" be renamed to "Group" everywhere in the Vault, or only in the new controls?
- Is the 100-asset cap acceptable once group filtering is fixed, or should the library page or window beyond it?
- Should the Legend primitive get a search box now (shared control, wider change) or only when tag lists get long?
