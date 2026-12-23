# ViewTube Central Features Domain — Repository-Aligned Implementation Plan

**Production Date:** 2026-12-10  
**Last Edited:** 2026-12-10  
**Class:** DOMAIN_IMPLEMENTATION_PLAN  
**Status:** ACTIVE ROADMAP · SOURCE CROSSWALK COMPLETE · FEATURE MATURITY / RUNTIME AUDIT IN PROGRESS  
**Parent Authority:** `docs/domains/FEATURES.md`  
**Evidence Crosswalk:** `docs/domains/FEATURES_RECONCILIATION.md`  
**Task Authority:** `docs/governance/TASK_AUTHORITY.md`  
**Task Index:** `docs/recovery/task-index/ViewTube-Task-Index.html`  
**Branch:** `fix/studio-controls-regression-recovery-2026-10-31`

## 1. Purpose

This plan sequences completion and verification of the 49 repository-evidenced feature systems in the Central Features Domain. It replaces the earlier roadmap that was based on a speculative feature list. The previous version remains recoverable through Git history.

This is a **consolidation and completion program**, not a mandate to build 49 separate pages or toolboxes. The objective is to finish ViewTube as one coherent creator application by closing proven gaps in existing systems, preserving working capabilities, and verifying the actual user journeys.

The evidence crosswalk establishes code/document/task lineage. It does not establish that a capability is fully wired, persisted, responsive, or release-ready. Each feature must receive a maturity assessment before implementation scope is approved.

## 2. Non-negotiable operating rules

1. **One canonical owner per concern.** Existing domain masters remain authoritative; Features Domain coordinates and links but does not replace them.
2. **Extend before creating.** Inspect current production callers, routes, stores, tests and owning plans before adding code or a new surface.
3. **Reuse existing task identities.** The crosswalk maps to existing `vt-####` IDs. Search the Task Index before proposing any additional task. Do not create a parallel feature backlog.
4. **Task Authority controls lifecycle.** Do not change Task Index status, mark tasks DONE, allocate permanent IDs, or merge task identities from this plan. Use the proposal/receipt process in `docs/governance/TASK_AUTHORITY.md`.
5. **Documentation is not implementation proof.** A plan, component, endpoint, unit test, merged PR or deployment alone does not certify an end-to-end feature.
6. **Do not duplicate data ownership.** Analytics-canon owns normalized metrics; VT-SYNC owns acquisition/orchestration; BrainRuntime owns reasoning/orchestration; Project/ContentBuild/Asset Engine/Vault/Editor/Publishing owners retain their canonical stores and contracts.
7. **Respect YouTube capability limits.** Use supported APIs only. For unsupported controls, provide a clear YouTube Studio handoff rather than simulating success.
8. **Preserve provenance.** Retain existing task IDs, idea lineage, plans, branches, PRs, source references, test evidence and migration history.
9. **Beta scope is a release decision.** Do not assume every advanced capability in the 49-feature catalog is a beta blocker. Classify must-have first-user journeys separately from later-depth features.

## 3. Feature readiness and evidence model

Every feature receives a record with these fields:

- Feature ID and canonical owner.
- Existing code paths, production callers and route/surface entry points.
- Owning documents and approved plans.
- Existing Task Index IDs and related PR/branch lineage.
- Architecture, backend, frontend, integration, tests, runtime, responsive, documentation and release maturity.
- Persistence and identity model.
- Required permissions, scopes, quotas, external APIs and failure behavior.
- Observable acceptance criteria.
- Evidence links and last verification date.
- Remaining gaps, dependencies, priority and release classification.

Use the Task Authority maturity axes exactly: `NONE`, `PLANNED`, `PARTIAL`, `IMPLEMENTED`, `VERIFIED`, `NOT_APPLICABLE`. Do not compress them into one percentage.

Feature-level readiness gates:

| Gate | Meaning | Required evidence |
|---|---|---|
| R0 — Discovered | Owner and scope understood | Repository paths, source documents, related tasks and known consumers |
| R1 — Contract ready | Intended behavior and boundaries agreed | Data/API contracts, permissions, persistence, dependencies and acceptance criteria |
| R2 — Implemented | Required code exists and is integrated | Current production caller, persistence path, focused tests, build/typecheck |
| R3 — Verified | Creator workflow works under real conditions | Browser/runtime tests, responsive checks, failure/retry cases, authenticated proof where required |
| R4 — Operational | Ready for intended release | Monitoring, support/recovery, privacy/security, documentation, deployment and release acceptance |

