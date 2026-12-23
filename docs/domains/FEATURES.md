# ViewTube Central Features Domain

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-10  
**Class:** DOMAIN_AUTHORITY  
**Status:** ACTIVE — 49-feature repository-evidenced inventory; Wave 0 static maturity reconciliation completed for all 49; exact-head automated, authenticated runtime and release verification pending  
**Concern:** product-feature inventory, boundaries, completeness, dependencies, and implementation readiness  
**Owner:** Features Domain  
**Registry ID:** DOC-DOMAIN-FEATURES  
**Related Authorities:** docs/architecture/PRODUCT_ARCHITECTURE.md; docs/governance/DOCUMENTATION.md; docs/governance/TASK_AUTHORITY.md; docs/governance/VERIFICATION.md; docs/domains/BRAIN.md; docs/domains/AI_PLATFORM_AND_MONETIZATION.md; docs/Analytics.md; docs/Projects.md; docs/YouTube.md; docs/domains/VAULT.md; docs/Vault.md



**Reconciliation record:** `docs/domains/FEATURES_RECONCILIATION.md` maps all 49 entries to inspected repository artifacts and existing Task Index IDs. It is the evidence crosswalk; it does not certify completion or mutate task lifecycle.

## 1. Purpose

The Central Features Domain is ViewTube's product-facing inventory and coordination home for major application features and their necessary sub-features.

It exists to:

- discover and organize all major user-facing and platform capabilities;
- define each feature's purpose, scope, owner, sub-features, dependencies, and expected creator outcome;
- connect existing code, canonical documentation, plans, ideas, skills, tests, routes, and user workflows;
- distinguish implemented, partially implemented, planned, blocked, duplicated, and unverified capabilities;
- identify missing sub-features and incomplete handoffs;
- prioritize and sequence feature completion;
- provide a reliable basis for future feature implementation plans and readiness reviews.

This domain is an index, analysis, and product-completion authority. It is not a new runtime, database, application-wide governance framework, task tracker, analytics store, or replacement for existing product owners.

## 2. Ownership boundaries

The Features Domain owns the **catalog and product-level reconciliation** of features. It does not take implementation ownership away from existing systems.

| Concern | Canonical owner / authority | Features Domain responsibility |
| --- | --- | --- |
| Product architecture and capability boundaries | `docs/architecture/PRODUCT_ARCHITECTURE.md` | Map feature entries to the existing architecture |
| Task identity, status and completion authority | Task Authority + canonical Task Index | Link existing `VT-####` identities; never mint competing task status |
| Documentation lifecycle and registries | Documentation Governance | Register and maintain this domain under existing rules |
| Creator AI reasoning and evidence orchestration | Brain domain / BrainRuntime | Track Brain capabilities without creating a second evidence or memory owner |
| AI providers, model catalog, credits, metering and Stripe | AI Platform & Monetization domain | Track dependencies and product-facing integration points |
| Analytics acquisition, normalization and metric truth | VT-SYNC / analytics-canon | Track analytics features; never create parallel metric truth |
| Projects and durable content identity | Projects / ContentBuild | Track planning and lifecycle capabilities |
| Asset generation, variants and publishing preparation | Asset Engine | Track generation and asset-production capabilities |
| Durable media, files, metadata and asset organization | Vault Domain (`docs/domains/VAULT.md`) | Track storage, import, search, lineage and reuse capabilities |
| Google identity, OAuth and account session | Account/auth canonical owner | Track account and authorization readiness |
| YouTube reads/writes and external publication | YouTube API and Publishing owners | Track API coverage, permission boundaries and verified external state |
| Editor and deterministic rendering | Editor / Remotion authorities | Track editing, render, export and parity capabilities |

A feature may depend on several owners. That does not create a permanent cross-domain integration framework. Record only concrete interfaces, dependencies and handoffs needed by that feature.

## 3. Feature inventory rules

