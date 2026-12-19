# ViewTube Creator Vault — Revised Implementation Plan

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-19
**Last Reconciled Target HEAD:** b35280ce0188c4486179188301dd6f11800c46cc  
**Class:** ACTIVE_PLAN  
**Status:** ACTIVE — current controlling plan for Vault simplification and library/import consolidation  
**Domain authority:** `docs/domains/VAULT.md`  
**Technical authority:** `docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md`  
**Task collection:** `tasks/viewtube-vault/todo.md` (historical lane ledger; new task identities/status changes remain subject to Task Authority)  
**Plan family:** `PLAN-FAMILY-ASSET-VAULT`

## 2026-12-09 — Current controlling execution plan

### Why this update exists

The Vault has accumulated overlapping panels, controls, filters and proposed features. The current objective is to simplify the creator-facing product around one useful asset library and one coherent import/organization flow. The new SubToolbox utility audit is a required gate: no panel or feature is preserved solely because it exists. The supplied Vault wireframes, 60 improvement ideas, November 29 source analysis and earlier Vault plans are consolidated here.

This section is the **current execution order**. Earlier Lane A–G and Workbench continuation material below is retained as provenance and technical planning history. Do not resume an older phase solely because it remains in this file or has unchecked items in the historical task ledger. Reconcile every candidate against current code, current Task Index state and this plan before implementation.

### Product outcome

A creator can import files, have their types detected automatically, assign tags and groups to all or selected staged files, and then find and manage those assets from one compact library. Search, sort, groups, tags and filters have one clear owner. The library shows truthful results and useful media-first cards on desktop and mobile.

### Decisions for this execution

1. **One library toolbar owns discovery.** Search, sort, Groups, Tags and filter access live together. Duplicate tag/group filter affordances are removed after the replacement controls are verified.
2. **Groups are the Vault folder hierarchy.** Preserve existing IDs during migration, but converge the user-facing model on one singular Group placement per asset. Groups support unlimited nesting (Group → Subgroup → deeper descendants), parent/child navigation, rename/move/delete and a customizable palette color pair inherited/displayed on assets in that Group. A Group is not a Project or a tag. Ungrouped is the explicit state for assets with no Group.
3. **Tags are unlimited, independent metadata.** An asset may carry any number of tags. Tag identity is case-insensitive with a canonical display label. Tag filtering exposes explicit ANY (Tag 1 OR Tag 2) and ALL (Tag 1 AND Tag 2) modes. Tag membership does not affect Group placement or Project links.
4. **Import is one flow.** Remove file-type selection and infer type from MIME → extension → magic bytes. Use one staged review experience with Apply to all and Apply to N selected for tags/groups.
5. **No hidden import defaults.** The imported tag is visible/removable. Per-row edits remain independent; defaults apply when staging a new row.
6. **No silent truncation.** Group filtering occurs before pagination/limits; the UI shows truthful totals and does not imply a truncated result set is complete.
7. **Preserve canonical ownership.** Extend existing adapters, manual collections, workspace state, operation ledger and shared controls. Do not add a parallel asset store, group database, project system or UI primitive family.
8. **Keep the UI focused.** Library first, media-first cards, contextual Inspector and selection actions, compact idle Task Center, progressive disclosure for advanced operations.
9. **Keep implementation status honest.** The November 29 audit was static and branch/commit-specific. Recheck every finding on the exact target branch before treating it as current.

### Phase 0 — Exact-head reconciliation and baseline

- [x] Confirm the target branch/head and locate the active Vault implementation, route, adapters, import staging, collection model, workspace-state owner, search/filter implementation, action map and tests.
- [x] Reconcile the supplied November 29 findings with the exact target: first-100 result cap, filter order, tag normalization, hidden imported tag, type override, group-at-import support, batch writes and current page size.
- [ ] Reconcile all unfinished items in `tasks/viewtube-vault/todo.md` against current source and canonical Task Index state. Preserve historical IDs and completed evidence; do not bulk-close or recreate tasks.
- [ ] Identify existing active PRs/branches and any concurrent edits to the large Vault view before choosing implementation slices.
- [ ] Capture baseline focused tests, typecheck, changed-file lint, build and desktop/mobile behavior. Record existing failures separately.

**Exit gate:** a source-backed current-state matrix distinguishes VERIFIED, PARTIAL, MISSING, BLOCKED and UNKNOWN. Every proposed change has an exact owner and no-loss migration path.

### Phase 0.5 — SubToolbox usefulness audit and product simplification

**Authority:** `tasks/viewtube-vault/SUBTOOLBOX-UTILITY-AUDIT-2026-12-09.md`

The next product decision is not "what else can we add?" It is "which of these features does an average YouTube creator actually need, and which need their own SubToolbox?" Audit both the visible panels and every meaningful control/action inside them. A useful feature does not automatically justify a standalone panel.

**Current disposition based on source review and control-level audit:**

| Panel | Decision |
|---|---|
| Workspace Layout | Move to a compact popover/sheet; remove from normal page flow. |
| Asset Library | Keep as primary/default surface. |
| Image Workbench | Contextual, only for selected images. |
| Video Workbench | Contextual, only for selected videos; verify each operation. |
| Compare & Versions | Merge into Inspector/asset history and contextual Compare. |
| Import & Tags | Keep Import; move ongoing tag management to Library and selection actions. |
| Text Editor | Contextual, only for selected/new text assets. |
| Workspace Notes | Retire from core Vault unless creator testing proves recurring value; preserve/export existing notes and migrate useful notes to asset/project context. |
| Task Center | Compact activity/status indicator with an on-demand drawer. |
| Asset Health | Remove as a standalone browser; retain actionable Library filters. |
| Relationships & Duplicates | Merge duplicate review into import and Inspector; keep lineage in asset history. |
| Inspector | Keep as the contextual selected-asset details/Quick Look surface. |

- [x] Create a source-backed disposition for every currently rendered SubToolbox.
- [x] Inventory every visible control/action/setting within each panel and classify KEEP-CORE, KEEP-CONTEXTUAL, MERGE, REMOVE or VERIFY in `SUBTOOLBOX-UTILITY-AUDIT-2026-12-09.md`.
- [x] Simplify the default visible workspace to Asset Library, Import & Tags and contextual Inspector; retain advanced modules in Workspace Layout for opt-in use. Migrate untouched legacy default visibility to the new core without overriding explicitly customized visibility.
- [ ] Trace each candidate removal through source callers, routes, keyboard shortcuts, workspace persistence IDs, tests, feature flags, task history, canonical services and data ownership.
- [ ] Identify which existing panels are already contextual and verify that no empty/irrelevant toolbox consumes page space when no compatible asset is selected.
- [ ] Prototype the target hierarchy: Library, Import, selected-asset Inspector/Edit, compact Activity and explicit Send to ViewTube handoffs.
- [ ] Run creator task walkthroughs: mixed-file import; find asset; bulk tag/group; preview common media types; edit thumbnail/script; resolve duplicate; inspect version; retry failed job; send asset to Project/ContentBuild.
- [ ] Remove duplicate entry points only after the replacement owner and migration are verified. Preserve useful services and all user data.
- [ ] Update workspace-state migrations, behavior tests, capability map, task authority, documentation and desktop/mobile screenshots.

**Acceptance:** a creator can complete the core asset tasks without navigating a maze of toolboxes; each capability has one clear owner; low-frequency actions are contextual; no asset, group, tag, note, version, lineage or task data is lost; every retained feature has an observable creator outcome. The source-backed panel and control decisions are recorded; dependency tracing, migrations, UI changes and runtime validation are still open.

**Implementation rule:** do not mass-delete services or persistence when removing a SubToolbox. First simplify presentation and ownership, then remove genuinely unused code only after a caller/dependency audit and passing tests.

### Phase 1 — Data and service foundations

- [x] Add or consolidate pure helpers for normalized tags, tag option counts, selected-tag migration and group allow-list resolution.
- [x] Extend search inputs with selected-group allow-list and Ungrouped semantics; apply membership filters before result limits/pagination.
- [x] Normalize tag identity case-insensitively while retaining a canonical display label.
- [x] Compute group/tag counts from live assets and remove stale memberships when an asset is deleted.
- [x] Add batch collection membership writes and a batch asset-import write path so multi-file imports do not rewrite the full store once per file.
- [x] Add MIME → extension → magic-byte type detection and focused tests for generic/empty MIME and common file types.
- [x] Add backward-compatible workspace-state migration from selectedTag to selectedTags[] and persist selectedGroupId/folder scope, selectedTags and tagMatch.
- [x] Stabilize tag hotkey order using pinned tags first, then alphabetical; do not derive hotkeys from a shifting alphabetical array alone.

**Acceptance:** service tests prove singular Group placement, unlimited folder hierarchy, cycle prevention, move semantics, descendant filtering (including assets beyond the former first 100), Ungrouped, independent ANY/ALL tags, multiple canonical Project links, case normalization, migration, stale-Group handling, type detection and one-write batch behavior. Existing asset IDs and legacy collection data remain recoverable.

### Checkpoint 1 — Foundation

- [ ] Focused Vault service tests pass.
- [ ] Existing saved workspaces and collections load without error.
- [ ] No new duplicate persistence owner or unverified processor has been introduced.
- [ ] Typecheck/build results are compared with the recorded baseline.

### Phase 2 — Unified Library toolbar and filters

- [x] Place Search (with clear action), Sort, Groups, Tags and Filter access in one compact Library toolbar.
- [x] Sort by Title, Date (createdAt), Type, Size, Last edited (updatedAt) and Tag(s); missing sizes sort as zero.
- [x] Add Folder-tree Group navigator with live counts, Ungrouped, selected-folder/descendant scope and SHOW ALL clear behavior.
- [x] Add Tags multi-select legend with live counts, Untagged, ALL TAGS placeholder, and ANY/ALL switch.
- [x] Add removable active-filter chips and one Clear all action.
- [x] Show Showing N of M when group/tag filters are active and progressively load additional results; filter-specific empty-state wording remains to verify.
- [x] Persist the selected filters and match mode.
- [x] Remove duplicate tag-filter controls from the Filters panel; Zone Tag remains an import drop-target, not a filter.
- [ ] Reuse the existing StudioLegendMultiDropdown. Add searchable behavior to the shared primitive only if tag/group scale and measured usability justify the cross-system change; do not create a Vault-only dropdown.
- [ ] Ensure mobile menus use the established sheet/panel pattern and do not overflow at narrow widths.

**Acceptance:** selecting a Group filters to its assets (with optional descendant inclusion) without truncation; SHOW ALL restores the full library; tag ANY/ALL changes matching as expected; filters survive reload; removed groups are migrated away; Brand/brand resolve to one option; desktop and phone layouts remain usable.

### Phase 3 — Simplified Import & Tags

- [x] Remove the per-file Type dropdown and show detected type as a read-only badge.
- [x] Remove the TAGS/IMPORT mode split and DIRECT/STAGED mode selector; use Skip review when no duplicates.
- [x] Add single and batch file intake with staging rows and per-file READY/DUPLICATE status.
- [x] Add Apply to all controls for tags and groups.
- [x] Add row selection and Apply to N selected controls for tags and groups.
- [ ] Keep per-row tag/group editing and make the imported default tag visible and removable.
- [ ] Apply import defaults at staging time; changing defaults later must not rewrite existing staged rows.
- [x] Add singular Group destination assignment and canonical multi-Project-ID links during import; free-text project names are not accepted. Multiple Project connections never imply multiple Group placements.
- [ ] Replace the two-mode choice with Skip review when no duplicates, preserving safe duplicate-preflight behavior.
- [x] Add actionable preflight failures, retry, per-file task progress, and batch import summary; failed rows remain staged and cannot be ingested until retried or rejected.
- [ ] Preserve exact-duplicate resolution to the existing canonical asset.
- [x] Retain Zone Tag as a drop-to-import tag action, not a second library filter.

