# Top Three Creator Capabilities — Implementation & Reconciliation Plan

**Production Date:** 2026-12-17  
**Last Edited:** 2026-12-17  
**Class:** PLAN  
**Status:** PROPOSED / READY FOR REVIEW  
**Concern:** unified creator content lifecycle, durable project/package persistence, and universal cross-tool workflows  
**Owner:** Integrated Application Program + Projects / ContentBuild + Asset Engine + Account Persistence + Brain / Creator Operations  
**Registry ID:** DOC-PLAN-TOP-THREE-CREATOR-CAPABILITIES  
**Last Audited Main SHA:** 7a5c1846a1ebcfc2e2e38b336f1fd5b4438e66d3  
**Supersedes:** none  
**Related Authorities:** docs/architecture/PRODUCT_ARCHITECTURE.md; docs/programs/INTEGRATED_APPLICATION.md; docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md; docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md; docs/brain/UNIVERSAL_TOOL_HANDOFFS_AND_SUGGESTED_CHAINS.md; docs/specifications/TOOLBOX_PROMOTION_AND_WORKFLOW_CHAINS.md; docs/governance/TASK_AUTHORITY.md; docs/governance/VERIFICATION.md

---

## 1. Executive decision

Complete the first three priorities as one sequenced capability programme, not three parallel rewrites:

1. **Unified Creator Content Lifecycle** — finish the connected Project → ContentBuild → Asset Engine/Vault → Editor → Video Package/Publishing Package → YouTube → Analytics/Outcomes/Learning lifecycle.
2. **Durable Project and Package Persistence** — move canonical records from browser-only ownership to authenticated, account-scoped server persistence, while retaining local storage as an explicit cache/offline outbox and migration source.
3. **Universal Cross-Tool Workflows** — make ActionPacket handoffs and workflow chains durable, typed, resumable, observable and safe across all participating tools, using the same Project/ContentBuild identity and operation lineage.

The sequence is deliberate. Priority 1 establishes the authoritative records and lifecycle boundaries. Priority 2 makes those records survive devices, reloads and account sessions. Priority 3 then persists and resumes workflows against those durable records. Workflow packet work can proceed in parallel as contract-only work, but production workflow migration must not outrun the persistence and identity seams.

**Do not rebuild the Project system, ContentBuild, Asset Engine, Vault, Publisher, analytics-canon, BrainRuntime, OperationRecord, ActionPacket, or workflow viewer.** Current code already contains substantial foundations. The work is to reconcile, connect, harden, migrate and verify those foundations.

## 2. Audited baseline and confidence

Repository: ViewtubeConor/Viewtube  
Default branch: fix/studio-controls-regression-recovery-2026-10-31  
Audited head: 7a5c1846a1ebcfc2e2e38b336f1fd5b4438e66d3

The audit is a source/document review at this commit. It is not a production runtime certification and does not claim that every listed module is reachable from every intended UI.

### 2.1 Existing foundations to preserve

