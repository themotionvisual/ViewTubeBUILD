# Universal Generated Asset Library Ingestion — Specification

**Production Date:** 2026-12-23  
**Last Edited:** 2026-12-23  
**Class:** SPECIFICATION  
**Status:** APPROVED PRODUCT INTENT · TECHNICAL CONTRACTS REQUIRE RECONCILIATION  
**Concern:** automatic capture, persistence, provenance and Asset Library registration for creator-visible generated outputs  
**Owner:** Asset Engine + Creator Operations & Generation  
**Registry ID:** DOC-SPEC-GENERATED-ASSET-LIBRARY-INGESTION  
**Last Audited Main SHA:** NOT AUDITED — source inspection was performed on `fix/studio-controls-regression-recovery-2026-10-31`  
**Supersedes:** None  
**Related Authorities:** `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md`; `docs/domains/VAULT.md`; `docs/domains/BRAIN.md`; `docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md`; `docs/governance/TASK_AUTHORITY.md`; `docs/governance/VERIFICATION.md`

**Capability IDs:** `CAP-ASSET-LINEAGE`, `CAP-CREATOR-OPERATIONS`  
**Feature families:** FTR-039, FTR-040, FTR-041, FTR-042  
**Plan family:** `PLAN-FAMILY-ASSET-VAULT` (existing family; this document is a subordinate work package, not a replacement survivor)

## 1. Objective

Every successful creator-visible generation output is automatically captured as a canonical Asset Library asset. The creator must not need to download, export, or press a separate Save action to preserve generated work.

This applies to text, images, video, audio, structured data, compositions and future supported output types. It includes completed drafts, intermediate outputs and candidates, not only selected or final results.

The feature extends the existing Asset Engine, Generation Store, Vault adapter and ContentBuild relationships. It does not create another asset registry, file store, generation runtime, project system or task ledger.

## 2. Approved product rules

### 2.1 What is captured

Capture one durable asset for each completed creator-visible output:

- A completed AI Brain or other creator-facing text response.
- Each script, outline, title, description, research report or other generated text artifact.
- Each image, thumbnail, illustration or image variation.
- Each video, clip, animation, render or video variation.
- Each audio output, voiceover, narration, music or sound effect.
- Each structured output such as JSON, SVG, template or composition data when it is intended as reusable creator work.
- Each distinct candidate in a multi-output generation.
- Each creator-visible draft or intermediate result that the generation workflow exposes as an output.

A completed streaming response is one asset; individual tokens or stream chunks are not separate assets. Provider status messages, hidden reasoning, debug payloads, incomplete partial responses and failed/cancelled generations are not generated assets.

A transient UI status or explanation that is not a generation result is not an asset. If a creator-facing AI response is the completed output of a generation request, it is captured as text.

### 2.2 Automatic organization

- If generation has an active Group context, assign the asset to that Group.
- Otherwise assign it to **Ungrouped**.
- If generation has an active Project context, associate the asset with that canonical Project as well.
- If both contexts exist, apply both relationships independently.
- One asset has exactly one Group placement (or Ungrouped); it may connect to multiple canonical Projects.
- Project association never substitutes for Group placement. Group placement never creates a Project.

Use the existing manual-collection/Group owner for Group placement. Do not assume the Vault `folderId` field is the Group identifier; verify its current meaning before touching it.

### 2.3 Identity and preservation

- Every output artifact receives a stable identity before persistence begins.
- A retry reuses that identity.
- Separate candidates remain separate assets, even if their bytes happen to match.
- A revision of the same creative direction is a new version/derivative linked to its parent.
- An alternative creative direction is a separate variant linked through the existing variant-group contract.
- Generation never overwrites an original, prior draft, selected asset or final asset.
- Creation does not imply selection, approval or finalization.

## 3. Canonical ownership and dependency direction

| Concern | Existing canonical owner | Required behavior |
|---|---|---|
| Reasoning and generation orchestration | BrainRuntime / Creator Operations | Produce a typed generation result; do not own Library persistence. |
| Generation request/run provenance | Generation Store and operation contracts | Preserve generation identity, status, provider/model and available request metadata. |
| Asset identity and content persistence | Vault | Persist the artifact and expose its canonical asset identity. |
| Asset graph, versions and variants | Asset Engine / ContentBuild | Attach generated assets to the same ContentBuild and preserve lineage. |
| Group placement | Vault manual collections | Assign exactly one Group location or Ungrouped. |
| Project identity and association | Projects / ContentBuild | Preserve canonical Project IDs and supported many-to-many links. |
| Cross-tool transport | ActionPacket / Handoff | Carry canonical asset IDs; never become a second storage layer. |