**Acceptance:** mixed file types are detected without a type selector; tags/groups apply to all or exactly the selected staged rows; removing the imported chip removes it from applicable staged rows; duplicate/failed items remain understandable and recoverable; no accidental project-name-only relationship is created.

### Checkpoint 2 — Core creator workflow

- [ ] A creator can import one file and a mixed batch.
- [ ] A creator can apply one or several tags to one or many staged assets.
- [ ] A creator can assign exactly one Group destination to each staged asset, while independently linking it to one or more canonical Projects.
- [ ] A creator can find those assets using search, sort, group and tag filters.
- [ ] A creator can clear all filters and recover the complete library.
- [ ] Duplicate, failure and retry behavior is visible and tested.

### Phase 4 — Cards, inspection and selection actions

- [ ] Align cards to the media-first layout: title left, compact type/state icon right, appropriate preview and neutral landscape placeholder fallback.
- [ ] Keep card metadata concise; move notes and deep metadata into the contextual Inspector.
- [ ] Show compact tag/group membership without overwhelming the preview.
- [ ] Keep one contextual selection action bar for single/multi-asset actions.
- [ ] Preserve Quick Look, Compare, Inspector and existing supported workbench capabilities without duplicating their controls.
- [ ] Verify selection, scroll, view mode and workspace preferences through navigation and orientation changes.
- [ ] Make empty, loading, unsupported, permission-denied and failure states explicit.

**Acceptance:** the first viewport is library-first; cards communicate asset type and state; Inspector and selection actions have one owner; no unnecessary panel stacks or clipped controls on desktop, mobile portrait or landscape.

### Phase 5 — Storage, operations and handoff integrity

- [ ] Reconcile the actual storage adapter and durability boundary. Clearly distinguish localStorage/browser cache from durable server storage.
- [ ] Surface quota/storage warnings only when the adapter can provide truthful measurements.
- [ ] Record import and group changes through the existing operation ledger where supported.
- [ ] Verify asset identity, versions, duplicate resolution, deletion cleanup and lineage after bulk operations.
- [ ] Verify explicit handoffs to Projects/ContentBuild, Asset Engine, Editor and other tools using their existing contracts.
- [ ] Ensure external destinations are labeled as handoffs and cannot be confused with Vault-native operations.
- [ ] Keep unsupported processors and unavailable services visibly blocked; do not simulate success.

**Acceptance:** no lost asset/group membership, no duplicate identity, no stale counts, no silent partial failures, and no competing project/asset/operation stores.

### Phase 6 — Certification and close-out

- [ ] Replace brittle source-text tests with behavior tests for moved service logic where touched.
- [ ] Run focused Vault service/view tests, relevant integration tests, TypeScript check, changed-file lint and production build.
- [ ] Exercise import, mixed types, duplicate, failed preflight, retry, group filtering, tag ANY/ALL, migration and batch actions in the running app.
- [ ] Capture and review desktop, mobile portrait and mobile landscape states. Screenshots support but do not replace behavior verification.
- [ ] Update `docs/domains/VAULT.md`, `docs/Vault.md`, the technical master where needed, the Vault action capability map, shared Studio control inventory and canonical task records.
- [ ] Record exact branch/head, commands, test outcomes, screenshots, runtime findings and unresolved blockers in the appropriate receipt/handoff.

**Final exit gate:** core workflows pass acceptance; no new unexplained failures versus baseline; all implementation claims have source/test/runtime evidence; the exact target commit is read back and reverified; no duplicate system or task authority has been created.

### Scope control and deferred work

The existing broader Workbench plan includes Project Builder donor upgrades, editor transforms and matching-tool donor harvests. Those are not part of the first Vault simplification release. Keep them only where already implemented and verified or where a separate existing owner/plan explicitly requires them. Revisit them after the core library/import workflow is stable and after a gap audit proves a creator-facing need.

Do not automatically create sixty implementation tasks from the sixty ideas. Ideas remain candidates; implement only the subset that improves the core workflow and is accepted through the existing task/convergence process.


### 2026-12-09 — Execution record: first implementation slice

- **Reconciled base:** `fix/studio-controls-regression-recovery-2026-10-31` at `0d5eeb227f608d7164ded399cb0170d988ab9aff`.
- **Isolated implementation branch:** `codex/vault-service-foundations-2026-12-09-rebased`, based on that exact branch head. No production/default branch was modified.
- **Implemented:** MIME/extension/magic-byte detection; immutable detected type; pending tag/group helpers; batch asset creation; batch group membership; stale membership cleanup; group allow-list filtering before limit; unassigned/untagged search; persistent multi-group/multi-tag state; Groups/Tags toolbar legends; ANY/ALL; counts; progressive loading; requested sort dimensions; simplified import staging with default groups/tags, bulk apply and selected-row apply; skip-review checkbox.
- **Tests added/updated:** Vault import, library-filter helper, adapter, manual-collection and workspace migration coverage; updated the manual-collection view contract test for centralized group filtering.
- **CI evidence (run 48305422156, head `4c33c4775edb4ac5e101d05de63854fb4e0c1d16`):** `production-build` PASS; `local-smoke` PASS; `calendar-contracts`, `brain-quality-loop`, and `conversation-handoff-contract` PASS. `full-suite` FAIL with numerous pre-existing Studio/Brain failures and one new Vault adapter fixture expectation error (the assigned test asset was also untagged); that fixture was corrected in commit `2fa1107379b042101be58da8ea3a03b25f064952`. `static-quality` FAIL included one Vault view declaration-order error (`groupAllowList` used before declaration) plus unrelated repository-wide TypeScript failures; the Vault error was corrected in commit `8ce4d1e800b3994f7ffe5fa55896f297e7d078d8`. `focused-contracts` and `source-governance` fail in existing Studio control/catalog contracts. `gemini-governance` fails in the unrelated Gemini key-context contract. No CI rerun has yet certified the two Vault corrections.
- **Not yet certified:** Full test suite, typecheck, lint, production build at the latest head, desktop/mobile runtime flows and screenshot acceptance remain open. Phase 1/2/3 code slices are implemented, but acceptance gates remain open until the corrected head passes focused Vault tests and the runtime matrix.
- **Next:** complete Phase 0.5's control-by-control inventory and creator-utility decisions before further UI expansion; then rerun CI on the corrected head; resolve any Vault-specific failures; inspect focused Vault tests separately from inherited failures; then verify desktop/mobile and update the action capability map from tested behavior. Reconcile outstanding Task Index items before closing Phase 0.

### Key risks

| Risk | Mitigation |
|---|---|
| The large CreatorVaultOS view is shared across branches | Small vertical slices, exact-head reconciliation and no broad rewrite |
| Existing workspaces contain legacy filter state | Backward-compatible migration with fixtures and regression tests |
| Collections contain stale IDs | Derive counts from live assets and clean memberships on deletion |
| Search caps hide matching assets | Filter before pagination and report truthful totals |
| LocalStorage writes become expensive or hit quota | Batch writes; expose limits honestly; do not claim server durability |
| Shared Studio controls changes affect other pages | Extend the canonical primitive only when justified; update shared inventory/tests |
| Historical task ledger differs from Task Authority | Preserve lineage and reconcile before task lifecycle mutation |

### Open decisions

- Whether the visible word “Groups” should replace “Collections” throughout all Vault UI or only in the library controls. Default for this plan: use “Groups” for manual creator collections in the new library controls, preserve internal IDs and historical names, and migrate other labels only after a complete reference audit.
- Whether the former 100-result cap is replaced by pagination or windowed rendering. Required outcome: no silent truncation; choose the smallest change compatible with the existing library.
- Whether searchable dropdown support is needed immediately. Default: do not modify the shared primitive until measured group/tag scale demonstrates the need.

---

## Preserved prior plan and execution history

The material below is retained to preserve prior decisions, donor findings, task references and implementation history. It is subordinate to the current controlling plan above. Reconcile each old item against current source and Task Authority before resuming it.

# ViewTube Creator Vault — Revised Implementation Plan

## Reset reason

The uploaded donor ZIP proved the earlier plan captured the large systems but missed several interaction/workflow details and cross-tool donor opportunities. This plan replaces the previous single-owner merge assumption.

## Phase 0 — planning and merge reset

- merge the re-harvest authority documents;
- PR #425 is historical planning provenance; this plan supersedes its donor analysis;
- PR #426 already merged and is the Lane A implementation baseline;
- do not wholesale merge Vault-Tool;
- audit current main against this revised plan before continuing follow-on donor features.

## Phase 1 — Lane A: Vault foundation

- real /vault route;
- canonical Toolbox/SubToolbox shell;
- Asset Library / Navigator / Inspector;
- search/filter/sort;
- Spectrum Tags;
- base workspace persistence;
- multi-select;
- base Batch Processor;
- base Import Station.

Follow-up repairs on the merged baseline:
- Shift range selection;
- direct/staged intake distinction;
- compatibility with PR #427 media-player primitives;
- route + service tests and rendered verification.

## Phase 2 — Lane B: interaction and organization

- Space Quick Look using canonical media-player primitives;
- Esc close behavior;
- Cmd/Ctrl+K Vault command/search action;
- Cmd/Ctrl+G create/attach project from selection;
- split-pane explorer;
- chronological timeline;
- Smart Collections;
- Favorites / Inbox / Archive / Trash;
- workspace Arrange Mode;
- module visibility preferences;
- optional 2/3-column density preference;
- saved scratchpad/checklist panels.

## Phase 3 — Lane C: intake and processing jobs

- global drag/drop capture;
- file metadata extraction;
- image dimensions;
- video duration/resolution;
- video thumbnail frame extraction;
- direct import;
- staged editable intake drafts;
- content hash;
- duplicate check;
- per-item accept/reject;
- real scanner/job lanes for EXIF/vision/transcript only when backed;
- proxy derivative job;
- progress/retry/error/task center.

## Phase 4 — Lane D: versions, captions, dependency projection

- version carousel;
- detach version preserving lineage;
- lineage/usage/rights;
- transcript/caption linked artifact;
- timestamped caption editor;
- real SRT/VTT export when available;
- transcript → Script derivative;
- project/content-build creation from selected assets;
- dependency/readiness projection;
- manifest JSON;
- factual package/storage size.

## Phase 5 — Lane E: Project Builder / Board donor upgrades

- map donor nine-stage creator lanes to canonical ContentBuild lifecycle;
- priority;
- due date;
- detail tabs;
- core promise/audience/runtime;
- phase progress;
- storyboard shot records;
- title drafts + primary selection;
- phased checklists;
- derive phase progress from checklist completion;
- script word/read-time;
- linked Vault picker;
- BrainRuntime project research handoff;
- published metric projection.

## Phase 6 — Lane F: Editor/media donor upgrades

Only after VT_E1 gap audit:
- default Create Derivative;
- explicit overwrite guard;
- batch transform request;
- trim/crop/color/LUT gaps;
- alias filename;
- protected asset enforcement.

## Phase 7 — Lane G: other matching-tool harvests