| Capability | Existing source / contract | What it already establishes | Remaining proof or work |
| --- | --- | --- | --- |
| Project → ContentBuild identity | src/services/asset-engine/ProjectContentBuildBridge.ts; src/services/asset-engine/ContentBuildRepository.ts | Project profile mapping and ensure/sync seam; ContentBuild snapshots, revisions, events, assets, selections, versions and variants | Enumerate every Project writer/caller; prove one canonical ContentBuild ID across all production surfaces |
| Video Package → ContentBuild | src/services/asset-engine/VideoPackageContentBuildBridge.ts | Strict/legacy identity mode and mapping of package artifacts, versions, selections and variant groups | Inventory every package save/read caller; eliminate legacy identity creation from production writes |
| Publication approval | src/services/asset-engine/PublishingPackageProjection.ts; src/services/asset-engine/ApprovedPublishSnapshot.ts | Readiness/approval projection and integrity-hashed snapshot of approved package inputs | Verify every publication entry point uses the same snapshot and rejects stale revisions |
| Publication transaction | src/services/asset-engine/PublishTransaction.ts | Transaction identity, idempotency, locked assets, approval snapshot, step states and remote verification seam | Server durability, crash recovery, ambiguous external-write reconciliation and end-to-end YouTube proof |
| Post-publication outcome | src/services/asset-engine/PostPublishAnalyticsBridge.ts; src/services/asset-engine/postPublicationOutcomePipeline.ts; src/services/asset-engine/outcomePipelineScheduler.ts | Outcome pipeline and scheduling foundations | Verify idempotent trigger ownership, canonical analytics attribution and no duplicate monthly/periodic processing |
| Project durability abstraction | src/services/projects/durableProjectStore.ts | Transport abstraction, scoped records, retry identity and explicit browser-only disclosure | Transport is not wired to production account API; slug/title identity is not stable under rename; current Project surfaces have not cut over |
| ContentBuild persistence | src/services/asset-engine/ContentBuildRepository.ts | Validated local snapshot/event storage, revisions, idempotency and write-failure refusal | Server-authoritative persistence and cross-device recovery |
| ActionPacket | src/services/viewTubeToolChains.ts | Typed payload, context, evidence, provenance, target suggestions, approval and operation/workflow identifiers | Durable server record, versioned compatibility validation, producer/receiver certification and migration |
| Operation identity | src/services/operations/OperationRecord.ts | Shared typed projection over specialist records, lineage, approval, idempotency and lifecycle transitions | Map all operation producers/receipts; persist the underlying canonical records without creating a second event store |
| Workflow chains | src/services/workflowEngine.ts; WorkflowChainBuilder.tsx | Local chain creation, step status and artifact/provenance links | Durable workflow state, richer recovery states and convergence with ActionPacket/OperationRecord |
| Backend persistence pattern | server/account-auth.mjs; server/account-store.mjs; server/account-schema.sql; server/brain-intelligence-store.mjs | Existing authenticated account boundary and PostgreSQL/JSON persistence patterns | Extend existing authenticated backend with domain records and account/channel authorization |

### 2.2 Important baseline warnings

- The document docs/platform/PROJECTS_DURABLE_RESUMABLE_2026-12-09.md says the durable Project store is implemented, but also explicitly says there is no Project route/table and no production Project-surface cutover. Treat the transport abstraction as a foundation, not completed cross-device persistence.
- ContentBuild, approved snapshots, publish transactions, ActionPackets and workflow chains still have browser storage implementations. Browser persistence is not account durability.
- The Project durable store derives identity from creator + channel + title slug. A rename must not create a new canonical Project. Existing stable Project IDs and ContentBuild IDs must become authoritative; old slug identities may survive as migration aliases.
- VideoPackageContentBuildBridge supports a legacy mode that can fall back to package ID. Production save paths must require canonical ContentBuild scope.
- OperationRecord is explicitly a projection over specialist canonical records. It must not become a competing generic event database.
- Existing documentation contains stale audited-main SHAs and historical claims. This plan is subordinate and does not silently rewrite those authorities; the relevant authorities must be reconciled during their implementation phase.
- The current default-branch CI baseline has known failures. Draft PRs #184 and #185 overlap on the same three corrections; reconcile them before using their results as a new green baseline. This plan does not merge either PR or claim release readiness.

## 3. Non-negotiable ownership and identity rules

### 3.1 Canonical ownership

| Domain | Owns | Must not become |
| --- | --- | --- |
| Projects | Planning metadata, project goals/tasks, schedule and stable Project identity | A duplicate ContentBuild or asset store |
| ContentBuild | Durable content identity, lifecycle, revision, events, selected asset membership and cross-system content relationships | A generic workflow engine or binary media store |
| Asset Engine | Creator-facing content graph, asset slots, versions, variants, selections, readiness and package coordination | A competing Vault or Project database |
| Vault | Canonical artifact/media identity, durable media storage, artifact metadata and provenance | A second ContentBuild lifecycle authority |
| Editor | Timeline/edit state, render requests and render outputs | A separate Project identity |
| Video Package / Publishing Package | Platform-ready content/package fields and derived readiness projection | A second writable copy of canonical ContentBuild identity or asset records |
| ApprovedPublishSnapshot | Immutable, integrity-checked frozen approval inputs | Mutable package state |
| PublishTransaction | External publication attempt, idempotency, step receipts, remote IDs and ambiguity/recovery | General workflow persistence |
| analytics-canon | Canonical normalized performance evidence and checkpoints | A second analytics cache treated as truth |
| Outcomes / Evaluation / Learning | Outcome attribution, evaluation and governed knowledge promotion | Direct model-to-memory writes |
| ActionPacket | Typed cross-tool transport and handoff context | A new canonical artifact store |
| OperationRecord | Common operation projection/identity across specialist receipts | A competing event store |
| Workflow engine | Multi-step orchestration state and resumability | Another copy of each domain's business records |

