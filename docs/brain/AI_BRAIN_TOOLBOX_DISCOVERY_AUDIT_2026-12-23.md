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
| `src/services/brain` | 168 | 138 | 30 |
| `src/components/brain` | 68 | 43 | 25 |

These are directory entry counts at the audit baseline, not a claim that every file is reachable or operational. Nested runtime and Oracle directories are additional, separately inventoried surfaces.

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