Separate PRs:
- End Screen/Packaging reference image + 16:9 + layout/palette controls;
- Hook polish modes + timing simulator;
- Video Manager tag/playlist UX if missing;
- Analytics report structured chart suggestions if useful;
- Shorts/keyframe/snapping only if current VT_E1 lacks equivalent.

## Testing and certification

Every lane:
- tests first for behavior changes;
- typecheck;
- focused Vitest;
- full relevant suite;
- build;
- changed-file lint;
- browser verification;
- desktop/mobile portrait/mobile landscape;
- keyboard/touch/accessibility;
- no simulated processor presented as real.

## Definition of done

The donor is fully harvested when every useful behavior has one of:
- implemented in canonical owner;
- explicitly scheduled in gap registry;
- verified already present;
- explicitly rejected with reason.

No valuable donor capability should remain discoverable only inside the donor ZIP.


## Phase 2B — Vault mobile density / information architecture redesign

This phase is a UX architecture reset driven by the 2026-09-25 mobile screenshot audit. It does not remove Vault capabilities; it changes where they live and when they are visible.

### Architecture decisions
- Asset Library becomes the primary surface and should appear immediately after a compact Library toolbar.
- Workspace Controls leaves normal document flow and becomes a Workspace/Layout popover or mobile sheet.
- Navigator stops being a standalone SubToolbox. Search, state, view, filter, and sort move into the Library toolbar; advanced metadata filters move into a sheet/popover.
- Explorer stops being a standalone mobile SubToolbox. Logical browsing becomes a Library drawer/desktop rail containing Projects, Collections, Brand Kit, Unassigned, and saved Smart Collections.
- Asset Operations stops being a persistent full-page module. Selection-dependent actions become a contextual Selection Action Bar.
- External destinations are labeled **Send to ViewTube…** and separated visually from Vault-native actions.
- Import & Tags remains one independent SubToolbox with TAGS / IMPORT modes.
- Text Editor remains its own independent SubToolbox.
- Task Center defaults to a compact status entry unless work is running, failed, or explicitly opened.
- Inspector is contextual: bottom sheet / scroll target on mobile, persistent right rail on wide desktop.

### Asset-card redesign
- replace the fixed preview + always-visible tags/notes split with a media-first card;
- use source aspect ratio and remove unnecessary preview letterboxing;
- default card shows media, title, compact metadata, and a small tag summary;
- notes and deep metadata move to Inspector;
- document cards show text excerpts, audio shows waveform/metadata, video shows extracted still;
- selected cards may expose a small contextual action row, not a second Inspector.

### Responsive targets
- portrait mobile: toolbar + asset browser first, drawers/sheets for secondary controls;
- landscape mobile: asset browser plus optional Inspector/detail rail;
- desktop: compact left Library rail + center Asset Library + right Inspector;
- preserve selection, filters, view mode, scroll position and workspace state across orientation changes.

### Verification targets
- first asset content is visible in the first viewport on a normal return visit;
- pre-library default control chrome is <= 180 CSS px;
- no full-width module-visibility button stack in page flow;
- no clipped segmented controls at 320–430 CSS px;
- no duplicated ownership between Library toolbar, Library drawer, Selection Action Bar and Inspector;
- external ViewTube destinations cannot be mistaken for Vault-native tools;
- empty notes/status areas do not reserve card height;
- asset-card non-media chrome <= 96px in compact mode;
- desktop, portrait and landscape screenshots pass a single bounded UI audit.


---

## Continuation plan — adaptive Vault Workbench (2026-10-13)

**Status:** PROPOSED CONTINUATION PLAN — implementation and runtime status must be reverified before each work slice.  
**Capability:** `CAP-ASSET-LINEAGE`  
**Plan family:** `PLAN-FAMILY-ASSET-VAULT`  
**Canonical capability authority:** `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md`  
**Vault workbench authority:** `docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md`  
**Existing work checked:** `tasks/viewtube-vault/plan.md`, `tasks/viewtube-vault/todo.md`, `tasks/viewtube-vault/CAPABILITY-MAP.md`, `tasks/viewtube-vault/SPEC-vault.md`, `docs/handoffs/VIEWTUBE_VAULT_MASTER_HANDOFF_2026-09-26.md`, `docs/recovery/handoffs/VIEWTUBE_VAULT_PROJECTS_CONVERSATION_RECOVERY_2026-10-04.md`, current `src/views/CreatorVaultOS.tsx`, and `src/services/vaultWorkspaceState.ts`.

**Convergence decision: EXTEND.** Continue the existing Vault implementation and its existing plan family. Do not create a second Vault application, parallel asset store, duplicate service, new Workbench mini-app per tool, or a competing task ledger. The current canonical page source found is `src/views/CreatorVaultOS.tsx`; the previously reported `src/features/vault-workbench/*` host/capability files were not found at the expected paths on `main`, so their existence and ownership remain unverified. Reconcile source paths and runtime ownership before porting or recreating any adaptive host code.

### Objective

Deliver a compact, reliable Vault Asset Workbench where creators can find, preview, inspect, organize, safely transform and reuse assets, while preserving canonical asset identity, versions/derivatives, permissions, lineage, and handoffs to Projects/ContentBuild and other ViewTube tools.

The target remains **one adaptive Workbench, many contextual capabilities, a small number of reusable surfaces**: Browse/View, Inspect, Edit, Compare, Process, Organize and Workflow. These are modes inside the existing Vault experience, not separate applications.

### Non-negotiable architecture and UI rules

1. **Preserve one canonical asset identity.** Extend the existing asset adapter/service/schema after inspecting it. Do not create a second Vault store or duplicate project/collection membership model.
2. **Keep ownership boundaries explicit.** Vault owns durable asset access and organization; Asset Engine owns cross-workflow asset relationships/versions/derivatives where its current contract says so; Projects/ContentBuild own project intent and lifecycle; BrainRuntime proposes/suggests rather than becoming an asset database; ActionPacket/Handoff routes work between tools.
3. **Reuse the canonical Toolbox/SubToolbox shells.** For control primitives, use the canonical Studio Controls system: `src/studio-ui/primitives/StudioControls.tsx` and `src/styles/studio-control-system.css`. Do not add new production primitives or copy styles into `src/components/subtoolbox/SubToolboxPrimitives.tsx` / `src/styles/subtoolbox-system.css`. Audit existing usages and migrate confirmed missing primitives/variants through the canonical owner before consuming them in Vault.
4. **Do not claim capabilities from a catalog alone.** Record each as VERIFIED, PARTIAL, MISSING, BLOCKED or UNKNOWN with source, tests, dependencies and runtime evidence.
5. **Safe-by-default operations.** Prefer non-destructive derivatives; protect approved/GOLDEN assets; validate permissions and parameters; show preview/confirmation where consequential; preserve source IDs, operation receipts, history and lineage; make retry/cancel/partial failure explicit.
6. **Keep external destinations as handoffs.** Vault-native actions stay distinct from “Send to ViewTube…” destinations. Reuse existing ActionPacket/handoff contracts.
7. **Do not promote task states or allocate permanent VT IDs from this plan.** Reconcile proposed tasks through Task Authority and the active Task Index writer before canonical task mutation.

### Phase 0 — Canonical-source and baseline reconciliation (blocking)

**Purpose:** Establish exactly what current `main` implements before changing the architecture.

Tasks:
- Inventory the live `/vault` route, `CreatorVaultOS`, Vault adapters/services, asset types/schemas, import/task processing, collections, selection, Inspector, operation handoffs, and related tests.
- Trace the actual asset identity and persistence owner across Vault, Asset Engine, Projects/ContentBuild and ActionPacket. Map each target capability to exact source symbols and tests.
- Reconcile the existing Vault task ledger with current `main`; retain its historical IDs as local aliases, but route new/changed task state through Task Authority.
- Capture the baseline build, focused tests, lint/typecheck results and current browser behavior. Distinguish pre-existing failures from new regressions.
- Locate the current convergence capability home and any active branch/PR/missions before creating or porting implementation work.

**Acceptance / exit gate**
- A source-backed capability matrix marks implemented, partial, missing, blocked and unknown.
- No planned capability is credited as implemented without source and relevant test/runtime evidence.
- The actual route, service/schema owners, primitive APIs and supported media dependencies are identified.
- Baseline failures are recorded so the work introduces no unexplained new failures.

### Phase 1 — Finish the already-planned compact Vault UX (first implementation wave)

Use the existing **Lane UX — compact Vault information architecture redesign** in `tasks/viewtube-vault/todo.md` as the detailed source list; do not create a competing redesign plan.

Priority order:
1. Move Workspace/Layout configuration out of normal page flow.
2. Make the Asset Library the immediate primary surface with a compact toolbar for search, view, sort and core filters.
3. Consolidate browsing into a contextual drawer/desktop rail; remove duplicate Navigator/Explorer/filter/tag ownership.
4. Replace the persistent full-page Asset Operations module with a selection-dependent action bar and contextual actions.
5. Keep Import & Tags together as one independent SubToolbox; keep Text Editor separate and collapsed by default.
6. Make Inspector contextual on mobile and a right rail only at suitable desktop widths; make Task Center compact while idle.
7. Redesign cards as media-first, aspect-ratio-aware previews with only essential metadata visible.
8. Reduce nested border/shadow and secondary-action chrome without inventing page-local primitive geometry.

**Acceptance**
- The first viewport on a normal return visit shows useful Asset Library content rather than configuration modules.
- No duplicate owner for search, filtering, tags, selection actions or Inspector.
- No clipped controls at 320–430 CSS px; desktop, portrait mobile and landscape mobile are reviewed.
- Saved filters, selection, view/density, scroll and workspace preferences survive navigation/orientation changes where currently supported.
- Screenshot capture → critique → correction → recapture is completed; keyboard/touch/focus and empty/loading/error states are exercised.

**Checkpoint A:** targeted tests and production build pass with no new failures; responsive screenshot matrix is reviewed before moving to another feature wave.

### Phase 2 — Complete reliable intake and processing jobs

Continue existing Lane C gaps only after Phase 0 verifies their current status:
- Finish or explicitly block the vision/suggested-tag task unless backed by a real service.
- Finish arbitrary local-file transcript processing only when a real supported speech-to-text backend exists; preserve the already-existing YouTube-linked acquisition path.
- Add proxy derivative generation only with a real processor, resource limits, queued/running/succeeded/failed/cancelled states, retry safety and durable lineage.
- Preserve direct-import vs staged-editable-intake semantics, duplicate preflight, per-item accept/reject, metadata extraction and task-center recovery.
- Do not present placeholder/mock work as a completed scanner or processor.

**Acceptance**
- Valid and invalid files, duplicate files, permission failures, processor failures and retry/cancel behavior are tested.
- Each successful derivative links to its source; partial batch outcomes remain visible; retries do not create duplicate outputs or external side effects.
- Unsupported services are explicitly marked BLOCKED with a clear UI explanation.

### Phase 3 — Harden the shared operation and adaptive capability contract

Do this by extending current services and UI patterns, not by starting a parallel Workbench subsystem:
- Define/verify the shared capability record: stable ID, purpose, supported asset types/cardinality, preconditions, permission, parameters, consequence, operation semantics, output, canonical owner, dependencies, error/retry/cancel behavior, provenance, UI surface and tests.
- Map the seven Workbench modes to the existing page/surface structure and determine which actions should be contextual by selected asset type, selection count, state and permissions.
- Normalize operations around Validate → Preview/Confirm → Execute → Result → Lineage/History → Optional Handoff.
- Reuse the existing operation/action envelope and receipts where available; reconcile ActionPacket, generation, Vault task/history and ContentBuild event identifiers rather than adding competing operation IDs.
- Add capability search/pinning/preferences only after the basic action routing and state preservation are reliable.

