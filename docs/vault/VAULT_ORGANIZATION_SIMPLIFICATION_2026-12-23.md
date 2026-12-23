# Vault Organization Simplification — 2026-12-23

**Status:** product decision — implement in stages  
**Repository:** ViewtubeConor/Viewtube  
**Source decision:** user direction 2026-12-23

## Goal

Make the Vault a single, understandable asset library for YouTubers. Organization is reduced to **three systems only**. Extra panels and parallel filter UIs are removed. Search, import, tag, group, and filter live in one integrated library surface.

---

## The only three organization systems

| System | Role | Cardinality | Mental model |
| --- | --- | --- | --- |
| **Tags** | Labels for filtering and bulk work | Many per asset | Spectrum chips: `B-Roll`, `Thumbnail`, `Hook` |
| **Groups / subgroups** | Folder location of the asset | **Exactly one** path (or ungrouped) | Exclusive tree: `B-Roll / Setup Tour` |
| **Projects** | Link to the Projects system | Many per asset (same pattern as tags) | Soft links: does not move the file |

### Rules

1. **Tags** — multi-value strings on the asset. Case-insensitive identity; first-seen casing for display. No separate Tags subtoolbox panel.
2. **Groups** — hierarchical folders (`parentId`). An asset has at most one `groupId`. Moving an asset to a group removes it from any previous group. Subgroups are groups with a parent. Counts always reflect live assets, not stale id lists.
3. **Projects** — multi-value project ids/names on the asset, **functionally like tags**: filter, chip, bulk assign. Projects do **not** own exclusive location. They only link Vault assets into the Projects system.

### Explicitly retired organization concepts (UI and new work)

- Multi-membership manual collections as the primary model (replaced by exclusive groups)
- Smart Collections as a top-level competing system (may return later as saved filter presets only)
- Brand Kit as a parallel collection type in the library chrome (keep data if needed; not a third filter axis)
- Separate “folders” product language alongside groups

---

## Single library surface

The Vault page is **one Asset Library**, not a stack of competing subtoolboxes for the same jobs.

### Keep (integrated into the library)

- Search (one bar)
- Type filter (ALL / VIDEO / IMAGE / AUDIO / DOCS) as Studio segmented controls
- Tags filter chips / multi-select in the library chrome
- Group tree / path browser (exclusive location)
- Projects filter chips (tag-like)
- Import drop zone + staging tray (no separate Import & Tags mode panel)
- Selection + bulk actions (tag, move to group, link projects, delete)
- Image / Video workbenches (specialist edit, not organization)
- Document / text editor (upgraded — see below)
- Group Builder subtoolbox (create, rename, nest, delete groups; move assets)

### Remove from the Vault UI

| Remove | Reason |
| --- | --- |
| Tags subtoolbox | Tags live on the library and cards |
| Import & Tags subtoolbox / dual TAGS·IMPORT modes | One import flow inside the library |
| Filters section as a separate toolbox | Filters are the library toolbar |
| Search settings button / extra grouping & selection dropdown chrome at the top | Collapse into the single toolbar |
| Asset Health subtoolbox | Over-complex; not core YouTuber library work |
| Similarity & Usage Review subtoolbox | Remove completely |
| Activity subtoolbox | Remove completely |
| Inspector (almost all of it) | No large inspector panel; keep only minimal card/detail fields if needed later |
| Relationship / duplicates specialist panels as default chrome | Optional later; not default |

Legacy panel ids currently present in `CreatorVaultOS` that this decision targets include at least: `import-tags`, `health-center`, `relationship-review`, `inspector`, and any Activity / Similarity panel entries. Workspace visibility state should stop offering them.

---

## Group Builder subtoolbox

**Purpose:** the only place dedicated to building and reorganizing the exclusive group tree.

Capabilities:

- Create root group / subgroup
- Rename, delete (assets become ungrouped; files are not deleted)
- Reparent group (no cycles)
- Move selected assets into a group (exclusive move)
- Show live counts per group
- Optional color/emoji for tree scanning

This is **not** a second library. It organizes structure; the grid remains the library.

---

## Text / document editor upgrade

Upgrade the Vault text/document tool so creators can write real scripts, notes, and checklists in-app.

Minimum formatting:

- Bold, italic, underline, strikethrough
- Text color
- Font family and font size
- Bullet lists (and ordered lists if cheap)
- Basic paragraph structure

Constraints:

- Stay inside Toolbox/SubToolbox geometry and Neo-Brutalist tokens
- Save as a Vault document asset (or existing note/document record), not a parallel CMS
- No full Word clone; no collaboration server required for this slice

Preferred approach: `contentEditable` or a small existing editor already in the monorepo, wrapped in Studio controls — not a new heavy dependency unless one is already approved.

---

## Data model direction

### Asset fields (target)

- `tags: string[]` — multi
- `groupId: string | null` — exclusive location (null = ungrouped)
- `projectIds: string[]` (or keep `projectName` during migration and expand to multi) — multi, tag-like

### Groups store

Replace multi-membership collection semantics for library location with:

```ts
type VaultGroup = {
  id: string
  name: string
  parentId: string | null
  color?: string
  createdAt: number
  updatedAt: number
}
```

Membership is stored on the **asset** (`groupId`), not as multi `assetIds` on many collections. Migration: if an asset appears in multiple manual collections, pick one deterministic group (e.g. most recently updated membership) and preserve others as tags or drop with a one-time notice.

New service module (target): `src/services/vaultGroups.ts` with pure helpers for tree, move, and exclusive assign.

Projects continue to link through existing Projects/ContentBuild identity where available; Vault only stores the link ids for filter and bulk assign.

---

## Implementation stages

| Stage | Work | Done when |
| --- | --- | --- |
| **0** | This decision doc; freeze new features on retired panels | Merged |
| **1** | `vaultGroups.ts` exclusive model + migration from manual collections | Unit tests: one group per asset, tree helpers |
| **2** | Library chrome: one search, type segmented, tags, group path, projects; hide retired panels | No Tags/Import dual panel, no Health/Similarity/Activity/Inspector in default workspace |
| **3** | Group Builder subtoolbox | Create/nest/move works end-to-end |
| **4** | Import integrated into library (apply tags + one group + project links) | Staging without separate Import & Tags toolbox |
| **5** | Text editor formatting upgrade | Bold/italic/underline/strike/color/font/size/bullets on document assets |

Do not expand `CreatorVaultOS.tsx` further without extracting library chrome and Group Builder into focused modules.

---

## Acceptance (YouTuber)

1. Drop files into the library; assign tags and **one** group in staging; import.
2. Asset appears only under that group path; moving it updates the path and removes the old location.
3. Tag and project filters behave the same way (multi, chips).
4. No Asset Health, Similarity, Activity, or large Inspector panels on the page.
5. Group Builder can create a subgroup and move assets into it.
6. Document editor supports basic rich text for scripts and notes.

---

## Non-goals for this pass

- Server DAM rewrite
- Full NLE or Photoshop
- Smart Collections product rebuild
- Keeping parallel “collection” and “group” UI labels
