# AI Brain Complete Toolbox — Discovery Audit and X-Ray Register

**Status:** Wave 1 discovery in progress; source-backed initial inventory  
**Audit date:** 2026-12-23  
**Repository:** `ViewtubeConor/Viewtube`  
**Audit branch:** `brain/complete-toolbox-xray-2026-12-23`  
**Audit base:** `fdb57ed61f947884cf191321dc27bd65ec192d9e`  
**Default branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Purpose:** Establish a verified inventory and reconstruction blueprint for a complete AI Brain Development Toolbox.  
**Change policy:** This audit adds documentation only. It does not change Brain runtime behavior, registries, data stores, routes, prompts, permissions, or production UI.

---

## 1. Executive finding

The Brain is not a single chat page. The repository contains several distinct but connected systems:

1. A canonical Brain runtime and model gateway.
2. A task-profile and capability-selection layer.
3. Several distinct tool systems, including Super Tools and Oracle tool contracts.
4. A distributed prompt system with legacy exports, task profiles, Oracle templates, prompt families and asset strategies.
5. An evidence pipeline with typed records, producer coverage, assessment, readiness gates and turn receipts.
6. Trace, runtime snapshot, outcome, learning and evaluation systems.
7. User controls and engine controls.
8. Multiple creator-facing and developer-facing frontend surfaces.

The new toolbox must be an inspection, configuration and control layer over these existing owners. It must not introduce a second runtime, tool registry, prompt store, evidence store, memory store or learning ledger.

The first major discovery is that **there is no single universal tool catalogue**. At least three separate contracts exist and must be reconciled:
- `BrainCapabilityRegistry` — reasoning capabilities selected for a Brain turn.
- `SUPER_TOOLS` / `superToolRegistry` — product/workbench destinations and handoff targets.
- `ORACLE_TOOL_CONTRACTS` — typed editor/production operations with permission and schema references.

These are different concepts and should not be collapsed into one ambiguous “tools” list.

## 2. Repository baseline

The GitHub repository metadata confirms:
- Default branch: `fix/studio-controls-regression-recovery-2026-10-31`.
- Audited default-branch head: `fdb57ed61f947884cf191321dc27bd65ec192d9e`.
- Audit branch created from that exact head.
- No production files changed by this audit.

### 2.1 Source footprint

The GitHub contents API returned these current directory counts:

| Directory | Files | Production/source files | Tests |
|---|---:|---:|---:|
| `src/services/brain` | 300 | 163 | 137 |
| `src/components/brain` | 83 | 51 | 32 |

These recursive tree counts include nested directories and tests. They are not a claim that every source file is reachable or operational.

The Brain runtime directory contains:
- `BrainRuntime.ts`
- `BrainModelGateway.ts`
- `BrainJsonTask.ts`
- `BrainRuntimeContracts.ts`
- `index.ts`
- Focused runtime tests.

### 2.2 Existing frontend surfaces

Verified source locations:
- `src/views/AIBrainCommandInterface.tsx` — creator-facing Brain chat/workspace.
- `src/views/BrainControlsPage.tsx` — Brain settings and control page.
- `src/views/BrainCommandCenter.tsx` — command-center surface.
- `src/views/DevelopmentPage.tsx` — development index and component/path libraries.
- `src/components/brain/BrainPromptLibrary.tsx` — prompt-card interface.
- `src/components/brain/BrainCapabilityBrowser.tsx` — capability browser.
- `src/components/brain/BrainRuntimePanel.tsx` — runtime inspection panel.
- `src/components/brain/BrainEvidenceDrawer.tsx` — evidence drawer.
- `src/components/brain/BrainEvaluationInboxPanel.tsx` — evaluation/learning review.
- `src/components/brain/GlobalBrainSidecar.tsx` — global Brain surface.

Verified routes in `src/app/AppRoutes.tsx` include:
- `/development`
- `/ai-brain`
- `/brain-controls`
- `/tools/:toolId`
- `/research-lab`
- `/data-transparency` (redirect/legacy tool routing is present).

The current `DevelopmentPage.tsx` is an index containing component libraries, a user-guide builder and a site-path directory. It is not yet the complete Brain developer toolbox specified by this program.

## 3. Capability and task-profile inventory

### 3.1 Brain capability registry

`src/services/brain/BrainCapabilityRegistry.ts` currently declares 14 capability IDs:

| ID | Capability |
|---|---|
| `channel-profile` | Channel profile |
| `signal-anomaly-intelligence` | Signal anomaly intelligence |
| `statistics-intelligence` | Statistics intelligence |
| `algorithm-intelligence` | Algorithm intelligence |
| `analytics-diagnosis` | Analytics diagnosis |
| `top-performer-mining` | Top performer mining |
| `audience-promise` | Audience promise |
| `seo-opportunity` | SEO opportunity |
| `goal-coach` | Goal coach |
| `daily-oracle` | Daily Oracle |
| `journal-memory` | Journal and memory |
| `niche-knowledge` | Niche knowledge |
| `current-grounding` | Current grounding |
| `content-generation` | Content generation |

