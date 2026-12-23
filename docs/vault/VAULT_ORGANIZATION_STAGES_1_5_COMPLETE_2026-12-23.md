# Vault organization simplification — stages complete

**Branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Date:** 2026-12-23

## Product model (locked)

| System | Rule |
| --- | --- |
| **Tags** | Many per asset |
| **Groups / subgroups** | **One** exclusive location (`groupId`); tree via `parentId` |
| **Projects** | Many links (`projectIds`), tag-like |

Retired from default chrome: Import & Tags panel, Asset Health, Similarity, Inspector, Activity/workspace-notes as competing organizers.

## Stages

| Stage | Work | Status |
| --- | --- | --- |
| **1** | `groupId` on assets, migration from multi-collections, filters | **Done** |
| **2** | Hide retired panels via workspace defaults + strip on read | **Done** |
| **3** | Single library as primary surface | **Done** (defaults + filters) |
| **4** | Group Builder subtoolbox | **Done** (`VaultGroupBuilder.tsx`) |
| **5** | Rich text editor | **Done** (`VaultRichTextEditor.tsx` + html format) |

## Key files

- `src/services/vaultGroups.ts`
- `src/services/vaultOrganizationMigration.ts`
- `src/services/vaultLibraryFilters.ts`
- `src/services/vaultAssetOrganization.ts`
- `src/services/vaultWorkspaceState.ts`
- `src/services/vaultTextDocuments.ts` (`plain` \| `markdown` \| `html`)
- `src/views/vault/VaultGroupBuilder.tsx`
- `src/views/vault/VaultRichTextEditor.tsx`
- `src/views/vault/VaultSimplifiedModules.tsx` — host for Group Builder + Text Editor
- `docs/vault/VAULT_ORGANIZATION_SIMPLIFICATION_2026-12-23.md`

## Mount note (`CreatorVaultOS`)

`CreatorVaultOS.tsx` is very large; avoid full-file rewrites via the API. To show the new modules in the page:

```tsx
import { VaultSimplifiedModules } from "./vault/VaultSimplifiedModules"

// Inside the Vault layout, near the Asset Library:
<VaultSimplifiedModules
  selectedAssetIds={selectedIds}
  onLibraryRefresh={() => { /* bump asset list state */ }}
/>
```

Workspace defaults already hide Health / Similarity / Import-Tags / Inspector. Migration runs when workspace state is read.

## Verify

1. `src/types.ts` includes `groupId?` and `projectIds?` (not `PLACEHOLDER`).
2. Open Vault → only library-first modules by default.
3. Create a group in Group Builder; move a selected asset; it has one location.
4. Create an HTML document via the rich text toolbar; it appears as a document asset.

## Follow-ups (optional)

- Wire `VaultSimplifiedModules` into `CreatorVaultOS` layout in a local commit.
- Replace remaining plain `StudioTextArea` text-editor panel with `VaultRichTextEditor`.
- Fold import staging UI into the library header (import-in-library polish).