A feature may be implemented in one maturity dimension and planned or partial in another. R4 is not implied by a merged PR.

## 4. Implementation waves

### Wave 0 — Repository baseline and feature maturity reconciliation

**Scope:** all FTR-001–FTR-049.

**Purpose:** determine what is actually built, what is only planned, what is disconnected, and what is already user-ready before starting more implementation.

**Work:**
- For each feature, inspect canonical owner documents and current code on this branch.
- Trace route/page entry points to production callers, services, stores and API endpoints.
- Confirm whether the relevant persistence is local-only, account-scoped, server-backed or externally owned.
- Inspect focused tests and identify missing integration/browser/runtime coverage.
- Verify mobile/responsive behavior for user-facing workflows.
- Reconcile existing Task Index IDs with the actual remaining gaps; classify each gap as continuation, expansion, duplicate, bug, verification-only or genuinely new candidate.
- Record unknowns explicitly. Do not infer status from a task's display default or historical plan.
- Identify current production behavior that must be preserved before refactoring.

**Exit criteria:** all 49 features have a named canonical owner, current code/document/task lineage, maturity by axis, a concise remaining-gap statement, dependencies, and a release classification. Existing Task Authority lifecycle remains untouched unless a separate accepted proposal authorizes a change.

### Wave 1 — Account, YouTube platform and Brain foundations

**Features:** FTR-002, FTR-005, FTR-006, FTR-008, FTR-017, FTR-018, FTR-020, FTR-021, FTR-022, FTR-023, FTR-024, FTR-025.

**Existing task families:** `vt-1530`–`vt-1535`, `vt-1715`–`vt-1721`, `vt-2197`–`vt-2200`, `vt-2268`–`vt-2269`, `vt-2486`–`vt-2489`, `vt-2526`, `vt-2746`, `vt-2780`, `vt-2809`, `vt-2893`.

**Completion focus:**
- Finish the server-owned Google OAuth/session lifecycle: authorization, callback, refresh, account/channel binding, expiry, reconnect, revocation, disconnect and mobile recovery.
- Remove legacy auth only after replacement paths and consumers are verified; prevent tokens from silently falling back to ordinary local storage.
- Establish typed YouTube API capability checks, scope checks, pagination, quota handling, retry classification and explicit unsupported-operation behavior.
- Verify BrainRuntime and task-specific context resolution use canonical channel/project context and evidence without inventing claims.
- Complete evidence record/provenance/quality inspection and distinguish creator-provided context from observed channel data.
- Ensure onboarding completion is derived from the canonical profile and does not create a parallel user/channel store.

**Exit criteria:** fresh account connect → reload → protected API use → token refresh → reconnect/revoke flows pass; Brain outputs show traceable evidence and accurate limitations; no stale/empty hydration destroys known-good context.

### Wave 2 — Analytics data plane, tables and intelligence

**Features:** FTR-001, FTR-003, FTR-010, FTR-011, FTR-012, FTR-013, FTR-014, FTR-015, FTR-016, FTR-019, FTR-026.

**Existing task families:** `vt-1545`–`vt-1558`, `vt-1573`–`vt-1576`, `vt-2036`, `vt-2202`, `vt-2204`–`vt-2205`, `vt-2482`, `vt-2497`, `vt-2510`–`vt-2511`, `vt-2622`–`vt-2624`, `vt-2633`–`vt-2634`, `vt-2639`, `vt-2707`, `vt-2716`, `vt-2747`, `vt-2885`.

**Completion focus:**
- Stabilize VT-SYNC acquisition, dataset/report registry, progress, retries, freshness and resumability.
- Make API, CSV/ZIP, Google Sheets and supported external imports converge on canonical metric/data contracts without erasing source provenance.
- Normalize report family, scope, unit, date window, video identity, source and comparability. Treat missing/unsupported data as unavailable, not zero.
- Verify CSV/Sheets re-import, deduplication, conflict review and mobile persistence.
- Connect canonical rows to Data Tables, Data Visuals and controller interactions; fix loading, table overflow, mobile Safari and large-table performance.
- Complete post-publication checkpoints and the Analytics Intelligence Hub with deterministic evidence and traceable recommendations.
- Keep anomaly signals explainable and prevent correlation from being presented as causation.