The registry also owns evidence requirements and task-profile interaction. The toolbox should display registry definitions, invocation eligibility, evidence requirements and real caller/reachability state—not just static descriptions.

### 3.2 Task profiles

`src/services/brain/BrainTaskProfileRegistry.ts` defines 14 task profile IDs:

`creator_asset_draft`, `daily_oracle`, `first_week_plan`, `best_video_autopsy`, `channel_revival`, `strategy`, `analytics`, `seo`, `audience`, `revenue`, `publishing`, `content_analysis`, `journal`, `goal_coach`.

The file also defines asset-kind values. Those asset kinds are not additional task profiles. The frontend must preserve that distinction.

## 4. Tool-system inventory

### 4.1 Super Tools

`src/services/superToolRegistry.ts` contains 16 Super Tool definitions:

1. `creator-canvas-os`
2. `audience-loop-studio`
3. `packaging-lab-pro`
4. `project-command-kanban`
5. `series-and-theme-generator`
6. `publishing-schedule-architect`
7. `motion-scene-builder`
8. `timeline-asset-vault-dock`
9. `template-and-foley-forge`
10. `caption-and-fx-pipeline`
11. `shorts-extraction-studio`
12. `creator-vault-os`
13. `cinematic-analytics-lab`
14. `retention-autopsy-experiment-engine`
15. `brain-command-center`
16. `workflow-chain-builder`

The definitions distinguish status and visibility. A registered Super Tool is not necessarily a complete or executable operation.

`src/services/superToolRuntimePlanRegistry.ts` separately classifies the 16 tools into:
- 11 mounted internal tools.
- 4 editor-bound tools.
- 1 supporting utility.

It also stores build state, agent group, current route reality, runtime boundary, first functional action and plan-document references. This is valuable material for the Tool Library and Capability Radar.

`src/services/superToolActionPackets.ts` contains action-packet creation, routing, workflow/generation association and local action storage. The toolbox must inspect its actual persistence and execution semantics before presenting any action as durable or completed.

### 4.2 Oracle tools

`src/services/oracle/tools.ts` currently declares seven `ORACLE_TOOL_CONTRACTS`:
- Composition Assembler.
- Timeline Sequence Mapper.
- Transition Timing Planner.
- Caption Rhythm Planner.
- Audio Energy Orchestrator.
- Render Profile Selector.
- Materialization Advisor. Each has a category, permission, description, input schema reference, output schema reference and explainability fields.

Oracle also has separate agent, runtime, job-engine, quality and skill-registry files under `src/services/oracle/`. These must be inventoried independently from Super Tools and Brain capabilities.

### 4.3 Tool Library design requirement

The future Tool Library needs separate tabs/filters for:
- Brain reasoning capabilities.
- Super Tools and workbench routes.
- Oracle executable tool contracts.
- Other registered product tools discovered during full-tree audit.
- Workflows, recipes and command actions.

Every record must show its owner, lifecycle, schema, permission, caller, route, persistence, evidence contract, test coverage and verification status.

## 5. Prompt-system inventory

The machine-readable registry `docs/specifications/prompt-registry.json` currently contains:

| Registry section | Records | Correct interpretation |
|---|---:|---|
| `sources` | 20 | Declared prompt-bearing source files |
| `legacyPromptConstants` | 49 | Constants, aliases and version markers; not 49 unique prompt bodies |
| `legacyGeminiExports` | 73 | Legacy exports/functions; not necessarily unique prompt bodies |
| `oracleTemplates` | 7 | Oracle prompt templates |
| `brainTaskProfiles` | 14 | Task profiles, not standalone prompt text |
| `governedAssetStrategies` | 9 | Strategy definitions with mixed caller-verification states |
| `requiredFutureFields` | 14 | Governance/schema requirements, not prompt records |

The nine asset strategies include two with `governed_current_main` status; the remaining definitions have caller verification pending or unverified. This must be treated as definition inventory, not nine certified live prompt paths.

**Known documentation discrepancy:** `docs/brain/VIEWTUBE_COMPLETE_PROMPT_INVENTORY.md` currently reports 49 legacy Gemini exports and 2 governed asset strategies, while the current JSON registry has 73 legacy Gemini exports and 9 governed asset strategy records. The inventory document explicitly says it is not yet certified exhaustive. Reconcile its count definitions and baseline before updating it; do not silently overwrite historical counts.