**Acceptance**
- One representative read-only action, metadata mutation and derivative operation each pass through the verified shared contract.
- Disabled actions explain missing prerequisites where actionable.
- Creator-approved masters are not silently overwritten; operations preserve source identity and record outputs/provenance.
- No capability gets its own mini-application solely because it has a distinct label.

### Phase 4 — Finish Projects / ContentBuild handoff and project-workflow gaps

Reconcile each existing Lane D/E item with the actual Projects/ContentBuild owner before implementation:
- Complete the selected-assets → new/existing Project or ContentBuild path and linked Vault picker.
- Map the donor's nine-stage creator lanes to the canonical ContentBuild lifecycle; do not create a second project workflow or board.
- Add only schema-supported fields such as priority, due date, core promise/audience/runtime, storyboard shot records, title drafts/primary choice and phased checklists.
- Derive progress from checklist/lifecycle state rather than maintaining duplicate counters.
- Add BrainRuntime project-research handoff through its canonical service, and project/published analytics only where attribution and data contracts exist.
- Verify manifest/package outputs are projections, not rival canonical stores.

**Acceptance**
- Asset IDs and project/content identity survive create → reopen → edit → handoff → return.
- Project/collection relationships are durable and authorization-scoped.
- No duplicated Projects schema/store, ContentBuild lifecycle, package identity or analytics facts are introduced.

### Phase 5 — Safe media transforms and matching-tool integrations

- Audit the canonical editor/media system (VT_E1) before adding crop, trim, color/LUT, batch transform or overwrite controls.
- Prefer “Create Derivative”; require explicit confirmation for overwrite and enforce GOLDEN/protected asset guards at the service boundary.
- Keep media operations in Vault/Asset Engine/Editor according to existing ownership; Vault is not automatically a full nonlinear editor.
- Harvest End Screen/Packaging, Hook, Video Manager and Analytics donor behaviors only in separate bounded PRs after verifying that the behavior is missing and belongs in that tool.
- Route generation through BrainRuntime/Video Director where appropriate; generated results return as canonical versioned assets with provenance.

**Acceptance**
- Every transform produces a real output or is clearly marked unsupported/blocked.
- Permission, resource/time limits, unsafe input, overwrite, cancellation and failure cases are tested.
- Adjacent tools retain one owner for each capability.

### Phase 6 — Capability coverage and release certification

- Maintain evidence-backed coverage for every implemented/actively planned capability using the existing master and Tool Record Contract; do not duplicate the inventory into another master.
- Certify Vault ↔ Asset Engine ↔ Projects/ContentBuild ↔ ActionPacket/Handoff ↔ Publisher where applicable.
- Verify access boundaries, data integrity, lineage, history, responsive UI and accessibility.
- Run focused tests, relevant integration tests, typecheck/lint, production build, browser smoke and exact-commit deployment verification where deployment is available.
- Update the existing canonical Vault and Asset Engine authorities only for durable contract changes; update governed registry metadata in the same PR when an authority is substantively changed. Record actual verification in a receipt/work handoff.

**Final exit gate**
- The compact Library-first UX is visually certified.
- Each claimed capability has source/test/runtime evidence and honest status.
- No new unexplained build/test failures versus baseline.
- No duplicate asset/project/operation stores or parallel primitive systems.
- All consequential actions preserve authorization, source identity, history and lineage.
- The exact merged commit is rechecked after merge; a branch-only success is not production verification.

### Existing-work / convergence findings

- Existing plan family: `PLAN-FAMILY-ASSET-VAULT`; survivor authority: `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md`.
- Existing Vault work plan and task list already contain Lane A–G and UX requirements. This section extends their sequencing; it does not replace their unique donor findings.
- Current source inspection confirms `src/views/CreatorVaultOS.tsx` and `src/services/vaultWorkspaceState.ts` exist on `main`. The previously reported `src/features/vault-workbench/*` paths were not found at those exact paths, so the adaptive-host implementation must be located or rebuilt by extending the actual canonical owner only after Phase 0.
- No runtime implementation was performed by this planning update. All phase completion states remain unverified until the work is executed and evidenced.


---

## Phase 2C — Vault SubToolbox component layout and vertical-density audit

**Status:** PLAN ONLY. Source-level audit performed against the current canonical branch. The earlier screenshot-backed mobile audit dated 2026-09-25 is retained as historical evidence; a fresh live screenshot pass across desktop, portrait and landscape is still a required acceptance gate.

### Objective

Audit every currently rendered Vault SubToolbox and the shared primitives/layout recipes it uses. Re-compose controls into compact, task-coherent rows; use shorter component variants where appropriate; reduce repeated padding, labels, nested frames and unnecessary vertical stacks while preserving behavior, legibility, touch access, the ViewTube visual identity and the existing canonical component owners.

### Source evidence and verified findings

Reviewed current canonical source:
- `src/views/CreatorVaultOS.tsx` — Vault page and rendered SubToolbox composition.
- `src/views/vault/VaultImageWorkbench.tsx` and `src/views/vault/VaultVideoWorkbench.tsx` — image/video operation forms.
- `src/components/Toolbox.tsx` — Toolbox/SubToolbox shell.
- `src/components/subtoolbox/SubToolboxPrimitives.tsx` — shared controls.
- `src/components/subtoolbox/SubToolboxLayouts.tsx` — reusable stack/grid/actions/section composition.
- `src/components/subtoolbox/tokens.ts` and `src/styles/subtoolbox-system.css` — structural levels, spacing, control sizing and responsive rules.
- Existing `tasks/viewtube-vault/UI-DENSITY-AUDIT-2026-09-25.md` and the current Lane UX task ledger.

Confirmed source findings:
1. The Vault page currently renders first-class SubToolboxes for Asset Library, Image Workbench, Video Workbench, Compare & Versions, Import & Tags, Text Editor, Workspace Notes, Task Center, Asset Health, Relationships & Duplicates, and Inspector. Legacy module IDs/labels also remain in workspace state for migration compatibility and should not be confused with visible panels.
2. `CreatorVaultOS.tsx` contains high call-site counts for `SubToolboxInnerActionButton` (90), `SubToolboxSelect` (17), `SubToolboxInput` (11), `SubToolboxTextArea` (6), `SubToolboxDataTable` (4), and `SubToolboxSegmentedToggle` (5). These counts are audit signals, not a claim that every instance is oversized.
3. The canonical layout API already provides `SubToolboxGrid`, `SubToolboxActions`, `SubToolboxStack`, and `SubToolboxSection`; current Vault composition leans heavily on local utility-class stacks/wrapping rather than consistently expressing control groups through those named recipes. Audit which existing patterns can be replaced by shared recipes before inventing any new layout primitive.
4. Canonical spacing tokens include 4/8/12/16/24px tiers. The SubToolbox CSS defaults to 12px gaps and 16px section gaps; those defaults are too generous for repeated low-priority rows when each row also contains full-size controls.
5. Canonical structural controls include L0 56px, L1 48px, and L2 32px. Primitive family variants include micro/compact/standard sizes. Compactness should be chosen by task and viewport, not by globally shrinking every control.
6. The Image and Video Workbench sections use their own bordered, padded inner `section` surfaces inside a SubToolbox. Their operation forms should be audited for redundant frame/padding, stacked labels, and controls that can share a row.
7. The current CSS allows compact 32px controls and 26px micro controls, while mobile editable text has a separate 16px minimum guidance in the toolbox-builder contract. Do not make touch targets smaller than 44×44px merely to achieve visual density: use a compact visual variant inside an accessible hit area or reserve the compact variant for non-touch/secondary controls.
8. Text areas are intentional multiline surfaces and must preserve enough height for long text. They are not candidates for a blanket one-line compact conversion.

### Audit scope — every visible module

| Module | Layout audit focus | Proposed density direction |
|---|---|---|
| Asset Library | Search, state/view/sort/filter controls, kind filters, active filter chips, selection actions, list/grid controls | One compact toolbar row where width permits; on narrow portrait use two deliberate rows (primary search + state/actions, then horizontally scrollable filters), not several wrapping full-width rows. Keep active chips only when applied. |
| Image Workbench | Transform parameters, crop/rotation/flip, resize dimensions, format/quality, focal point, palette, preview/result/save actions | Group related numeric/select controls into responsive 2-column rows; put paired dimensions together; keep one primary Apply/Generate row and a compact result-action row. Crop-only controls appear only when crop is enabled. Keep preview/result visible when present. |
| Video Workbench | Operation, quality, trim start/end, frame timestamp, duration, output/result actions | Put operation + quality on one row; pair trim start/end or timestamp/duration in one row according to selected operation; show only fields relevant to the chosen operation; keep processing status and errors compact but readable. |
| Compare & Versions | Pair selection, before/after, version list, lineage/usage actions | Pair eligible selectors/actions into rows; do not reserve space for unavailable comparison actions; use compact metadata rows and a single responsive media comparison region. |
| Import & Tags | TAGS/IMPORT mode, tag selection/editor, file intake, pending items, duplicate review, accept/reject | Keep mode toggle in the header/first row; arrange small tag controls in compact wrapping rows; pending item controls in one row per item where possible; retain clear per-item accept/reject hit targets and error details. |
| Text Editor | Document identity, title/format, multiline content, save/download/create | Pair title with format and adjacent short actions; preserve tall multiline editor; keep Save/Download/Create actions together. Do not shrink textarea typography/height in ways that impair long-text editing. |
| Workspace Notes | Scratchpad/checklist mode, note editor, checklist actions | Default collapsed as already specified in Lane UX; in active state pair title/save and checklist controls, with notes as the intentional tall surface. |
| Task Center | Summary/status, filters, retry/clear actions, task rows | Idle state becomes one compact status entry; active/failed state uses compact rows with status + task label + contextual retry/cancel/clear, avoiding one full-width action per task. |
| Asset Health | Counts/readiness, issue groups, affected assets, project readiness | Use compact status badges/metric rows; put issue filters and project status selectors on shared rows; expand detailed asset lists only for selected issue groups. |
| Relationships & Duplicates | Similarity/duplicate actions, relationship groups, asset lists, readiness summaries | Use compact group headers and count badges; keep asset identity and action together in selectable rows; details expand on demand rather than stacking every issue's full detail. |
| Inspector | Asset title/identity, metadata, tags, lifecycle/protection, versions, rights, captions/transcript, custom fields, usage/lineage, export/handoff | Group short metadata fields into responsive two-column rows; use full width only for multiline/editable long content, tables, media, and high-consequence actions. Group actions by task and hide ineligible/empty sections. On mobile, retain contextual sheet/scroll target behavior. |

### Shared component and primitive rules

