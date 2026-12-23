# Vault SubToolbox Utility Audit — 2026-12-09

**Status:** Product recommendation / implementation authority for the next Vault simplification phase  
**Domain:** `docs/domains/VAULT.md`  
**Source reviewed:** `src/views/CreatorVaultOS.tsx` on `codex/vault-service-foundations-2026-12-09-rebased`  
**Purpose:** Decide which visible SubToolboxes deserve to exist for an average YouTube creator managing assets and content.

## Decision standard

Do not ask whether a feature is technically impressive, already implemented, or useful to a specialist. Ask:

> Would a typical YouTube creator regularly need this capability to import, find, organize, preview, manage, edit or prepare their assets for content production?

Then ask:
1. Is this a core task or an occasional specialist task?
2. Is it already available in another Vault surface?
3. Does it need a permanent SubToolbox, or can it be contextual?
4. Is its result understandable and actionable to a creator?
5. Does it duplicate another system's canonical responsibility?

**Decision vocabulary**
- **KEEP — CORE:** necessary for the primary creator workflow.
- **KEEP — CONTEXTUAL:** useful, but should appear only when an applicable asset is selected or an action is requested.
- **MERGE:** the capability is useful, but a separate toolbox is not.
- **REMOVE FROM VAULT:** not a common asset-management need, duplicated, misleading, or better owned elsewhere. Preserve valuable underlying data and canonical services unless a safe migration/removal is approved.
- **VERIFY:** code exists, but usefulness, wiring or real creator value is not yet demonstrated.

This is a product-utility assessment, not a claim that every existing feature is broken or unused. Usage telemetry and creator testing may change a recommendation.

## Current SubToolbox-by-SubToolbox decisions

| Current SubToolbox | Ask the average creator | Recommendation | Reason / target |
|---|---|---|---|
| **Workspace Layout** | Do I need to change density, visibility or module order during ordinary asset work? | **MERGE / REMOVE FROM PAGE FLOW** | These are infrequent preferences, not asset work. Keep a compact Layout/Preferences popover or mobile sheet. Do not place a configuration toolbox above the library. |
| **Asset Library** | Do I need one place to see, search, sort, filter, select and organize all my assets? | **KEEP — CORE** | This is the Vault's primary purpose and default landing surface. Search, Groups, Tags, Sort, Filter, selection and media-first cards belong here. |
| **Image Workbench** | Do I sometimes need to crop, resize, optimize or create a derivative from an image? | **KEEP — CONTEXTUAL** | Useful for creators who work with thumbnails and graphics, but not a permanent toolbox for every visit. Reveal an Edit Image action when an image is selected; show only supported operations. |
| **Video Workbench** | Do I sometimes need to trim, create a proxy, transcode or extract a frame/audio track? | **KEEP — CONTEXTUAL / VERIFY EACH ACTION** | Some actions are useful, but this is specialist processing rather than basic library management. Reveal only for a selected video. Keep expensive/technical processing behind clear action labels and truthful progress/results. Do not duplicate the full Video Editor. |
| **Compare & Versions** | Do I need to compare versions or inspect the history of an asset? | **MERGE / CONTEXTUAL** | Version history and comparison matter when there are multiple versions, but most creators do not need a standalone panel. Put Version History and Compare in the selected asset's Inspector/context menu; reveal only when multiple comparable items or versions exist. |
| **Import & Tags** | Do I need to add files and organize them as they enter my library? | **KEEP IMPORT; MERGE TAG MANAGEMENT** | Import is core. Tags are organization controls, not a second destination. Keep one import staging flow with bulk/per-row tags and groups; do all later tagging from Library selection actions and the Tags legend. Rename the surface **Import** if tags no longer form a distinct workflow. |
| **Text Editor** | Do I need to create or edit scripts, descriptions, notes or text files in my asset library? | **KEEP — CONTEXTUAL** | Script/text assets are real creator assets, but a separate always-visible editor is not required. Open the editor when a text/Markdown asset is selected or when the creator chooses New Text Asset. Preserve canonical text assets and safe autosave/version behavior. |
| **Workspace Notes** | Do I need a separate scratchpad unrelated to a particular asset or project while managing files? | **REMOVE FROM CORE VAULT / VERIFY USAGE** | Generic scratchpads are not central to asset management and can duplicate project notes, editor notes or external note tools. Preserve/export existing notes before deprecation. If users need notes, attach notes to an asset or canonical Project instead of maintaining a separate Vault-only note system. |
| **Task Center** | Do I need to know whether an import, proxy, conversion or other long-running asset operation is running or failed? | **KEEP — CONTEXTUAL STATUS** | Background task feedback is important; a full panel of completed history is not. Use a compact activity/status indicator that opens a drawer only when jobs are active, failed or need action. Completed history is secondary. |
| **Asset Health** | Do I need a separate dashboard telling me what is untagged, unassigned or missing a preview? | **MERGE / REMOVE AS STANDALONE TOOLBOX** | Most current checks are ordinary filters or visible metadata gaps. Expose actionable states as filters such as Untagged, Ungrouped, Missing Preview and Needs Attention. Keep a diagnostic detail only when it identifies a real fix; do not maintain a second asset browser. |
| **Relationships & Duplicates** | Do I need to find exact duplicate files or understand which assets are related? | **MERGE / CONTEXTUAL; VERIFY SIMILARITY SCANS** | Exact duplicate detection is useful during import and for cleanup. Surface duplicate warnings during intake and a duplicate-resolution action when relevant. Show versions/derivatives/usage in Inspector. Remove a separate general-purpose relationship dashboard unless creator testing proves recurring demand. Similar-image detection must be clearly distinguished from exact duplicates and must be real, not implied. |
| **Inspector** | When I select a file, do I need to see its preview, details, tags, groups, source and available actions? | **KEEP — CORE, CONTEXTUAL PRESENTATION** | This is the natural place for details and provenance. It should be a side panel on desktop and sheet on mobile, not another large full-width section competing with the Library. Quick Look belongs inside this selected-asset experience. |