1. **One feature, one canonical owner.** A feature can have multiple surfaces, but it must not acquire duplicate persistence or competing write owners.
2. **Extend before creating.** Search the current code, domain authorities, master resources, task lists, ideas registry and production callers before proposing a new subsystem.
3. **Feature is not the same as widget.** A feature may appear in a page, Studio Hub, Toolbox, SubToolbox, dashboard widget, editor, settings view, API or workflow.
4. **Feature is not the same as task.** This catalog groups capabilities. The Task Index and Task Authority continue to own actionable task identity and lifecycle.
5. **Preserve provenance.** Keep source paths, existing idea IDs, plans, branches/PRs, task IDs, tests and verification receipts attached to the feature record.
6. **Do not infer completion from documentation.** A plan, component, route, API endpoint or passing unit test alone does not prove an end-to-end user-ready feature.
7. **Missing is not zero; unknown is not incomplete.** Mark evidence unavailable or status unverified when the repository does not prove the state.
8. **Do not delete donor material on discovery alone.** Reconcile unique behavior, consumers, lineage and regression coverage before consolidation or retirement.

## 4. Feature status vocabulary

| Status | Meaning |
| --- | --- |
| DISCOVERED | Identified in source code, documentation, plans, ideas or user requirements; implementation state not yet established |
| EXISTING | A current implementation or canonical owner is identifiable; end-to-end readiness may still be unverified |
| PARTIAL | Some required behavior exists, but material sub-features or handoffs are missing |
| PLANNED | A current plan or approved idea exists; production implementation is not established |
| BLOCKED | A named dependency, permission, data, provider, architecture or verification issue prevents progress |
| UNVERIFIED | Evidence is insufficient to make a reliable completion claim |
| DEFERRED | Intentionally sequenced after a prerequisite or later product milestone |
| RETIRED | Explicitly superseded or removed with successor and consumer disposition recorded |

**Initial inventory status:** entries below are feature candidates and source-backed capability groupings. They are not a declaration that each capability is incomplete, complete, approved for implementation, or ready for beta. Per-feature implementation status must be reconciled against current callers, tests, routes, task identities and runtime evidence during the next phase.

## 5. Foundational feature systems supplied by the product brief

These nine systems are the initial anchors of the Features Domain.

| ID | Main feature | Scope and necessary sub-feature families | Existing source anchors |
| --- | --- | --- | --- |
| FTR-001 | Post-publication Analytics & Outcome Pipeline | Publication-to-video binding; analytics checkpoints; metric and window reconciliation; per-video performance; outcome attribution; experiments; postmortems; learning feedback | `docs/architecture/POST_PUBLICATION_ANALYTICS_*`; `docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md`; analytics-canon |
| FTR-002 | Brain Evidence & Provenance Systems | Evidence records; claim-level source mapping; prompt/evidence parity; freshness and missingness; provenance; trace/receipt lineage; conflict and evidence-gap review; evaluation and governed learning | `docs/brain/EVIDENCE_UNIFICATION_PLAN.md`; `docs/brain/ui-coverage/`; `docs/domains/BRAIN.md` |
| FTR-003 | YouTube Studio CSV + Google Sheets Analytics Reconciliation | File detection; report-family classification; schema/column mapping; video-ID joins; date/window normalization; deduplication; conflict handling; provenance; merged data-table views; re-import and refresh | `src/services/analytics/DataStore.ts`; `src/services/analytics/MetricRegistry.ts`; `docs/Analytics.md`; CSV analytics references |
| FTR-004 | Projects, Calendar & Content Planning | Project identity; idea intake; briefs; goals; tasks; board/calendar/agenda; scheduling; dependencies; ContentBuild linkage; project persistence; published-state synchronization | `docs/Projects.md`; `docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md`; calendar plans |
| FTR-005 | YouTube API Integrations & Feature Coverage | Typed Data API routes; Analytics API; Reporting API; capability/scope checks; quota; pagination; read/write coverage; error mapping; retries; remote-state verification; unsupported-control handoffs | `docs/architecture/YOUTUBE_API_STABILIZATION_V1_TRACKER.md`; YouTube API skills and services |
| FTR-006 | Google Account OAuth, Session & Connection Completion | Authorization flow; server-owned credentials; refresh lifecycle; session restoration; account/channel binding; scope and capability grants; reconnect/revocation; mobile persistence; disconnect and recovery | `docs/architecture/YOUTUBE_AUTH_API_SIMPLIFICATION_PLAN.md`; `server/account-auth.mjs`; auth-canon |
| FTR-007 | Asset Engine & ContentBuild Systems | Durable content identity; asset slots; generation requests; variants; versions; final selection; lineage; publishing package; generation receipts; editor handoff; YouTube binding; outcome linkage | `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md`; `docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md` |
| FTR-008 | Channel Profile & Creator Onboarding | First-run setup; account/channel discovery; channel identity; creator goals; content formats; niche and audience context; profile completeness; confirmed knowledge; onboarding recovery and refresh | `docs/brain/CHANNEL_CONTEXT_SYSTEM.md`; `src/services/brain/OnboardingBootstrap.ts`; Channel Profile adapters |
| FTR-009 | Vault Assets, Content & File Storage | Import Station; durable asset identity; library; collections; tags; metadata; search; previews; versions; derivatives; deduplication; storage durability; rights; lineage; cross-tool retrieval and export | `docs/domains/VAULT.md`; `docs/architecture/VIEWTUBE_CREATOR_VAULT_IMPLEMENTATION_PLAN_2026-09-24.md`; `docs/Vault.md`; `tasks/viewtube-vault/` |