Required direction:

```text
Generation producer
  → generation result / artifact identity
  → Asset Engine capture contract
  → content persistence
  → canonical Vault registration
  → Group + Project context
  → ContentBuild lineage / event
  → Asset Library visibility
```

Generation producers must not create independent permanent Vault records. The Asset Engine coordinates canonical owners; it does not absorb their persistence responsibilities.

## 4. Current source findings and gaps

Inspected on `fix/studio-controls-regression-recovery-2026-10-31`:

| Source | Observed current behavior | Gap / implication |
|---|---|---|
| `src/services/assetEngine.ts` | `createAsset()` creates a GenerationRecord and GenerationArtifact, calls `ingestGenerationArtifacts()`, then attaches the asset and lineage to ContentBuild. | It marks the GenerationRecord `complete` before Vault ingestion. Completion and ingestion outcomes need separate states or an equivalent safe lifecycle. |
| `src/services/vaultAdapter.ts` | `ingestGenerationArtifacts()` maps artifacts to `addVaultAsset()`; new asset IDs are generated on every insert. | There is no artifact-level idempotent upsert in this ingestion path. Retries can create duplicate asset records. |
| `src/services/vaultAdapter.ts` | Vault asset metadata is currently read/written through `localStorage` key `vt_creator_vault_assets_v1`. | This is browser-local metadata persistence, not proof of server durability or cross-device sync. |
| `src/types.ts` | `VaultAssetKind` currently includes image, video, audio, font, document, json, template, generated and other; it has no explicit text kind. `GenerationArtifact.kind` reuses that union. | Decide whether text uses document + subtype or a new first-class kind after auditing all exhaustive consumers. |
| `src/services/assetEngine.ts` | `AssetEngineContext` carries ContentBuild, channel, one legacy Project ID, stage, evidence, provenance and parent asset IDs. | Active Group context and full canonical Project association must be reconciled with existing contracts. |
| `src/services/vaultAdapter.ts` | Generated assets are currently registered with `folderId: null`; the adapter receives one Project ID/name and tags. | Group assignment and multiple Project relationships are not covered by this adapter call. |
| `src/services/asset-engine/ContentBuildRepository.ts` | Existing ContentBuild membership, events, relations, versions and variant groups are available. | Reuse these contracts; do not create a second lineage graph. |
| Open PR #312 (not merged at review time) | Adds bounded in-memory diagnostic generation receipts for completed Gemini calls, including modality and served model. | Useful adjacent provenance signal, but explicitly not a durable GenerationRecord, Vault asset, OperationRecord or ingestion implementation. Reconcile its final merged state before producer migration. |

These findings are branch-specific source observations, not claims that the complete producer inventory or runtime behavior has been certified.

## 5. Required contracts

### 5.1 Generation result envelope

The shared capture boundary must accept one or many artifacts and preserve:

- Stable generation request / operation identity.
- Stable artifact identity per output.
- Source tool and operation.
- Output kind, subtype, format and MIME type.
- Output label/title and optional summary.
- Text content or a retrievable binary content source.
- Provider and served model when available.
- Prompt or prompt-version reference and generation settings where available.
- Created timestamp and generation status.
- ContentBuild, channel and canonical Project context.
- Active Group context.
- Parent asset IDs, variant-group/version context and evidence IDs where relevant.
- Content hash and byte/dimension/duration metadata where available.

The contract must not persist API keys, access tokens, authorization headers or other provider secrets. Prompt and provenance retention must follow the existing privacy and data-retention rules.

### 5.2 Content persistence

An asset is not saved merely because a provider returned a URL or a browser download completed.

Before reporting the asset as saved:

- Persist text content or the actual binary content through an approved content-storage boundary.
- Ensure temporary provider URLs are not treated as permanent storage references.
- Store a retrievable canonical content reference and a valid preview reference when supported.
- Preserve MIME type and available technical metadata.
- Verify content integrity where hashes are supported.
- Surface quota, permission, unavailable-storage and persistence failures honestly.

**Storage choice remains open.** The current Vault metadata adapter is localStorage-backed, while the repository also contains server media-storage paths with configuration requirements. Phase 0 must inspect those paths and their actual callers/configuration before selecting browser IndexedDB, mounted server/object storage or a staged adapter strategy. No new storage technology or cross-device durability claim is approved by this specification.

### 5.3 Text representation

Text is a first-class creator asset even though the current `VaultAssetKind` union has no `text` value.