- **No new duplicate primitive system.** Use the canonical SubToolbox composition APIs for shell/layout and the canonical Studio Controls owner for text-input geometry/typography. Feature components should choose primitives and recipes, not restyle or clone them.
- Prefer `SubToolboxActions` for related action rows, `SubToolboxGrid minItemWidth="compact"` for short fields, `SubToolboxStack density="dense"` for tight groups, and `SubToolboxSection` only where a visible section label materially helps scanning. Do not wrap every single control in another card/section.
- Use L2/compact/micro variants for short selectors, filter chips, small secondary actions and metadata controls when legible; preserve standard/large variants for primary commits, prominent states and controls requiring larger touch affordances.
- Put related fields on the same row: width/height, start/end time, format/quality, title/format, search/state, status/count/action, label/value, and retry/clear actions. Use responsive grid breakpoints rather than hard-coded fixed widths.
- Replace stacked labels plus full-width control pairs with compact field groups only when labels remain programmatically associated and visible/accessible. Do not rely on placeholder-only labels.
- Use icon-only controls only when the action is unambiguous, has an accessible name, has a visible tooltip/help path, and remains easy to tap. Prefer short text labels for ambiguous operations.
- Avoid wrapping a single action to its own row when two or more independent actions can safely share one row. Do not place destructive actions adjacent to primary actions without clear separation/confirmation.
- Reduce nested borders and repeated padding; keep one strong SubToolbox shell and use interior surfaces only to distinguish genuinely different tasks or results.
- Hide empty sections and ineligible actions instead of reserving blank regions. Preserve loading, error, success, permission, and no-compatible-asset states.
- Preserve existing business behavior, asset identity, operation parameters, source/derivative lineage, selection, and saved workspace state.

### Responsive layout contract

- **Mobile portrait (320–430 CSS px):** use the smallest reasonable number of rows; toolbar controls may occupy two planned rows but must not wrap unpredictably. No horizontal page overflow, clipped labels, or offscreen action controls. Text entry remains usable with a 16px minimum effective font size on mobile WebKit; touch targets remain at least 44×44px.
- **Mobile landscape (roughly 667–900 CSS px wide and short height):** reclaim horizontal space with 2–4-column compact field/action groups; prioritize the working canvas and selected asset preview; avoid tall stacked parameter panels. Respect the virtual keyboard and preserve scroll/selection across orientation changes.
- **Tablet / narrow desktop:** use responsive compact grids with a readable minimum field width; avoid a single control spanning the full row when several short controls fit.
- **Wide desktop:** use denser multi-column layouts for short controls, but keep long text, media previews, tables and complex comparisons at useful width.
- **All breakpoints:** do not shrink multiline textareas indiscriminately; do not introduce horizontal scrolling for the entire page; horizontal scrolling is acceptable only for clearly bounded chips/tabs/toolbars when discoverable and keyboard/touch accessible.

### Implementation sequence and checkpoints

1. **Baseline and inventory:** record current branch/commit, enumerate all visible SubToolboxes and primitive call sites, run current typecheck/focused tests/build, capture desktop + mobile portrait + mobile landscape screenshots, and note pre-existing failures.
2. **Shared recipe proof:** identify the highest-reuse row/grid patterns; map existing local flex/grid markup to canonical `SubToolboxActions/Grid/Stack/Section` and canonical Studio input variants. Add/extend shared recipe support only if the current API cannot express a verified repeated need.
3. **Library + selection controls:** compact the toolbar and filter/action rows first because they dominate first-viewport height; preserve search/filter/sort/state/view behavior and saved values.
4. **Image + Video Workbench:** group short operation fields and actions into responsive rows; conditionally reveal operation-specific controls; preserve output preview, progress, errors, save/download, and derivative metadata.
5. **Import & Tags + Text Editor + Workspace Notes:** compact mode/action rows; keep multiline content intentionally tall; avoid duplicate tags/filter controls.
6. **Compare & Versions + Inspector:** pack short metadata and contextual actions into rows; keep media comparison, long descriptions, tables and advanced metadata readable.
7. **Task Center + Asset Health + Relationships:** compact idle/status/summary states; show details on demand and retain recovery actions for active/failed tasks.
8. **Regression and final audit:** run tests/typecheck/lint/build; verify all controls and keyboard/touch access; capture a single batched screenshot matrix at desktop, mobile portrait and mobile landscape; fix the full set of verified issues in one bounded pass and allow at most one confirmation capture.

### Definition of done

- Every visible Vault SubToolbox is inventoried and has a documented row/grouping plan.
- Every primitive use is classified as standard, compact/L2, micro, full-width, or multiline exception, with a reason.
- Related short controls share rows at supported widths; no full-width secondary control is left alone without a usability reason.
- The first useful Asset Library content is not pushed below the fold by configuration or redundant control chrome.
- Portrait and landscape layouts show no clipped controls or page-level horizontal overflow.
- Touch targets, labels, focus indicators, keyboard access and text-entry usability remain accessible.
- Multiline text areas remain tall enough for real editing; mobile input font-size contract is preserved.
- No behavior, metadata, derivative lineage, import review, or handoff semantics regress.
- Exact commit has a successful build and the desktop/portrait/landscape screenshot review is recorded.


### 2026-12-09 — Execution record: simplified default workspace

- **Branch:** `codex/vault-service-foundations-2026-12-09-rebased`.
- **Implemented:** the default visible Vault modules are now Asset Library, Import & Tags and Inspector. Image/Video Workbench, Compare & Versions, Text Editor, Workspace Notes, Task Center, Asset Health and Relationships & Duplicates remain available as opt-in workspace modules; no underlying service, asset, note, task, version, group or relationship data was deleted.
- **Migration safety:** an untouched legacy default layout is migrated to the simplified visibility set. Explicitly customized module visibility is preserved. The module-order registry remains complete so users can re-enable and arrange advanced modules.
- **Regression coverage added:** default visibility, migration from the prior default layout and preservation of creator-customized visibility.
- **Verification:** GitHub Actions release-gates workflow runs 414 (pull_request) and 415 (push) were queued/in progress at the time of this record. No test, typecheck, build or runtime result is claimed until those runs finish and the focused Vault behavior is inspected.
- **Next implementation slice:** move Image/Video/Text editing behind selected-asset contextual actions; merge Compare/Versions and duplicate review into Inspector/import; compact Task Center into activity-only UI; remove standalone Health/Relationships/Notes panels only after caller, persistence and migration checks.


### 2026-12-09 — Execution record: contextual workbench access

- **Implemented:** Inspector's existing adaptive workbench actions for Compare, Image Edit and Video Process now reveal the relevant module if it is hidden, then navigate to it. This fixes the default-layout dead end where an Inspector action attempted to scroll to a module hidden by the simplified workspace.
- **Behavior:** revealing a module appends it to the visible module list only if it is not already present; existing module order and visibility are otherwise preserved.
- **Tests:** added idempotent visibility-helper tests and a dedicated `npm run test:vault-workspace` command; added that command to the focused-contracts release-gate workflow.
- **No destructive changes:** editors and compare/version services remain intact; this slice only makes contextual actions reliably reachable.
- **CI baseline:** the previous release-gates run 417 completed with failure. Production build and local smoke passed. Failures included repository-wide unrelated TypeScript errors, Studio controls/catalog contracts, Gemini key context contract, and existing full-suite failures. The Vault workspace tests were not separately included in the focused-contracts job at that time. This is why the new focused Vault test command is now wired into CI.
- **Next:** route text editing through Inspector for text/document assets; fold duplicate review and version history into the selected-asset context; replace Task Center's permanent panel with an activity entry point; preserve/export Workspace Notes before retiring their standalone surface.


### 2026-12-09 — Execution record: contextual text editing

- **Implemented:** selected text/Markdown documents now expose an **Edit Text Document** action in Inspector. It reveals the Text Editor module if hidden and navigates to it; the existing selected-document loading and save behavior remains the source of truth.
- **Tests:** extended the contextual module visibility contract to cover text-editor reveal.
- **Simplification outcome:** text editing remains a capability for creators who need it, but it no longer needs to be part of the default visible workspace or a separate first-stop navigation step.


### 2026-12-09 — Execution record: Inspector, Compare and Activity consolidation

- **Version history:** moved the canonical version stack and detach-version action from the standalone Compare & Versions panel into the selected-asset Inspector under Version History. Compare is now labeled Compare Assets and opens only when an actual two-asset comparison is active.
- **Duplicate review:** exact SHA-256 duplicate groups now appear in the selected asset's Inspector, scoped to groups containing that asset. The separate Similarity & Usage Review panel now focuses on visual similarity and ContentBuild usage signals; it no longer duplicates exact duplicate review. Workspace labels now use Activity and Similarity & Usage Review consistently.
- **Activity:** renamed Task Center to Activity. Active and failed jobs remain visible with progress, inspect details and supported retry. Completed jobs are hidden until View Task History is explicitly enabled; Clear Completed is available only while history is open.
- **Regression coverage:** updated the CreatorVaultOS selection/Inspector contract tests for version ownership, duplicate ownership, Compare visibility and Activity history behavior.
- **Preservation:** no task records, versions, duplicate assets, notes or relationship data are deleted. The existing persistence IDs and service ownership are retained.
- **Verification:** release-gates run 48369174594 passed the production build, local smoke, calendar contracts, Brain quality loop and conversation/document contracts. Vault-specific checks passed: `vault-workspace` (11 tests), `vault-operation-store` (5 tests), and the newly wired `CreatorVaultOS.selection-toolbar.test.ts` (10 tests). The focused job still fails later in the pre-existing Studio counter/dropdown regression contract; source-governance and Gemini governance also fail in unrelated catalog/Brain areas. Full-suite and typecheck jobs were still running at the time of this record. Runtime desktop/mobile walkthrough and final CI acceptance remain open.
- **Next:** reduce Workspace Notes to a safe export/migration path and remove it from the core workspace picker; make the workspace preferences affordance compact; replace the standalone Asset Health surface with equivalent Library filters; then finish the Similarity & Usage Review scope and audit unused panel callers before removing any persistence or services.


### 2026-12-10 — Execution record: Workspace Notes retirement and data export

- **Implemented:** Workspace Notes is no longer offered as a selectable toolbox in Workspace Layout and is hidden from the normal workspace surface.
- **Data preservation:** the existing scratchpad and checklist storage/services are intentionally retained. Workspace Layout now offers **Export Legacy Workspace Notes**, downloading a JSON archive containing all saved scratchpads and checklist items with an export timestamp.
- **Compatibility:** the legacy `workspace-notes` module identity remains in the persisted module-order schema so existing saved layouts can be read without destructive migration. The workspace picker uses a separate supported-module list.
- **Tests:** added a workspace-state contract asserting that Workspace Notes is absent from the picker while the legacy module identity remains in the saved module-order model.
- **Verification:** release-gates run 608 was queued after the change. Results are pending; do not claim tests/build/typecheck pass until the workflow completes.
- **Still open:** Asset Health needs to become actionable Library filters (unassigned, untagged, flagged, missing preview) before its standalone panel is retired. The export path needs a browser walkthrough to confirm the download includes pre-existing scratchpad and checklist records. No note or checklist storage was deleted.


### 2026-12-10 — Execution record: Asset Health → Library filters

- **Implemented on the existing Vault work branch:** added a canonical `healthIssue` filter to `searchVaultAssets` for unassigned, untagged, flagged-for-review and missing-preview assets. The checks run inside the canonical search pipeline, so they compose with the existing query, group, tag, project, type, sort and pagination filters.
- **UI wiring:** the four health checks are available directly inside the Asset Library Filters sheet as compact readiness shortcuts, and the legacy summary cards also apply their corresponding Library filter. An active HEALTH chip clears that filter; Clear all also resets it. Individual sample-asset shortcuts remain available for direct Inspector selection.
- **Count consistency:** health counts exclude archived/trashed assets to match the default ACTIVE Library state; the unassigned count checks both Project ID and project name. Opening a readiness shortcut resets the lifecycle state to ACTIVE.
- **Regression coverage:** added adapter tests for all four health issue filters using mixed healthy/unhealthy assets.
- **Preservation:** no asset metadata, groups, projects, notes, task records or health data were changed or deleted. This slice makes the checks actionable; it does not yet retire the opt-in Asset Health panel.
- **Verification status:** source was read back after the edits. Tests have not yet been executed in a local checkout, and no GitHub Actions run was returned for the push head at the time of this update. Do not mark this slice certified until the new PR checks include the adapter test and view/typecheck/build checks.
- **Next:** run focused adapter and CreatorVaultOS contract tests, TypeScript and production build; then verify the filter sheet on mobile and retire the duplicate panel only after its remaining project-readiness information has a clear owner and data-preservation checks pass.