## 6. Forty additional repository-evidenced feature systems

**Replacement of the original speculative list — 2026-12-09.** Every entry below is anchored to at least one existing ViewTube code path, test family, canonical/implementation document, or explicit repository plan. The evidence establishes that the capability is implemented, partially built, or substantially planned/requested; it does **not** imply that the entire feature is complete or release-ready. Historical plans are treated as design lineage, not current-state proof. Paths are relative to this repository and this branch.

### Analytics, data and intelligence

| ID | Main feature | Existing sub-feature scope | Repository evidence |
|---|---|---|---|
| FTR-010 | VT-SYNC Analytics Acquisition & Dataset Synchronization | Source acquisition, sync orchestration, raw rows/manifests, freshness, dataset/window identity, local persistence and retry states | `src/features/vt-sync-local/**`; `docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md`; `src/features/vt-sync-local/adapters/localSyncEngine.analyticsMerge.test.ts` |
| FTR-011 | Analytics Dataset & Report-Family Registry | Visible dataset definitions, report-family compatibility, dataset expansion, report definitions and capability-aware availability | `src/features/vt-sync-local/upstream/analyticsReportRegistry.ts`; `src/features/vt-sync-local/upstream/analyticsMetricContract.ts`; Analytics/VT-SYNC master resource |
| FTR-012 | CSV, ZIP & Google Sheets Analytics Import/Reconciliation | CSV and ZIP ingestion, Google Sheets source adapter, report classification, schema mapping, video-ID joins, duplicate/conflict handling and provenance | `src/services/analytics/DataStore.ts`; `src/services/analytics/MetricRegistry.ts`; `src/services/externalIngestSources.ts`; `src/features/capabilities/csv-document-analytics/**`; unfinished-work resource §15 |
| FTR-013 | Canonical Metrics, Windows & Comparability | Metric registry, aliases, units, scopes, supported windows, complete-row semantics, comparability and explicit fallback/unavailable states | `src/services/analytics-canon/**`; `src/services/analytics/windows.ts`; `src/services/analytics/MetricComparabilityPolicy.ts` |
| FTR-014 | Analytics Tables, Data Visuals & Controller System | Selectable tables, visual registry, chart/visual contracts, Data Visual canvas, responsive frames, controller interactions and mobile acceptance | `src/features/vt-sync-local/shell/**`; `src/components/UnifiedAnalyticsVisualModule.tsx`; `docs/MOBILE_ANALYTICS_CONTROLLER_TEST_MATRIX_2026-09-14.md`; `docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md` |
| FTR-015 | Post-Publication Analytics Checkpoints & Outcome Pipeline | Exact published-video/ContentBuild joins, daily checkpoints, baselines, recommendation evaluation, metadata-version comparisons and retryable partial coverage | `src/services/postPublicationOutcomePipeline.test.ts`; `docs/architecture/POST_PUBLICATION_ANALYTICS_OUTCOME_PIPELINE_INTEGRATION_2026-10-15.md`; `src/services/asset-engine/PostPublishAnalyticsBridge.ts` |
| FTR-016 | Deterministic Analytics Intelligence Hub | Evidence preflight, deterministic findings/statistics, trend projections, creator-readable reports and bounded action handoffs | `src/components/IntelligenceHub/**`; `src/services/brain/DeterministicAnalyticsInsights.ts`; `docs/analytics/ANALYTICS_INTELLIGENCE_HUB_DETERMINISTIC_EVIDENCE_MASTER_PLAN_2026-10-15.md` |
| FTR-017 | Brain Evidence Records, Provenance & Quality Gates | EvidenceRecord contract, owner/source identity, snapshot/timeframe/freshness, confidence, missingness, scope, prompt/grade/record parity and evidence quality | `src/services/brain/EvidenceRecord.ts`; `src/services/brain/BrainEvidenceQuality.ts`; `docs/brain/EVIDENCE_UNIFICATION_PLAN.md`; `docs/brain/EVIDENCE_UNIFICATION_PLAN.md` |
| FTR-018 | Brain Evidence Explorer & Evidence Review | Creator-facing inspection of evidence used by a turn, source lineage, dataset health, coverage, freshness, limitations and quality | `docs/brain/ui-coverage/01-evidence-explorer.md`; `docs/brain/ui-coverage/08-evidence-conflict-explorer.md`; `src/components/IntelligenceHub/EvidencePreflightPanel.tsx` |
| FTR-019 | Anomaly Detection & Explainable Intelligence Signals | Analytics anomaly scans, external anomaly signals, threshold controls, channel isolation, Brain/Algorithm Intelligence projection and privacy gating | `src/services/brain/AnalyticsIntelligenceWorkflow.ts`; `src/components/IntelligenceHub/DeterministicAnalyticsFindingsPanel.tsx`; `.viewtube/herald/threads/brain-evidence-anomalies-2026-09-22.json` |