**Exit criteria:** API + CSV/Sheets datasets merge reproducibly; duplicate/conflicting rows are explainable; imported data survives reload/navigation/reconnect; visuals and tables show correct provenance/freshness; a published video can be joined to its ContentBuild and outcome checkpoints.

### Wave 3 — Projects, ContentBuild and production identity

**Features:** FTR-004, FTR-007, FTR-035, FTR-036, FTR-037, FTR-038, FTR-039, FTR-040, FTR-048, FTR-049.

**Existing task families:** `vt-1271`–`vt-1272`, `vt-1393`–`vt-1394`, `vt-1658`–`vt-1668`, `vt-1678`–`vt-1689`, `vt-2277`, `vt-2339`, `vt-2358`, `vt-2515`–`vt-2517`, `vt-2588`, `vt-2825`–`vt-2826`, `vt-2833`, `vt-2836`, `vt-2839`.

**Completion focus:**
- Preserve one Project model across builder, list, board/Kanban, calendar, editor, publishing, recent work and channel planning.
- Ensure project autosave, recovery, version history and persistence are real and account-scoped where required.
- Complete calendar and scheduling against canonical project/task fields rather than creating parallel event state.
- Preserve the lifecycle invariant: Project → one ContentBuild → canonical Video Package → Asset Engine assets/variants → Publishing Package → YouTube binding → analytics/history.
- Verify ContentBuild identity, lifecycle events, generation context/receipts, asset graph, variants, version selection and finalization.
- Integrate Script Architect and Video Director as structured producers/consumers of the shared project/content identity, not independent competing project databases.

**Exit criteria:** one project can be planned, edited, saved, recovered, handed to production/editor/publisher, and traced to the resulting YouTube video without identity loss or duplicated stores.

### Wave 4 — Vault asset library and file operations

**Features:** FTR-009, FTR-041, FTR-042, FTR-043, FTR-044, FTR-045, FTR-046.

**Existing task families:** `vt-1682`–`vt-1689`, `vt-1839`, `vt-2044`, `vt-2204`, `vt-2215`–`vt-2216`, `vt-2398`, `vt-2538`, `vt-2603`, `vt-2674`–`vt-2676`, `vt-2804`, `vt-2807`, `vt-2808`, `vt-2810`.

**Completion focus:**
- Keep Vault focused on creator asset management: import, library, inspect, search, organize, reuse, preview, version/lineage, rights and export.
- Review every sub-toolbox action against the average creator's asset-management needs; remove redundant or confusing UI only after preserving unique behavior and donor lineage.
- Verify import preflight, duplicate/hash handling, metadata extraction, tags, collections, smart filters and batch actions.
- Establish actual storage durability and clear local-vs-cloud semantics; do not mistake browser state for shared durable storage.
- Preserve asset identity and links to Project, ContentBuild, Editor, Publishing Package and published usage.
- Verify media processing, derivatives, OCR/transcripts, rights and recovery behavior.

**Exit criteria:** creator can import, find, inspect, organize, reuse and export assets; the app clearly reports storage and rights limitations; all cross-tool handoffs retain asset identity and provenance.

### Wave 5 — YouTube creator operations, publishing and metadata

**Features:** FTR-027, FTR-028, FTR-029, FTR-030, FTR-031, FTR-032, FTR-033, FTR-034.

**Existing task families:** `vt-1554`, `vt-1614`, `vt-1623`, `vt-1632`, `vt-1679`, `vt-1707`–`vt-1714`, `vt-2200`, `vt-2297`–`vt-2303`, `vt-2528`, `vt-2636`–`vt-2637`, `vt-2642`, `vt-2649`, `vt-2932`, `vt-2937`.

**Completion focus:**
- Finish Video Manager and supported playlist/video organization operations with explicit API permission/capability boundaries.
- Stabilize Comment Responder inbox, reply review/post and moderation actions, including disconnected and token-refresh states.
- Complete Video Publisher Write/Create workflow, saved package continuity and explicit creator approval before remote publication.
- Make publish transactions idempotent and recoverable; verify remote YouTube state after upload/schedule/retry to prevent duplicate publication.
- Complete metadata candidate generation, comparison, apply/revert and history using one canonical package model.
- Connect metadata/thumbnail experiments to exact published video identity and analytics windows; distinguish measured observations from causal conclusions.