### 3.2 Identity invariant

For a Project-backed video, the following references must resolve to the same canonical ContentBuild:

Project.contentBuildId = VideoPackage.contentBuildId = Asset.contentBuildId = EditorProject.contentBuildId = PublishTransaction.contentBuildId = ActionPacket.contentBuildId (when applicable).

The Project ID remains the stable Project identity; ContentBuild ID remains the stable content-workstream identity. Neither is derived from a mutable title. Legacy references are aliases and migration provenance only.

### 3.3 External-write safety

No workflow may silently publish, change live metadata, replace a thumbnail, reply to comments, schedule public content or perform another consequential external YouTube write. Such actions require an explicit creator approval bound to the exact approved snapshot/operation, plus idempotency and remote-state verification.

---

## 4. Priority 1 — Unified Creator Content Lifecycle

### Outcome

A creator can create a Project once, develop its ContentBuild across tools, produce and version assets, edit/render, assemble a Video Package, approve an immutable publication snapshot, publish through a resumable transaction, bind the remote YouTube video, ingest canonical analytics, and attribute outcomes to the same ContentBuild without manual re-entry or duplicate records.

### Work packages

**1A. Identity and writer inventory**
- Enumerate all Project creation/update/delete writers and readers, including Project Builder, Board, calendar, Project Studio, Brain context, Publisher, Editor and import/recovery paths.
- Enumerate Video Package create/save/update writers and readers, including legacy adapters and UI hooks.
- Enumerate ContentBuild creation, profile patch, stage, asset attach, version, variant, selection and event writers.
- Produce a field-level one-write-owner matrix: field, canonical owner, writer, projection/readers, migration source, conflict policy.
- Confirm ProjectContentBuildBridge and VideoPackageContentBuildBridge production callers. A bridge existing in source is not proof of reachability.
- Ensure Project creation initializes or resolves one ContentBuild and never creates a second ContentBuild on retry.

**1B. Package and asset convergence**
- Keep ContentBuild as the cross-tool content identity and Asset Engine as the content graph/facade.
- Keep Vault as artifact/media identity and binary storage owner.
- Treat Video Package and Publishing Package views as projections/adapters where fields are already canonically owned elsewhere.
- Convert package save paths to strict ContentBuild identity. Reject writes missing ContentBuild ID rather than silently deriving one from package ID.
- Preserve asset/version/variant lineage and selected/final state when syncing package artifacts.
- Make every sync idempotent and revision-aware; stale writes must fail with a recoverable conflict rather than overwrite newer creator work.
- Reduce duplicate responsibility in ProjectVideoPackageBridge and VideoPackageContentBuildBridge only after a caller/field matrix proves what each bridge still uniquely does.

**1C. Editor and render continuity**
- Verify editor project creation and resume always bind the canonical Project/ContentBuild.
- Ensure render requests and resulting assets carry ContentBuild, asset lineage, operation identity and provenance.
- Preserve timeline/edit state in the Editor's owner; attach resulting render assets through Asset Engine/Vault adapters.
- Do not move editor-specific timeline state into ContentBuild merely to centralize it.

**1D. Approval and publication hardening**
- Require the exact ready PublishingPackageProjection and creator approval before ApprovedPublishSnapshot creation.
- Verify snapshot integrity and ContentBuild revision immediately before external execution.
- Require every publish path, including one-click publish and scheduled publish, to use PublishTransaction and the same immutable snapshot.
- Persist step transitions and remote receipts; support timeout/lost-response reconciliation by idempotency key and remote YouTube state.
- Distinguish failed from ambiguous external writes. Never blindly retry an upload or metadata mutation whose remote result is unknown.
- Verify YouTube remote state after each consequential write and store remote video IDs/bindings.
- Keep creator approval scoped to the snapshot/hash and intended mutation, not a general blanket permission.

**1E. Outcome and learning continuity**
- Ensure post-publication analytics uses analytics-canon as the canonical source.
- Bind each checkpoint/outcome to channel, video, ContentBuild, publish transaction and relevant operation/experiment identity.
- Ensure scheduler ownership is singular and idempotent; avoid overlapping publish-triggered, analytics-sync and monthly scheduler runs creating duplicate outcomes.
- Keep evaluation/learning promotion governed by evidence and outcome provenance. No direct model-to-durable-knowledge writes.