### Brain, creator context and account/platform foundations

| ID | Main feature | Existing sub-feature scope | Repository evidence |
|---|---|---|---|
| FTR-020 | Brain Runtime & Creator AI Orchestration | Shared BrainRuntime entry point, orchestrator, task/capability profiles, model gateway, response/action/asset handoffs, traces and receipts | `docs/domains/BRAIN.md`; `src/services/brain/**`; `src/services/brain/BrainOrchestrator.ts` |
| FTR-021 | Creator Context Broker & Task-Specific Context Resolution | Active channel/project context, scoped context packs, task-specific evidence selection, public research rebuild and context continuity | `docs/domains/BRAIN.md`; `src/context/channelContextScope.ts`; `src/services/brain/BrainProjectContext.ts`; Brain phases 0–2 completion record |
| FTR-022 | Channel Profile, Creator Context & Onboarding | Creator-provided identity, goals, audience, content, brand and intelligence profile; required-field scoring; settings UI; prompt integration and onboarding bootstrap | `docs/brain/CHANNEL_CONTEXT_SYSTEM.md`; `src/context/channelContextQuestions.ts`; `src/services/brain/OnboardingBootstrap.ts`; `src/views/settings/ChannelContextSettingsSection.tsx` |
| FTR-023 | Brain Knowledge, Memory & Governed Learning Promotion | Channel knowledge projection, memory claims, observation/evaluation candidates, evidence-scoped knowledge promotion and privacy-aware context | `src/services/brain/ChannelKnowledgeProjection.ts`; `src/services/brain/BrainMemoryClaims.ts`; `docs/domains/BRAIN.md`; metadata intelligence history architecture |
| FTR-024 | Google OAuth, Account Session & Credential Lifecycle | Server-owned OAuth, callback, HttpOnly session, refresh/reconnect/revocation, account/channel binding and legacy-auth retirement | `server/account-auth.mjs`; `src/services/googleOAuthConsent.ts`; `docs/architecture/YOUTUBE_AUTH_API_SIMPLIFICATION_PLAN.md`; `docs/architecture/YOUTUBE_API_STABILIZATION_V1_TRACKER.md` |
| FTR-025 | Typed YouTube Data API Gateway & Capability Model | Typed internal endpoints, videos, comments, playlists, thumbnails, capability/scope checks, quota estimates, pagination, errors and retries | `api/youtube/**`; `server/simple-youtube.mjs`; `docs/architecture/YOUTUBE_API_STABILIZATION_V1_TRACKER.md` |
| FTR-026 | YouTube Analytics & Reporting API Services | Analytics query validation, official report-family matrix, Reporting API job lifecycle, secure report download and ingestion | `server/youtube-analytics-matrix.mjs`; `src/services/analytics/**`; `docs/architecture/YOUTUBE_API_STABILIZATION_V1_TRACKER.md` |
| FTR-027 | Video Manager & Published-Video Operations | Owned-video inventory, single-video detail, safe metadata/status updates, thumbnail changes and published-video management | `src/views/VideoManager.tsx`; `src/services/youtube/**`; YouTube API stabilization tracker |
| FTR-028 | Playlist Management & Video Organization | Playlist listing, membership, add/remove operations and project/content organization through typed YouTube routes | `api/youtube/**`; `docs/architecture/YOUTUBE_API_STABILIZATION_V1_TRACKER.md`; `docs/YouTube.md` |
| FTR-029 | Comment Responder & Comment Moderation | Thread pagination/hydration, reply, moderation, spam actions, typed endpoints and creator-facing responder workflow | `src/features/creator-engagement/**`; `src/services/youtube/**`; `docs/architecture/YOUTUBE_API_STABILIZATION_V1_TRACKER.md` |

