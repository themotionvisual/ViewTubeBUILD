# ViewTube Vault Domain

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09  
**Class:** DOMAIN_AUTHORITY  
**Status:** ACTIVE — domain established; first library/import simplification slice implemented on an isolated branch; runtime certification pending  
**Concern:** creator asset import, organization, storage, discovery, inspection, management, editing, preparation and production handoff  
**Owner:** Vault Domain  
**Registry ID:** DOC-DOMAIN-VAULT  
**Last Audited Main SHA:** Pending exact-head source reconciliation  
**Supersedes:** None; this domain consolidates and clarifies the existing Vault authority rather than replacing its technical master  
**Related Authorities:** docs/Vault.md; docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md; docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md; docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md; docs/domains/FEATURES.md; docs/governance/DOCUMENTATION.md; docs/governance/TASK_AUTHORITY.md; docs/governance/VERIFICATION.md

## 1. Purpose

Vault is ViewTube's creator-facing asset and content library: the place where creators import, organize, store, find, inspect, manage, edit and prepare the files that become YouTube content.

It supports the practical lifecycle of creator-owned files, including videos, images, scripts, documents, audio and other supported media. A creator should be able to bring assets into ViewTube, understand what they are, give them useful tags and group memberships, find them later, inspect or edit them using supported capabilities, and prepare selected assets for a downstream production workflow.

**Primary product promise:** a creator can reliably answer:
1. What files and media do I have?
2. Where are they, and how are they organized?
3. How do I find the exact asset or set of assets I need?
4. What is this asset, what can I safely do with it, and what has happened to it?
5. How do I prepare or hand it off for YouTube content production?

The current product direction is consolidation and simplification. Vault has accumulated overlapping panels, controls, state and proposed capabilities. The domain exists to give these a coherent purpose and a clear owner, not to expand the number of tools.

## 2. What Vault is — and is not

### Vault is

- The creator's asset and media library.
- An import and intake surface for individual files and batches.
- An organization system based on tags, manual groups, projects and saved views, with distinct meanings.
- A searchable, sortable and filterable view of canonical assets.
- A place to preview and inspect files and their metadata.
- A management surface for supported metadata, lifecycle and asset operations.
- A preparation and handoff point for content-production workflows.

### Vault is not

- A second Projects or ContentBuild system.
- A second Asset Engine, asset identity store, variant graph or operation engine.
- A replacement for the Video Editor or a full nonlinear editing application.
- A separate AI platform, Brain runtime, or model/provider manager.
- A general automation dashboard or task-management application.
- A collection of independent mini-applications, one per capability.
- A place to duplicate controls, state, processors or workflows already owned by another canonical system.

A capability belongs in Vault only when it materially improves asset intake, organization, discovery, inspection, management, supported editing, preparation or handoff. Otherwise it remains with its existing owner and may be exposed through a clearly labeled handoff.

## 3. Domain authority and source hierarchy

This document is the product/domain authority for Vault purpose, boundaries, user workflows, simplification decisions and domain-level priorities.

### Reference pattern for future page domains

This Vault domain also establishes a reusable structure for future page-scoped work domains such as Studio, Analytics and other ViewTube pages. Reuse the governance and documentation pattern, not Vault-specific capabilities:

- define the page's purpose and explicit non-goals;
- establish one product-facing owner and map adjacent system ownership;
- describe the primary creator workflow and page information architecture;
- define the core entities, controls, filters and state boundaries;
- separate current capabilities from planned ideas and unverified claims;
- maintain one controlling implementation plan with ordered phases and observable acceptance;
- link existing task identities, technical authorities, skills and verification evidence;
- preserve prior work and provenance while removing duplicate presentation and competing ownership.

Each future page domain remains independent under the Master Sovereign System. Shared governance applies, but no permanent cross-domain integration layer is created unless a concrete dependency requires it.

The existing technical authority remains `docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md`. It owns detailed technical capability contracts, operation semantics, lineage, adaptive workbench architecture and technical verification requirements. The short `docs/Vault.md` page is the navigation overview. The active implementation plan remains `tasks/viewtube-vault/plan.md`; the existing task ledger remains subject to Task Authority.

