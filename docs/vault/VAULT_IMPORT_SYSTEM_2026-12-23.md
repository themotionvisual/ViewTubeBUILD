# Vault asset import system

**Branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Date:** 2026-12-23

## Goal

One import path geared for YouTubers: drop media → optional review → tags + **one** group + project links → library assets.

## Modules

| File | Role |
| --- | --- |
| `src/services/vaultImport.ts` | Kind inference, pending rows, stage, tag/group helpers |
| `src/services/vaultImportCommit.ts` | **Materialize** pending → Vault assets (`groupId`, `projectIds`) |
| `src/views/vault/VaultImportTray.tsx` | Drop zone, apply-to-all, ingest |
| `src/views/vault/VaultSimplifiedModules.tsx` | Hosts Import + Group Builder + Text Editor |

## Flow

```
Files
  → stageVaultFiles()          // hash, duplicate, preview, kind
  → [optional] set tags / groupId / projectIds on pending
  → materializePendingVaultImports()
       → createImportedVaultAssets
       → setVaultAssetGroup (exclusive)
       → setVaultAssetProjectIds
       → optional legacy collection sync
  → Asset Library refresh
```

## CreatorVaultOS migration (local)

Replace `createImportedRecords` body with:

```ts
import { materializePendingVaultImports, importSummaryLine } from "../services/vaultImportCommit"

const createImportedRecords = (items: PendingVaultImport[], mode: "direct" | "staged") => {
  const { created } = materializePendingVaultImports(items, mode, {
    resolveProjectName: (id) => brain.projects.find((p) => p.id === id)?.name || null,
  })
  if (created.length) setManualCollectionRefresh((v) => v + 1)
  return created
}

const ingestAll = () => {
  const { created, held } = materializePendingVaultImports(pending, "staged", {
    resolveProjectName: (id) => brain.projects.find((p) => p.id === id)?.name || null,
  })
  ready cleanup…
  setPending(held)
  setImportSummary(importSummaryLine(created.length, held))
  setRefreshTick((v) => v + 1)
}
```

When staging, set **one** group:

```ts
groupId: (overrides.groupIds ?? importGroupIds)[0] ?? null
```

Mount the simplified host next to the library if desired:

```tsx
import { VaultSimplifiedModules } from "./vault/VaultSimplifiedModules"

<VaultSimplifiedModules
  selectedAssetIds={selectedAssetIds}
  onLibraryRefresh={() => setRefreshTick((v) => v + 1)}
/>
```

## Organization rules on import

- **Tags:** many; case-insensitive merge
- **Group:** at most one (`groupId`); legacy `groupIds[0]` is used if present
- **Projects:** many (`projectIds` + optional `projectId` / `projectName`)

## Verify

1. Drop a PNG + MP4 into `VaultImportTray`
2. Apply tags + one group → Ingest all
3. Assets appear with `source: "imported"`, correct `kind`, `groupId` set
4. Duplicate content hash holds the second file in the tray