### Projects, publishing and metadata

| ID | Main feature | Existing sub-feature scope | Repository evidence |
|---|---|---|---|
| FTR-030 | Video Publisher Write/Create Workspace | Write/Create modes, metadata editing, candidate actions, project-specific working state, saved packages and separate explicit publication | `src/views/VideoPublisher.tsx`; `docs/plans/VIEWTUBE_VIDEO_PUBLISHER_WRITE_CREATE_IMPLEMENTATION_PLAN_2026-10-09.md` |
| FTR-031 | Upload, Publish Transaction & Publication Verification | Upload session, preflight, approved snapshot, publish transaction, retry/recovery, remote state and publication identity | `src/services/asset-engine/PublishTransaction.ts`; `src/services/asset-engine/ApprovedPublishSnapshot.ts`; `docs/plans/VIEWTUBE_VIDEO_PUBLISHER_WRITE_CREATE_IMPLEMENTATION_PLAN_2026-10-09.md` |
| FTR-032 | Integrated Metadata Intelligence & Candidate Generation | Canonical metadata fields, per-field Generate/Refine/Analyze, complete metadata sets, candidate ranking/comparison and explicit creator application | `src/components/PublisherMetadataPackageOptions.tsx`; `src/components/metadata/PublishingControls.tsx`; `docs/product/studio-hub/INTEGRATED_METADATA_SYSTEM_MASTER_PLAN_2026-10-06.md` |
| FTR-033 | Publishing Package Persistence, Versions & Approved Snapshots | Structured package fields, package versions, save/reapply, candidate history, approval snapshot and publication-ready projection | `src/services/asset-engine/PublishingPackageProjection.ts`; `src/services/asset-engine/ApprovedPublishSnapshot.ts`; Publisher write/create plan |
| FTR-034 | Metadata Change History, Experimentation & Outcome Analysis | Immutable field/package change events, before/after windows, comparable historical changes, confounders, observation vs hypothesis vs conclusion and learning promotion | `docs/product/studio-hub/METADATA_INTELLIGENCE_HISTORY_AND_ANALYTICS_ARCHITECTURE_2026-10-06.md`; `src/services/postPublicationOutcomePipeline.test.ts`; metadata master plan |
| FTR-035 | Project Builder & Project Workspace | Channel/Project modes, project identity, brief, goals, tasks, Video Package fields, Asset Engine, publishing summary and specialist handoffs | `src/components/projects/ProjectBuilder.tsx`; `src/components/projects/ProjectStudioCanonical.tsx`; `docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md` |
| FTR-036 | Project Board, Kanban & Task Lifecycle | Board views, project stages, task visibility, lifecycle transitions, blocker/readiness context and project workspace continuity | `src/components/projects/ProjectBoardWorkspace.tsx`; `src/components/projects/ProjectKanbanWorkspace.tsx`; `src/features/projects/projectLifecycleVocabulary.ts` |
| FTR-037 | Project Planner Calendar & Scheduling | Board/Calendar toggle, month/day projections, project/task events, drag/drop, scheduling/unscheduling and owner-backed publishDate updates | `src/components/projects/ProjectPlannerCalendar.tsx`; `src/services/calendar/projectCalendarEvents.ts`; `docs/plans/VIEWTUBE_STUDIO_CALENDAR_INTEGRATION_PLAN_2026-10-29.md` |
| FTR-038 | ContentBuild Identity, Lifecycle Repository & Event History | Stable contentBuildId, project/video identity bridge, lifecycle stage, asset membership, append-only events and cross-tool continuity | `src/services/asset-engine/ContentBuildRepository.ts`; `src/services/asset-engine/ProjectContentBuildBridge.ts`; `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md` |