Authority order:
1. Master Sovereign System and repository governance.
2. This Vault Domain Authority for product purpose and scope.
3. Existing Asset Workbench technical master for detailed technical contracts.
4. Existing implementation plan, capability map and specifications for execution detail.
5. Current source, tests, runtime and exact-commit evidence for implementation truth.
6. Historical plans, donor material, conversation notes and screenshots as provenance, not current truth.

This domain does not create a second task ledger or permanent task-ID namespace. New work must be reconciled against the canonical Task Index and Task Authority before permanent IDs or lifecycle changes are made.

## 4. Ownership boundaries

| Concern | Canonical owner | Vault responsibility |
|---|---|---|
| Asset identity, versions, variants, derivative relationships and production lineage | Asset Engine contracts | Consume and present canonical identities and lineage; do not create competing identities |
| Durable creator files, asset metadata, library discovery and asset organization | Vault | Own the creator-facing asset library and its supported asset-management workflows |
| Project identity, planning, goals and ContentBuild lifecycle | Projects / ContentBuild | Assign or link assets to canonical projects; do not create a project system |
| AI reasoning, suggestions, context selection and model routing | BrainRuntime / AI Platform | Request grounded suggestions and display accepted results; do not own AI execution or provider configuration |
| Specialist media editing and rendering | Editor / Remotion and supported processors | Expose safe supported operations or handoffs; do not recreate the editor |
| Cross-tool action execution and handoffs | ActionPacket / workflow contracts | Send a selected asset manifest and receive explicit handoff/result state |
| Account, workspace and authorization | Account/auth canonical owner | Respect authenticated ownership, workspace scope and action authorization |
| Analytics and performance evidence | Analytics / VT-SYNC | Consume relevant evidence when useful; never rewrite creator-approved assets based on analytics |

Only explicit, demonstrated interfaces are required. This domain does not introduce a permanent cross-domain integration layer.

## 5. Core Vault workflow

```text
IMPORT
  ↓
DETECT + PREFLIGHT
  ↓
REVIEW / APPLY TAGS + GROUPS
  ↓
ADD TO CANONICAL ASSET LIBRARY
  ↓
SEARCH / SORT / FILTER / BROWSE
  ↓
PREVIEW / INSPECT
  ↓
MANAGE / EDIT / COMPARE (SUPPORTED ACTIONS)
  ↓
SELECT / PREPARE
  ↓
SEND TO THE APPROPRIATE VIEWTUBE WORKFLOW
```

Each stage should be discoverable and understandable. Do not require creators to understand internal service names, asset-engine terminology or implementation modes to complete ordinary file-management work.

## 6. Primary page information architecture

The Asset Library is the primary surface and should be visible immediately on a normal return visit. The library toolbar owns the common discovery controls. Secondary capabilities are contextual or progressively disclosed.

### 6.1 Library toolbar

The compact toolbar should provide:
- Search input with a visible clear (×) action.
- Sort menu.
- Groups multi-select legend.
- Tags multi-select legend with ANY / ALL matching.
- Filter access for additional metadata and lifecycle criteria.
- A clear active-filter summary and result count.

The user's sketch is retained as the baseline communication pattern: `[SEARCH | ×] [SORT] [FILTER]`. Groups and Tags are added as the dedicated organization legends without turning the toolbar into a row of unrelated controls.

### 6.2 Asset cards and list rows

Cards are media-first. A card communicates:
- Asset title on the left side of its header.
- A compact detected-type or state icon on the right.
- A preview appropriate to the asset type.
- A neutral mountain/sun landscape placeholder when no usable preview exists.
- A compact metadata summary and tag/group indicators.
- Selection state and contextual actions when relevant.

Images and video use ratio-aware previews; documents show a readable excerpt or document icon; audio uses a compact waveform or audio representation when available. Deep metadata, notes and detailed relationships belong in the Inspector, not permanently expanded on every card.

### 6.3 Contextual surfaces