### Priority 1 acceptance criteria

- A new Project creates or resolves exactly one ContentBuild; repeated create/save/reload does not duplicate either.
- A Project rename preserves Project ID and ContentBuild ID.
- Project, Video Package, Editor, Asset Engine, Vault references and PublishTransaction agree on ContentBuild ID for a complete pilot.
- A package write without canonical ContentBuild scope is rejected in production/strict mode.
- Asset IDs, versions, variant groups, selected/final states and provenance survive each handoff.
- A changed ContentBuild revision invalidates a stale approval snapshot or causes a clear re-approval requirement.
- All publish entry points create/reuse one idempotent PublishTransaction and cannot proceed without explicit approval.
- A lost response/ambiguous external write is reconciled against remote YouTube state without duplicate publication.
- Analytics/outcome ingestion is idempotent and links to the same ContentBuild/video/transaction.
- One end-to-end creator pilot is demonstrated with persisted receipts and evidence; unit tests alone do not certify the lifecycle.

### Priority 1 verification

- Unit/contract tests for ID preservation, strict bridge behavior, field ownership, stale revisions, idempotency, snapshot integrity, approval gates and event lineage.
- Integration tests for Project → ContentBuild → Video Package → Editor/render → Publisher → YouTube binding → analytics/outcome.
- Negative tests for mismatched Project/channel/ContentBuild IDs, stale package writes, missing snapshot, hash mismatch, missing approval, reused idempotency key with changed payload and ambiguous remote write.
- Authenticated runtime proof for a connected YouTube channel; record evidence and do not infer external success from a local test double.

---

## 5. Priority 2 — Durable Project and Package Persistence

### Outcome

The same creator can resume Projects, ContentBuilds, Video Packages, Vault metadata, approvals, publication transactions and workflow context across reloads and devices. Account and channel isolation are enforced server-side. Offline edits are visible as pending/local and reconcile safely when connectivity returns.

### Backend decision

Extend the existing authenticated account backend and PostgreSQL infrastructure:
- server/account-auth.mjs
- server/account-store.mjs
- server/account-schema.sql
- existing /api/account boundary and account persistence patterns
- server/brain-intelligence-store.mjs as a pattern for durable DB records
- server/vault-media-storage.mjs for existing binary media storage

Do not introduce a second database, new media blob store, or parallel account/auth service. Extend the current backend only after inspecting its existing transaction, migration and authorization conventions.

### Proposed durable record families

These are logical record families inside the existing backend, not new independent systems:

1. Project records and stable Project identity aliases.
2. ContentBuild current snapshots and append-only lifecycle events.
3. Video Package records or versioned package projections where persistence is genuinely required.
4. Vault artifact metadata and relationships (binary media remains with existing Vault media storage).
5. ApprovedPublishSnapshot records.
6. PublishTransaction records and per-step receipts.
7. ActionPacket records and delivery/acknowledgement state.
8. WorkflowChain records and step state.
9. Migration receipts, sync cursors and explicit conflict records where needed.

Before creating a table, inspect current schema and existing JSON record patterns. Use relational columns for ownership, identity, revisions, uniqueness and query-critical fields; use validated JSON payloads for versioned domain snapshots where consistent with the existing backend. Avoid duplicating binary media.

### Server contract requirements

- Authenticate every request through the existing account/session boundary.
- Derive creator/account identity from the authenticated session. Never trust creatorId/accountId supplied by the browser as authorization.
- Enforce channel ownership and channel scope server-side; null/unconnected channel scope is explicit, never a wildcard.
- Stable primary IDs are generated once and preserved across title changes.
- Every mutable aggregate has a revision. Writes include expectedRevision and return the canonical new revision.
- Use atomic database transactions for snapshot + event writes and other multi-record invariants.
- Use unique idempotency constraints for consequential commands and external operations.
- Preserve append-only consequential lifecycle events and receipts; mutable current state is a projection.
- Support tombstone/archive semantics where records have downstream references. Do not hard-delete consequential history.
- Return typed conflict responses with current revision and enough context for a safe client merge.
- Keep local cache/outbox state distinguishable from server-confirmed state.
- No client may claim server durability until the server confirms a durable commit.

### Client repository migration