### Asset production, Vault and editing

| ID | Main feature | Existing sub-feature scope | Repository evidence |
|---|---|---|---|
| FTR-039 | Asset Engine Generation Workflow & Tool Context | Generation requests, task context, operation identity, receipts, asset creation, handoff and durable ContentBuild attachment | `src/services/asset-engine/GenerationWorkflow.ts`; `src/services/asset-engine/ToolContext.ts`; `src/services/assetEngine.ts` |
| FTR-040 | Asset Graph, Variants, Versions & Final Selection | Asset membership/relationships, parent lineage, variant/version groups, selected/final slots, compare and finalization receipts | `src/services/asset-engine/contracts.ts`; `src/services/asset-engine/ContentBuildRepository.ts`; `docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md` |
| FTR-041 | Vault Library & Adaptive Asset Workbench | Grid/masonry/list/filmstrip/lineage modes, navigator/workspace/inspector, previews, collections, favorites, archive/trash and responsive modes | `src/features/vault-workbench/**`; `src/components/subtoolbox/VaultAssetModule.tsx`; `docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md` |
| FTR-042 | Vault Import Station & Ingestion Preflight | Single/batch import, queue, inspect/classify/tag, project/collection assignment, duplicate/hash checks, metadata extraction and accept/reject | `src/services/__tests__/vaultImport.test.ts`; `src/services/__tests__/vaultDuplicatePreflight.test.ts`; `docs/architecture/VIEWTUBE_CREATOR_VAULT_IMPLEMENTATION_PLAN_2026-09-24.md` |
| FTR-043 | Vault Search, Spectrum Tags & Smart Collections | Search across names/metadata/OCR/transcripts, canonical tags, advanced filters, saved filters, manual/smart collections and custom fields | `src/services/__tests__/vaultBrainSearch.test.ts`; `src/services/__tests__/vaultSmartCollectionAdvanced.test.ts`; `src/services/__tests__/vaultAdvancedFilterPersistence.test.ts`; Vault implementation plan |
| FTR-044 | Vault Batch Operations, Organization & Export | Bulk rename/tag/assign/archive/trash, metadata editing, selection operations, JSON/CSV export, ZIP bundles and Send To | `src/services/__tests__/vaultBatchOperations.test.ts`; `src/services/__tests__/vaultBatchOrganization.test.ts`; `src/services/__tests__/vaultMetadataExport.test.ts`; Vault implementation plan |
| FTR-045 | Vault Media Inspection, Processing & Derivatives | Technical inspection, rights findings, OCR/transcripts, frame extraction, image/video previews, compare, derivatives, operation preflight and recovery | `server/vault-media-processing.mjs`; `server/vault-intelligence.mjs`; `src/services/__tests__/vaultInspection.test.ts`; `src/services/__tests__/vaultMediaOperations.test.ts`; `docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md` |
| FTR-046 | Vault Asset Lineage, Versions, Rights & Usage | Version/derivative/duplicate distinction, lineage, source generation, ContentBuild/project/published usage, rights/license/expiry and usage inspection | `src/services/__tests__/vaultLineageView.test.ts`; `src/services/__tests__/vaultVersions.test.ts`; `src/services/__tests__/vaultReviewGovernance.test.ts`; Vault Asset Workbench master |
| FTR-047 | YouTube Editor, Project Bridge & Remotion Rendering | Shared desktop/mobile project model, editor-project bridge, deterministic Remotion assets, timeline/render/export and ContentBuild/Vault handoff | `src/features/editor/**`; `src/remotion-editor/src/engine/FEATURES.md`; `docs/editor/VIEWTUBE_YOUTUBE_EDITOR_SYSTEM_MASTER_RESOURCE.md`; `docs/EDITOR_DESKTOP_PROJECT_BRIDGE_HOOK_HANDOFF.md` |
| FTR-048 | Script Architect & Script Project Persistence | Script project store, structured script artifacts, project linkage and specialist handoff into the production lifecycle | `src/features/script-architect/scriptProjectStore.ts`; `src/features/script-architect/__tests__/scriptProjectStore.test.ts`; Asset Engine migration order in `docs/architecture/ASSET_ENGINE_CONTENTBUILD_IMPLEMENTATION_PLAN_2026-09-20.md` |
| FTR-049 | Video Director & Structured Production Project | Video Director project schema/store, structured production state and integration with the shared Project/ContentBuild/editor lifecycle | `src/features/video-director/projectSchema.ts`; `src/features/video-director/projectStore.ts`; `src/features/video-director/projectStore.test.ts`; Editor master resource |