The Library remains primary. Inspector, Quick Look, Compare, selection actions, Task Center and specialist workbenches appear when useful. Existing Text Editor and supported Image/Video workbench capabilities remain available without becoming mandatory page chrome.

Do not add a new SubToolbox for every action. Consolidate related controls under a small number of coherent surfaces and reuse canonical Toolbox/SubToolbox and Studio Controls primitives.

## 7. Groups, tags, projects and saved views

These concepts must remain distinct.

### 7.1 Groups

Groups are creator-managed manual collections. The existing manual-collection implementation is the starting point; do not create another group store.

- Display the user-facing concept as **Groups** in the library controls.
- Preserve existing collection IDs, membership and the Brand Kit role.
- Allow one asset to belong to multiple groups.
- Allow a creator to select multiple groups in the top-of-library legend.
- Selecting multiple groups uses **union / ANY** semantics: show assets belonging to at least one selected group.
- Include an **Ungrouped** option for assets in no manual group.
- The clear action is labeled **SHOW ALL** and removes the group restriction.
- Show live counts derived from current assets, not stale membership-array lengths.
- Persist selected groups in the Vault workspace state.

Projects are not groups and must not be inserted into the Groups legend. Project membership continues to use canonical Projects / ContentBuild identity.

### 7.2 Tags

Tags are reusable labels attached to assets.

- Allow one or many tags on one asset.
- Allow a single tag to be applied to one asset or many selected assets.
- Allow multiple tags to be applied to one asset or many selected assets.
- Provide a multi-select Tags legend in the library.
- Multiple selected tags default to **ANY** matching; provide an explicit **ANY / ALL** switch.
- Include an **Untagged** option.
- Show live counts.
- Normalize tag identity case-insensitively and trim whitespace; preserve one canonical display form (first-seen casing unless a future explicit rename/merge action changes it).
- Persist selected tags and match mode.
- Keep one clear owner for tag filtering and management; remove duplicate tag-filter controls elsewhere.

### 7.3 Smart Collections / saved views

Smart Collections are saved search/filter definitions, not manual groups. They may preserve a named combination of search, tags, groups, sort and supported metadata filters. They remain in their existing owner and navigation surface; do not merge their storage model with manual groups.

## 8. Import system — simplified target

Import should be a single, understandable flow: choose or drop files, review the staged items, apply organization, and import. Do not ask creators to select a file type.

### Required behavior

1. Accept single-file and multi-file picker imports, drag/drop and supported paste/folder intake.
2. Determine file type automatically using this fallback order:
   - reliable browser MIME type;
   - known file-extension map;
   - file-signature / magic-byte sniffing when MIME is empty or generic.
3. Show the detected type as a read-only badge. Do not expose a per-file type override. Fix misclassification in the detector.
4. Stage files with their own metadata, preview, duplicate result, tag and group assignments.
5. Provide one **Apply to all** control for tags and groups.
6. Provide row checkboxes and **Apply to N selected** controls for targeted bulk tagging/group assignment.
7. Allow per-row tag and group editing.
8. Support optional project assignment only through the canonical project identity/contract; do not use free-text project names as a substitute for a project link.
9. Apply defaults when each file is staged. Changing defaults later must not silently rewrite already-staged rows.
10. Expose the default `imported` tag as a visible, removable chip; no hidden default tags.
11. Use one clear review decision. Replace DIRECT/STAGED mode selection with a **Skip review when no duplicates** checkbox, subject to the existing safe duplicate-preflight contract.
12. Show per-file READY, DUPLICATE, FAILED or equivalent status with text/icon, reason, progress and retry where supported.
13. Preserve duplicate resolution: choosing an existing duplicate selects/reuses the canonical existing asset rather than creating a second identity.
14. Import only checked rows when a selection is active; otherwise import all staged rows.
15. Report a batch summary, including imported, duplicate, skipped and failed counts.

Do not claim a scanner, transcription, vision model, processor or background worker is real unless the exact service is wired and verified. Suggestions remain proposals until accepted.

## 9. Search, sorting and filtering

### Search

