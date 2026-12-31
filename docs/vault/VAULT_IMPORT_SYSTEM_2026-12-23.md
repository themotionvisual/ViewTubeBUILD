# Vault asset import system

**Branch:** `feat/vault-single-library-organization-2026-12-23-rebased`  
**Updated:** 2026-12-23

## Goal

One Asset Library surface: import files or complete shoot folders, review staged assets, assign many tags, one exclusive Group, and many independent Project links. Search, tags, Projects, media type and Group navigation remain part of the same library experience.

## Current modules

| File | Role |
| --- | --- |
| `src/services/vaultImport.ts` | Kind inference, pending rows, staged metadata, tag and Project helpers |
| `src/services/vaultImportFiles.ts` | Folder drop via `webkitGetAsEntry`, recursively expanded to files with collection progress |
| `src/services/vaultImportCommit.ts` | Materialize staged records using canonical `asset.groupId` and `asset.projectIds` |
| `src/views/vault/VaultImportTray.tsx` | Parent-controlled import tray mounted inline in the Asset Library |
| `src/views/vault/VaultLibraryChrome.tsx` | Search, tag chips, ANY/ALL matching, Project chips and media-type filter |
| `src/views/vault/VaultGroupBuilder.tsx` | Canonical nested Group tree, Group filtering, create/rename/reparent/delete and asset moves |
| `src/services/vaultGroups.ts` | Sole Group identity and hierarchy store |
| `src/services/vaultOrganizationMigration.ts` | v3 migration from legacy standard manual collections to canonical Groups |

`VaultSimplifiedModules.tsx` remains a host for Group Builder and rich text only; it is not a second Import surface.

## Flow

```
File picker or DataTransfer
  → collectFilesFromDataTransfer (folders expanded)
  → stageFiles (metadata, content hash, preview, type, duplicate check)
  → staged review (tags / one Group / many Projects)
  → create imported Vault assets
  → library refresh
```

The tray displays folder collection progress and errors. Preflight failures remain retryable; exact duplicates remain in the staging tray for review. The import tray is opened from the library search header and is not a workspace module.

## Organization rules

| Field | Rule |
| --- | --- |
| tags | many; case-insensitive merge and ANY/ALL filtering |
| `groupId` | exactly one exclusive Group placement, or null |
| `projectIds` | many-to-many links, independent of Group placement |
| Brand Kit | retained legacy collection data; not a Group or a library filter axis |

Group identity and hierarchy are stored only in `vaultGroups`. The v3 migration seeds Groups from legacy standard manual collections, deterministically resolves old multi-membership to one `groupId`, preserves Brand Kit records, then removes standard manual-collection records. New Group operations and imports write only canonical `groupId`; they do not mirror Group membership into legacy `assetIds` lists.

## Verification

1. Drop a nested shoot folder into the inline tray; the collecting count advances while files are expanded.
2. Stage mixed media; verify detected types, metadata, content hashes, previews, duplicate warnings and preflight errors.
3. Assign multiple Projects, one Group and multiple tags to staged files.
4. Edit Project links and tags per staged item; bulk apply tags, one Group and multiple Projects to all or selected items.
5. Ingest; verify assets appear in the library with `source: "imported"`, canonical `groupId`, and independent `projectIds`.
6. Filter by Group and confirm selecting a parent includes descendant Groups; verify parent counts include descendants.
7. Confirm the old Import & Tags workspace module is retired and the inline tray remains accessible from the library header.
