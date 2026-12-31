# Proposed Task Checklist — Universal Generated Asset Library Ingestion

**Production Date:** 2026-12-23  
**Last Edited:** 2026-12-23  
**Class:** PLAN  
**Status:** PROPOSED TASK SLICES · NOT YET ACCEPTED BY TASK AUTHORITY  
**Concern:** implementation work breakdown for universal generated asset ingestion  
**Owner:** Asset Engine + Creator Operations & Generation  
**Registry ID:** DOC-TASKS-GENERATED-ASSET-LIBRARY-INGESTION  
**Last Audited Main SHA:** NOT AUDITED — source inspection was performed on `fix/studio-controls-regression-recovery-2026-10-31`  
**Supersedes:** None  
**Related Authorities:** `docs/governance/TASK_AUTHORITY.md`; `docs/governance/CONVERGENCE.md`; [specification](./spec.md); [implementation plan](./plan.md)

> These are local proposed task slices, not permanent VT task identities. Existing Task Index work must be reconciled first. No task lifecycle, priority, ownership or identity is changed by checking boxes in this file.

## Phase 0 — Reconciliation

### T01 — Inventory generation producers

**Description:** Build a source-backed inventory of every active creator-facing generation producer and its output/persistence path.

**Acceptance criteria**
- [ ] Every producer family has exact source callers, output kinds and success boundaries.
- [ ] Direct Vault writes, Asset Engine calls, GenerationRecord usage, retry/cancel and tests are recorded.
- [ ] Every producer is classified as migrate, already compliant, unsupported, duplicate or retired-with-evidence.

**Verification**
- [ ] Inventory cross-checked against current source and tests on the exact target head.
- [ ] Static caller audit and representative runtime traces agree.

**Dependencies:** None  
**Files likely touched:** documentation and existing audit scripts only  
**Estimated scope:** M

### T02 — Reconcile Task Authority and active work

**Description:** Map the objective to existing Task Index identities and active PRs/branches before proposing new task records.

**Acceptance criteria**
- [ ] Existing VT task IDs are reused where work is already represented.
- [ ] Duplicate/continuation/split decisions are recorded with evidence.
- [ ] No permanent task ID or lifecycle mutation is made without Task Authority.

**Verification**
- [ ] Task Index and active work references are reviewed against the exact target branch.

**Dependencies:** T01  
**Files likely touched:** task reconciliation evidence only  
**Estimated scope:** S

### T03 — Audit storage and asset type contracts

**Description:** Trace actual content storage, Vault metadata storage, server media storage configuration and all VaultAssetKind consumers.

**Acceptance criteria**
- [ ] Browser-local and server-backed storage boundaries are explicitly distinguished.
- [ ] Text representation is selected only after consumer audit.
- [ ] Temporary URL, quota, permission and reload behavior are documented.
- [ ] A storage decision proposal is recorded; no technology is assumed prematurely.

**Verification**
- [ ] Storage paths and callers are inspected; existing tests and configuration are identified.

**Dependencies:** T01  
**Files likely touched:** documentation and source audit only  
**Estimated scope:** M

## Phase 1 — Capture contract

### T04 — Define typed multi-artifact capture envelope

**Description:** Extend the existing Asset Engine contract to represent one or many completed outputs with stable request and artifact identity.

**Acceptance criteria**
- [ ] Contract carries source tool, operation, output type, content reference, provenance and context.
- [ ] Each artifact identity exists before retryable persistence begins.
- [ ] Secret-bearing fields are excluded by allowlist/redaction.
- [ ] Tests cover text, image, video, audio and structured outputs.

**Verification**
- [ ] Focused contract tests and typecheck pass.

**Dependencies:** T01, T03  
**Files likely touched:** `src/services/assetEngine.ts`, generation/asset types, focused tests  
**Estimated scope:** M

### T05 — Add first-class text asset representation

**Description:** Implement the approved text representation using either document + subtype or a new kind after T03.

**Acceptance criteria**
- [ ] Text content is readable and searchable after reload.
- [ ] Library preview/open behavior identifies text assets correctly.
- [ ] Existing saved assets and exhaustive kind consumers remain compatible.

**Verification**
- [ ] Type-level, service and Library rendering tests pass.

**Dependencies:** T03, T04  
**Files likely touched:** `src/types.ts`, Vault adapter/search/rendering consumers, tests  
**Estimated scope:** M

## Phase 2 — Persistence and idempotent ingestion

### T06 — Establish canonical content persistence adapter

**Description:** Implement the storage boundary selected by the storage decision gate, reusing existing Vault storage where it satisfies the required durability.