**Exit criteria:** create/edit/save/approve/publish flows work with real connected accounts; retries do not duplicate uploads; package and remote state reconcile; comments and playlists fail safely when permissions are absent.

### Wave 6 — Editor, rendering and cross-tool production parity

**Feature:** FTR-047, with required handoffs to FTR-038–FTR-046, FTR-048 and FTR-049.

**Existing task families:** `vt-1747`–`vt-1752`, `vt-2341`–`vt-2354`, `vt-2358`, `vt-2370`, `vt-2393`, `vt-2397`, `vt-2403`, `vt-2407`, `vt-2491`–`vt-2492`, `vt-2688`–`vt-2690`, `vt-2797`, `vt-2811`, `vt-2813`, `vt-2816`, `vt-2822`.

**Completion focus:**
- Establish one canonical editor entry and shared project model across desktop/mobile.
- Preserve the canonical VT_E1 timeline and define the Remotion render contract; document and close parity gaps rather than treating multiple editor code paths as interchangeable.
- Complete timeline editing/controller behavior, autosave/recovery, media/audio/captions/transforms/keyframes and export as scoped by the existing Editor master.
- Integrate Vault and Asset Engine assets without copying files into untracked local-only editor state.
- Verify deterministic rendering, queue/recovery, output dimensions, project continuity and mobile/background interruption behavior.

**Exit criteria:** a creator can open the same project on desktop and mobile, edit a timeline, use Vault/Asset Engine media, render/export and return without losing identity, edits or selected assets.

### Wave 7 — End-to-end integration and beta/release certification

**Scope:** all 49 features; release classification determined by first-user workflows.

**Completion focus:**
- Certify account connect and channel onboarding.
- Certify first analytics sync and API + CSV/Sheets reconciliation.
- Certify Brain answers with evidence provenance and correct unavailable-data handling.
- Certify Project → ContentBuild → Asset Engine → Vault → Editor → Publishing Package → YouTube video → post-publication analytics.
- Certify comment/playlist operations under real permission scopes.
- Certify mobile navigation, tables, projects, Vault and editor on supported phone/tablet viewports.
- Test loading, empty, stale, partial, error, retry, reconnect, interrupted work, offline/reload and recovery states.
- Verify privacy, export/delete/disconnect, entitlement/feature flags, diagnostics, deployment configuration and rollback.
- Classify every feature as beta-critical, beta-limited, post-beta or deferred with owner and reason.

**Exit criteria:** all beta-critical journeys pass their acceptance and runtime gates; known limitations are explicit; no unsupported operation reports success; no mandatory security, data-loss or identity-lineage blocker remains.

## 5. Cross-system invariants and acceptance tests

### A. Account and YouTube

- Fresh Google connect, callback, account/channel discovery, reload, refresh, expiry, reconnect and revoke all work.
- Server-owned credentials never appear in ordinary client storage or logs.
- API operations validate scopes and capabilities before requests; quota, retry and unsupported cases are handled explicitly.

### B. Analytics and Brain

- API, CSV/ZIP, Google Sheets and external sources retain source, scope, report family, unit, date window, freshness and import identity.
- Duplicate imports are idempotent; conflicts are reviewable; missing data is not zero.
- Brain claims can be traced to source evidence and time window; creator-provided statements are not mislabeled as observed facts.

### C. Project and production identity

- Project, ContentBuild, Video Package, asset variants, Publishing Package, YouTube video ID and outcome history resolve to one content lineage.
- Save/reload/recovery does not create duplicate projects, packages, assets or publish transactions.
- Editor/Script/Video Director handoffs preserve project/content identity and selected asset references.

### D. Vault

- Import, duplicate detection, organization, search, preview, version/derivative, rights and export flows have explicit failure and recovery behavior.
- Local browser persistence is never described as shared cloud storage.
- Cross-tool retrieval uses canonical asset references and preserves provenance.

### E. Publishing and editor

- Publish is explicit, approved and idempotent; remote state is verified.
- Metadata changes are versioned and attributable; experiment results use comparable measurement windows.
- Editor project and rendering output are deterministic and recoverable under supported workflows.