### 2026-12-11 — CI correction: missing preview semantics

- Full-suite run `48700100940` exposed a real regression in the new health-filter test: the implementation treated an original asset URL as proof that a preview existed.
- Corrected the canonical filter and Asset Health count to use `previewUrl` as the preview signal, independently of the source `url`.
- Strengthened the adapter fixture: healthy assets have a preview URL; the missing-preview case retains its source URL but has no preview URL. This guards against the original false-negative.
- The earlier run confirmed the production build and local smoke passed, but full suite, typecheck/static quality, focused contracts, Gemini governance and source governance failed. Those failures include broad pre-existing Studio/Gemini/type errors and are not all attributable to this Vault change. The Vault adapter test itself was one identified failure and is corrected on the latest head.
- Latest corrective commit: `8400fe68d13809d95e7b9ebdbdaac2b2944da3fe`. A fresh release-gates run (`48700547105`) is queued/in progress; no pass is claimed until its Vault adapter test and remaining checks finish.


### 2026-12-11 — Ownership correction: Project Packaging Readiness

- Moved the detailed six-slot readiness summary (Script, Title, Thumbnail, Description, Tags / SEO, Final Video) into the existing Project Build Command in Project Builder. It shows package completeness and whether the final video is linked for the currently active Project.
- Removed the cross-project Project Packaging Readiness list from the Vault Asset Health panel. Vault now stays focused on asset-level health checks; Project Builder owns project/package readiness.
- Preserved `getVaultProjectReadiness`, ContentBuild reads, Project records, asset associations and all stored data. No project or ContentBuild records were migrated or deleted.
- Updated the Vault UI contract test to assert the new ownership boundary and added a server-rendered Project Build Command test for the six slots and missing-final-video state.
- Renamed the health issue label to “Missing previews” and clarified that the check is based on the generated `previewUrl`, not the source asset URL.
- **Verification:** implementation commits are on the PR branch. A fresh CI run must validate the new Project Build Command test, updated Vault contract test, adapter preview regression and production build. No runtime/mobile acceptance claim yet.


### 2026-12-09 — Execution record: Workspace Notes preservation export

- **Branch:** `codex/vault-notes-export-2026-12-09`, based on the latest `fix/studio-controls-regression-recovery-2026-10-31` head at `8491e5c941ae22a84e50c891b73ba555c974e309`.
- **Implemented:** a versioned JSON export format for Vault scratchpads and checklist items; an **Export Notes & Checklist** action in Workspace Notes; an explicit focused CI step for the export contract.
- **Preservation:** export is non-destructive. It does not delete, migrate, or rewrite local note/checklist data. The Workspace Notes panel remains opt-in while a future retirement decision is gated on dependency review and creator-data preservation.
- **Tests added:** portable versioned archive shape and valid empty archive behavior.
- **Verification status:** implementation and test source are committed. A successful CI run and browser download verification have not yet been observed; do not treat this slice as certified.
- **Next:** verify the export contract in CI, test the downloaded JSON in a browser, then audit scratchpad/checklist callers and canonical Project/Task ownership before deciding whether the standalone panel can be retired.

---

## 2026-12-19 — Comprehensive Vault experience and system-integration implementation

**Status:** IMPLEMENTATION PLAN — source reconciliation started; runtime work not yet certified  
**Target:** fix/studio-controls-regression-recovery-2026-10-31 (repository default branch)  
**Baseline inspected:** b35280ce0188c4486179188301dd6f11800c46cc  
**Purpose:** Extend the existing Vault plan into one dependency-ordered implementation program covering Library, Groups, Tags, Import, Inspector, contextual workbenches, SubToolbox composition, Projects/ContentBuild, Asset Engine, Brain, handoffs, storage and responsive quality.

### A. Product outcome

Make the Vault the creator's dependable asset home: a creator can import mixed assets, organize them without confusion, find them quickly, understand their state and provenance, perform supported operations, and move them into the correct production workflow without losing identity or context.

This is a convergence and completion program, not authorization to add a new Vault application or sixty disconnected features. The December 9 Domain Authority, controlling implementation plan, SubToolbox Utility Audit, technical master, Projects/ContentBuild authority and existing task identities remain controlling. This section orders their remaining work and makes cross-system acceptance explicit.

### B. Exact-head source findings

These are source observations from the stated baseline, not claims of complete runtime verification:

1. /vault is implemented in src/views/CreatorVaultOS.tsx. Change it in bounded vertical slices; do not rewrite the large page wholesale.
2. The Library currently has Search, Filters, Groups and Tags controls, legacy multi-collection state, multi-tag state and ANY/ALL tag matching. Treat multi-collection state as a legacy implementation detail, not the target model. A legacy activeCollectionId compatibility path remains; reconcile it only after a lossless migration to singular Group folder scope and saved-workspace caller checks.
3. The selection-dependent Group Builder currently combines Project attachment/creation, manual collection creation/membership, Brand Kit actions, collection rename and deletion. This is a responsibility collision: Projects and Groups must become separate creator concepts and separate action groups, while preserving existing service and identity owners.
4. Import already has multi-file staging, detected type, project/group defaults, default tags, skip-review control and a staging tray. Verify exact duplicate resolution, per-row editing, staging-time default snapshots, selected-row application, partial failure/retry and truthful statuses on the current head.
5. Manual Groups are stored by src/services/vaultManualCollections.ts; Vault assets in src/services/vaultAdapter.ts also use browser localStorage. Neither proves server durability or cross-device storage.
6. Workspace preferences and visibility are owned by src/services/vaultWorkspaceState.ts. Preserve legacy IDs and migrations until callers and saved-state dependencies are audited.
7. The canonical Studio tag family already exists: StudioSpectrumTag and StudioTagEditor in src/studio-ui/primitives/StudioControls.tsx, plus StudioTagInputEditor.tsx. Vault must reuse and complete this shared family, not invent a Vault-only tag palette or editor.
8. Projects authority defines Project Builder, Project Board (Board/Calendar) and Storyboard Studio as the page-level workflow. Project identity and ContentBuild lifecycle belong to Projects/ContentBuild; Vault links assets to those identities and does not reproduce planning tools.
9. Existing capability maps and older workbench plans contain useful mappings, but their branch/head claims are historical. Refresh every source path, handler, policy, receipt, test and runtime status against this exact target.
10. The Image Workbench restoration is now on the default branch after PR #247. Selected-asset behavior and operation outcomes still require focused tests and browser certification.

### C. Target Vault information architecture

| Surface | Placement | Responsibility |
|---|---|---|
| Library | Primary page surface; immediately visible | Search, sort, view, filters, Groups, Tags, browse, select and bulk actions |
| Import | Open on demand | One staged intake flow for single/multiple files |
| Inspector / Quick Look | Contextual desktop side panel; mobile sheet | Preview, metadata, tags, groups, rights, lifecycle, history, versions, lineage and available actions |
| Edit / Process | Contextual and asset-type-aware | Image, video, audio or text operations only when supported |
| Activity | Compact status entry and on-demand drawer | Active/failed jobs, progress, results and supported retry/cancel |
| Send to ViewTube | One contextual handoff surface | Explicit destinations and selected-asset manifests |

Workspace Layout remains a compact preferences popover/sheet. Compare appears only when comparison is meaningful. Exact duplicate resolution belongs in Import and selected-asset context. Asset Health becomes actionable Library filters. Preserve/export Workspace Notes until a verified migration/retirement decision exists.

Do not render empty or incompatible contextual modules. No selected image means no Image Workbench body; no selected video means no Video Workbench body; no active/failed work means Activity stays compact.

### D. Groups, Projects and Tags

**Groups**
- Keep existing manual Collections as the source for user-facing Groups. Preserve IDs, membership and the Brand Kit role.
- Every asset has exactly one Group placement (or Ungrouped). Groups form an unlimited-depth folder tree. Moving an asset changes its singular location; it never creates additional Group membership. Group filters select a folder and, where explicitly enabled, its descendants. Group color pair is customizable and is reflected consistently on its assets.
- The Group manager performs Group work only: create, rename, assign/remove selected assets, view members, and delete with a clear membership consequence.
- Use one folder-location editor in Library selection actions and Import staging. Each staged/imported asset resolves to at most one Group location. Do not create a second Group database or a separate full-page application.
- Drag-to-group is deferred until keyboard/touch alternatives and accessible drop targets are verified.

**Projects**
- Projects are not Groups. Project IDs must never substitute for Group IDs.
- Remove Project creation/attachment controls from the Group Builder presentation and give them a distinct Add to Project / Send to Project action group.
- Use canonical Project IDs and the existing Project/ContentBuild bridge; never use free-text project names as relationships.
- Creating a Project from selected assets must use the canonical Project creation/identity transaction and attach existing Vault asset IDs, not duplicate asset records.
- Project Builder owns the production brief, tasks/goals, scheduling, lifecycle and package readiness. Vault owns asset discovery, inspection and selection.
- The Project asset picker is a linked view of canonical Vault assets and preserves selection, project context and deep-link return behavior.

**Tags**
- Keep one tag identity and management path across Import, Library, Inspector, selection actions and downstream metadata tools.
- Use the canonical Studio Spectrum Tag / Tag Editor / TagInputEditor family. Preserve alphabetical spectrum identity, intrinsic tag width, aligned square add/remove actions and shared size geometry.
- Normalize tag identity case-insensitively and trim whitespace; retain one canonical display label.
- Support multi-tag assignment, batch assignment, per-row staged assignment, suggestions and explicit ANY/ALL filtering.
- Tag rename/merge/delete must be safe service operations with affected-asset preview, duplicate normalization, protected-asset policy, result receipt and recovery plan. Never implement as a UI-only string replacement.
- Suggested tags remain proposals; AI must not silently apply, rename or remove creator tags.



### 2026-12-19 — Canonical Vault relationship and folder semantics

This section supersedes any earlier statement in this plan that assets can belong to multiple Groups or that Group filtering is a multi-select union. The canonical relationship model is:

| Dimension | Cardinality per asset | Meaning | Ownership |
|---|---:|---|---|
| Group location | Exactly 1 (or Ungrouped) | Physical organizational home in the Vault folder tree | Vault Groups |
| Tags | 0..N, unlimited | Descriptive/classification metadata | Vault tag service |
| Project links | 0..N, unlimited | Explicit links to real, existing ViewTube Projects | Projects / canonical project-asset relationship |
| Group palette | One customizable color pair per Group | Visual identity displayed on Group and its assets | Group metadata / shared palette tokens |

**Folder hierarchy**
- Groups are the Vault equivalent of folders, not labels or collections that an asset can join repeatedly.
- Support unlimited depth: Group → Subgroup → Sub-subgroup → deeper descendants, with stable Group IDs and parent IDs.
- Every asset has one and only one Group location. Moving it changes that location; it does not create a second membership.
- Ungrouped is a valid location state, not a synthetic Group.
- Folder filters can target the selected Group alone or include its descendants. The UI must make the scope explicit.
- Moving, renaming, reparenting or deleting a Group must define child-folder and contained-asset behavior, preview affected assets, prevent cycles, and preserve IDs/data through migrations.
- Each Group has a customizable palette color pair using the existing palette system. The Group row/folder and assets in that Group display the pair consistently, with accessible contrast and no arbitrary per-asset override that obscures folder identity.