## Consolidation target

The average creator should see a simple hierarchy:

1. **Library** — the default page and the place to search, sort, filter, group, tag, select and browse.
2. **Import** — a single intake flow, opened on demand.
3. **Selected Asset details** — Inspector / Quick Look with metadata, provenance, tags, groups, versions and supported actions.
4. **Edit** — contextual image, video or text editing surfaces, opened only for the selected asset type.
5. **Activity** — compact progress/failure indicator for background work.
6. **Send to ViewTube** — explicit handoffs to Projects, ContentBuild, Editor, Publisher or other canonical destinations; not presented as Vault-native editors.

The following should not remain as independent, always-present SubToolboxes: Workspace Layout, Compare & Versions, Workspace Notes, Asset Health, Relationships & Duplicates. Their useful parts are moved to the correct core/contextual surface or removed after data and dependency checks.

## Feature-level keep / merge / remove tests

Apply the same utility question to controls inside every toolbox:

- **Keep** a control only if it directly completes a creator task, prevents a meaningful error, or exposes necessary status.
- **Merge** controls that perform the same task from different places. One tag editor, one group selector, one sort owner, one active-filter row, one selection action bar, one metadata editor and one handoff menu.
- **Contextualize** actions that only apply to one asset type, a selection, a duplicate, a version stack or an active background task.
- **Remove** controls that are unused, redundant, technical-only, speculative, misleading, or have no observable user outcome.
- **Defer** specialist features that are genuinely useful to a subset of creators but would clutter the default workflow. Keep them behind Advanced/More only if the underlying operation is safe and maintained.
- **Never delete canonical data or backend capabilities solely because their current UI is being removed.** Check callers, saved workspace state, asset lineage, task history, permissions and migrations first.

## Cross-toolbox duplication to eliminate