**Acceptance criteria**
- [ ] Text and binary payloads are retrievable through stable content references.
- [ ] Temporary provider URLs are not treated as durable content.
- [ ] Quota, permission and unavailable-storage failures are observable.
- [ ] Durability claims match the actual adapter.

**Verification**
- [ ] Persistence round-trip, reload and failure tests pass.

**Dependencies:** T03, T04  
**Files likely touched:** existing Vault storage adapter(s), tests, configuration only if approved  
**Estimated scope:** M

### T07 — Make artifact registration idempotent

**Description:** Extend canonical Vault ingestion so the same generation artifact can be safely delivered more than once.

**Acceptance criteria**
- [ ] Repeated ingestion returns the same Vault asset ID.
- [ ] Distinct candidate artifacts remain distinct even if content hashes match.
- [ ] Group, Project and ContentBuild relationships are not duplicated.
- [ ] Existing manual import behavior remains unchanged.

**Verification**
- [ ] Repeated-call, concurrent/replay and migration tests pass.

**Dependencies:** T04, T06  
**Files likely touched:** `src/services/vaultAdapter.ts`, Asset Engine service and focused tests  
**Estimated scope:** M

### T08 — Separate generation completion from ingestion completion

**Description:** Reconcile GenerationRecord and operation lifecycle so generation cannot be reported as fully saved before persistence and Vault registration succeed.

**Acceptance criteria**
- [ ] Generated, persisting, registering, saved and retry-required states are distinguishable.
- [ ] A failed Library write never leaves a false saved/complete result.
- [ ] Existing GenerationStatus and ToolRun consumers remain compatible.

**Verification**
- [ ] Success, provider failure, storage failure and registration failure tests pass.

**Dependencies:** T04, T06, T07  
**Files likely touched:** `src/services/assetEngine.ts`, `src/services/generationStore.ts`, related types/tests  
**Estimated scope:** M

## Phase 3 — Organization and lineage

### T09 — Propagate active Group context

**Description:** Carry active Group context through the existing generation/Asset Engine context and assign the registered asset through the canonical manual-collection owner.

**Acceptance criteria**
- [ ] Active Group generation creates exactly one Group placement.
- [ ] Missing Group context creates an Ungrouped asset.
- [ ] Group assignment is idempotent and does not misuse `folderId`.

**Verification**
- [ ] Group/ungrouped service tests and creator workflow tests pass.

**Dependencies:** T04, T07  
**Files likely touched:** Asset Engine context, manual collection service, generation caller adapters and tests  
**Estimated scope:** M

### T10 — Preserve canonical Project associations

**Description:** Resolve active Project context independently from Group placement and use the existing canonical multi-Project relationship contract.

**Acceptance criteria**
- [ ] Active Project is associated without changing Group placement.
- [ ] One asset can retain multiple canonical Project associations where supported.
- [ ] No free-text Project name or duplicate Project store is introduced.

**Verification**
- [ ] Project-link tests cover Group-only, Project-only and combined context.

**Dependencies:** T04, T07, T09  
**Files likely touched:** Asset Engine context, Project/ContentBuild bridge, Vault adapter and tests  
**Estimated scope:** M

### T11 — Preserve provenance, versions and variants

**Description:** Link every generated artifact to its generation record and reuse existing ContentBuild event, relation, version and variant-group contracts.

**Acceptance criteria**
- [ ] Each output has exact generation/artifact provenance.
- [ ] Alternative candidates are distinct variants; same-direction revisions are versions.
- [ ] Parent assets and originals remain unchanged.
- [ ] Creation does not imply selected/final state.

**Verification**
- [ ] Lineage, variant, version and event idempotency tests pass.

**Dependencies:** T04, T07, T08  
**Files likely touched:** `src/services/assetEngine.ts`, ContentBuild repository contracts and tests  
**Estimated scope:** M

## Phase 4 — Producer migration

### T12 — Migrate text generation producers

**Description:** Migrate Brain responses, writing, scripts, hooks, titles, descriptions, research and SEO outputs through the shared capture contract.

**Acceptance criteria**
- [ ] Every inventoried text producer registers completed outputs automatically.
- [ ] Drafts and creator-visible intermediate results are preserved.
- [ ] No producer retains an independent permanent-save path without a documented exception.

**Verification**
- [ ] Producer contract tests and end-to-end Library retrieval pass.

**Dependencies:** T05, T08, T09, T10, T11  
**Files likely touched:** producer adapters/callers and focused tests  
**Estimated scope:** M