**2A. Transport and repository adapters**
- Wire durableProjectStore's ProjectTransport to the authenticated API and make it a production dependency.
- Add repository adapters for ContentBuild snapshots/events, Video Package, approved snapshots and publish transactions, following the current backend conventions.
- Add server repository adapters for ActionPacket and workflow state only after their schema and delivery semantics are agreed.
- Keep domain APIs stable where possible; avoid broad UI rewrites.
- Replace title-derived Project identity as canonical key with stable Project ID. Retain old slug identity as an alias solely for migration and duplicate detection.

**2B. Offline/outbox semantics**
- Local storage becomes cache + pending mutation outbox + recovery fallback, not a competing authority.
- Each pending mutation includes stable mutation/idempotency ID, entity ID, base revision, payload/schema version, channel scope and created timestamp.
- On reconnect, sync in causal order; do not overwrite a newer server revision silently.
- Surface states such as saved to account, pending sync, saved only on this device, conflict needs review and server unavailable.
- A failed browser storage write must not be reported as safely queued.
- A server 2xx response is not enough to clear a queue unless the response explicitly confirms durable persistence.
- Lost responses reconcile by idempotency key before retrying.

**2C. Migration and backfill**
- Inventory existing local keys and data shapes before writing migration code:
  - vt_projects_durable_v1
  - viewtube_content_builds_v1
  - viewtube_content_build_events_v1
  - viewtube_video_packages_v1 (verify current key/source)
  - viewtube_approved_publish_snapshots_v1
  - viewtube_content_build_publish_transactions_v2
  - viewtube:action-packets:v1
  - vt_supertool_workflows_v1
  - vt_creator_vault_assets_v1
  - vt_brain_learning_persistence_queue_v1
- Treat this list as a discovery checklist; verify actual keys, versions, owners and readers against current source before migration.
- Build a dry-run report: record counts, schema versions, stable IDs, missing links, duplicate candidates, malformed records and channel scope.
- Map legacy Project slugs and package-derived IDs to stable Project/ContentBuild IDs without discarding original identifiers.
- Upload through authenticated APIs with idempotent migration keys.
- Preserve conflicting records as explicit conflicts; never choose a winner silently where both sides contain distinct edits.
- Verify counts, ownership, references, hashes and event lineage after migration.
- Keep local source data until server-side verification is complete and a rollback/retry path is proven.
- Make migration resumable and safe after app reload, account switch or interrupted upload.
- Provide a controlled cleanup/retention policy only after the user’s server data is verified.

### Priority 2 acceptance criteria

- Project, ContentBuild, package and publication records created on one device appear on another device under the same authenticated account/channel.
- Cross-account and cross-channel reads/writes are denied by server authorization, including forged client IDs.
- Project rename preserves stable identity and does not create a duplicate.
- Server writes enforce expected revisions and return explicit conflicts for stale clients.
- Browser cache/outbox recovers after reload and does not clear pending writes on non-durable acknowledgements.
- Migration is idempotent, resumable, produces a receipt, and does not delete or overwrite local data before verification.
- Approved snapshots and PublishTransactions survive reload/device changes and can resume safely.
- Existing Vault media bytes remain in the existing media storage path; only metadata/relationships are migrated here.
- PostgreSQL restart/reconnect proof confirms durable records survive process restart.
- Account/channel isolation and rollback/retry are verified with authenticated integration tests.

### Priority 2 verification

- Server route/schema tests for auth, scope, revision, idempotency, tombstones, conflicts and atomicity.
- PostgreSQL integration tests for transactions, unique constraints, restart durability and migration retries.
- Client tests for offline queueing, reload resume, duplicate submission, lost response, conflict resolution and account/channel switching.
- Migration tests with duplicate legacy slugs, renamed Projects, missing ContentBuild references, orphaned assets, malformed local records and two-device divergence.
- Browser runtime test across two sessions/devices; capture server durability receipts and conflict UI evidence.

---

## 6. Priority 3 — Universal Cross-Tool Workflows

### Outcome

A creator can send typed work from any participating tool to a compatible destination, continue a multi-step chain, pause/reload/resume it, inspect its lineage and receipts, and safely approve consequential external actions. Tools consume shared canonical records rather than copying hidden state.

### Existing foundations to converge

