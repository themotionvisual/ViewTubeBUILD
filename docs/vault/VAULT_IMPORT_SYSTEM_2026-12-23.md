# Vault asset import system

**Branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Updated:** 2026-12-23

## Goal

YouTuber-friendly import: drop a **shoot folder** or files → optional review → tags + **one** group + projects → library.

## Modules

| File | Role |
| --- | --- |
| `src/services/vaultImport.ts` | Kind inference, pending rows, stage helpers |
| `src/services/vaultImportFiles.ts` | **Folder drop** via `webkitGetAsEntry` |
| `src/services/vaultImportCommit.ts` | Materialize → assets with exclusive `groupId` |
| `src/views/vault/useVaultImport.ts` | **Hook**: stage / progress / commit |
| `src/views/vault/VaultImportTray.tsx` | UI tray |
| `src/views/vault/VaultSimplifiedModules.tsx` | Import + Group Builder + Text Editor host |

## Flow

```
DataTransfer or FileList
  → collectFilesFromDataTransfer (folders expanded)
  → stageVaultFiles (hash, duplicate, preview, kind)
  → [review] tags / groupId / projectIds
  → materializePendingVaultImports
  → library refresh
```

## Progress phases

`idle` → `collecting` (folder walk) → `staging` → `committing` → `idle`

## CreatorVaultOS (minimal adoption)

```tsx
import { useVaultImport } from "./vault/useVaultImport"
import { materializePendingVaultImports, importSummaryLine } from "../services/vaultImportCommit"

const importApi = useVaultImport({
  onImported: () => setRefreshTick((v) => v + 1),
  materializeContext: {
    resolveProjectName: (id) => brain.projects.find((p) => p.id === id)?.name || null,
  },
})

onDrop={(e) => {
  e.preventDefault()
  void importApi.stageFromDataTransfer(e.dataTransfer)
}}
```

Staging should use **one** group only:

```ts
groupId: (overrides.groupIds ?? importGroupIds)[0] ?? null
```

Bulk group UI should be **single-select**, not multi legend.

## Organization on import

| Field | Rule |
| --- | --- |
| tags | many, case-insensitive merge |
| groupId | **one** exclusive location |
| projectIds | many, tag-like links |

## Verify

1. Drop a folder of mixed media into the tray — collecting count increases, then staging.
2. Apply tags + one group → Ingest all.
3. Duplicates stay in the tray; good files appear in the library with `source: "imported"`.