## 6. Verification strategy

| Layer | Required checks |
|---|---|
| Static/source | TypeScript, lint, schema/contract checks, route and caller inspection |
| Unit/service | Metric normalization, evidence quality, OAuth/session, task context, package projections, Vault import/duplicate/batch/lineage, timeline and render contracts |
| Integration | OAuth + YouTube API; API + CSV/Sheets merge; Project + ContentBuild + Asset Engine + Vault; Publisher + remote YouTube verification; publish + outcome pipeline |
| Browser/runtime | Real navigation, save/reload, authenticated operations, loading/empty/error/retry states, no false-success UI |
| Responsive | iPhone and tablet checks for Analytics, Projects, Vault, Publisher, Comment Responder and Editor |
| Deployment | Environment/scope validation, preview/production parity, API routing, logging, rollback and post-deploy smoke |

A verification receipt must identify the commit/build, environment, account mode (demo or authenticated), exact workflow, result, screenshots/logs where applicable, and unresolved limitations.

## 7. Immediate execution order

1. Wave 0 static maturity findings now cover FTR-001–FTR-049. The next step is exact-head automated and authenticated runtime verification, not more speculative feature definition.
2. Reconcile every finding against current Task Index lifecycle and owner evidence through Task Authority; do not infer task completion from code presence.
3. Produce a beta-critical journey slice from verified gaps; do not try to complete every advanced feature before the first user-ready deployment.
4. Prepare proposals only for genuine gaps with no existing task owner; preserve IDs and histories.
5. Start implementation only after the target feature has a current baseline, named owner, acceptance criteria, dependencies and verification plan.

## 8. Completion checklist

- [x] Forty additional features replaced with repository-evidenced feature families.
- [x] All 49 features mapped to inspected code/document/task anchors.
- [x] Existing Task Index IDs checked; no new IDs or lifecycle changes made.
- [ ] All 49 feature maturity records completed across the nine axes.
- [ ] Production callers and persistence boundaries verified for every feature.
- [ ] Existing tasks reconciled against remaining gaps; duplicates/continuations/supersessions resolved through Task Authority.
- [ ] Beta-critical journey slice approved and sequenced.
- [ ] Required unit, integration, browser, authenticated runtime and responsive checks passed.
- [ ] Deployment and rollback certification complete.

## 9. Current status and limitations

The initial repository crosswalk is complete and recorded in `docs/domains/FEATURES_RECONCILIATION.md`. It validates the presence of the cited source/document paths and the existence of all referenced Task Index IDs. It does not certify production wiring, end-to-end behavior, current task lifecycle, or release readiness.

### First-pass Wave 0 findings

The first maturity pass inspected FTR-001–FTR-009 and confirmed several material implementation boundaries:

- **Post-publication analytics:** the outcome pipeline is called from canonical sync and has focused tests; authenticated deployed execution and failure/retry behavior still require verification.
- **Brain evidence:** evidence records and quality logic exist; exact current prompt/grade/snapshot parity and full creator-facing evidence explorer coverage remain to be certified.
- **CSV + Sheets:** Google Sheets is currently represented as a file-import source, not a proven live Sheets API sync. CSV mobile rehydration and merge/conflict behavior need end-to-end verification.
- **Projects:** Project Builder, Calendar and Project→ContentBuild/Video Package identity bridges exist; persistence and cross-tool handoffs still need certification.
- **YouTube API:** the typed API stabilization tracker remains explicitly partially complete.
- **OAuth:** server-side auth/account storage exists, but production durability depends on PostgreSQL configuration; the account store falls back to development-file mode when `DATABASE_URL` is absent.
- **Asset Engine / ContentBuild:** the repository and generation workflow exist, but the inspected ContentBuild adapter uses browser localStorage and memory fallback. Server-backed cross-device durability is not established.
- **Channel profile:** the profile and Brain prompt integration exist, but the current adapter uses localStorage and the channel-context implementation record still lists automated build/test verification as pending.
- **Vault:** the real workbench and substantial import/search/inspection operations exist, but asset and operation storage are browser-local; server authorization, durable worker/media storage and runtime certification remain open. The 2026-12-09 Vault Domain plan is the controlling simplification plan.