- src/services/viewTubeToolChains.ts — ViewTubeActionPacket and VIEWTUBE_TOOL_CAPABILITIES.
- SendToMenu.tsx, ViewTubeHandoffReceiver.tsx, ViewTubeHandoffActions.tsx — UI producers/receivers.
- src/services/operations/OperationRecord.ts and OperationEnvelope.ts — shared operation projection/envelope.
- src/services/workflowEngine.ts and WorkflowChainBuilder.tsx — current chain model/viewer.
- GenerationWorkflow.ts / ToolReceipt — generation-specific workflow receipts.
- brainHandoffInbox.ts — Brain inbox handoffs.
- vaultAdapter.ts — artifact ingestion.
- ContentBuildRepository.ts — canonical content/asset attachment and event receipts.
- WidgetRegistry bridge — widget capability participation.
- src/services/operations/superToolActionPackets.ts — inspect for overlap with the universal packet implementation before extending.

### 3A. Producer/receiver inventory

Build an explicit matrix for every production tool, widget and system endpoint:
- producer ID and source route/component;
- packet types produced;
- receiver ID and actual receiving component/API;
- accepted packet types and schema versions;
- required Project/ContentBuild/video/asset/channel context;
- context resolver used;
- operation/workflow identity;
- mutation class and approval requirements;
- result/artifact/receipt emitted;
- resume route and recovery behavior;
- status: production-connected, partial, planned, dead/unreachable or unknown.

A Send To menu entry or a capability marked ready is not evidence that a receiver consumes the packet. Each pilot requires source-to-receiver runtime proof.

### 3B. Packet contract evolution

Extend ViewTubeActionPacket compatibly rather than replacing it. Versioned packet contract should cover:
- packetId and schemaVersion;
- creator/account/channel scope;
- Project ID and ContentBuild ID;
- videoId and assetIds;
- sourceToolId and destinationToolId;
- payload kind, payload schema/version and validated payload;
- evidence/provenance references;
- operationId, workflowId and parent/causation IDs;
- source/base revision or context manifest;
- idempotency key;
- intent and mutation class;
- explicit approval status and approved snapshot/hash where relevant;
- delivery state, acknowledgement/receipt and resume route.

Do not copy whole Project, Vault or package records into packets when stable references and a bounded context manifest are sufficient. Packet payload is transport, not a new persistence authority.

### 3C. Capability registry

Extend VIEWTUBE_TOOL_CAPABILITIES as the single compatibility source. Each capability should declare:
- stable tool ID, kind, route and lifecycle status;
- accepted and produced payload types with schema versions;
- required context;
- supported actions and mutation class;
- explicit approval requirements;
- resume route;
- expected outputs/receipt types;
- compatibility/version policy.

Use the registry to drive Send To compatibility, receiver validation and pilot chain validation. Preserve manual compatible destinations; recommendations do not silently execute a chain.

### 3D. Operation and receipt convergence

- Keep OperationRecord as a projection over specialist canonical records.
- Map ActionPacket, GenerationRequest, ToolReceipt, GenerationRecord, BrainTrace, render receipts, publish transactions and outcome receipts to one operation/workflow identity where they belong to the same action.
- Do not force all operation kinds through GenerationWorkflow's ToolReceipt. Keep specialist receipts and map them into the common OperationRecord projection.
- Preserve lineage: parent operation, packet, trace, project, ContentBuild, video, assets, evidence, approved snapshot, publish transaction and experiment/recommendation.
- Add idempotency and duplicate-delivery protection at producer, receiver and durable write boundaries.
- Distinguish operation status from delivery status and individual step status.

### 3E. Durable workflow and recovery state

Converge WorkflowChainBuilder/workflowEngine with ActionPacket and OperationRecord rather than introducing another workflow viewer or store.

Canonical workflow state must support at least:
- created/draft;
- awaiting approval;
- approved;
- queued;
- running;
- awaiting external service;
- paused;
- retry scheduled;
- succeeded;
- partially completed;
- failed;
- cancelled;
- abandoned;
- recovery required/conflict.

Map existing pending/active/blocked/complete statuses explicitly. Do not silently reinterpret legacy statuses. Persist step receipts, packet acknowledgements, artifact links, retry attempts, errors and causal ordering. Workflow status must be durable; domain data remains in its owner.

### 3F. Pilot workflows

Use the existing five pilot chains as acceptance paths; do not create five independent backend systems:

1. **Thumbnail Refresh Experiment:** Video Manager → Thumbnail Studio → Publisher → Analytics.
2. **Comment to New Video:** Comment Responder → Brain → Projects → Script Architect.
3. **Editor Missing-Shot Recovery:** Editor → Brain → Video Director → Asset Engine → Editor.
4. **72-Hour Launch Review:** Publisher → Analytics → Brain → Video Manager.
5. **Missing Asset Finder:** Asset Engine → Vault → Generator → Asset Engine → Projects.

