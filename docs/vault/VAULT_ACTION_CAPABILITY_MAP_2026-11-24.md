# Vault Action → Capability Map (RH-CAP200–205)

**Date:** 2026-11-24
**Target:** `codex/vault-service-foundations-2026-12-09-rebased` (base `fix/studio-controls-regression-recovery-2026-10-31` at `0d5eeb227f608d7164ded399cb0170d988ab9aff`)
**Scope:** every visible action in `/vault` (`src/views/CreatorVaultOS.tsx`), the adaptive workbench host, and the Vault server routes.

Columns: entry point → page handler → canonical service → permission / policy → output / receipt → recovery → tests.

## Library discovery and organization (new unified toolbar)

| Action | Handler / state | Canonical service | Behavior | Recovery / tests |
|---|---|---|---|---|
| Search | `query` + clear button | `searchVaultAssets` | Searches asset name, project, tool, kind, tags and metadata | Clear query; adapter tests |
| Sort | `setSort` | `searchVaultAssets` | Title, created date, type, size, last edited, tags | Change sort; adapter tests |
| Groups | `selectedGroupIds` | `resolveGroupAllowList` + `searchVaultAssets({ assetIds })` | Manual-group union, live counts, Ungrouped; allow-list applied before limit | SHOW ALL; `vaultLibraryFilters`, adapter tests |
| Tags | `selectedTags`, `tagMatch` | `buildVaultTagOptions` + `searchVaultAssets` | Multi-tag case-insensitive matching; ANY/ALL; Untagged; live counts | SHOW ALL; import/filter/workspace tests |
| Active filters | selected group/tag and metadata chips | Vault view state | Remove one filter or Clear all | Clear all restores unfiltered library |
| Progressive loading | `libraryLimit` | `searchVaultAssets({ limit })` | Shows matching count and loads additional assets in batches of 100 | Load more; adapter tests |

## Import & Tags (single staged flow)

| Action | Handler / state | Canonical service | Behavior | Recovery / tests |
|---|---|---|---|---|
| Add files | `stageFiles` | `inferVaultAssetKindFromFile`, metadata/hash/preview preflight | Single or multi-file intake; automatic MIME → extension → magic-byte detection | Failed preflight recovery remains to implement |
| Detected type | read-only `item.kind` badge | `vaultImport` | No manual per-file type override | Correct the detector; import tests |
| Default tags | `importTags` | `createPendingVaultImport` | Defaults apply to new staged rows; imported tag is visible/removable | Toggle default tag |
| Default groups | `importGroupIds` | `PendingVaultImport.groupIds` | One or more groups assigned at staging | Clear group defaults |
| Apply to all | `applyPendingTagsAndGroups(null)` | `addTagsToPending`, `addGroupsToPending` | Applies the same tag and group selection to all staged rows | Per-row chip removal |
| Apply to selected | `pendingSelectedIds` + `applyPendingTagsAndGroups(ids)` | same pure helpers | Applies to exactly the checked rows | Uncheck rows / per-row edit |
| Ingest batch | `createImportedRecords` | `createImportedVaultAssets`, `assignVaultAssetsToGroups` | One asset-store write and one grouped membership write | Duplicate review and canonical existing-asset resolution |
| Skip review | `skipReview` checkbox | duplicate preflight + batch import | Imports unique files directly; duplicates remain staged | Review duplicates before ingest |

## Selection toolbar (contextual, appears only with ≥1 selected asset)