**Foundational dependency:** durable account-scoped storage is a shared gap across ContentBuild, Vault and Brain context. Do not solve it with three independent feature stores. Identify or establish the single approved backend ownership boundary and migrate through the existing domain contracts.

**Analytics contract dependency:** the VT-SYNC v1 report registry is explicitly descriptive; the existing sync engine remains the executor until registry-driven query migration is complete. The separate CSV/Document Analytics API currently contains a `scaffold://` stub that throws. Do not treat either scaffold as production ingestion.

**Analytics persistence dependency:** VT-SYNC uses IndexedDB for local dataset persistence, while Intelligence Hub report state initializes from localStorage. Verify the intended durability/sync model and mobile/private-browser failure handling rather than assuming all local caches are durable shared records.

**Configuration dependency:** verify production `DATABASE_URL` and server storage mode before declaring account/session persistence ready.

**Scope dependency:** do not turn Google Sheets file import into an assumed live API integration; do not expand Vault subtoolboxes beyond the current simplified creator library/import plan.

No application runtime code has been changed as part of this documentation reconciliation. Continue Wave 0 across FTR-010–FTR-049, then turn verified gaps into task continuations or Task Authority proposals. Begin runtime implementation only against a named, evidence-backed beta-critical gap—not broad new feature construction.


## 10. Wave 0 continuation — FTR-020 through FTR-049

The second Wave 0 source-inspection pass is recorded in `FEATURES_RECONCILIATION.md`. It covered Brain orchestration/context/learning; OAuth and typed YouTube services; Video Manager, playlists, comments and publishing; Projects/ContentBuild/Asset Engine; Vault; Editor/Remotion; Script Architect; and Video Director.

### Material findings that change implementation sequencing

- **Brain:** orchestration, context resolution, evidence and learning primitives exist. Brain persistence is IndexedDB-backed; it is not the same as the account-server persistence required for cross-device continuity. Verify channel isolation, recovery and the complete evidence lifecycle before expanding learning features.
- **YouTube operations:** typed server handlers exist for comments, video operations and playlists, with governance tests guarding key consumers. The active stabilization tracker remains partially complete; captions, the complete Publisher upload sequence and legacy-helper retirement remain open. Analytics query support must not be represented as complete Reporting API lifecycle support.
- **Publishing:** the approved snapshot and transaction model has substantive integrity/idempotency checks and focused tests. Its repositories are still browser-local. The server-only upload path does not by itself make the entire publication transaction durable or fully resumable across devices.
- **Projects:** a durable project-store abstraction exists, but its exported default has no transport injected in the inspected module. App bootstrap must be traced before claiming the Project system is server-backed.
- **ContentBuild / Video Package:** both canonical repositories are browser-local in the inspected implementation. The identity model and validation are valuable and should be preserved while persistence is migrated through a single approved backend owner.
- **Vault:** substantial client and server capabilities exist. The server operation and media stores require configured mounted persistent directories; deployed configuration and authenticated client integration are not certified. The December 9 Vault simplification plan remains controlling.
- **Editor and specialist tools:** editor bridge, Script Architect and Video Director project state are localStorage-backed. Their project/content/asset handoffs need exact identity and cross-device recovery tests.
- **Asset Engine generation:** typed request, scope validation and receipt services exist. Production caller coverage and task-specific context supply remain to be proven; service presence is not proof of every generator using the workflow.

### Consolidated persistence map

| Domain boundary | Inspected persistence | Wave 0 implication |
|---|---|---|
| Brain conversations, learning and claims | IndexedDB | Verify account/channel isolation, recovery and privacy; do not equate browser IndexedDB with server durability. |
| Project records | Server/browser-only abstraction; default transport not injected in the inspected module | Trace app bootstrap and actual server transport before asserting durable Project saves. |
| ContentBuild and events | localStorage with in-memory fallback | Requires approved account-scoped durable persistence for cross-device lifecycle continuity. |
| Video Packages | localStorage with recovery envelope and validation | Preserve canonical ContentBuild linkage while migrating persistence; test stale-write/recovery. |
| Publish transactions and approved snapshots | localStorage with strict integrity checks | Strong local safeguards, but server-backed transaction/receipt durability remains a release blocker for multi-device recovery. |
| Vault asset records and operation ledger | localStorage; separate server stores exist | Prove client integration and mounted persistent disk configuration; do not report browser-local receipts as server receipts. |
| Vault media binaries | IndexedDB client store plus optional server persistent disk | Verify which media classes are local versus server-backed and that UI capability state matches deployment. |
| Editor project bridge | localStorage event/storage bridge | Treat as a local handoff mechanism, not durable project ownership. |
| Script Architect and Video Director | localStorage draft/project vaults | Verify explicit handoff to canonical Project/ContentBuild and provide recovery/migration before cross-device claims. |