Search is the primary discovery action. It should cover the canonical searchable fields actually available: title/name, tags, supported metadata/custom fields, project association, source, type, lifecycle, dimensions, duration, file size, dates and available OCR/transcript text. Search operators such as `tag:` and `group:` are optional enhancements, not prerequisites for a good basic search.

Search should be debounced and avoid rebuilding expensive metadata haystacks on every keystroke. Empty, loading, error and zero-result states must explain what happened and offer a useful recovery action.

### Sort options

The common sort menu must support:
- Title.
- Date (with the chosen date field clearly defined in the UI).
- Type.
- Size.
- Last edited.
- Tag(s).

Sort state should be stable and persisted where workspace conventions support it. Null or missing metadata must sort deterministically.

### Filter behavior

- Groups are filtered before pagination/limits so membership cannot silently omit matching assets.
- Tags use explicit ANY / ALL semantics.
- Counts and result totals reflect the full matching set, not a truncated first page.
- Active filters are visible as removable chips.
- One **Clear all** action resets the relevant filters.
- A **Showing N of M** indicator appears whenever filters hide assets.
- Zero results identify the filter(s) responsible and offer **SHOW ALL** / clear actions.
- The library must not silently claim to show all assets if a fixed result cap truncates the collection. Use pagination or windowed rendering with honest totals.

## 10. Data, state and integrity rules

- Extend the current canonical Vault asset adapter and services; do not add a second asset database.
- Keep stable asset identity across rename, tagging, grouping, editing, project handoff and derivative creation.
- Use the existing manual-collection membership model unless source reconciliation proves a migration is required.
- Use one normalized tag identity rule across import, library filters, batch actions and saved views.
- Persist group/tag filter state through the existing workspace-state owner with a backward-compatible migration.
- Migrate the legacy single `selectedTag` value into `selectedTags[]`; discard selected group IDs only when the referenced group no longer exists.
- Batch storage writes for multi-file imports and multi-group assignment rather than repeating full-store reads/writes per asset.
- Clean stale asset IDs from group membership when assets are deleted; derive visible counts from live assets.
- Surface storage usage/quota risk when the storage adapter can report it. Do not claim browser localStorage is durable server storage.
- Record supported operations, outcomes, errors and lineage through existing Vault operation/history contracts.
- Do not introduce a new persistence model merely to make the UI easier to implement.

## 11. Sixty Vault improvement ideas

These are domain opportunities, not sixty approved implementation tasks. The first 50 are carried forward from the supplied Vault analysis. The final 10 extend that list using existing Vault capability families and the current product requirements. Each must still pass convergence, owner, usefulness and verification checks before becoming implementation work.

### Import and tagging (1–10)

1. Remove the per-file Type dropdown and show a read-only detected-type badge.
2. Detect type using MIME, then extension, then magic-byte signatures.
3. Add one Apply to all bar for tags, groups and optional project assignment.
4. Add staging-row checkboxes so tags and groups can target selected rows only.
5. Use a tag-chip input with suggestions; Enter, comma and pasted comma-separated values add tags.
6. Show the default imported tag as a visible, removable chip.
7. Add group multi-select and inline create-group support during import.
8. Replace DIRECT/STAGED mode controls with Skip review when no duplicates.
9. Show per-file progress, actionable failure reasons, retry and a batch summary.
10. Support folder drop and paste-from-clipboard intake where browser permissions permit.

### Groups (11–20)

11. Present manual Collections as Groups in the Vault UI while preserving existing IDs and Brand Kit role.
12. Add a library-top Groups multi-select legend with SHOW ALL as its clear action.
13. Include Ungrouped and live asset counts in group options.
14. Apply group membership filtering before pagination/result limits.
15. Persist selected group IDs in workspace state.
16. Allow selected assets to be dragged onto a group to add membership.
17. Remove stale asset IDs from groups when assets are deleted.
18. Simplify Group Builder to create, add, remove, rename and delete.
19. Show group color/identity badges on cards without crowding the preview.
20. Allow group ordering and pinning for frequently used groups.

### Tags (21–28)