**Project connections**
- Project links are relationships to canonical, existing ViewTube Project IDs—not folders, tags, copied project records or free-text labels.
- An asset may link to any number of Projects. Adding/removing a Project link never changes the asset's Group location.
- Project creation remains in the Projects domain. Vault may expose an explicit create-and-link handoff, but must not turn a Project into a Group or duplicate its identity.

**Tags and filtering**
- An asset may have any number of tags; there is no product-level tag-count limit.
- Group, Project and Tag are independent filter dimensions. Users can combine dimensions (for example, a folder AND a Project AND a tag expression).
- Tag expression mode is explicit: ANY means Tag 1 OR Tag 2; ALL means Tag 1 AND Tag 2. This applies to the selected tag set and is not conflated with Group or Project matching.
- Project filtering supports one or more selected canonical Project IDs with clear ANY/ALL semantics when multiple Projects are selected.
- Group filtering uses folder scope, not union membership. Descendant inclusion is a separate, visible option.
- Clear All restores the complete library. Counts and result totals reflect all active dimensions, and filtering occurs before pagination/limits.

**Migration and compatibility**
- Existing multi-collection assets require deterministic migration to one Group location. Do not silently pick a Group: produce a reviewed conflict report, preserve the original memberships as recoverable migration evidence, and require a deterministic user/system-approved resolution rule before cutover.
- Preserve legacy collection IDs and Brand Kit behavior where compatible; split non-folder semantics into their correct owner rather than retaining multiple Group membership.
- Saved workspaces that selected multiple collections migrate to a folder-scope representation only when unambiguous; otherwise preserve the old state and surface a migration prompt rather than silently changing results.
- Tests must prove singular placement, unlimited hierarchy operations, cycle prevention, move semantics, descendant filtering, independent unlimited tags, multi-Project links, AND/OR tag filtering, combined dimension filtering, palette propagation and lossless migration/recovery.

### E. Import Station

The intended flow is Choose/Drop → Detect → Preflight → Stage → Organize → Review → Import → Result/Retry.

Required behavior:
1. Single and multi-file intake through the existing canonical upload frame and intake service.
2. Automatic kind detection: reliable MIME → extension → byte signature when MIME is generic/absent. Detected kind is read-only.
3. A staging row per file with preview, filename, kind, size, tags, Groups, optional canonical Project ID, duplicate result and actionable error.
4. Default tags and Groups are snapshotted when each row is staged. Later default changes affect new rows only.
5. Apply to all and Apply to N selected operate on exactly the intended rows; per-row edits remain independent.
6. The imported tag is visible and removable. No hidden defaults.
7. One review decision: Skip review when no duplicates, constrained by canonical duplicate preflight. Do not restore DIRECT/STAGED modes.
8. Exact duplicates reuse the existing canonical asset ID.
9. Failed rows remain staged with a reason and retry/reject path. Batch summary reports imported, reused/duplicate, skipped and failed counts.
10. Folder/paste intake is exposed only where browser permissions and implementation support it.
11. Batch import and Group writes use existing batch services; partial failure is never reported as full success.
12. Import source, original filename, time, detected type and duplicate decision remain traceable.

### F. Inspector, cards and contextual workbenches

- Use the existing VaultAssetModule as the canonical media-first card: title, type/state, usable preview or neutral fallback, compact tags/Groups and selection. Deep metadata stays in Inspector.
- Inspector owns selected-asset identity, preview, editable metadata, rights/usage, lifecycle/protection, Project/ContentBuild association, versions, duplicate context, operation history and lineage.
- Quick Look is the fast preview state inside the selected-asset experience, not a duplicate viewer.
- Image Workbench appears only for images. Keep common thumbnail operations prominent: crop/aspect preset, resize, output format/quality, apply/preview and save derivative. Rotation/flip, focal point and palette extraction are secondary/advanced where justified.
- Video Workbench appears only for videos. Keep trim, frame extraction and conversion only when the real processor is available. Proxy and advanced FFmpeg options stay behind Advanced.
- Text Editor appears only for selected text/document assets or an explicit New Text Asset action. It does not become a second Script Architect.
- Audio/document preview must show a real supported player/reader or an honest unsupported state.
- Edits default to derivative/version creation. Protected/GOLDEN safeguards are enforced at the service boundary.
- Every operation follows Validate → Preview/Confirm → Execute → Result → Receipt/Lineage → Optional Handoff, with explicit retry/cancel/idempotency and partial-result semantics.

### G. SubToolbox placement and visual language

Use the existing Toolbox/SubToolbox shell and canonical Studio Controls system. No parallel Vault control/CSS library.

- Keep one dominant Library surface; do not stack permanent configuration panels above it.
- Import, Inspector, Edit and Activity are contextual. Desktop uses side panels/drawers; mobile uses sheets/full-width contextual surfaces.
- Workspace preferences stay in a compact popover/sheet.
- Use compact inner sections for related controls inside a standard containing module. Do not nest collapsing modules inside those sections.
- Inner section header/divider rules extend flush to the containing module's left/right boundaries.
- Reuse canonical SubToolboxActions, SubToolboxGrid, SubToolboxStack and SubToolboxSection recipes where appropriate; use Studio Controls for input, tag, badge, button and dropdown geometry.
- Follow established 4/8/12/16/24px spacing tiers and compact/L2 variants for secondary controls. Do not globally shrink controls.
- Maintain at least 44×44px effective touch targets and 16px effective mobile text-entry size.
- Pair related short fields/actions responsively. Keep text areas, media previews, tables and comparisons at useful sizes.
- Hide empty/ineligible sections while retaining meaningful loading, error, permission, unsupported and success states.
- Preserve established palette, typography, focus, border and icon conventions.

### H. Cross-system integration contracts

| Connection | Required Vault behavior | Canonical owner |
|---|---|---|
| Projects | Link selected assets through canonical create/attach transaction | Projects / ProjectContentIdentityService |
| ContentBuild | Preserve contentBuildId, asset membership, lifecycle and events | ContentBuild repository/contracts |
| Asset Engine | Consume canonical IDs, versions, variants, selected/final slots and lineage | Asset Engine |
| Editor / media tools | Send asset identity/context; receive traceable result/derivative | Editor and specialist processors |
| Brain | Read permitted context; suggestions require explicit acceptance | BrainRuntime / AI Platform |
| ActionPacket | Send typed selected-asset manifest and receive destination/receipt | Existing handoff contracts |
| Publisher | Expose only valid assets/slots for the relevant package workflow | Publishing / package owner |
| Analytics | Show evidence only when attribution joins to exact asset/package/video identity | Analytics / VT-SYNC |
| Resource Library | Keep reusable reference knowledge distinct from creator-owned assets | Resource Library |

The identity chain to certify is Project → ContentBuild → Asset Engine membership/variant → Vault asset ID → selected/approved slot → Editor/package handoff → Publishing Package → YouTube binding → Analytics evidence. Vault presents this chain but does not own every record in it.

### I. Storage, security and operation reliability

- Document which storage is browser-local, server-backed or deployment-persistent. Never call localStorage cloud storage.
- Establish the approved durable binary/media storage path and authenticated account/workspace authorization before promising cross-device persistence.
- Keep asset identity, Group membership, operation receipts and ContentBuild identity under existing canonical owners.
- Extend existing operation/Task Center contracts for idempotency, retry, cancellation, partial batch outcomes and output lineage; do not add another ledger.
- Enforce lifecycle/protected/GOLDEN policy in services and server routes, not only disabled buttons.
- Add file validation, resource/time limits, safe object-URL cleanup, truthful quota warnings and recovery for interrupted imports.
- New server routes enforce authenticated workspace scope and do not trust client-supplied ownership or Project identity.

### J. Dependency-ordered implementation waves

**Wave 0 — Exact-head reconciliation and capability map**
- Re-read current source, tests, scripts, active branches/PRs and Task Index.
- Reconcile the December 9 plan, SubToolbox Utility Audit, action-capability map, Vault technical master, Group/Tag plans, Projects/ContentBuild authority, Toolbox/UI authority and older Vault☆Plans.
- Classify every capability/control VERIFIED, PARTIAL, MISSING, BLOCKED or UNKNOWN.
- Map UI entry → handler → service → policy → persistence → output/receipt → recovery → tests → canonical owner.
- Refresh stale paths and processor availability. Reuse existing task identities vt-1681–vt-1691, vt-2671–vt-2676, vt-2804, vt-2807, vt-2808 and vt-2810 only where acceptance matches. New tasks require Task Authority reconciliation.

**Exit:** no implementation begins on guessed paths or stale branch assumptions.

**Wave 1 — Groups, Tags and Library organization**
- Separate Group Builder from Project attachment.
- Finish one Group manager and one membership editor.
- Reconcile legacy activeCollectionId with selectedGroupIds and workspace migrations.
- Finish canonical tag editor integration and one tag-management owner.
- Implement safe tag rename/merge only after service-level affected-asset preview and migration contract.
- Certify group union, Ungrouped, ANY/ALL, counts, pinned hotkey order, persistence and no-truncation behavior.

**Exit:** creators organize 1, 5 or 100+ assets without confusing Groups with Projects or losing memberships.

**Wave 2 — Import completion**
- Finish staged-row editing, immutable staging-time defaults, Apply to all/selected, duplicate reuse and per-row recovery.
- Remove duplicate modes only after replacement verification.
- Confirm batch writes and task/operation receipts.
- Certify mixed import, duplicate review, partial failures and retries.

**Exit:** mixed batches produce predictable canonical asset IDs and truthful result summaries.

**Wave 3 — Library, Inspector and contextual placement**
- Finish media-first cards, preview fallbacks, filter-aware empty states and truthful totals.
- Make Inspector/Quick Look the single selected-asset information surface.
- Move duplicate history/compare/health/relationship controls to their designated owners.
- Convert empty specialist modules to contextual surfaces.
- Finish desktop, mobile portrait and landscape layouts.

**Exit:** creators land directly in the Library; selecting an asset reveals only relevant details/actions.

**Wave 4 — Workbench and operation reliability**
- Map every image/video/audio/text capability to a real handler and processor.
- Repair missing/empty workbench rendering and selected-asset changes.
- Complete derivative preview/save, source preservation, lineage and receipts.
- Add retry/cancel/idempotency and partial-batch handling where supported.
- Keep unsupported processors blocked with an honest reason.

**Exit:** every enabled operation produces a real inspectable result or actionable failure.

**Wave 5 — Projects, ContentBuild and Asset Engine**
- Complete linked Vault asset selection inside Project Builder/Asset Engine.
- Separate Project actions from Group management.
- Verify create/attach/open/return with canonical identities.
- Expose relevant asset slots, variants, selected/final states and lineage without duplicating Asset Engine.
- Preserve project context through Editor and Publishing handoffs.

**Exit:** asset identity and production context survive Vault → Project/ContentBuild → specialist tool → Vault return → package workflow.

**Wave 6 — System integration and durable storage**
- Verify Brain retrieval/proposal acceptance and ActionPacket receiver receipts.
- Verify Publisher/package slots and Analytics attribution only where contracts exist.
- Certify durable storage and account/workspace authorization through canonical infrastructure.
- Reconcile local browser storage migration, export/recovery and quota handling before storage cutover.

**Exit:** handoffs are authorized, traceable and recoverable; storage claims match deployment.