Additional prompt authorities and source families include:
- `docs/specifications/PROMPTS.md` — prompt architecture/constitution authority.
- `src/services/brain/BrainPromptGovernance.ts` — 11 prompt-family definitions.
- `src/services/brain/BrainTaskProfileRegistry.ts` — task classification and instruction fragments.
- `src/services/oracle/prompts.ts` — Oracle templates.
- `src/services/prompts.ts` and `src/services/gemini.ts` — legacy prompt/export sources.
- `src/services/brain/AssetGenerator.ts` and seven strategy modules.
- Other prompt-bearing generation, planning and UI modules named by the registry and inventory.

The Prompt Studio must distinguish prompt body, prompt family, task profile, strategy, version marker, wrapper/compiler, model export and prompt-bearing function. It must also show production callers and the exact runtime-assembled prompt/context when that can be safely and legitimately inspected.

## 6. Evidence system inventory

### 6.1 Canonical evidence owners

`src/services/brain/EvidenceRecord.ts` defines 11 evidence owners. `src/services/brain/EvidenceProducerRegistry.ts` currently records seven live producers and four deferred owners:

| Owner | Coverage | Notes |
|---|---|---|
| `analytics-canon` | Live | Canonical analytics projection |
| `creator-confirmed` | Live | Creator answers as USER_PROVIDED evidence |
| `project` | Live | Channel/project-scoped project evidence |
| `outcomes` | Live | Recorded workflow outcomes; measured performance/server durability limits remain |
| `publishing` | Live | Local publishing and metadata-change records; server-authoritative receipt gap remains |
| `vault` | Live | Vault metadata behind control and project scope |
| `research` | Live | Grounded public research; not channel-performance evidence |
| `experiment` | Deferred | No canonical experiment record store; simulated widget scores are not experiment evidence |
| `comments` | Deferred | Privacy/redaction/capture-delete path needs verification |
| `transcript` | Deferred | Storage owner and privacy path need tracing |
| `youtube-read` | Deferred | Decide whether direct reads fold into analytics-canon |

The registry order is deterministic. New owners require an explicit coverage decision. Do not represent deferred owners as live sources.

### 6.2 Evidence pipeline

The December 23 Evidence System Reference documents the following flow:
1. Intake resolves recorded-state sources once per turn and retains source read status.
2. Producer rendering applies Brain controls, scope filtering and character budgeting.
3. Assessment creates owner dossiers, cross-links and a packet verdict.
4. Task readiness checks the selected profile's required owners and can block the model call.
5. Evidence questions translate readiness gaps into creator-actionable questions.
6. The turn receipt records returned IDs, missing owners and the evidence records.

The orchestrator uses one assessed evidence array for trace, assessment and readiness, preserving parity between the evidence the model saw and the evidence evaluated.

The record contract includes stable identity, owner, source/snapshot refs, channel/project/build/video/asset scope, metric/value/unit/aggregation/window, observed/updated timestamps, freshness and epistemic state.

### 6.3 Existing evidence frontend plans

The nine existing UI coverage documents must be incorporated, not duplicated:
1. Evidence Explorer.
2. Universal Trace Inspector.
3. Channel Knowledge Map.
4. Communication Evidence Review.
5. Creator Style Fingerprint.
6. Learning Performance and Calibration.
7. Universal Evidence Lineage.
8. Evidence Conflict Explorer.
9. Research Provenance.

The existing Evidence and Channel Knowledge completion plan also identifies evidence trace explorer, evidence pinning, editable Channel Knowledge, style DNA, rejected directions, knowledge import/export, persistent working-context bar, learning loop and onboarding completeness.

## 7. Trace, runtime, learning and evaluation

### 7.1 BrainTrace

`src/services/brain/BrainTrace.ts` defines an inspectable operation record with:
- Kinds: question, asset, report, analysis.
- Statuses: running, complete, fallback, failed.
- Requested, returned and missing evidence.
- Evidence records when available.
- Context token estimate, included sections and dropped sections.
- Fabricated and unverified-derived claim flags.
- Task profile and invoked capabilities.
- Prompt versions.
- Requested/served model and provider identity status.
- Named grades, repair attempts and output reference.

The source comments describe browser-local capped retention (200 traces) as a development/inspection fallback and identify server-side trace storage as the intended durable destination. The actual sink wiring, production caller coverage, retention and server durability must be verified before the UI presents a complete historical trace ledger.

`BrainTraceView.ts` already projects traces into readable summaries and warnings, including missing evidence, fabricated claims, fallback, repair, dropped context and model-identity uncertainty.

### 7.2 Runtime snapshots

`BrainRuntimeSnapshot.ts` assembles project/build summaries, generation records, capabilities, traces, outcomes and intelligence summaries. The runtime snapshot panel should reuse this canonical projection rather than query each store independently.

### 7.3 Learning and evaluation owners

Existing systems include:
- `BrainEvaluationLoop.ts`
- `BrainEvaluationInbox.ts`
- `BrainLearningPersistence.ts`
- `BrainIntelligencePersistence.ts`
- `BrainMemoryClaims.ts`
- `BrainOutcomeLedger.ts`
- Algorithm intelligence event ledger, lifecycle observations, calibration, promotion and monitoring modules.