21. Add a library-top Tags multi-select legend with ANY/ALL matching.
22. Normalize tag identity case-insensitively with one canonical display form.
23. Migrate single selectedTag state to selectedTags[].
24. Show tag counts and an Untagged option.
25. Support safe tag rename and merge across all affected assets.
26. Make 1–9 tag hotkeys use a stable pinned-then-alphabetical order.
27. Remove duplicate tag filters from Import & Tags and other secondary surfaces.
28. Support bulk acceptance/rejection of grounded AI tag suggestions.

### Library and discovery (29–36)

29. Remove the arbitrary 100-asset cap or use honest pagination/windowed rendering.
30. Use one active-filter row for groups, tags, state and kind with Clear all.
31. Show the matching result count and Showing N of M.
32. Provide filter-aware empty states with a clear recovery action.
33. Save the current group/tag/sort/filter combination as a named view.
34. Support search operators such as tag: and group: when basic search is stable.
35. Debounce search and memoize normalized metadata/search haystacks.
36. Add discoverable keyboard shortcuts for Groups and Tags without unstable index remapping.

### Visual communication and controls (37–44)

37. Make Groups/Tags triggers visually indicate active selection.
38. Show a compact Filtered: N of M banner above the asset grid.
39. Give staged rows clear READY, DUPLICATE and FAILED status labels with icon and color.
40. Reuse the same detected-type iconography on import rows and asset cards.
41. Explain unavailable controls with a reason and accessible disabled state.
42. Use mobile sheets for Groups and Tags legends, consistent with existing filter-sheet patterns.
43. Show compact group-membership indicators on cards.
44. Standardize control tones so destructive actions and create/confirm actions are consistently distinguishable.

### Integration, optimization and quality (45–50)

45. Move import, group and tag logic out of the large page component into pure service functions with behavior tests.
46. Batch collection writes and asset-store writes for multi-item operations.
47. Use canonical Projects IDs for project assignment during import.
48. Surface local storage usage and warn before a known quota limit is reached.
49. Record supported import/group changes in the existing operation ledger and Task Center.
50. Update the Vault action capability map and Studio control inventory whenever behavior or shared primitives change.

### Additional creator utility and polish (51–60)

51. Make Quick Look a consistent, fast preview for every supported asset kind, with honest unsupported states.
52. Keep one contextual selection action bar for single- and multi-asset actions, with the available actions derived from selection and permissions.
53. Provide asset-kind-specific card previews (image/video frame, document excerpt, audio representation) without separate card systems.
54. Give Inspector one clear ownership model across desktop and mobile; avoid duplicate metadata editors on cards and secondary panels.
55. Add batch rename and metadata edits only where the canonical service supports safe, testable updates.
56. Make import source, original filename, import time and duplicate resolution traceable in asset provenance.
57. Make background task progress, cancellation, retry and partial batch failure visible without keeping a large idle Task Center open.
58. Make duplicate review and version/derivative relationships understandable without confusing exact duplicates with related assets.
59. Add a clear storage-health view for supported adapters, distinguishing local cache/quota from durable server storage.
60. Complete keyboard, touch, focus, screen-reader and responsive verification for the core library/import workflows.

## 12. SubToolbox utility and simplification audit

The controlling assessment for current panels is `tasks/viewtube-vault/SUBTOOLBOX-UTILITY-AUDIT-2026-12-09.md`. Every SubToolbox and every meaningful control inside it must justify its existence by helping an average YouTube creator import, find, organize, preview, manage, edit or prepare assets.

The governing question is:

> Would a typical YouTube creator regularly need this capability to manage assets and content, and does it need a separate SubToolbox to do that?

A feature can be useful without deserving a permanent panel. Distinguish **feature utility** from **panel utility**. Preserve a useful capability but move it into a contextual surface when it is needed only for a selected asset, an import, a duplicate, a version stack or an active background task.

### Current panel disposition