| Concern | Single owner |
|---|---|
| Search, sort, view and library filters | Asset Library toolbar |
| Group creation, selection and membership | Groups controls / contextual Group action |
| Tag creation, selection and membership | Tags controls / contextual Tag action |
| Import defaults, staged tags and staged groups | Import staging flow |
| Bulk actions | One selected-asset action bar |
| Selected asset metadata and provenance | Inspector |
| Quick preview | Quick Look inside Inspector/selected-asset surface |
| Versions, derivatives and lineage | Inspector's asset history section; compare only when invoked |
| Exact duplicate detection and resolution | Import preflight + contextual duplicate review |
| Image/video/text editing | Type-specific contextual Edit action and existing canonical editor/workbench |
| Background progress, failures and retry | Activity / Task Center drawer |
| Asset readiness issues | Library filters and actionable status; no duplicate health browser |
| Project assignment and content-build lifecycle | Canonical Projects / ContentBuild system |
| AI suggestions and model execution | Canonical Brain / AI system; Vault only presents proposals and accepted outcomes |
| External tool navigation | Clearly labeled Send to ViewTube handoff |

## Removal safety and migration requirements

Before removing a toolbox or control:
1. Search all source callers, routes, keyboard shortcuts, tests, feature flags, workspace persistence IDs and task references.
2. Identify whether the capability owns data, merely presents data, or invokes a canonical service owned elsewhere.
3. Preserve asset IDs, user-created groups, tags, notes, version lineage, task records and existing workspace preferences.
4. Migrate old visibility/order settings safely; ignore obsolete IDs only after a backward-compatible read path exists.
5. Replace essential actions with the designated single owner before removing the old entry point.
6. Add behavior tests for the surviving path and migration tests for existing saved workspaces.
7. Verify desktop, mobile portrait and landscape, keyboard and touch interactions.
8. Update the capability map, domain, implementation plan, task authority and component inventory.

Do not mass-delete code or storage because a toolbox is being hidden. First remove duplicate UI ownership, then simplify services only after proving there are no remaining consumers.

## Validation with real creators

Use practical tasks rather than asking whether users "like" a panel:

- Import five mixed file types, assign tags/groups and complete the import.
- Find a thumbnail/logo/script by name, tag and group.
- Apply a tag and group to multiple existing assets.
- Preview an image, video, audio file and document.
- Edit a thumbnail and open a script for editing.
- Identify and resolve an exact duplicate.
- Find the previous version of an asset and compare it.
- Understand a failed background operation and retry it.
- Send a selected asset to the correct Project/ContentBuild workflow.

Record task completion, time, misclicks, confusion, and whether the toolbox was actually needed. Remove or defer a feature when it does not improve task success enough to justify its cost.

## Immediate implementation order

1. Inventory every visible SubToolbox and all controls/actions inside it against the current exact source head.
2. Remove Workspace Layout from the normal page flow; keep its settings in the existing popover/sheet.
3. Keep Library as the immediate default workspace and consolidate all discovery/organization controls there.
4. Convert Inspector/Quick Look into one contextual selected-asset surface.
5. Move Compare & Versions and duplicate/relationship actions into Inspector/import/selection context.
6. Make Image, Video and Text editing contextual and asset-type-aware.
7. Convert Task Center into a compact activity indicator/drawer.
8. Migrate Workspace Notes to asset/project notes or offer export before retiring the standalone scratchpad.
9. Remove Asset Health as a separate browser; retain only actionable library filters.
10. Update tests, workspace migrations, capability map, task ledger and screenshots; certify before removing unused services.

## Explicit caution

The existing source has more capability than the original 11-panel list alone communicates. Some operations may be valuable even when their panel is not. This audit recommends simplifying the presentation and ownership first. A feature is removed only after confirming it has no unique creator outcome, no canonical dependency and no data that requires migration.


## Control-by-control utility review

This inventory was checked against the current rendered source in `CreatorVaultOS.tsx`, plus the dedicated Image and Video Workbench components. Recommendations below distinguish the value of an operation from the value of its current location.

### Asset Library selection actions