| Action | Handler | Service | Policy | Output / receipt | Recovery | Tests |
|---|---|---|---|---|---|---|
| Tag | focuses `batchTagInputRef`, then `applyBatchTag` | `vaultBatchOperations` | none (metadata) | tags on each asset, `updatedAt` | remove tag chip | `selection-toolbar`, `vaultBatchOperations` |
| Batch | `setAssetOperationsMode("batch")` | `vaultBatchOperations` | none | prefix / tag batch | per-asset edit | `assetOperations` |
| Group (Cmd/Ctrl+G) | `setAssetOperationsMode("groups")` | `vaultProjectHandoff`, `vaultCollections` | none | Project / ContentBuild / Collection | detach from project, remove from collection | `vaultProjectHandoff`, `vaultKeyboard` |
| Add to Collection | `addSelectionToCollection` | `vaultCollections` | canonical asset IDs only | manual collection membership | `removeSelectedAssetFromCollection` | `manualCollections`, `collectionMembership` |
| Compare | scroll to Compare & Versions | `vaultCompare` | exactly two assets | side-by-side / before-after | n/a (read-only) | `compare`, `capabilities.test` |
| Metadata | `exportVaultMetadata` | `vaultMetadataExport` | none | JSON/CSV download | n/a | `metadataExport` |
| Export | `exportSelectionManifest` | `vaultManifest` | none | manifest JSON | n/a | `vaultManifest` |
| Send to ViewTube… | `setAssetOperationsMode("tools")` → `sendSelectedAssetToTool` | `vaultToolLauncher` (ActionPackets) | single asset + registered compatible target | ActionPacket handoff | destination tool owns | `sendTo`, `vaultToolLauncher` |
| Clear | clears `selectedAssetIds` | — | — | — | — | `selection-toolbar` |
| Add Selection to Brand Kit | `addSelectionToBrandKit` (re-wired this pass) | `vaultBrandKit` | none | Brand Kit collection | remove from collection | `brandKit` |

## Inspector (right rail ≥1280px, contextual below)