## 7. Evidence and inclusion standard

This replacement list was assembled from repository inspection on the feature-domain working branch, including:

- canonical domain and architecture authorities;
- active, historical and superseding implementation plans, with status caveats preserved;
- concrete source paths, route/service modules, component implementations and test files;
- existing implementation trackers and explicit product decisions;
- code-tree inspection for the relevant feature families.

**Inclusion rule:** every item has at least one concrete repository anchor. A documentation-only item is included only where the plan is substantial and explicit; where code and plans coexist, both are cited. A path proves that an implementation artifact exists, not that it is complete, wired to a production caller, or verified in a deployed build.

**Exclusions:** speculative additions from the prior list that lacked a concrete code or substantial plan anchor are removed. This includes standalone mission-control, live-control-room, channel-homepage architect, subscriber/member CRM, scenario planner, keyword intelligence, retention lab as a separate product, standalone audience cohort workbench, and other proposed products not established by inspected source evidence. Related underlying metrics or operations remain represented under their actual canonical systems above.

## 8. Initial source audit

The initial audit inspected the current repository's default branch and relevant source families, including:

- `docs/domains/` and existing domain authorities;
- `docs/Index.md`, product architecture and system convergence resources;
- the consolidated `ideas/registry.json` (228 stable idea records; 190 active master ideas in its generated projection);
- `ideas/MASTER_IDEAS.md` and `ideas/CONSOLIDATION_REPORT.md`;
- Analytics, Brain evidence, Projects/ContentBuild, Asset Engine, Vault, YouTube API and Editor master resources;
- API/auth trackers, current source search results, existing tests and task inventories;
- beta feature-preservation and current implementation readiness references.