The frontend must distinguish captured feedback, candidate learning, reviewed/approved knowledge, promoted profile knowledge and measured outcomes. Feedback must not be silently promoted to durable memory.

## 8. Settings and control owners

The current settings surface imports and uses:
- `BrainUserControls.ts` — creator permissions/privacy/personalization controls.
- `BrainEngineControls.ts` — engine enablement and feature controls.
- `BrainCapabilityRegistry.ts` — capability definitions and evidence requirements.
- `CreatorAnswerEvidence.ts` — creator answers projected as evidence.
- Channel-context questions/scoring/graph builder and context loading.

The visible settings categories include:
- Master Brain enablement.
- Personalization.
- Learning from interactions.
- Creator communication capture.
- Evidence visibility.
- Analytics/VT-SYNC access.
- Project access.
- Vault/video package access.
- Comments access.
- Publisher handoff access.
- External action approval.
- De-identified research contribution.
- Engine switches for channel intelligence, anomaly intelligence, opportunity intelligence, algorithm priming, video packages and automatic evidence loading.

The final settings inventory must enumerate every persisted field, default, read/write path, scope, permission boundary and test. UI toggles must be bound to the actual owner and must not create new settings state.

## 9. Current Development page assessment

`src/views/DevelopmentPage.tsx` currently composes:
- Toolbox UI reference library.
- Studio Controls reconstruction library.
- User Guide Builder.
- Site path directory sourced from the development path catalog.

Its header describes an internal workbench, component libraries and route directory. This is a useful host for the new toolbox, but the new Brain workbenches and capability explorer are not yet integrated there.

The first implementation should add a Brain Toolbox section or nested Development workspace without removing the existing component-library and path-directory features.

## 10. Open Brain work and integration risks

### 10.1 Evidence completion is not fully certified

`tasks/ai-brain-evidence-completion/phase-a-b-receipt.md` is explicitly PARTIAL. It records:
- New producer and readiness modules added.
- No completed local test/typecheck/lint/build/CI verification in that receipt.
- Remaining producer coverage and wiring work.
- No production prompt registered with an evidence requirement at the time of the receipt.
- Prompt-turn provenance not yet called/persisted by BrainOrchestrator at the time of the receipt.
- Trace viewer and working-context UI work still open in that plan.

Re-read the current default branch before treating each dated gap as still open; the receipt is a historical implementation snapshot, not a live status endpoint.

### 10.2 Brain Batch 5 PR

Open PR #158 (`docs/brain-b5-merge-reconciliation-2026-12-16`) targets the default branch and contains documentation reconciliation plus a Settings test mock typing fix and a durability-queue behavior change. GitHub currently reports it as open and not mergeable/dirty. It is not part of this toolbox audit and must not be merged or altered as a side effect of this program. Its current base/head ancestry and CI must be rechecked separately.

### 10.3 Static audit is not runtime certification

No tests, typecheck, lint, build, browser, mobile or accessibility checks have been executed by this GitHub source-inspection pass. All runtime status claims remain unverified until an actual checkout and test run are available.

## 11. Capability discovery status vocabulary

Use one shared vocabulary across the UI and documentation:

- **Operational:** implementation, caller, permission and behavior verified.
- **Reachable / unverified:** production caller exists, but runtime/test proof is incomplete.
- **Registered only:** registry record exists, execution path not proven.
- **Implemented / unreferenced:** implementation exists but no production caller found.
- **Deferred:** canonical owner explicitly defers the capability.
- **Scaffold:** UI/API design stub; no live data/action.
- **Planned:** design or plan only.
- **Deprecated:** superseded; removal requires caller and migration proof.
- **Unknown:** insufficient evidence to classify.

A route, registry record, import, test, documentation entry or prototype is not by itself proof of operational behavior.

## 12. Remaining Wave 1 audit tasks

- [ ] Enumerate all application routes and navigation entries; compare route registry, AppRoutes and navigation contracts.
- [ ] Enumerate all Super Tool IDs, runtime plan states, action handlers, persistence semantics and route destinations.
- [ ] Enumerate Oracle agents, skills, tools, job engine, schemas and runtime permissions.
- [ ] Enumerate all other tool/action registries and workflow engines.
- [ ] Reconcile every Brain capability to task profile, orchestrator caller, evidence requirements, tool/action, route and tests.
- [ ] Reconcile prompt-registry records to actual source symbols and production callers.
- [ ] Inspect actual assembled prompt construction and model/provider routing.
- [ ] Enumerate all BrainUserControls and BrainEngineControls fields and persistence behavior.
- [ ] Map all evidence owners to producer, source owner, scope, caller, tests, UI and known limitations.
- [ ] Verify BrainTrace sink, caller coverage, persistence and retention.
- [ ] Map runtime snapshot fields to their source owners and UI consumers.
- [ ] Reconcile the nine Brain UI coverage plans against existing components and routes.
- [ ] Inspect relevant historical Brain branches/PRs as donors; do not merge branches wholesale.
- [ ] Run baseline focused tests, typecheck, lint, full suite, build and governance audits in a real checkout.
- [ ] Record browser/mobile/accessibility checks for existing Brain surfaces.