| Action | Handler | Service | Policy | Output / receipt | Recovery | Tests |
|---|---|---|---|---|---|---|
| Title edit | `updateAssetTitle` | Vault adapter | `metadata-edit` | asset title | re-edit / Escape reverts draft | `assetEditing` |
| Project assignment | `assignAssetToProject` | `vaultProjectAttachment` | canonical `brain.projects` IDs | project link | reassign / Unassigned | `vaultProjectAttachment` |
| Toggle favorite | `toggleAssetFavorite` | `vaultOrganizationStates` | none | `favorite` flag | toggle | `vaultOrganizationStates` |
| Replace Preview | `replaceAssetPreview` | `vaultImagePreview` | image/* only | new preview | replace again | `previewRepair` |
| Protect / GOLDEN | `toggleAssetProtection` | `vaultMutationPolicy` | — | `protected` flag | unprotect | `vaultMutationPolicy` |
| Archive / Trash | `archiveAsset` / `trashAsset` | Vault adapter lifecycle | `canMutateVaultAsset` (disabled + `data-vault-protected-reason` when protected) | lifecycle fields | `restoreAsset` (canonical restore eligibility) | `lifecycle`, `vaultRecovery` |
| Delete Permanently | `permanentlyDeleteAsset` (confirm) | Vault adapter | `permanent-delete` policy | removal | none (guarded, confirm) | `recovery` |
| Acquire YouTube Transcript | `acquireTranscriptForAsset` → `runVaultTranscriptTask` | `vaultTranscriptTask`, `/api/youtube/acquire` | resolvable YouTube ID | Task Center `transcript` task + caption artifact | Task Center Retry | `transcriptAcquisition`, `vaultTranscriptTask` |
| Transcribe Local File (RH-C050) | `acquireTranscriptForAsset` → `runVaultLocalTranscriptTask` | `vaultIntelligenceClient` → `POST /api/vault/transcribe` | audio/video, server `transcription.available`; otherwise reason shown | Task Center `transcript` task + caption artifact | Task Center Retry | `vaultIntelligence`, `capabilityHandlers` |
| Suggest Tags (RH-C049) | `suggestTagsForAsset` → `acceptTagSuggestion` | `requestVaultTagSuggestions` → `POST /api/vault/suggest-tags`; `vaultReviewGovernance` proposal | images; server `visionTags.available` | proposal chips; tags written only on Accept | Dismiss / remove tags | `vaultIntelligence`, `capabilityHandlers` |
| Generate Proxy (RH-C051) | `generateProxyForAsset` → `runVaultProxyDerivativeTask` | `vaultVideoDerivative` → `/api/media/compress-analysis` FFmpeg, derivative stored via `/api/vault/media-binaries` | video; server `videoProcessor.available` | Task Center `proxy` task + derivative asset with lineage | Task Center Retry | `vaultIntelligence`, `capabilityHandlers` |
| Captions edit / SRT / VTT | `saveCaptionArtifact`, `downloadCaptionText` | `vaultCaptions` | none | caption artifact / file | re-edit | `captions`, `vaultCaptions` |
| Transcript → Script | `createScriptFromTranscript` | `transcriptToScriptAsset` | transcript present | new text asset with lineage | delete derivative | `vaultTranscriptTask` |
| Custom fields / Rights | `updateCustomFieldValue`, `updateAssetRights` | `vaultCustomFields` | none | metadata | re-edit | `customFields`, `rightsEditor` |
| Flag for review | `flagSelectedAssetForReview` / `clearSelectedAssetReviewFlag` | `vaultAttention` | none | review flag + note | clear flag | `reviewFlag` |
| Detach version | `detachSelectedVersion` | `vaultVersions` | — | new identity preserving lineage | — | `vaultDetachVersion` |

## Adaptive workbench host (`VaultAdaptiveWorkbenchHost`)

Every chip is either an executable button bound to a handler in `actions`, or a dashed non-interactive chip with a reason (`VAULT_WORKBENCH_UNWIRED_REASON` or the capability's own reason). No chip implies execution without a callback (RH-CAP204).

| Capability | Handler | Availability rule |
|---|---|---|
| inspect, metadata-edit | `openSelectedInspector` | eligibility / `metadata-edit` policy |
| organize | groups mode + scroll to Library | eligibility |
| lineage | lineage view + scroll | single selection |
| send-to | tools mode + scroll | single asset + compatible target |
| archive | `archiveSelection` | `canMutateVaultAsset("archive")` for all |
| delete | `permanentlyDeleteSelection` (confirm) | `canMutateVaultAsset("permanent-delete")` for all |
| compare | scroll to Compare & Versions | exactly two assets |
| image-edit | scroll to Image Workbench | single image |
| video-process | scroll to Video Workbench | server `videoProcessor`; reason from server otherwise |
| audio-process | not wired (truthful chip) | "A verified durable audio processor is not connected…" |

Accessibility (RH-CAP205): `role="tablist"` mode tabs with roving tabindex and Arrow / Home / End keys, `useId` panel association, native `disabled` on mode tabs + visible reason text on unavailable items. Tests: `VaultAdaptiveWorkbenchHost.test.tsx` (8), `capabilities.test.ts` (9), `CreatorVaultOS.capabilityHandlers.test.ts` (7).

## Keyboard

| Key | Action |
|---|---|
| Space | Quick Look |
| Enter | scroll Inspector into view |
| Cmd/Ctrl+K | Vault search |
| Cmd/Ctrl+G | Group Builder |
| 1–9 | Spectrum Tag hotkeys |
| Escape | closes the topmost surface (dialog → sheet → Quick Look) |

## Server routes (`server/billing-server.mjs`, authenticated)

| Route | Module | Behavior when unconfigured |
|---|---|---|
| `GET /api/vault/capabilities` | `vault-intelligence.mjs#getVaultServerCapabilities` | reports `available:false` + reason per capability |
| `POST /api/vault/transcribe` | ffmpeg → mono 16 kHz mp3 (≤600 s, ≤25 MB) → Gemini | 503 with plain reason; 5xx never leaks provider detail |
| `POST /api/vault/suggest-tags` | image ≤8 MB → Gemini; tags normalized | 503 with plain reason |
| `POST/GET /api/vault/media-binaries` (existing) | `vault-media-processing.mjs` | derivative binary storage |
| `/api/media/compress-analysis` (existing) | FFmpeg video processor | capability probe reports FFmpeg missing |

Configuration: `VAULT_AI_GEMINI_API_KEY` (or `GEMINI_API_KEY`), optional `VAULT_AI_MODEL` (default `gemini-2.5-flash`), `ffmpeg` on the API host PATH. Key is sent in the `x-goog-api-key` header, never in the URL.

## New simplification slice — verification status

The entries above describe the implementation on the target branch. They are not yet runtime-certified: focused tests, TypeScript, production build, desktop/mobile interaction and failure-recovery verification remain open. In particular, canonical Project-ID assignment at import, per-row group editing, retryable preflight failures and final import progress/summary remain outstanding.

## Still not certified

- Real-provider verification with a live Gemini key and FFmpeg on the deployed API server.
- Deployed exact-commit screenshots (local Vite matrix only: `scripts/audit/vault-screenshot-matrix.mjs`).
- Durable cross-device media storage: set `VAULT_MEDIA_STORAGE_DIR` to persistent storage on the API host; otherwise media binaries are not guaranteed across deploys.
