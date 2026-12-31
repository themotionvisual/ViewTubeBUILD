# Implementation Plan — Universal Generated Asset Library Ingestion

**Production Date:** 2026-12-23  
**Last Edited:** 2026-12-23  
**Class:** PLAN  
**Status:** PROPOSED EXECUTION PLAN · PRODUCT INTENT APPROVED · IMPLEMENTATION NOT AUTHORIZED  
**Concern:** universal capture and canonical Library registration of generated creator assets  
**Owner:** Asset Engine + Creator Operations & Generation  
**Registry ID:** DOC-PLAN-GENERATED-ASSET-LIBRARY-INGESTION  
**Last Audited Main SHA:** NOT AUDITED — source inspection was performed on `fix/studio-controls-regression-recovery-2026-10-31`  
**Supersedes:** None  
**Related Authorities:** `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md`; `docs/domains/VAULT.md`; `docs/domains/BRAIN.md`; `docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md`; `docs/governance/CONVERGENCE.md`; `docs/governance/TASK_AUTHORITY.md`; `docs/governance/VERIFICATION.md`

**Specification:** [spec.md](./spec.md)  
**Task checklist:** [tasks.md](./tasks.md)  
**Capability IDs:** `CAP-ASSET-LINEAGE`, `CAP-CREATOR-OPERATIONS`  
**Plan family:** `PLAN-FAMILY-ASSET-VAULT` — existing family; canonical survivor remains `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md`.

## 1. Outcome

Every completed creator-visible generated output automatically becomes a canonical Asset Library asset. Text responses and drafts are included alongside images, video, audio, structured outputs and future supported types.

The work extends the existing Asset Engine, Generation Store, Vault and ContentBuild contracts. It does not create a new asset system. The existing Settings plan and Vault plan remain untouched.

## 2. Existing work checked and convergence decision

### Existing work checked

- Capability homes: `docs/capabilities/asset-lineage.md` (`CAP-ASSET-LINEAGE`) and `docs/capabilities/creator-operations.md` (`CAP-CREATOR-OPERATIONS`).
- Canonical Asset Engine authority: `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md`.
- Vault authority and active plan: `docs/domains/VAULT.md`, `tasks/viewtube-vault/plan.md`, `docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md`.
- Brain ownership and generation contract: `docs/domains/BRAIN.md`, `docs/brain/ASSET_ENGINE_CANONICAL_BACKBONE.md`.
- Existing feature families: FTR-039 (Asset Engine Generation Workflow), FTR-040 (Asset Graph/Variants/Versions), FTR-041 (Vault Library), FTR-042 (Vault Import/Preflight).
- Existing task references from the feature reconciliation: FTR-007 references `vt-1661`, `vt-1668`, `vt-1689`, `vt-2588`; FTR-009 references `vt-2804`, `vt-2807`, `vt-1682`, `vt-1683`, `vt-1689`. These are leads for reconciliation, not a declaration of current task status or a complete task mapping.
- Existing prior art: `ideas/MASTER_IDEAS.md` includes the consolidated target `SYSTEM:ASSET-ENGINE-VAULT-IDENTITY-LINEAGE-CONTRACT`, marked UNREVIEWED / CONSOLIDATED. Do not create a duplicate idea.
- Existing generation migration work: `tasks/p1-canonical-system-integration/workstreams/gemini-governance/plan.md` records multiple remaining producer families and incomplete ingestion/provenance parity.
- Open PR #312 (`fix/gemini-modality-aware-generation-routing-2026-12-23`, base `fix/studio-controls-regression-recovery-2026-10-31`) adds bounded in-memory diagnostic receipts for completed Gemini calls and modality-aware routing. It is not merged at this review point and its receipts are not durable assets, GenerationRecords or OperationRecords; reconcile its final state before migrating affected producers.
- Open PR #257, **Vault Primitives**, is explicitly not an integration dependency and must not be merged as part of this work. Treat any relevant content only as donor material after exact source comparison; do not wholesale merge it.
- Current source anchors: `src/services/assetEngine.ts`, `src/services/generationStore.ts`, `src/services/vaultAdapter.ts`, `src/services/asset-engine/ContentBuildRepository.ts`, `src/types.ts`.