## 13. Planned deliverables

1. `BRAIN_CAPABILITY_INVENTORY.md` — canonical feature/function/tool/agent inventory.
2. `BRAIN_RUNTIME_AND_DEPENDENCY_MAP.md` — source-to-caller and execution graph.
3. `BRAIN_PROMPT_RUNTIME_CATALOG.md` — source-symbol-caller-version prompt catalogue.
4. `BRAIN_TOOL_AND_ACTION_CATALOG.md` — separate capability, Super Tool, Oracle and workflow catalogues.
5. `BRAIN_EVIDENCE_FRONTEND_COVERAGE.md` — evidence owner and UI parity matrix.
6. `BRAIN_SETTINGS_FIELD_CATALOG.md` — exact settings field/persistence/permission matrix.
7. `BRAIN_FRONTEND_REBUILD_SPEC.md` — complete information architecture, routes and workbench contracts.
8. `BRAIN_TOOLBOX_IMPLEMENTATION_PLAN.md` — staged implementation and acceptance gates.

## 14. Guardrails

- Reuse canonical owners; no duplicate runtime, store, registry or ledger.
- No fake fixture data presented as live system state.
- No “success” status without a real receipt or verification.
- No tool execution without declared permission, side-effect and approval behavior.
- External publishing remains review-only unless the existing owner authorizes a separately approved action.
- Evidence never becomes instruction and cannot grant permissions.
- Preserve distinctions between user-provided, measured, inferred, researched, estimated, hypothesized and unknown information.
- Do not treat missing data as zero.
- Do not delete legacy state or migrate it without verified identity, scope and rollback.
- All new UI must follow the existing project and Studio Controls conventions, with responsive and accessible behavior.
- Every exposed control must have a real backend owner and a testable contract.

---

**Audit status:** Source-backed inventory started; complete feature, caller, permission and runtime verification remains open.  
**Next gate:** Finish the remaining registry/caller/source reconciliation and record the baseline verification results before frontend implementation.


## 15. CI baseline observed during the audit