Before changing the union:
1. Inventory every consumer, switch, filter, card renderer, import detector, export path and test that branches on `VaultAssetKind`.
2. Compare the existing `document` kind and metadata/subtype conventions.
3. Choose either `document` + explicit text subtype or a new `text` kind.
4. Provide a readable preview, searchable content and safe editing/open behavior.
5. Preserve compatibility with existing saved assets and generated artifacts.

Do not silently coerce text to `json`, `generated` or `other` merely to avoid the type audit.

### 5.4 Ingestion lifecycle

Generation success and Library persistence are distinct outcomes.

Minimum observable lifecycle:

- `generating`: producer is still working.
- `generated`: provider has returned a completed output.
- `persisting`: content is being stored.
- `registering`: canonical Vault identity and relationships are being written.
- `saved`: content and canonical asset registration are both confirmed.
- `retry-required`: generation succeeded but persistence/registration did not complete.
- `failed` / `cancelled`: generation itself did not produce a completed output.

The exact enum mapping must reconcile with current `GenerationStatus`, ToolRun, operation and receipt contracts. Do not add competing state machines when an existing canonical contract can be extended.

### 5.5 Idempotency and recovery

Use a stable identity for each generated artifact, scoped to its generation/operation. The identity must be created once and persisted before retryable ingestion begins.

- Repeated delivery of the same artifact returns the same canonical Vault asset.
- Group and Project relationships are idempotent.
- ContentBuild events and relations are not duplicated.
- A retry does not create a new candidate or version.
- Content hash supports integrity and duplicate diagnostics; it must not collapse two intentionally distinct candidate outputs into one identity.
- If persistence fails after generation, retain recoverable output state and a visible retry-required result.
- If the source output can no longer be recovered, report that limitation rather than claiming successful recovery.

### 5.6 Provenance and lineage

Preserve the available values from the originating GenerationRecord and operation:

- generation record and artifact IDs;
- source tool and operation;
- provider and served model;
- prompt/version reference and settings;
- timestamp;
- channel, Project and ContentBuild scope;
- evidence and trace IDs;
- parent asset IDs;
- subsequent edit, version, variant, selection and handoff relationships.

Use existing ContentBuild event, relation, version and variant-group contracts. Do not infer causal attribution from timestamps or Project co-membership alone.

## 6. Library experience

After successful registration:

- The Asset Library updates without requiring a reload.
- The asset appears in the correct Group or Ungrouped location.
- Canonical Project relationships are visible through existing Project/ContentBuild surfaces.
- Generated/recent/type/search filters include the new asset.
- Text can be opened and read; media can be previewed when a supported preview exists.
- Existing Inspector, editor, compare, selection and handoff actions operate on the canonical asset ID.
- The originating generation surface displays truthful saved or retry-required state.
- No separate Save action is required for normal generated outputs.

## 7. Explicit non-goals

- Replacing BrainRuntime, providers or generation tools.
- Creating a second Vault, asset database, Project store, Group database or variant graph.
- Treating every token, hidden reasoning step, debug record or failed provider response as an asset.
- Automatically approving, selecting, finalizing, publishing or externally sharing generated outputs.
- Claiming server durability or cross-device sync while the selected storage adapter does not provide it.
- Removing legacy producer paths before their output and provenance parity is verified.
- Rewriting the existing Vault or Settings implementation plans.

## 8. Acceptance criteria

1. Every inventoried successful creator-visible generation producer routes every completed output through the shared capture contract.
2. Text, image, video, audio and structured outputs have valid canonical Library representations.
3. Each artifact is persisted and registered exactly once, including under repeated events and retries.
4. Group placement follows active Group or Ungrouped; Project associations remain independent and canonical.
5. ContentBuild identity, parentage, versions, variants, evidence and generation provenance are preserved.
6. A completed generation with failed persistence remains recoverable and is never falsely reported as saved.
7. Registered assets appear immediately in the Library and survive the durability boundary promised by the selected storage implementation.
8. No parallel asset store, Group store, Project system, lineage graph or task ledger is introduced.
9. Focused tests, typecheck, production build and required desktop/mobile runtime workflows pass against a recorded baseline.

## 9. Open technical decisions

- Content storage adapter and durability target: browser-local, server-backed, or staged.
- Text representation: document subtype or new VaultAssetKind.
- Canonical Project association API for assets linked to multiple Projects.
- Group context propagation from generation surfaces into AssetEngineContext.
- Exact lifecycle mapping across GenerationRecord, ToolRun and operation receipts.
- Event publication mechanism for immediate Library refresh.
- Retention/privacy rules for full prompts and text responses.

Each decision must be resolved against existing owners and recorded in the appropriate authority/decision record before implementation relies on it.