**Wave 7 — Visual, accessibility and release certification**
- Use shared Studio Controls and Toolbox/SubToolbox primitives only.
- Complete compact-inner-section and row-density audits.
- Test keyboard, focus, screen-reader names, touch targets, reduced motion, safe areas and mobile keyboard behavior.
- Run focused Vault/cross-system tests, typecheck, lint, production build and browser workflows on exact head.
- Capture desktop, mobile portrait and mobile landscape evidence.
- Re-read merged default-branch head and repeat critical tests.

**Exit:** the Vault is a coherent production workflow, not merely a successful build or a set of source-level controls.

### K. Required creator walkthroughs

1. Import mixed image, video, audio and document files.
2. Apply tags and Groups to all staged files, then a subset, then edit one row independently.
3. Resolve an exact duplicate without creating a second identity.
4. Find assets by search, Group, tag ANY/ALL and metadata; clear filters and confirm the full result set returns.
5. Add/remove Group membership, then separately attach an asset to a Project.
6. Edit an image using crop/resize/thumbnail preset; save a derivative and verify the source is unchanged.
7. Exercise video operations only when backed by a verified processor.
8. Edit a text/document asset without creating an unrelated scratchpad.
9. Inspect versions, lineage, rights and operation receipts.
10. Send an asset to a compatible ViewTube destination and verify receiver identity/receipt.
11. Open the associated Project and verify ContentBuild/Asset Engine identity and asset slots.
12. Repeat core flows on mobile portrait and landscape.

### L. Non-goals and deferrals

Do not implement a full nonlinear editor inside Vault, a second project board/calendar, another asset/version/operation store, a parallel Studio Controls family, speculative AI search/vision/transcription without a verified provider, universal similarity scanning without real fingerprints, arbitrary FFmpeg options for ordinary creators, or a new SubToolbox for every capability.

Historical docs/plans/Vault☆Plans, donor maps and recovery handoffs remain provenance. They supply requirements but do not supersede the December 9 Domain Authority, current controlling plan, technical master or exact-head source truth.

### M. Definition of done

- Library, Import, Groups, Tags, Inspector, contextual Edit and Activity each have one owner and placement.
- Group and Project relationships are visibly and technically distinct.
- Asset IDs, collection IDs, Brand Kit role, tag state, workspace preferences, notes, versions, operation history and lineage survive migrations.
- Import/batch operations report truthful per-item outcomes.
- Every enabled workbench action has a real handler, policy, result and test.
- Cross-system handoffs preserve canonical Project, ContentBuild and asset identities.
- Storage and authorization behavior is accurately represented and verified.
- UI uses canonical Toolbox/SubToolbox and Studio Controls with compact responsive composition.
- No duplicate stores, registries, processors, task ledgers or primitive systems are introduced.
- Exact-head tests, typecheck, lint, build and desktop/mobile runtime checks are recorded; merge and post-merge verification are complete.

### N. Change log

| Update ID | Timestamp (America/New_York) | Action | Summary | Verification |
|---|---|---|---|---|
| DOC-20261219-002 | 2026-12-19 11:42 EST | CLARIFY / SUPERSEDE | Established Groups as an unlimited-depth folder tree with exactly one Group location per asset; Tags as unlimited independent metadata; Projects as many-to-many links to canonical Projects; independent combined filtering and per-Group palette pairs. Explicitly supersedes legacy multi-Group union semantics. | Updated on plan branch; exact-head read-back and contradiction scan performed. Runtime migration and behavior tests remain pending. |
| DOC-20261219-001 | 2026-12-19 10:22:14 EST | EDIT / EXTEND | Added a dependency-ordered Vault-wide implementation program reconciled against existing Vault, Studio tag, Projects/ContentBuild and source evidence. No runtime implementation status was changed. | GitHub source reads on baseline b35280ce0188c4486179188301dd6f11800c46cc; plan content committed as 880ea4747fe4a8d800ddbd6069fae8e977f52af0 and final plan metadata as 9d9b697d171fc89ba7ea46cfc79451b7674e1d7b. PR and document-system checks pending. |


### O. Image Workbench recovery and interaction requirements

**Recovery context:** PR #247 restored the formerly-null `VaultImageWorkbench` component from the preserved implementation. That restoration is a baseline recovery, not the final interaction design. The current implementation has numeric text controls for brightness, contrast and saturation and requires an explicit Apply & Preview action; it does not yet provide the requested immediate thumbnail feedback.

**Required user-facing composition**
- Keep the module named **IMAGE WORKBENCH** within the selected-image contextual SubToolbox.
- Remove the decorative image icon to the left of the heading and remove the explanatory subtitle/copy (“Non-destructive crop, transform, resize, optimize, and derivative preview”). Keep the concise heading; do not replace the removed copy with another descriptive paragraph.
- Place a persistent live image preview at the very top of the SubToolbox, directly below its heading and before editing controls. It must show the currently selected image, not a generic placeholder. Keep the preview visible while users scroll through the controls; use a compact, responsive thumbnail-sized frame that preserves aspect ratio and does not create a second nested collapsing module.
- Show an honest loading, missing-source, or unreadable-source state in that preview area. Do not silently fall back to a stale image from a previously selected asset.

**Immediate adjustment controls**
- Replace the brightness, contrast and saturation number-only controls with proper range sliders, each with a visible label, current numeric value, sensible bounded range, keyboard operation and touch-friendly target.
- Retain an editable numeric value/precise adjustment affordance where useful, synchronized with its slider; the slider is the primary interaction.
- Moving a slider updates the preview immediately, without requiring Apply & Preview. The preview must use the actual selected image and reflect the current brightness, contrast and saturation values. Do not mutate the source asset or wait for a derivative save.
- Reset restores neutral values and updates the preview immediately. Switching selected assets resets or explicitly scopes all draft adjustment state to the new asset so settings cannot leak between images.
- Apply the same interaction contract to any other continuous image adjustment retained in the workbench (including output quality where represented as a continuous control); do not turn discrete choices such as output format or rotation presets into sliders.

**Preview and processing architecture**
- Use a lightweight, responsive preview path for immediate visual feedback (for example, CSS image filters for brightness/contrast/saturation) and keep its values synchronized with the transform model.
- Geometric edits such as crop, rotate, flip and resize must be represented in the top preview as well. If those need a separate canvas/render path, update it responsively and clean up object URLs, image bitmaps and listeners when the selected asset changes or the workbench unmounts.
- Keep the final Apply/Generate action as the authoritative full-resolution processing step. It must run the existing media-operation policy and real image processor, and the final output preview must match the chosen settings. Avoid doing repeated full-resolution encoding on every slider movement.
- Keep source/after comparison, crop coordinates and pointer selection, rotation, flips, resize/aspect ratio, output format/quality, thumbnail preset, web optimization preset, palette extraction, reset, download, derivative save, lineage and operation receipts wherever present in the recovered implementation. A visual redesign must not silently remove capabilities.
- Preserve the original asset bytes and metadata. A saved derivative is a new asset linked to its source; it must not overwrite the source. Preserve size/quota guardrails and truthful failure states.

**Verification and acceptance**
- Add focused component tests proving the heading has no leading decorative icon or explanatory subtitle; the live preview is above the controls; brightness/contrast/saturation sliders exist and expose accessible labels and current values.
- Add interaction tests that move each slider and verify the preview filter/style updates immediately without clicking Apply & Preview; test reset, asset switching, and no stale preview leakage.
- Add service/processor tests proving the final derivative matches the same adjustment values shown in the live preview and source bytes remain unchanged.
- Test crop/rotate/flip/resize combined with tonal adjustments, all output formats, palette extraction, download, derivative save, operation success/failure and quota handling.
- Verify compact SubToolbox placement and responsive desktop/mobile behavior, including keyboard and touch use.
- Re-run focused Vitest tests, typecheck, lint, production build and selected-image browser walkthrough on the exact PR head and again after merge.

**Implementation order**
1. Reconcile PR #247's merged restoration against the preserved December 14 implementation and current default-branch source; inventory every restored capability and record any remaining gaps.
2. Add tests for the requested layout, slider controls and instant preview before changing component behavior.
3. Implement the top live preview and synchronized adjustment sliders, with per-asset state reset and resource cleanup.
4. Certify final processing parity, non-destructive derivative save and the complete recovered feature inventory.
5. Close the Wave 4 workbench gate only after exact-head and post-merge verification.



### O.1 Correction: recover the already-built implementation; do not recreate it

This subsection supersedes any wording in O that could be interpreted as commissioning a new image editor or rebuilding the requested features from scratch.

**The lost implementation already exists in preserved repository artifacts.** Source inspection on 2026-12-19 confirmed:
- `.github/agents/VaultImageWorkbench.tsx` is a 31 KB preserved implementation artifact. It already contains a canvas-backed, selected-image live preview at the top of the workbench; a Show Edits / Show Original control; responsive preview sizing; crop overlay and drag interactions; live preview rendering; and seven adjustment sliders (brightness, contrast, saturation, warmth/temperature, tint, sharpness and noise) using the canonical `StudioDoubleSplitSlider`.
- The same preserved component already includes rotate presets, output-format selection, horizontal/vertical flip, aspect-ratio preservation, crop position/size controls, resize controls, quality control, thumbnail and web-optimization presets, full-resolution Render Output, palette extraction, reset, download, derivative registration, source lineage, operation receipts and quota-aware large-output handling.
- The current `src/services/vaultImageWorkbench.ts` contains the expanded adjustment model and preview-proxy/rendering helpers required by that component. The older `fix/vault-image-workbench-all-relative-imports` branch also preserves an earlier working UI/service implementation.
- `.github/agents/vaultImageWorkbench.test.ts` preserves service contract tests, and `.github/agents/vault-image-workbench-update.patch` preserves a larger related implementation patch.

**Correct recovery procedure**
1. Treat `.github/agents/VaultImageWorkbench.tsx` as a primary recovery candidate, not merely inspiration. Compare it against the currently mounted `src/views/vault/VaultImageWorkbench.tsx`, the service implementation, and the preserved branch versions.
2. Build a capability-by-capability diff and dependency check. Recover the exact working component and matching tests/processor helpers from the preserved artifacts; do not reimplement behavior that is already present.
3. Restore the recovered component into the canonical `src/views/vault/VaultImageWorkbench.tsx` path, retaining the existing selected-asset mount and current canonical Vault services. Resolve imports against current exports rather than blindly copying obsolete paths.
4. Only after restoration, apply the requested presentation changes: remove the leading decorative image icon, remove the explanatory subtitle/copy, keep the IMAGE WORKBENCH heading, and retain the live preview immediately below it at the top of the SubToolbox.
5. Preserve the existing seven adjustment sliders and add/confirm accessible visible values as needed. The user's minimum requirement is brightness, contrast and saturation sliders; do not regress the other four existing adjustments.
6. Keep the recovered canvas-backed live preview and its Show Edits / Show Original behavior. Verify every adjustment and geometric transform updates that preview immediately. Full-resolution Render Output remains a separate explicit action.
7. Use the existing archived tests and patch as recovery evidence, then add focused regression tests for the restored component and the requested header cleanup. Do not replace the old feature suite with only a shallow render test.

**Acceptance priority**
- First: feature parity with the preserved, already-built workbench.
- Second: exact requested header and preview placement.
- Third: regression-proofing against future overwrite by tests and a preservation/ownership note in the canonical Vault implementation documentation.

This is a regression recovery. Any implementation estimate or task accounting must count restoration and verification, not a fresh feature build.