GitHub Actions run [51357554846](https://github.com/ViewtubeConor/Viewtube/actions/runs/51357554846) was running against the audited default head `fdb57ed61f947884cf191321dc27bd65ec192d9e` during this audit.

At the time inspected:
- Passed: local smoke, production build, Brain quality loop, calendar contracts, Gemini governance.
- Failed: static quality, source governance, focused contracts, conversation handoff contract.
- Still running: full suite.

Observed failure details:
- Static quality/typecheck includes errors in `superfanIntelligence.ts`, `vaultTextDocuments.ts`, Studio badge-switch exports/tests, a missing `@testing-library/react` declaration, Studio slider test typing and a Vault split-input prop mismatch.
- Source governance reports Studio Controls catalogue contract drift: missing Binary Controls label, duplicate CPL implementation count mismatch and a reconstruction-library content expectation mismatch.
- Focused contracts contain multiple Studio Controls contract/style mismatches (including square icon button, split module, word/value toggle and top-split module assertions).
- Conversation handoff contract fails because the generated resource directory is stale and asks for `npm run generate:resource-directory`.

These are the current repository baseline blockers observed on the default head, not findings caused by the documentation-only audit. The full-suite result must be refreshed after the run completes. Brain-specific focused tests and the Brain quality-loop gate passed in this run, but that does not certify all Brain runtime paths or browser behavior.


## 16. Full repository-tree and route-registry reconciliation

The recursive Git tree at the audited SHA returned 4,925 entries (not truncated). This provides a more accurate recursive count than the direct-directory listing in section 2.1. Correct the source-footprint table as follows:

| Directory | Recursive files | Production/source | Tests |
|---|---:|---:|---:|
| `src/services/brain` | 300 | 163 | 137 |
| `src/components/brain` | 83 | 51 | 32 |

The earlier counts in section 2.1 were direct directory entries only and excluded nested files. The recursive counts above supersede them.

### 16.1 Page registry and navigation exposure

`src/app/pageRegistry.ts` contains 72 literal page entries and spreads 25 entries from `src/app/pageRegistry.capabilities-snippet.ts`, for **97 registered page entries**:

| Lifecycle | Count |
|---|---:|
| Production | 35 |
| Legacy | 12 |
| Lab | 50 |
| **Total** | **97** |

Only nine literal page entries are `top-nav`. Seven production routes are explicitly hidden from the main navigation, including `/brain-controls`. The Development route and Internal Tools route are hidden/lab. All 25 capability detail routes are hidden/lab.

`src/app/AppRoutes.tsx` has 73 literal `Route` declarations including the wildcard. It also mounts `CAPABILITY_ROUTES`, which adds the `/capabilities` hub and 25 detail routes. Route registration, page-registry metadata and navigation exposure are therefore separate dimensions that must be reconciled in the new explorer.

`src/views/developmentPathCatalog.ts` already combines page-registry entries, a Capability Hub entry, 12 internal tool destinations and 14 API/proxy paths. This is a useful existing route/infrastructure inventory, but it is not yet a Brain-specific capability catalogue.

### 16.2 Capability scaffold registry and route defect

`src/features/capabilities/registry.ts` contains 25 roadmap candidates. Its current classification counts are:
- 2 classified `C` (partial).
- 23 classified `unverified`.

`src/flags/featureFlags.ts` defines 25 corresponding capability flags. Only `channel-intelligence-engine` and `evidence-connected-brain` are in the `IMPLEMENTED_PREVIEW` set. Both page implementations explicitly retain review-preview wiring; the Evidence-Connected page starts with an empty supplied evidence pack and recognizes an endpoint-not-wired state. These are partial review previews, not production-certified capabilities.

All 25 page files exist in the recursive tree, but their filenames are PascalCase/camelCase names such as:
- `ChannelIntelligenceEnginePage.tsx`
- `EvidenceConnectedBrainPage.tsx`
- `ChannelContextIntakePage.tsx`
- `PromptLibraryHandoffPage.tsx`

**Critical route-loader mismatch:** `src/app/capabilitiesRoutes.tsx` uses `import.meta.glob("../features/capabilities/**/*Page.tsx")`, but `pageLoader(slug)` constructs `../features/capabilities/${slug}/${slug}Page.tsx`. None of the 25 actual filenames match that lowercase slug-derived filename. The detail routes are registered, but the lazy loader cannot find their modules and throws. Use the canonical `files.page` metadata or a verified slug-to-module map, and add a route contract test before exposing any of these pages.

The hub route `/capabilities` itself exists and displays the 25 candidates with flags and A/B/C/D-style classification. It is a scaffold index, not a universal live capability registry.

### 16.3 Separate API capability registry

`src/services/youtube/apiCapabilityRegistry.ts` defines nine YouTube API capabilities across Data API v3, Analytics API v2 and Reporting API v1:
- `data.channel.profile`
- `data.videos.list`
- `data.playlistItems.list`
- `data.comments.manage`
- `data.uploads.manage`
- `analytics.reports.video`
- `analytics.reports.channel`
- `reporting.jobs.manage`
- `analytics.reports.monetary`

Each entry contains endpoint family, scopes, supported account contexts, associated tools, fallback behavior and enabled state. This is an API adapter capability registry, distinct from Brain reasoning capabilities and Super Tools. It belongs in the developer API/permission explorer.

## 17. Additional tool and toolbox discoveries

### 17.1 Super Tool mountability correction

The Super Tool registry has 16 definitions. The view registry mounts 12 destinations: 11 mounted internal tools plus the supporting Creator Vault utility. Four editor-bound tools are not separate mounted pages and must remain inside VT_E1's canonical editor boundary:
- Motion Scene Builder.
- Timeline Asset Vault Dock.
- Template and Foley Forge.
- Caption and FX Pipeline.

The `/tools` index explicitly describes its surfaces as working prototypes and warns that some boards are seeded with example rows. The toolbox must display prototype/sample-data warnings and must not present seeded rows as live creator data.

### 17.2 Oracle is a separate editor agent/tool contract system

Oracle currently defines:
- 7 agent profiles.
- 7 skill specifications.
- 7 tool contracts.
- A creative-quality rubric and suggestion/result schemas.

However, the current `runManualOracleJob` implementation does not call a model or execute the declared tool handlers. It builds prompts, sleeps for 220ms, generates three deterministic suggestion variants from hard-coded quality formulas, and returns them. Its queue is created in-memory. Therefore the Oracle UI should currently classify this path as a simulated prototype/contract demonstration, not as an operational multi-agent AI executor.

### 17.3 Generic SubToolbox registry

`src/components/subtoolbox/registry.ts` defines 84 component families, seven reusable SubToolbox recipes, explicit interaction-state vocabulary and five migration waves. Recipe states currently include four ready, two prototype and one migrating. Migration waves 1–2 are marked complete, wave 3 migrating, and waves 4–5 planned. This is a reusable UI/workbench composition registry, not an AI tool registry.

### 17.4 Action packets and handoffs

`src/services/superToolActionPackets.ts` creates structured action packets, generation records, ContentBuild tool input/output records, workflow chains and handoff packets. It stores Brain command actions in localStorage. `src/services/brainHandoffInbox.ts` stores handoffs in localStorage with a 500-item cap. These are real orchestration/handoff footholds, but their local persistence and review/approval states must be visible; they are not equivalent to durable server execution receipts.

## 18. Prompt Library and registry distinction

`buildCreatorBrainPromptCards()` currently returns 19 hard-coded creator-facing prompt cards in `src/services/aiBrainCommandInterface.ts`. `BrainPromptLibrary.tsx` receives these cards as props and supports filtering, categories, selection and edit-first callbacks. It is a prompt launcher, not a full prompt source editor or version-management UI.

Other distinct prompt systems:
- `BrainPromptGovernance.ts` — 11 prompt-family governance definitions.
- `BrainTaskProfileRegistry.ts` — 14 task profiles and task-specific instruction fragments.
- `src/services/ai/promptRegistry.ts` — in-memory versioned prompt map; current code search found `registerPrompt` usage in its tests only, with no production registration/caller identified.
- `docs/specifications/prompt-registry.json` — inventory metadata, not a runtime prompt store.
- `src/features/video-director/promptCompiler.ts` — separate schema-validated semantic video-director plan compiler.
- `src/services/oracle/prompts.ts` — Oracle-specific prompt templates.
- Legacy prompt constants and Gemini exports in the older prompt/generation modules.

The Prompt Studio must expose these as separate source types and identify actual production callsites before describing any prompt as active.

## 19. Settings and persistence gap

The current Brain Controls page exposes 12 creator policy fields and six engine controls (18 total). It reads and writes `BrainUserControls` and `BrainEngineControls` through their existing browser storage mechanisms and requires explicit Save for changes.

A server-side `server/brain-settings-store.mjs` exists with three record kinds (`brain-controls`, `style-profile`, `working-context`), revision checks, tombstones and concurrency protection. Its own source comment says it is **not yet routed**. Do not imply that the current Brain Controls page is using this durable server store.

This gives the Settings workbench a concrete migration/parity task: show the actual active persistence owner and distinguish local draft/settings state from server-persisted state.

## 20. Orphaned and unreachable Brain modules

The current source inventory and `docs/05_unreachable_module_decisions.csv` identify candidates requiring explicit disposition. The CSV is an earlier static reachability audit and must be refreshed against the exact current SHA before any deletion. Its Brain-specific entries include:
- `BrainAnalyticsEvidence.ts` — no importers; previously designated as an analytics evidence integration point.
- `BrainAnswerQuality.ts` — test-only golden-answer harness.
- `BrainAttributionChain.ts` — test-only; candidate for outcome lineage.
- `BrainAudienceBridge.ts` — test-only; likely superseded by `EvidenceIntelligenceResolver`.
- `BrainCheckpointPolicy.ts` — no importers; overlaps algorithm monitoring schedule.
- Duplicate `BrainHandoffInbox.ts` — distinct from the live `src/services/brainHandoffInbox.ts`.
- `BrainHealthSnapshot.ts` and `BrainHealthPanel.tsx` — currently no production caller found; existing task plan says wiring/certification remains open.
- `BrainRecommendationDecisionLedger.ts` — test-only; candidate for decision/outcome learning integration.
- `BrainStatisticsBridge.ts` — test-only; candidate for retirement if parity with deterministic analytics resolver is confirmed.
- `BrainWorkflowRecipes.ts` — no importers; overlaps other workflow recipe/recommendation owners.

Do not automatically expose or delete these. The Capability Radar should display the evidence for each classification and the chosen disposition.

## 21. Trace durability verification

`BrainTrace.ts` defaults to its browser-local sink, with a 200-record retention cap. Repository code search found `setBrainTraceSink` only in tests; no production installation of a server-backed sink was found. `listBrainTraces` is consumed by `BrainRuntimeSnapshot`, so the runtime panel can show available local trace data, but cross-session/server durability is not established.

The trace inspector should therefore display its actual storage source and retention limits and should not claim a durable audit history.

## 22. Branch-donor reconciliation snapshot

Comparisons were made against the current default head without merging donor branches:
- `codex/brain-context-gate-and-evidence-explorer-2026-11-14`: 73 commits ahead and 2,884 behind; divergent. Contains historical reconciliation docs and Brain source/test edits. Selective inspection only.
- `audit/ai-brain-consolidation-2026-11-15`: 99 ahead and 2,884 behind; divergent. Contains detailed historical inventories and PR dispositions, but targets an older `master/consolidated-feature-integration` baseline.
- `codex/ai-brain-workspace-phase3c`: 27 ahead and 5,007 behind; divergent; small composer/prompt/capability UI changes and contracts.
- `codex/ai-brain-prompt-library-ux-2026-10-24`: 1 ahead and 5,283 behind; only a test change in the compare result.
- `codex/brain-f06-f07-accessible-capability-launcher-v2` and `codex/ai-brain-studio-workspace-rebuild`: behind current default with no unique commits in the compare result.

No donor branch is safe to merge wholesale. Historical docs are reference material only; harvest exact behavior and tests after current-source comparison.

## 23. Current default-branch test baseline — Brain-specific failures

GitHub Actions run [51357554846](https://github.com/ViewtubeConor/Viewtube/actions/runs/51357554846), run 1625, completed with failure at the audited default SHA. In addition to the repository-wide failures listed in section 15, the full-suite log reports Brain-related failures including:

- `aiBrainCommandInterface.test.ts`: 1 failed test.
- `brainOrchestrator.test.ts`: 1 failed test (generic model answer repair/fallback).
- `AIBrainCommandInterface.test.tsx`: 16 failed tests.
- `BrainTurnEvidenceRibbon.test.tsx`: 2 failed tests; another duplicate suite has 6 failures.
- `creatorProfileSync.test.ts`: 11 failed tests.
- `CreatorAnswerEvidence.scope.test.ts`: 4 failed tests.
- `CreatorAnswerEvidenceEligibility.test.ts`: 4 failed tests.
- `EvidenceProducer.test.ts`: 8 failed tests.
- `BrainComposerDock.test.tsx`: 1 failed test.
- `BrainChatPrimitives.test.tsx`: 1 failed test.
- `BrainSettingsControls.test.tsx`: 1 failed test.
- `BrainWorkspaceNavigation.test.tsx`: 1 failed test.

The same run did pass the Brain quality-loop gate and `PromptEvidenceIntegrity.test.ts`, among other jobs. This is not a contradiction: those are narrower scopes. The full-suite failures must be triaged by root cause (real behavior regression, stale assertion, test-environment API gap or unrelated dependency) before rebuilding the affected surfaces. Do not label all of them as product defects without inspecting the individual assertion and runtime behavior.



## 24. Capability route repair disposition and merged CI result

PR #287, `fix(brain): restore capability detail route loading`, was merged by the repository owner on 2026-12-23 at merge commit `4387baf153be5ff31424c908b0154957b7e80093`. It includes the canonical `CAPABILITIES[].files.page` resolver and a regression test covering all 25 registered slugs plus an unknown-slug error. The route repair is therefore present on the configured default branch; no capability lifecycle or feature flag was promoted by the change.

At the merged commit, observed checks:
- Passed: production build, Brain quality loop, Gemini governance, calendar contracts, local smoke.
- Failed: focused contracts, static quality and source governance due Studio Controls reconstruction-library assertions (including missing Binary Controls labels, outdated implementation-count expectations and stale component-library assertions). These failures are outside the route-loader files.
- Failed: conversation-handoff contract because the registry-generated resource directory was stale at that commit. The audit branch subsequently registered the new documents and regenerated the directory, but that follow-up is not part of the merged route repair.
- Full suite was still running at the last captured status; no pass is claimed.

The merged build passing proves the production bundle compiles with the route resolver. It does not replace a focused browser navigation check for all 25 detail pages. The new route regression test remains the executable contract; confirm its inclusion and result in the full-suite run before declaring the route work fully certified.

The audit, route checklist, reconstruction blueprint, documentation registry update and regenerated resource directory are being carried in a separate documentation-only follow-up. That follow-up must not reintroduce the already-merged route code or test.


## 25. First Development Toolbox implementation and post-merge repair

PR #290, the first Development Toolbox overview implementation, was merged by the repository owner on 2026-12-23 at merge commit `72d0561c623a98136f8bfb372fe500aab4280c25`. The initial slice mounted a developer-facing overview in the existing Development page and added Supreme/Standard Studio intermodules, capability/tool inventory search, prompt-family inventory, evidence owner coverage and epistemic states, active-channel trace inspection, model catalogue, read-only settings snapshot and a map of existing creator chat components. It did not create a second chat runtime or enable tool execution, prompt editing or settings mutation.

The merge-time CI run subsequently reported:
- **Production build failed** because the view contained a duplicate `filterBrainToolInventory` export and a stale `TOOL_INVENTORY` identifier.
- **Typecheck failed** for that duplicate plus unrelated existing errors in Vault, Studio Controls, Brain and other service modules.
- **Focused contracts failed** with 38 existing Studio Controls test failures; do not attribute those to the Brain Toolbox without a test-specific failure.
- Brain quality-loop, Gemini governance, calendar contracts and conversation-handoff contracts passed.
- Full suite and static-quality jobs were still running at the last captured status; no overall pass is claimed.

Follow-up PR #293, `fix(brain): remove duplicate tool inventory filter export`, carries the corrected component/test onto a branch based on the merged default head. It removes the duplicate filter declaration and duplicate filtered-list state while preserving the source-backed capability/tool/chat/evidence/trace/model/settings projections. Its CI is queued; the fix is not certified until production build and focused Brain tests pass.

Do not merge additional feature work on top of the broken merge state until PR #293's build result is known. Keep unrelated Studio Controls and Vault failures separately tracked.