This was a targeted source-family audit, not a full file-by-file certification of all 4,368 repository paths. Feature implementation state remains to be verified against production callers, current branch diffs, task records and runtime evidence.

### Findings that should shape the next phase

1. The Ideas Library already contains a large, provenance-preserving inventory. Reuse its stable idea IDs; do not re-import its 190 master ideas as new feature records.
2. Several proposed surfaces have already been consolidated in the Ideas Library. In particular, Publisher/Publish Flight Deck, comment/community operations, publishing calendar/state sync, retention diagnostics, audience intelligence, discovery/distribution, revenue opportunity intelligence and Brain Hub should not be recreated as duplicate products.
3. The Project/ContentBuild/Asset Engine/Vault relationship has canonical architecture resources. The Features Domain should track the gaps and handoffs against those authorities, not redefine the contracts.
4. YouTube API coverage is a collection of typed capability families, not one generic integration checkbox. Upload, captions, playlists, comments, moderation, Analytics, Reporting, quota, OAuth and remote verification need distinct readiness evidence.
5. Brain evidence work has explicit epistemic, provenance, scope and freshness requirements. UI presence or model-generated citations are not proof of source-backed evidence.
6. Analytics CSV/Sheets merging must preserve canonical metric compatibility, report family, video identity, time window, deduplication and provenance. Imported rows must not silently overwrite API truth.
7. Vault documentation distinguishes durable identity and lineage from local browser persistence. The next phase must verify actual storage durability and not mistake a UI library for complete file storage.
8. Existing docs and code frequently describe planned or partial systems. The catalog deliberately avoids converting every documented idea into an implementation task.

## 9. Next phase: feature-by-feature reconciliation

The active implementation roadmap is `docs/domains/FEATURES_IMPLEMENTATION_PLAN.md`; it is now aligned to the repository-evidenced inventory and the crosswalk in `docs/domains/FEATURES_RECONCILIATION.md`. Neither the catalog nor the crosswalk certifies feature completion.

Each of the 49 entries must now be reconciled using the same feature record:

- creator problem and intended outcome;
- canonical feature owner and any existing owner overlap;
- user-facing surfaces and entry points;
- current production callers, routes, services and data sources;
- required sub-features and explicit non-goals;
- existing stable idea IDs, plan families and `VT-####` task identities;
- data/API/permission dependencies and handoff contracts;
- persistence and identity requirements;
- tests, browser verification, screenshots and runtime evidence;
- current state: existing, partial, planned, blocked, deferred or unverified;
- remaining gaps, priority, sequencing and measurable acceptance criteria.

The reconciliation should populate the feature matrix and promote only verified gaps through the existing Task Authority and canonical Task Index, preserving existing task identities and evidence-gated completion.

## 10. Completion criteria for this domain

- [ ] All 49 main features have a confirmed canonical owner or an explicitly unresolved ownership question.
- [ ] Existing sub-features are mapped without duplicating their owning system.
- [ ] Existing plans, idea IDs, code paths, skills and task IDs are linked with provenance.
- [ ] Feature states are verified; no documentation-only completion claims.
- [ ] Duplicate proposals are merged by reference to existing survivors, not copied into a parallel registry.
- [ ] Missing sub-features and concrete dependencies are identified.
- [x] A prioritized implementation plan is published at `docs/domains/FEATURES_IMPLEMENTATION_PLAN.md`.
- [ ] The implementation plan's Wave 0 reconciliation is completed for all 49 features.
- [ ] Task Index and Task Authority records are updated only through their existing authorized process.

## Master System relationship

The Features Domain is a bounded sibling domain under the ViewTube Sovereign Master System. It inherits shared documentation, task, verification and agent-coordination governance. It does not create a second product architecture, feature task ledger, evidence store, or permanent cross-domain integration framework.