Start with the simplest complete read/prepare chain, then one chain with an approval-gated external write, then one chain that pauses and resumes after reload. The full five-chain suite follows only after the shared contract passes.

The existing eight suggested chain templates and forty recipe ideas remain reusable templates/recipes, not forty Task Index allocations or forty backend workflow definitions.

### Priority 3 acceptance criteria

- Every pilot packet validates against a versioned schema and registry capability contract.
- Each selected pilot has a real producer and receiver; unsupported or planned endpoints are visibly unavailable rather than falsely marked ready.
- Project/ContentBuild/channel/video/asset context is preserved across every step without creating duplicate records.
- One workflowId and causally linked operation identities trace the complete chain.
- Duplicate delivery/retry does not duplicate assets, ContentBuild events, workflow steps or external writes.
- Workflow and packet state survive reload, device change and server restart.
- Paused, partially completed, awaiting approval, retry and recovery-required states can resume deterministically.
- External writes remain blocked until explicit approval is recorded against the intended action/snapshot.
- The workflow viewer reconstructs status from durable workflow/packet/operation receipts; missing evidence is shown as missing, never fabricated.
- At least three pilots pass end-to-end, including one approval-gated action and one reload/resume scenario; remaining two have certified contracts and recorded blockers before calling the priority complete.

### Priority 3 verification

- Schema compatibility and registry validation tests, including unknown tools, unsupported payload transitions, missing context and version mismatch.
- Producer/receiver integration tests for all five pilot chains.
- Duplicate delivery, replay, out-of-order acknowledgement and idempotency tests.
- Approval bypass tests for every external-write class.
- Reload/resume and server restart tests at every workflow step.
- End-to-end runtime receipts proving the same Project/ContentBuild and operation lineage.

---

## 7. Cross-priority execution order and gates

| Phase | Work | Dependency | Exit gate |
| --- | --- | --- | --- |
| 0. Baseline reconciliation | Reconcile #184/#185 overlap; rerun current CI baseline; establish accurate known-failure inventory | None | One authoritative fix branch/PR or explicit duplicate disposition; baseline failures attributed |
| 1. Lifecycle map | Writer/reader inventory, field ownership, identity matrix, bridge caller map, current-state corrections | Phase 0 | No unknown canonical writer for Project, ContentBuild, package, approval or publication fields in pilot |
| 2. Lifecycle vertical slice | Complete one Project through asset, editor, package, approval, publish, analytics/outcome | Phase 1 | Priority 1 pilot acceptance passes |
| 3. Persistence server seam | Extend existing account backend; schemas/routes/auth/revision/idempotency tests | Phase 1 ownership matrix | Server contract and PostgreSQL tests pass |
| 4. Durable migration | Client adapters, offline outbox, legacy migration, two-device verification | Phase 3 | Priority 2 migration and cross-device acceptance passes |
| 5. Workflow protocol convergence | Producer/receiver inventory, packet/capability schema, OperationRecord mapping | Phase 1; may draft during Phase 3 | One pilot traces correctly through all specialist receipts |
| 6. Durable workflow state | Persist packets/chains/receipts, migrate local state, recovery transitions | Phase 4 + Phase 5 | Reload/device/restart resume passes |
| 7. Pilot expansion | Certify all five pilots, approval-gated write and viewer reconstruction | Phase 6 | Priority 3 acceptance passes |
| 8. Full release certification | Security, regression, mobile UX, authenticated runtime and documentation reconciliation | Phases 2, 4, 7 | Evidence-backed DONE assessment through Task Authority |

### Critical path

Priority 1 identity and field ownership → Priority 2 authenticated persistence → Priority 3 durable workflows.

Packet and workflow schema design can run alongside backend design, but durable workflow rollout must use the authenticated persistence and stable identity contracts. Do not ship a new durable workflow store before the account authorization, revision and idempotency rules exist.

## 8. Task and PR reconciliation

Task Authority is the only place where permanent task identity and lifecycle status may be mutated. This plan does not create IDs, mark work done, or reclassify existing tasks.

Existing IDs identified in prior reconciliation material and relevant to this programme should be searched and reconciled before any new allocation:

- Projects/planning: vt-1661, vt-1271, vt-1272, vt-1666, vt-1668.
- ContentBuild identity: vt-2339, vt-2358, vt-2588, vt-2836.
- Asset Engine/variants: vt-1678, vt-1689, vt-2397, vt-2398.
- Vault: vt-2804, vt-2807, vt-1682, vt-1683.
- Publishing/snapshots: vt-1714, vt-1679, vt-1709, vt-2932, vt-2937.
- Editor/rendering: vt-1747, vt-1748, vt-1749, vt-2341, vt-2345, vt-2351, vt-2688, vt-2811.
- Outcomes/learning: vt-2525, vt-2528, vt-1679, vt-1709.

These are candidate crosswalks, not assertions that each ID remains open or maps one-to-one to a phase. Before implementation:
1. inspect the current sovereign Task Index and Task Authority records;
2. resolve each ID's current lifecycle, aliases, owner, acceptance and evidence;
3. classify each proposed work item as continuation, expansion, bug, migration, verification-only, duplicate or new candidate;
4. submit mutations through Task Authority;
5. allocate new IDs only after duplicate and authority checks.

Existing workflow convergence C1–C12 and WF-01–WF-20 are planning identifiers, not permanent task IDs. Preserve their provenance and map them to the canonical Task Index; do not allocate forty tasks for the forty recipe catalogue.

### PR strategy

- PR A (this document): source-backed implementation plan, ownership boundaries, acceptance gates and task/PR reconciliation. Documentation-only.
- PR B: baseline/duplicate-PR reconciliation and focused CI corrections, separate from feature work.
- PR C: lifecycle writer/reader inventory and field ownership/caller evidence, updating the existing Projects/ContentBuild and Asset Engine authorities rather than creating a competing master authority.
- PR D: Priority 1 lifecycle vertical slice.
- PR E: account backend persistence contract and schema/routes.
- PR F: client repository adapters, offline outbox and migration.
- PR G: packet/capability/OperationRecord convergence.
- PR H: durable workflow migration and pilot certification.

Split or combine these only when code ownership and verification boundaries justify it. Every implementation PR must cite the task IDs it advances and include tests/evidence. No PR is authorized to merge by this plan.

## 9. Risks and explicit non-goals

### Risks
- Existing duplicate writers may silently diverge Project, ContentBuild and package fields.
- Title-derived Project keys can duplicate or orphan records after rename.
- A partially wired transport can falsely imply account durability.
- Local and server copies may diverge during offline edits; silent last-write-wins is unacceptable for consequential fields.
- A publish timeout can leave remote YouTube state ambiguous; blind retries can duplicate external effects.
- ActionPacket compatibility metadata may overstate real receiver capability.
- A generic OperationRecord implementation could accidentally become a duplicate event store.
- Workflow status migration can lose paused/blocked/partial states if legacy statuses are flattened.
- Current CI failures can obscure regressions unless the baseline is attributed before each phase.

### Non-goals
- Rebuild Projects, Asset Engine, Vault, Publisher, Analytics, Brain or Editor.
- Replace the current account/auth service or create another database.
- Create a second media blob store.
- Move all specialist receipts into one generic ToolReceipt.
- Make every one of the forty recipes a separately persisted workflow.
- Auto-execute external YouTube writes.
- Mark tasks complete based on code presence, merged PRs or passing build alone.
- Remove legacy stores before migration receipts, parity, rollback and zero-reachability proof.

## 10. Definition of complete

The top three priorities are complete only when:

1. The canonical lifecycle has one stable Project/ContentBuild identity and one writer per authoritative field.
2. A full creator workflow succeeds end-to-end with preserved assets, versions, approvals, publication receipts and outcome attribution.
3. Authenticated server persistence is authoritative, account/channel isolated, revisioned, idempotent and verified across devices and server restart.
4. Local cache/outbox and migration preserve unsynced work and expose conflicts honestly.
5. Cross-tool packets and workflows are typed, durable, resumable and traceable through specialist receipts.
6. External writes are approval-gated, idempotent and remotely verified.
7. The five pilot chains are either runtime-certified or have explicit evidence-backed dispositions; at least three meet the full end-to-end gate specified above.
8. Relevant domain authorities, capability/task registries and verification receipts are reconciled to the implementation.
9. Task Authority has accepted the required evidence and completion transitions.

A merged PR, a passing build, a document update or a local demo alone does not satisfy this definition.