### T13 — Migrate image and thumbnail producers

**Description:** Migrate generated image, thumbnail, candidate, revision and image-edit outputs.

**Acceptance criteria**
- [ ] Every completed image output is persisted and registered exactly once.
- [ ] Previews and technical metadata are preserved.
- [ ] Existing candidate/variant identity remains stable across retry.

**Verification**
- [ ] Image producer tests and Library preview workflow pass.

**Dependencies:** T06, T07, T08, T09, T10, T11  
**Files likely touched:** image producer adapters/callers and focused tests  
**Estimated scope:** M

### T14 — Migrate audio, video and composition producers

**Description:** Migrate voice, audio, video, animation, editor and Remotion render outputs.

**Acceptance criteria**
- [ ] Each completed media artifact is retrievable from the canonical Library.
- [ ] MIME type, duration, dimensions and preview references are retained where available.
- [ ] Parent/derivative lineage is preserved.

**Verification**
- [ ] Media-specific persistence and runtime tests pass for each producer family.

**Dependencies:** T06, T07, T08, T09, T10, T11  
**Files likely touched:** media producer adapters/callers and focused tests  
**Estimated scope:** M

### T15 — Migrate workflow and publishing outputs

**Description:** Migrate reusable outputs from multi-step tools, SuperTools and publishing preparation without turning configuration/status fields into assets.

**Acceptance criteria**
- [ ] Reusable generated artifacts enter the Library.
- [ ] Pure transient control/status data is excluded.
- [ ] ContentBuild, package and publishing references remain canonical.

**Verification**
- [ ] Workflow and publishing integration tests pass.

**Dependencies:** T04, T07, T08, T11  
**Files likely touched:** workflow/publishing producer adapters and tests  
**Estimated scope:** M

## Phase 5 — Refresh, recovery and certification

### T16 — Add immediate Library refresh and origin status

**Description:** Ensure registered assets become visible without reload and generation surfaces display truthful saved/retry status.

**Acceptance criteria**
- [ ] Asset-created notifications refresh the existing Library query/state owner.
- [ ] Saved state appears only after content and asset registration succeed.
- [ ] Retry-required state is actionable and does not create a separate Save workflow.

**Verification**
- [ ] Desktop and mobile runtime workflows pass.

**Dependencies:** T07, T08, T09, T10  
**Files likely touched:** existing Vault state/query owner, producer status surfaces and tests  
**Estimated scope:** M

### T17 — Certify recovery, producer coverage and release

**Description:** Run the complete media/producer/context/retry matrix and close out with exact evidence.

**Acceptance criteria**
- [ ] Every inventoried producer has a verified disposition and successful-path test.
- [ ] Retry, reload, interrupted persistence and repeated delivery do not lose or duplicate assets.
- [ ] Text, image, video, audio and structured outputs are retrievable.
- [ ] Group, Ungrouped, Project, multi-Project and ContentBuild lineage are verified.
- [ ] All required CI/build/runtime evidence is recorded.

**Verification**
- [ ] Focused tests, architecture guards, typecheck, changed-file lint, production build and desktop/mobile browser checks pass against baseline.

**Dependencies:** T01–T16  
**Files likely touched:** verification artifacts and any bounded fixes found by certification  
**Estimated scope:** M

## Checkpoints

### Checkpoint A — Reconciliation complete
- [ ] Producer inventory is complete.
- [ ] Existing task identities and active work are reconciled.
- [ ] Storage and text-model decisions are documented.
- [ ] Implementation slices are approved.

### Checkpoint B — Core ingestion
- [ ] A successful text or media output becomes one retrievable Library asset.
- [ ] Retry returns the same asset identity.
- [ ] Failed persistence remains recoverable.
- [ ] Group and Project assignment are independent and correct.

### Checkpoint C — Universal producer coverage
- [ ] Every inventoried producer uses the shared capture path.
- [ ] No legacy bypass remains without an explicit, reviewed exception.
- [ ] All output families pass their producer-level acceptance tests.

### Checkpoint D — Release
- [ ] All specification acceptance criteria are evidenced.
- [ ] No new unexplained failure is introduced versus baseline.
- [ ] Exact branch/head, CI, runtime and desktop/mobile evidence are recorded.
- [ ] Task Authority accepts any permanent task lifecycle changes.

## Governance note

Do not copy these T01–T17 labels into the canonical Task Index as permanent IDs. Reconcile each proposed slice against existing `vt-*` records and submit only genuine new candidates through Task Authority. This file remains a planning checklist, not an alternate task database.