| Current action | Useful to average creator? | Decision |
|---|---|---|
| Tag selected assets | Yes, frequent organization task. | Keep in the single selection action bar. |
| Batch | Yes, when it means batch operations on selected assets. | Keep one compact contextual action; do not create a second batch workspace for the same operations. |
| Group / quick-add to collection | Yes, frequent organization task. | Keep; use the canonical Groups membership control. |
| Compare | Sometimes. | Contextual only when two comparable assets/versions are selected; route to Compare in Inspector. |
| Metadata | Yes, when editing practical metadata. | Keep as Inspector action; do not duplicate a separate metadata editor. |
| Export | Sometimes. | Keep only supported, clearly labeled exports; move into More/Export menu rather than a primary full-width action. |
| Send to ViewTube | Yes, for production handoff. | Keep one explicit handoff menu with destination names and clear external/transfer semantics. |
| Clear selection | Yes. | Keep as a small selection-state control. |

### Image Workbench controls

| Current action / setting | Useful? | Decision |
|---|---|---|
| Crop, resize, preserve aspect ratio | Yes, especially thumbnails and graphics. | Keep contextual; simplify the form to common presets plus optional advanced dimensions. |
| Rotate / flip | Sometimes. | Keep under More/Adjust if real creator use justifies it; do not crowd the default action row. |
| Thumbnail Preset | Yes, direct YouTube creator value. | Keep as a one-tap preset. |
| Web Optimize | Yes, useful for upload/web delivery. | Keep if output settings and result are explained plainly. |
| Apply & Preview | Yes. | Keep as the single primary processing action. |
| Extract Palette | Niche utility for design work. | Move to Advanced/More or remove if usage evidence is absent; do not present as a primary action. |
| Reset | Yes, safety/recovery. | Keep as secondary action. |
| Download Output | Sometimes. | Keep only when a processed result exists. |
| Save Derivative to Vault | Yes, preserves reusable output. | Keep; make source relationship and derivative identity clear. |

### Video Workbench controls

| Current operation/action | Useful? | Decision |
|---|---|---|
| Trim | Yes, basic preparation. | Keep contextual, with plain start/end controls and safe preview. |
| Create proxy | Useful for large/slow media, but not a routine creator task. | Keep under Advanced/Performance; expose only when the source/processor supports it. |
| Transcode / compress | Useful sometimes. | Keep contextual/advanced; explain output format, quality and file-size trade-off. |
| Extract frame | Useful for thumbnails/stills. | Keep as a simple contextual action if output is saved as a related asset. |
| Extract audio | Useful sometimes for repurposing. | Keep under More/Extract only if actual processor and output handling are verified. |
| Process & Preview | Yes. | Keep as one primary operation action. |
| Download Output | Sometimes. | Keep only after successful processing. |
| Save Derivative | Yes. | Keep; preserve source lineage and operation receipt. |

### Compare & Versions controls

| Current action | Useful? | Decision |
|---|---|---|
| Compare selected assets / before-after reveal | Sometimes, when a creator is choosing between thumbnails or edits. | Contextual Compare action; do not keep a standalone always-visible toolbox. |
| Asset comparison differences | Useful when comparison is requested. | Show only inside Compare; avoid permanent technical diff UI. |
| Version list / version labels | Yes, protects work and supports rollback. | Keep in Inspector > Version History. |
| Detach Version as Independent Asset | Rare and potentially confusing. | Move to an advanced overflow menu with an explanation and confirmation; do not expose as a routine action. |

### Import controls

| Current action | Useful? | Decision |
|---|---|---|
| Single/multiple file picker and drag/drop | Yes, core. | Keep. |
| Automatic file type detection | Yes, removes unnecessary decisions. | Keep; detected type is read-only. |
| Assign to Project | Sometimes useful at intake. | Keep optional and connected to canonical Project IDs; do not require it. |
| Default Groups | Yes. | Keep multi-select with no group as the default. |
| Zone Tag drop target | Useful shortcut but not required. | Keep only if it is discoverable and does not create a second tag-management surface; otherwise remove. |
| Default tag entry / suggestions | Yes, for repeated workflows. | Keep one chip input with existing-tag suggestions; expose the default imported tag and allow removal. |
| Apply tags/groups to all | Yes, core batch organization. | Keep in one Apply to all row. |
| Apply tags/groups to selected staged rows | Yes, core batch organization. | Keep, clearly scoped to the selected staging rows. |
| Per-row tags/groups | Yes, when files need different organization. | Keep compact inline editing. |
| Per-row preview | Yes, helps identify the file before import. | Keep a small preview/Quick Look, not a large repeated panel. |
| Retry failed preflight | Yes, recovery. | Keep only for retryable failures; show why retry is available. |
| Use Existing Duplicate | Yes, prevents duplicate library entries. | Keep and explain which existing asset is reused. |
| Ingest / Reject | Yes, core commit and removal from staging. | Keep, with clear selection scope and confirmation only where consequential. |