### Convergence decision

**EXTEND / ADAPT within the existing Asset Engine / Vault plan family.** This package is a bounded execution aid for the newly approved universal-ingestion objective. It is not a new canonical authority, capability, task ledger, storage owner or replacement plan-family survivor.

No permanent Task Authority IDs or lifecycle changes are created by this package. Existing task leads must be reconciled before candidate tasks are submitted.

### Reconciliation limits

- The branch-specific source review established the current adapter and service seams, but did not inventory every active generation caller.
- Active PR/mission coverage and all Task Index records still require exact-head Phase 0 reconciliation.
- No runtime or CI verification was performed for this documentation-only planning change.
- `Last Audited Main SHA` is intentionally NOT AUDITED.

## 3. Architecture and dependency order

```text
Generation producers
  → typed output envelope + stable artifact identity
  → Asset Engine capture facade
  → content persistence boundary
  → Vault asset registration
  → Group placement + Project associations
  → ContentBuild events / versions / variants / lineage
  → Library refresh + saved/retry status
```

The Asset Engine is the shared workflow facade. Generation Store remains the run/provenance owner. Vault remains the artifact identity and persistence owner. ContentBuild remains the production graph and lifecycle identity. Group and Project semantics remain distinct.

## 4. Phased implementation

### Phase 0 — Exact-head reconciliation and baseline

- Inventory every active generation producer across Brain, writing, research/SEO, image/thumbnail, video, audio, editor/render, workflow/SuperTool and publishing tools.
- For every producer record its output shape, success boundary, GenerationRecord use, Asset Engine call, direct Vault write, storage reference, retry/cancel behavior, Group/Project/ContentBuild context and focused tests.
- Reconcile the current default branch head, active PRs/branches and any in-flight edits before selecting implementation slices.
- Reconcile existing Task Index records and the prior Asset Engine/Vault idea target without minting IDs.
- Inspect all VaultAssetKind consumers and the actual server/browser media-storage implementations and configuration.
- Capture focused test, typecheck, build and runtime baselines; distinguish pre-existing failures.

**Exit:** source-backed producer matrix and ownership map; explicit storage and text-model decision proposals; no duplicate work or unverified migration assumptions.

### Phase 1 — Universal result contract

- Define a typed envelope for one or many completed outputs.
- Establish stable generation and artifact identities before persistence.
- Preserve provider/model, prompt/version, settings, source tool, operation and context references.
- Define text representation after the exhaustive VaultAssetKind consumer audit.
- Define capture eligibility so completed creator-visible outputs are included while failed/cancelled/partial outputs and hidden internal data are excluded.
- Add contract tests for all supported output families.

**Exit:** a single contract can describe text, image, video, audio and structured artifacts without producer-specific persistence logic.

### Phase 2 — Persistence and ingestion lifecycle

- Audit and select the content-storage adapter through an explicit decision gate.
- Ensure content is actually persisted before an asset is reported as saved.
- Separate generation completion from persistence and registration outcomes.
- Add idempotent artifact registration using stable artifact identity.
- Preserve retryable output state and failure details.
- Add integrity/duplicate diagnostics without merging distinct candidate identities.

**Exit:** a completed artifact can be stored and registered once; a failure is visible and retryable; no durability claim exceeds the chosen adapter.

### Phase 3 — Context and canonical Library registration

- Extend the capture context with active Group identity.
- Resolve Group assignment through the existing manual-collection owner.
- Use Ungrouped when no Group is active.
- Resolve canonical Project relationships independently from Group placement.
- Preserve ContentBuild and channel scope.
- Publish a canonical asset-created change so the Library refreshes without reload.

**Exit:** active Group, Ungrouped, Project and ContentBuild context are all preserved without introducing parallel stores.

### Phase 4 — Provenance, versions and variants

- Link each artifact to its GenerationRecord and artifact ID.
- Preserve available prompt/model/settings/evidence/trace references with secret redaction.
- Reuse existing ContentBuild event, relation, version and variant-group contracts.
- Keep alternatives distinct from same-direction revisions.
- Preserve originals and explicit selection/finalization semantics.