| Existing panel | Product decision |
|---|---|
| Workspace Layout | Remove from normal page flow; keep preferences in a compact popover/sheet. |
| Asset Library | Keep as the primary/default surface. |
| Image Workbench | Keep contextual for selected images. |
| Video Workbench | Keep contextual for selected videos; verify each operation. |
| Compare & Versions | Merge into Inspector/asset history and contextual Compare. |
| Import & Tags | Keep Import as core; consolidate tag management into Library and selection actions. |
| Text Editor | Keep contextual for text/Markdown assets. |
| Workspace Notes | Remove from core Vault unless creator testing proves recurring need; preserve/export existing notes and migrate useful notes to asset/project context. |
| Task Center | Keep as compact activity/status entry and on-demand drawer. |
| Asset Health | Remove as standalone browser; expose actionable states as Library filters. |
| Relationships & Duplicates | Merge exact duplicate review into import and contextual Inspector; keep relationships/lineage with asset history. |
| Inspector | Keep as the contextual selected-asset details surface, including Quick Look. |

### Required feature-level decision

For every control, action, setting, section, and supporting service, classify it:
- **KEEP — CORE:** directly supports a frequent creator task.
- **KEEP — CONTEXTUAL:** valuable only for a selected asset, action, or active task.
- **MERGE:** duplicate entry point or responsibility; retain one canonical owner.
- **REMOVE FROM VAULT:** no meaningful average-creator outcome, redundant, misleading, or owned elsewhere.
- **VERIFY:** usefulness or actual wiring is not yet demonstrated.

Do not preserve a control merely because it exists. Do not remove a backend capability merely because its current panel is removed. Search callers, task history, workspace persistence, data ownership, permissions, lineage and migration requirements first. Preserve creator data and canonical services unless their removal is separately justified and verified.

### Single-owner rules

- Search, sort, view and filters: Asset Library toolbar.
- Groups and tags: Library legends plus contextual single/bulk selection actions.
- Import defaults and staged assignments: Import staging only.
- Bulk actions: one selection action bar.
- Selected metadata, provenance and Quick Look: Inspector.
- Versions, derivatives and lineage: Inspector asset history.
- Exact duplicates: import preflight and contextual duplicate resolution.
- Image/video/text editing: selected-asset type-specific Edit action.
- Background progress and failures: compact Activity indicator and drawer.
- Readiness gaps: actionable Library filters, not a duplicate asset browser.
- Projects and ContentBuild: canonical Projects system.
- AI execution and suggestions: canonical Brain/AI system.
- External destinations: explicit Send to ViewTube handoffs.

No panel may create a second owner for a capability listed above.

### Removal gate

Before hiding or removing a toolbox, audit source callers, routes, keyboard shortcuts, persistence IDs, tests, feature flags, task references and data dependencies. Replace the old entry point first, add behavior/migration tests, preserve user data, then remove dead UI and only later simplify unused services. Verify desktop, mobile portrait, mobile landscape, keyboard and touch behavior.

This audit is a product recommendation grounded in the current source inventory, not proof of usage frequency. Validate borderline decisions with practical creator tasks and observable completion/confusion measures. The audit may be revised by evidence, but additions require the same usefulness test.

## 13. Simplification rules

A proposed feature or control is rejected, deferred or removed from the Vault surface when:
- its user outcome is unclear;
- an existing canonical owner already performs the job;
- it duplicates a control or state model elsewhere;
- it is a technical diagnostic without a creator-facing need;
- it adds a panel or workflow without reducing user effort;
- it claims a processor or integration that is not actually wired;
- it increases vertical UI cost without improving comprehension;
- it cannot be tested or its effects cannot be explained before commit.

Prefer one control with coherent modes over several nearly identical controls. Prefer progressive disclosure over permanent chrome. Prefer a reusable shared primitive over page-local visual systems. Prefer a direct, reliable basic workflow over an expansive set of speculative advanced features.

## 14. Implementation priorities and release gates

The controlling execution sequence is in `tasks/viewtube-vault/plan.md`. Its current priority is:
1. Exact-head source and task reconciliation.
2. Group/tag/import/search service correctness and backward-compatible state.
3. Compact Library toolbar, group/tag legends, filter state and truthful result counts.
4. Simplified staging/import flow and per-file status/recovery.
5. Media-first cards, contextual inspection and selection actions.
6. Explicit storage, operation, provenance and downstream handoff verification.
7. Documentation, capability-map, component-inventory and task reconciliation.