### Wave 0 limitations

This is a static repository audit with test inventory and selected owner-document review. No tests, typecheck, lint, production build, browser screenshots, authenticated Google/YouTube workflows, deployed storage checks or Render/Vercel smoke tests were run. Therefore no FTR-020–FTR-049 feature is certified VERIFIED or beta-ready by this pass.

### Recommended next gate

Before Wave 1 implementation, run a single exact-head verification campaign with these ordered slices:

1. Confirm branch/head and inspect the active Task Authority/Task Index state for each referenced task.
2. Trace real application boot/route callers for account session, Brain, Project transport, ContentBuild, Video Package, Publisher and Vault server capabilities.
3. Run focused service/contract tests for Brain persistence, typed YouTube routes, PublishTransaction, Project identity, Video Package, Vault operations/media, editor bridge, Script Architect and Video Director.
4. Run typecheck, changed-file lint and production build; record pre-existing failures separately.
5. Exercise authenticated end-to-end journeys for project creation → ContentBuild → asset generation → Vault → Publisher → YouTube binding → post-publication analytics, plus mobile save/reload/recovery.
6. Record a verification receipt against the exact commit and update feature maturity only from observable evidence.



## 11. Exact-head Wave 0 verification result

The first automated verification receipt is recorded in `FEATURES_RECONCILIATION.md` for exact commit `efa85a025d1d03c011e87fa9cc41abaab95ed8d2`, release-gates run #622. The result is **FAILURE**, despite successful production build, local browser smoke, calendar contracts, Brain quality-loop and document/conversation contracts.

Prioritized remediation sequence:

1. **P0 — Brain runtime type safety:** correct the optional snapshot/evidence typing in `BrainOrchestrator.ts` and add/retain tests for absent snapshot, retry continuity and evidence preservation. Do not hide the optionality with unsafe casts.
2. **P0 — global typecheck baseline:** fix the compile errors in small ownership-aligned groups. Separate feature defects (Brain/ContentBuild) from Studio UI, route, test fixture and dependency-resolution defects; capture a clean baseline before declaring any domain verified.
3. **P0 — monetization settlement regression:** repair the three failing account-credit reservation tests in `server/account-store.mjs`; preserve unlimited-account behavior and the reserved-ceiling/available-balance invariants. This is a separate domain blocker but prevents release.
4. **P1 — Studio source/confirmed catalog contracts:** reconcile the 33 failures against current component exports and actual catalog specimens. The tests appear to encode a previous library shape in multiple places; change tests only where the intended product contract has legitimately changed, and fix production CSS/components where behavior is genuinely missing.
5. **P1 — focused CSS contract:** resolve the missing transparent background rule for split-text and side-counter shells, then rerun the focused-contract job so later Vault and focused checks are not skipped.
6. **P1 — Gemini governance assertion:** update the stale source-shape test to assert observable validation/save behavior rather than requiring a specific internal `setApiKey(trimmedKey)` statement. Keep provider failure mapping and safe credential handling covered.
7. **P1 — feature-specific test completion:** run the targeted service tests for Brain persistence/context/learning, OAuth and typed YouTube routes, publishing transaction/package, Projects/ContentBuild, Vault import/operations/media, Editor/Remotion, Script Architect and Video Director. Existing release-gate job coverage is incomplete and early failures skip later commands.
8. **P2 — authenticated/runtime verification:** after clean focused tests and typecheck, exercise real Google connect/session, channel isolation, project/content identity, asset generation, Vault storage, Publisher upload/recovery and post-publication analytics in a controlled test account. Capture deployment SHA, account mode, screenshots and recovery receipts.

**Do not batch these into one broad refactor.** Keep monetization, Studio controls and feature-domain changes under their existing owners. Wave 0 has established the evidence and order of work; each fix must retain the existing Task Index authority and be verified on the exact resulting commit.