**Exit:** an asset can be traced to its generation and all later edits/variants without overwriting or duplicating lineage.

### Phase 5 — Producer migration by vertical slices

Migrate and verify complete output paths, not just API calls:

1. Text generation: Brain responses, scripts, hooks, titles, descriptions, research/SEO reports and drafts.
2. Image generation: images, thumbnails, candidates, revisions and edits.
3. Audio generation: speech, narration, music and effects.
4. Video and composition: clips, animations, Remotion/editor renders and derivatives.
5. Workflow and publishing: reusable generated outputs from multi-step tools and publishing preparation.

For each producer: capture output → persist → register → assign context → show saved/retry state → verify Library retrieval.

Do not remove legacy persistence until parity and no-bypass evidence are demonstrated.

**Exit:** every inventoried successful creator-visible producer uses the shared capture route.

### Phase 6 — Recovery and creator feedback

- Exercise repeated events, duplicate delivery, page refresh, browser restart and interrupted persistence.
- Retry with the same artifact identity.
- Ensure partial batch failures preserve successful artifacts and clearly isolate failed ones.
- Surface saved/retry-required state at the originating tool.
- Verify Group/Project filters and immediate Library refresh.

**Exit:** no silent loss, duplicate asset, misleading saved state or incorrect organization.

### Phase 7 — Certification and close-out

- Run focused service/contract/producer tests, architecture guards, typecheck, changed-file lint and production build.
- Run browser workflows for text, image, video, audio and structured outputs.
- Verify active Group, Ungrouped, active Project, combined context and multi-Project association.
- Verify retry, idempotency, lineage, selection and persistence after reload.
- Capture desktop and mobile evidence.
- Update owning capability homes, domain/technical authorities and canonical Task Authority records only through their governed processes.
- Record exact branch/head, commands, CI, runtime evidence and unresolved blockers.

**Exit:** all acceptance criteria in [spec.md](./spec.md) have evidence; merged code alone is not treated as completion.

## 5. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Generation tools bypass shared capture | Exhaustive caller inventory, static guard and runtime tracing before removing old paths. |
| Duplicate records on retry | Stable artifact identity persisted before retry; idempotent Vault upsert and event writes. |
| Temporary URL mistaken for durable content | Persist content through selected adapter before declaring saved. |
| Browser storage limits or data loss | Storage decision gate, quota/failure handling and explicit durability statement. |
| Text breaks type consumers | Audit every VaultAssetKind consumer before adding a kind or subtype. |
| Group/Project semantics are conflated | One Group location or Ungrouped; independent canonical Project links. |
| Candidate outputs overwrite one another | Distinct artifact identity; variants and versions use existing lineage contracts. |
| Existing task work is duplicated | Reconcile existing Task Index IDs and open work before Task Authority candidate submission. |

## 6. Rollout rules

- Work on the correct default branch, `fix/studio-controls-regression-recovery-2026-10-31`, after exact-head reconciliation.
- Use small PRs into that default branch; do not target `main` by assumption.
- Do not merge stale donor branches wholesale.
- Keep each vertical producer migration reversible and independently testable.
- Do not claim all-generation coverage from a single successful producer.
- Do not change the existing Settings or Vault plan files as part of this documentation package.
- Do not create a permanent task ID or change Task Index lifecycle without Task Authority approval.

## 7. Open decisions and approval gates

1. **Storage durability:** select the content-storage boundary only after Phase 0 audits existing browser and server paths.
2. **Text model:** choose document subtype or a new text kind after consumer audit.
3. **Project links:** confirm the canonical many-to-many Project association contract.
4. **Lifecycle:** map generation and ingestion states to existing record/operation contracts.
5. **Producer coverage:** approve the inventory and migration order before broad caller changes.
6. **Implementation authorization:** this plan records approved product intent; code changes remain gated on the Phase 0 reconciliation and technical decisions.

## 8. Definition of done

The feature is done only when every successful creator-visible generation output from every inventoried producer becomes one durable, discoverable, correctly organized canonical asset; retries are idempotent; originals and lineage are preserved; failures remain recoverable; and end-to-end evidence supports every claim.