The detailed implementation plan supplied on 2026-11-29 was a static source review of branch `fix/studio-controls-regression-recovery-2026-10-31` at commit `d2fc10b`; it is valuable prior art, not proof of the current branch state. Its findings (including the 4,254-line view, localStorage behavior, first-100 search issue, tag case mismatch, hidden imported tag and per-item write cost) must be rechecked against the exact implementation target before code changes.

### Verification gates

- Focused service tests cover type detection, tag normalization, group union, ungrouped assets, legacy-state migration, import selection and batch writes.
- Behavior tests replace brittle source-text assertions wherever behavior has moved into services.
- Existing Vault view/service tests, typecheck, changed-file lint and production build are run against the exact target commit.
- Desktop, mobile portrait and mobile landscape flows are exercised in a running application.
- Acceptance is walked through manually; screenshots support visual review but do not replace behavior tests.
- Existing saved workspaces, collections, Brand Kit membership and asset IDs survive migration.
- Runtime, storage durability, server authorization, processor availability and cross-system handoffs are marked UNKNOWN until the relevant evidence exists.

## 15. Domain change protocol

When a material Vault decision or capability changes:
1. Update this authority when purpose, boundary or durable product behavior changes.
2. Update `docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md` only when its technical contracts or capability inventory materially change.
3. Update the existing implementation plan and relevant specifications.
4. Reconcile task identity/status through Task Authority; do not create a parallel task ledger.
5. Update `docs/registry.json` and navigation links when governed documents change.
6. Update the action capability map and shared control inventory when relevant.
7. Verify implementation claims under `docs/governance/VERIFICATION.md`.
8. Preserve donor/recovery sources and unique provenance; do not delete useful history as part of simplification.

## 16. Explicit non-goals

This domain does not authorize:
- a new asset database or parallel asset identity;
- a new group/collection persistence system;
- a new project identity or lifecycle;
- a replacement media editor;
- a second AI/Brain runtime;
- speculative scanners, processors, transcription or vision services;
- wholesale import of the legacy Vault-Tool frontend, state store or styling;
- new shared UI primitives without checking the canonical Studio Controls owner;
- permanent VT task IDs or lifecycle changes outside Task Authority;
- broad cross-domain integration architecture without a demonstrated dependency.

## 17. Current implementation checkpoint (2026-12-09)

The first implementation slice is being developed on `codex/vault-service-foundations-2026-12-09-rebased`, based on `fix/studio-controls-regression-recovery-2026-10-31` at `0d5eeb227f608d7164ded399cb0170d988ab9aff`. It adds automatic file detection, immutable detected types, batch import and group membership services, stale membership cleanup, persistent multi-group/multi-tag filters, the unified library legends, requested sort dimensions, result counts/progressive loading, and a consolidated staged import UI with bulk tag/group application.

The implementation is not yet certified. The first GitHub Actions run passed production build and local smoke but failed the full suite, typecheck, focused Studio contracts, source-governance and Gemini governance. The full-suite failure included one Vault adapter fixture expectation that has been corrected; the typecheck included one Vault declaration-order issue that has also been corrected. Those two fixes have not yet been re-run through CI. Desktop/mobile runtime and screenshot acceptance remain open. Canonical Project-ID import assignment, per-row group editing, preflight retry, duplicate holdback and batch summary are implemented. The controlling evidence and acceptance gates are in `tasks/viewtube-vault/plan.md`.


## 18. Selection action removal and contextual relocation

The decision record `docs/domains/VAULT_SELECTION_ACTIONS_RELOCATION_PLAN_2026-12-20.md` governs removal of the global selected-asset action toolbar and the planned relocation of useful operations into contextual asset modules. Selection itself and canonical asset capabilities remain intact; the decision record distinguishes removed UI entry points from retained service/data capabilities and defines the replacement sequence and acceptance criteria.