### Text Editor controls

| Current action | Useful? | Decision |
|---|---|---|
| Create New Text Asset | Yes, scripts and copy are creator assets. | Keep as a contextual New Text Asset action from Library/Import. |
| Title and plain-text/Markdown format | Yes. | Keep minimal. Avoid requiring format selection unless it changes the actual document behavior. |
| Edit/save selected text asset | Yes. | Keep contextual for text/Markdown assets. |
| Full-screen or large permanent editor panel | Not needed during ordinary asset browsing. | Open as a focused editor surface and return to the same library selection/scroll state. |

### Workspace Notes controls

| Current action | Useful? | Decision |
|---|---|---|
| Standalone scratchpad title/content | Not central to asset management. | Remove from core Vault unless user testing proves recurring use; export notes and checklist items non-destructively first. |
| Save/delete scratchpad | Not a core Vault workflow. | Deprecate with export/migration for existing notes. |
| Checklist items | Could be useful for production planning, but that is Project/task territory. | Move to canonical Project/Task system if supported; otherwise retire after preserving user content. |

### Task Center controls

| Current action | Useful? | Decision |
|---|---|---|
| Active task progress | Yes, essential for long-running operations. | Keep as compact Activity indicator/drawer. |
| Failed task details | Yes, needed for recovery. | Keep visible until resolved/dismissed. |
| Retry Task | Yes, if operation is retryable. | Keep with clear reason and idempotency protection. |
| Select Result Asset | Yes, useful after derivative creation. | Keep as contextual completion action. |
| Completed task history | Occasionally useful for audit. | Hide by default; make accessible from Activity history. |
| Clear Completed | Low-frequency housekeeping. | Keep only in Activity history overflow, not as primary chrome. |

### Asset Health controls

Current checks include Unassigned assets, Untagged assets, Flagged for review and Missing preview source, with actions such as Set Active.

| Current feature | Useful? | Decision |
|---|---|---|
| Unassigned / Untagged counts | Yes, but they are organization filters. | Move to Groups/Tags legend options and Library filters. |
| Flagged for review | Yes, if the flag has a clear user workflow. | Keep as a Library state/filter and a contextual Inspector action. |
| Missing preview source | Sometimes, if it blocks identification or production. | Keep as an actionable Needs Preview filter only if a real repair path exists. |
| Standalone health dashboard | No, duplicates the library and filters. | Remove as a separate SubToolbox. |
| Set Active | Ambiguous without clear creator meaning. | Verify the exact state transition and user outcome; remove or rename if it is internal/technical. |

### Relationships & Duplicates controls

| Current feature | Useful? | Decision |
|---|---|---|
| Exact duplicate groups | Yes, prevents wasted storage and confusion. | Keep detection in import preflight and contextual duplicate review. |
| Compare Group / Compare Pair | Sometimes. | Show only for a selected duplicate group or comparison request. |
| Visually similar images | Potentially useful, but can produce false positives. | Verify detector quality, cost and clear "similar, not duplicate" language; otherwise remove from default Vault. |
| Assets with no recorded ContentBuild usage | Not a reliable "orphan" signal for every creator. | Do not present as a health problem by default; make an optional filter only if usage coverage is complete and accurate. |
| Inspect | Yes, contextual. | Open the canonical Inspector for the selected asset. |
| Standalone relationship dashboard | Not necessary for ordinary asset management. | Merge useful actions into Import and Inspector; remove the separate panel. |

### Inspector controls and metadata groups

Inspector currently combines a large number of unrelated actions. Keep the Inspector as the contextual surface, but divide its contents into a short default summary and optional sections.

| Current feature/control | Useful? | Decision |
|---|---|---|
| Quick Look / media preview | Yes, core. | Keep at top of selected-asset Inspector. |
| Tags and Groups | Yes, core. | Keep one shared organization section; reuse canonical controls. |
| Project assignment | Sometimes. | Keep optional, linked to canonical Project IDs. |
| Favorite | Useful for quick retrieval. | Keep if Favorites is a real Library state/filter; otherwise remove the disconnected toggle. |
| Replace preview image | Useful for videos/documents with poor generated previews. | Keep contextual, only where supported and with clear source/preview distinction. |
| Basic metadata (type, size, dates, dimensions, duration, source) | Yes. | Keep concise in the default summary. |
| Asset notes | Useful when attached to the asset. | Keep as a collapsed per-asset Notes section; do not duplicate Workspace Notes. |
| Archive / Trash / Restore / Delete Permanently | Yes, lifecycle management. | Keep in one clearly separated Lifecycle menu; confirm permanent deletion and preserve recovery semantics. |
| Review flag / clear review flag | Useful only if the review workflow is clear. | Keep only as a simple Needs Attention state used by Library filters; remove if no downstream action consumes it. |
| Suggested tags / accept / dismiss | Helpful but optional. | Keep as a contextual suggestion card; proposals must be reviewed and never auto-applied silently. |
| Generate Proxy | Useful for large media, but specialist. | Keep under Advanced Media actions when supported; Task Center owns progress. |
| Acquire YouTube Transcript / Transcribe Local File | Useful for repurposing, accessibility and scripts, but not core asset management. | Move to a contextual AI/Transcript action or canonical Brain/Content workflow; do not embed a second transcription workbench in Inspector. |
| Caption line editing / add line / save caption artifact / SRT and VTT export | Valuable for creators who work with captions, but a distinct editing workflow. | Move to the canonical Caption/Editor workflow. Vault may show/import/store the resulting caption asset and offer a handoff. |
| Create Script From Transcript | Useful content workflow, not asset-library management. | Move to canonical Brain/ContentBuild/Script workflow; Vault can pass the selected transcript as source. |
| Custom fields (create/delete field, type selection) | Advanced and potentially confusing for most creators. | Hide behind Advanced metadata only if there is a clear use case, stable schema and search support; otherwise defer/remove from default Vault. |
| Asset lifecycle state | Yes, if it means active/archive/trash. | Keep in the single Lifecycle control; remove duplicate state selectors elsewhere. |
| Palette extraction / copy color | Niche design utility. | Keep only in Image Workbench Advanced, not in the default Inspector. |
| License / rights / attribution / expiry / restrictions | Yes, can prevent copyright and usage mistakes. | Keep as a collapsed Rights & Usage section with plain-language fields and reminders; do not expose a complex compliance console by default. |
| Rights review findings | Useful if based on explicit metadata/rules. | Keep only when findings are explainable/actionable; no speculative AI/legal conclusions. |
| Recent operation receipts | Useful for provenance and troubleshooting. | Keep in collapsed History/Activity section, not in the default viewport. |

## Audit outcome

The highest-value permanent creator surfaces are **Library**, **Import**, and **selected-asset details**. Editing and processing are valuable but contextual. Activity is necessary when work is running or failed. Workspace Notes, standalone Asset Health, and standalone Relationships & Duplicates do not currently justify separate permanent SubToolboxes.

The next implementation should therefore reduce the number of visible surfaces, not add more features. First inventory all call sites and migration dependencies, then move the retained controls to their single owners, and only then remove redundant UI.


## 2026-12-09 implementation note — preservation export

The opt-in Workspace Notes panel now has an **Export Notes & Checklist** action. It downloads a versioned JSON archive containing saved scratchpads and checklist items. Export is non-destructive and does not change the recommendation to retire the standalone panel after callers, user data, and migration paths are reconciled. CI and browser-download verification remain pending.
