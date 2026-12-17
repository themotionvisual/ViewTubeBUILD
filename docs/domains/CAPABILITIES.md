# ViewTube Capabilities, Features & Functions Domain

**Production Date:** 2026-12-16  
**Last Edited:** 2026-12-16  
**Class:** DOMAIN_AUTHORITY  
**Status:** ACTIVE — Priority 25 capability completion plan; current-head static reconciliation started; runtime/release verification pending  
**Concern:** completion of 25 user-facing capabilities by connecting existing product surfaces to canonical implementation owners  
**Owner:** Capabilities Domain  
**Registry ID:** DOC-DOMAIN-CAPABILITIES  
**Parent product inventory:** `docs/domains/FEATURES.md`  
**Related authorities:** `docs/domains/FEATURES_RECONCILIATION.md`; `docs/domains/FEATURES_IMPLEMENTATION_PLAN.md`; `docs/product/VIEWTUBE_HIDDEN_CAPABILITIES_RESOURCE_AND_ROADMAP.md`; `docs/governance/TASK_AUTHORITY.md`; `docs/governance/VERIFICATION.md`; `docs/governance/TASK_INDEX_OPERATING_GUIDE.md`

**Audit baseline:** repository `ViewtubeConor/Viewtube`; branch `fix/studio-controls-regression-recovery-2026-10-31`; inspected head `4a28b3118a4f88da354569bda53ee88ead71cfab` on 2026-12-16. The earlier Priority 25 audit was anchored to `24b4a80d1907aaa95c551168c06542d0f7644c5b`. Its classifications are historical evidence, not current-head verification. This document distinguishes direct current-head source inspection from inherited findings and runtime claims.

## 1. Purpose

The Capabilities Domain coordinates completion of the 25 user-facing capabilities in the existing Priority 25 roadmap.

**The objective is not to build 25 new systems.** The objective is to make 25 creator-facing capabilities work end to end by connecting their pages, controls, and workflows to the canonical systems that already own the behavior, data, persistence, authorization, and external effects.

A capability is complete only when a creator can reach the supported behavior, the UI is connected to its real owner, state and provenance remain canonical, unsupported or unavailable behavior is represented truthfully, and the required verification evidence exists.

This document is a planning, reconciliation, and sequencing authority. It is not a runtime, a second registry, a task tracker, a persistence layer, or a replacement for any existing domain owner.

## 2. Authority and ownership boundaries

The following boundaries are normative:

| Concern | Sole/canonical authority | Capabilities Domain responsibility |
|---|---|---|
| Product feature inventory | `docs/domains/FEATURES.md` | Link Priority 25 capabilities to the relevant existing feature families; do not recreate the 49-feature inventory |
| Priority 25 runtime definitions and flags | `src/features/capabilities/registry.ts`, `src/flags/featureFlags.ts` | Reconcile the existing runtime entries against user-facing outcomes; do not create another runtime registry or silently change flag policy |
| Page/route discovery | Existing `src/app/pageRegistry.ts`, route registry, and domain-owned registries | Identify missing reachability and propose changes to the canonical owner |
| Brain capabilities and reasoning | Brain domain, BrainRuntime, `BrainCapabilityRegistry`, context/evidence owners | Connect user surfaces to existing Brain contracts; do not create another prompt, evidence, memory, or reasoning store |
| Analytics truth and acquisition | Analytics-canon and VT-SYNC owners | Connect supported queries, imports, comparisons, and visuals to canonical metric/data contracts |
| Projects and content identity | Projects / ContentBuild owners | Reuse the canonical project and content-build identities and lifecycle |
| Asset generation and variants | Asset Engine and canonical provider/generation owners | Expose supported generation and asset workflows without creating a parallel job or asset system |
| Durable creator assets and files | Vault domain and Vault implementation | Reuse canonical asset IDs, metadata, storage, lineage, and permissions |
| YouTube account, APIs, and publication | Account/auth and YouTube API/Publishing owners | Expose only supported operations with current authorization and truthful remote-state feedback |
| Studio controls | Studio Controls domain and `src/studio-ui` production exports | Reuse canonical controls and their tested behavior; do not build lookalike primitives |
| Task identity, lifecycle, and DONE | `docs/governance/TASK_AUTHORITY.md` and canonical Task Index | Link existing task IDs and submit proposals; never mint or mutate a competing task lifecycle |
| Verification and evidence | `docs/governance/VERIFICATION.md` and Task Authority evidence rules | Define capability-specific proof requirements and link receipts; do not declare runtime success from static inspection |

### Non-negotiable rules

1. **One capability, existing owner(s).** A capability may cross domains, but each data store, API, external side effect, and canonical contract retains its existing owner.
2. **Extend before creating.** Inspect current implementation, callers, routes, stores, permissions, tests, and owner documentation before proposing code.
3. **Page is not system.** A capability page is a user-facing projection and workflow entry point. It must call the owning system rather than reproduce its logic.
4. **Registry is not authority duplication.** The Priority 25 `registry.ts` is the existing runtime definition set. Do not create a second universal capability database or use this document as runtime configuration.
5. **No fixture masquerading as live data.** Fixtures may be used only in explicit test/demo contexts. Production surfaces must show truthful empty, unavailable, stale, unauthorized, unsupported, loading, and error states.
6. **Preserve identity and provenance.** Carry canonical channel, project, ContentBuild, video, asset, evidence, job, and publication IDs through handoffs.
7. **Writes require authorization.** External or destructive writes require the canonical server-side permission checks and explicit user action. Review/preview is the default handoff mode.
8. **Draft is not saved; saved is not published.** Display and persist each state distinctly.
9. **No automatic side-effect replay.** Retry may rerun safe generation/read operations; it must not silently replay publication, upload, dispatch, or other external writes.
10. **Documentation is not proof.** A route, component, export, flag, unit test, commit, or merged PR does not by itself establish an end-to-end user-ready capability.

## 3. Relationship to the Priority 25 runtime registry

The current runtime registry is `src/features/capabilities/registry.ts`; flags are defined in `src/flags/featureFlags.ts`. They enumerate the same 25 roadmap candidates. This domain documents completion intent, ownership, dependencies, sequence, and evidence requirements. It does not replace either file.

The current feature-flag source declares all 25 flags and places only `channel-intelligence-engine` and `evidence-connected-brain` in `IMPLEMENTED_PREVIEW`, making those two default-on previews unless locally overridden. That flag state is not a claim of production readiness.

Direct inspection of `src/features/capabilities/shared/capabilityAdapter.ts` at the audit head shows an initially empty in-memory adapter registry. The module exports `setCapabilityAdapter`, `loadChannelIntelligence`, and `runBrainTurn`; repository code search found the registration definition and the two API consumers, but no production registration caller. The two preview pages therefore require an explicit current-head caller/endpoint trace before they can be described as connected to canonical live sources. The API surfaces are designed to report a clear unwired-source error rather than fabricate data. Recheck this finding before implementation because the code may move independently of this document.

The registry comment explicitly says it is rollout glue, not a universal capability database. Preserve that boundary. Any future change to route or capability discovery must be made in the canonical route/domain registry owner and reviewed against the product architecture.

## 4. Capability inventory and canonical ownership map

The 25 names and IDs below preserve the existing Priority 25 registry numbering. The owner column identifies the existing owner to inspect and extend; it does not assert that every integration has already been verified.

| # | Runtime ID / user-facing capability | Canonical owner(s) to extend | Completion outcome |
|---:|---|---|---|
| 1 | `channel-intelligence-engine` — Channel Intelligence Engine | BrainRuntime, BrainContextBroker, analytics-canon / VT-SYNC as applicable | Show channel patterns, video/audience context, and recommendations from real scoped evidence with freshness, coverage, and limitations |
| 2 | `evidence-connected-brain` — Evidence-Connected AI Brain | BrainRuntime, evidence records/provenance, prompt/evidence integrity | Make answers inspectably traceable to the exact evidence supplied to the turn; preserve canonical IDs and disclose limits |
| 3 | `channel-context-intake` — Channel Context Intake | CreatorContextResolver, Channel Profile, Onboarding, Brain settings | Collect and edit creator context once, persist through the canonical profile owner, and reuse it consistently |
| 4 | `prompt-library-handoff` — AI Prompt Library and Chat Handoff | Prompt System Authority / prompt registry, BrainRuntime | Search, preview, edit, and hand off canonical prompts to Brain without a duplicate prompt store or manual copy/paste |
| 5 | `ai-video-editor` — AI Video Editor | Editor, Remotion, BrainRuntime, typed edit/preview contracts | Expose only implemented editing operations with preview, explicit apply, undo/recovery, and truthful job/result state |
| 6 | `shorts-vertical-modes` — Shorts / Vertical Video Modes | Projects / ContentBuild, Asset Engine, Editor and generation owners | Make implemented short-form modes reachable and preserve format/aspect/asset identity across the workflow |
| 7 | `veo-video-generation` — Veo Video Generation Integration | Canonical media-provider gateway, Asset Engine, Vault | Expose only configured provider operations; track real jobs, results, errors, and versioned output assets |
| 8 | `metadata-refinement` — Metadata Generation and Refinement | Metadata/SEO owners, Video Manager, YouTube write gateway | Generate and compare alternatives; keep draft, selected, saved, and remotely published metadata distinct |
| 9 | `thumbnail-upload-reuse` — Thumbnail Upload and Reuse | Vault, Asset Engine, thumbnail/media upload owner, YouTube gateway | Reuse canonical asset identity and upload paths; show actual upload and remote-thumbnail state |
| 10 | `ranked-tag-analysis` — Ranked Tag Generation and Analysis | Existing tag/SEO services and active-video state owner | Generate/rank/compare suggestions and distinguish suggested tags from saved or published tags |
| 11 | `transcript-language-tools` — Transcript and Language Tools | Transcript services/providers, Vault where persisted, Brain evidence contracts | Retrieve and process supported transcripts/languages with source, availability, and missing-reason states |
| 12 | `caption-subtitle-management` — Caption and Subtitle Management | YouTube caption API owner, Editor/timing utilities, auth/scope owner | Expose only supported caption reads/writes; enforce permissions and report unsupported operations accurately |
| 13 | `kpi-time-window-controls` — KPI and Time-Window Controls | Analytics-canon, VT-SYNC, analytics visual/table consumers | Keep metric definitions, selected KPI, cohort, window, freshness, and comparability consistent across views |
| 14 | `csv-document-analytics` — CSV / Document Analytics | Import services, VT-SYNC, analytics-canon, Brain evidence ingestion | Validate schema, source, scope, and provenance before exposing imported data alongside canonical analytics |
| 15 | `cross-video-comparison` — Cross-Video Performance Comparison | Analytics-canon, video cohort/selection, project/channel context | Compare selected videos using compatible metrics/windows and preserve cohort and filter state |
| 16 | `evidence-quality-validation` — Evidence Quality and Source Validation | Brain evidence quality/provenance owners and Brain UI | Show actual source, freshness, missingness, scope, and evidence limits beside answers and findings |
| 17 | `opportunity-discovery` — Content Opportunity Discovery | Brain intelligence, analytics evidence, canonical opportunity/findings owners | Make supported findings actionable while distinguishing evidence-backed conclusions from hypotheses |
| 18 | `channel-information-management` — Manage Channel Information | Settings, Account/Auth, Channel Profile, CreatorContextResolver | Consolidate existing channel identity/profile/source settings; do not create another settings or profile surface without need |
| 19 | `public-channel-resolution` — Public Channel Resolution Without Login | Public handle resolution, public-data adapter, Settings entry point | Resolve public channels where supported without login; distinguish live public data, fixture/demo data, and degraded/unavailable paths |
| 20 | `project-state-resume` — Project / Package State Persistence and Resume | Projects, ContentBuild, Asset Engine, Publishing Package | Reopen and resume from canonical saved project/build/package state without a second persistence store |
| 21 | `cross-tool-handoffs` — Cross-Tool Workflow Handoffs | Domain-owned typed handoff contracts; Project/ContentBuild/Asset Engine/Vault | Transfer canonical outputs and provenance between supported tools; default to review/preview before side effects |
| 22 | `subscriber-api-dispatch` — Subscriber / API Dispatch Functions | Server API handlers, Account/Auth, YouTube scopes, explicit action contracts | Expose only identified supported dispatch actions with server authorization, explicit consent, and real result feedback |
| 23 | `hidden-tools-pages` — Hidden Tools, Widgets, and Pages | Canonical route/page registry and each tool's domain owner | Make verified existing production surfaces discoverable; do not infer functionality from an export alone |
| 24 | `advanced-studio-controls` — Advanced Studio Control Modes | Studio Controls domain, `src/studio-ui` primitives/exports/tokens | Reach supported controls through canonical production exports with tested keyboard, focus, responsive, and interaction behavior |
| 25 | `feature-discovery-registry` — Unified Feature Discovery and Action Registry | Existing page registry, BrainCapabilityRegistry, toolbox/subtoolbox and help registries | Improve discoverability by composing canonical domain registries; do not create a parallel universal registry |

## 5. Current-head audit record and confidence

### 5.1 Audit provenance

The earlier audit at `24b4a80d1907aaa95c551168c06542d0f7644c5b` reported that most capability pages were throw-only scaffolds, that the first two default-on previews lacked registered adapters, that existing implementation owners were distributed across other domains, and that #7 and #22 lacked the expected implementation paths. Those are useful audit leads, not facts to copy forward without rechecking.

This document was prepared against head `4a28b3118a4f88da354569bda53ee88ead71cfab`. The following current-head facts were directly inspected:

- The runtime registry still defines 25 numbered capability entries, #1–#25.
- The feature-flag module defines the same 25 IDs.
- Only #1 and #2 are included in `IMPLEMENTED_PREVIEW`; all others are default-off absent an explicit local override.
- The adapter module has an empty module-local registry and exposes the registration/load/run functions.
- Search of current indexed source found the adapter definition and the #1/#2 API consumers, but no registration caller. This is a source-search result, not runtime proof.
- The #7 Veo API file is explicitly documented as typed stubs that throw rather than return fixture data. The current source search did not find a production provider caller for this capability.
- The current source search for `subscriber-api-dispatch` under `src/server/api` returned no results. This is not an exhaustive search of every server route or possible dispatch owner.

The following were **not** re-certified in this documentation pass: every one of the 25 page implementations, every production caller, all feature-specific tests, complete typecheck/build, browser behavior, authenticated API behavior, deployment state, or external YouTube/provider behavior. No runtime or test pass is claimed.

### 5.2 Required re-audit before implementation

For each capability, record at the exact target head:

1. Capability number and runtime ID.
2. Current page/route and actual navigation or contextual entry point.
3. Existing implementation files, exports, and canonical owner.
4. Active production caller chain from the user action to the owner.
5. Canonical state, persistence, identity, and provenance contracts.
6. Authorization, scopes, quota, provider configuration, and external side effects.
7. Focused unit/contract/integration tests and known failures.
8. Browser/runtime/responsive verification evidence.
9. Remaining gap classification: wiring, reachability, UI projection, state correctness, missing owner implementation, security/permission, bug, or verification-only.
10. Existing Task Index IDs and any accepted Task Authority relationships.

Use the Task Authority maturity axes independently: architecture, backend, frontend, integration, tests, runtime, responsive, documentation, and release. Each axis uses `NONE`, `PLANNED`, `PARTIAL`, `IMPLEMENTED`, `VERIFIED`, or `NOT_APPLICABLE`. Do not collapse these into a completion percentage.

## 6. Implementation sequence

The sequence below is a **provisional dependency/readiness order**, not a declaration that the numbered items are complete or that their Task Index statuses should change. Wave 0 is mandatory. After that audit, pull forward any capability with a proven existing owner, active caller, small integration gap, and testable user outcome. Reorder only with evidence and record the reason.

### Wave 0 — Reconcile the current head and establish the evidence baseline

**Scope:** all 25 capabilities.

- Re-run the 24b4a80 audit questions against the exact implementation branch head.
- Inspect every page/API/store and its production callers; distinguish throw-only stubs, real local logic, adapter contracts, and connected canonical services.
- Verify feature-flag defaults and any local override behavior. Do not treat a flag as a release gate or readiness certificate.
- Build a per-capability source/caller/owner/test/evidence matrix.
- Search Task Index and Task Authority for existing work identities. Link existing IDs; propose only genuinely missing work.
- Record static, test, build, browser, authenticated-runtime, and external verification separately.
- Identify production behavior and contracts that must be preserved.

**Exit:** all 25 have a current-head owner map, caller chain, gap classification, independent maturity axes, existing task links, dependencies, and verification plan. No lifecycle mutation is implied.

### Wave 1 — Connect the Brain and creator-context vertical slice

**Initial candidates:** #1 Channel Intelligence Engine; #2 Evidence-Connected AI Brain; #3 Channel Context Intake; #16 Evidence Quality and Source Validation; #4 Prompt Library and Chat Handoff.

- Resolve the #1/#2 adapter registration or endpoint contract through BrainRuntime and canonical evidence/context services. Prefer direct typed service integration where that is the established architecture; do not introduce a new backend solely to satisfy the scaffold.
- Preserve exact evidence pack identity, source references, freshness, missingness, and unsupported-number limitations.
- Connect #3 to CreatorContextResolver and the existing profile/onboarding persistence owner.
- Connect #16 to actual evidence quality reports and their canonical producer.
- Connect #4 to the Prompt System Authority and Brain handoff contract.
- Keep unavailable-source states explicit; never substitute fixtures.

**Exit:** a creator can complete a real context → Brain request → inspectable evidence path, with canonical IDs and truthful limitations; focused tests cover missing sources, stale/empty context, evidence mismatch, cancellation, and retry without side effects.

### Wave 2 — Expose existing creator tools and channel operations

**Initial candidates:** #18 Manage Channel Information; #19 Public Channel Resolution; #10 Ranked Tag Analysis; #8 Metadata Refinement; #9 Thumbnail Upload and Reuse; #11 Transcript and Language Tools; #12 Caption and Subtitle Management.

- Reuse existing Settings, public handle, tag/SEO, metadata, thumbnail/upload, transcript, and caption owners.
- Verify active-video/channel context changes cannot leave stale results attached to a new entity.
- Keep suggestions, drafts, saved values, uploaded assets, and remote YouTube state distinct.
- Gate writes behind server-side authorization and explicit creator action; unsupported YouTube operations become clear handoffs.

**Exit:** each surfaced workflow has a verified caller, canonical owner, correct identity, accurate empty/error/permission states, and tests for its actual supported operations.

### Wave 3 — Complete analytics and evidence-backed comparison

**Initial candidates:** #13 KPI and Time-Window Controls; #14 CSV / Document Analytics; #15 Cross-Video Performance Comparison; #17 Content Opportunity Discovery.

- Route every metric through analytics-canon; use VT-SYNC/import owners for acquisition and provenance.
- Preserve report family, source, units, scope, cohort, video identity, selected window, freshness, and comparability.
- Reject or visibly isolate incompatible imported data; never turn missing/unsupported data into zero.
- Keep deterministic findings separate from hypotheses and preserve the evidence records behind recommendations.

**Exit:** supported datasets reconcile reproducibly, comparisons use compatible metrics/windows, source/freshness diagnostics remain visible, and findings are traceable to canonical evidence.

### Wave 4 — Restore durable project and cross-tool continuity

**Initial candidates:** #20 Project / Package State Persistence and Resume; #21 Cross-Tool Workflow Handoffs; #6 Shorts / Vertical Video Modes.

- Preserve the canonical lifecycle: Project → one ContentBuild → canonical Video Package → Asset Engine assets/variants → Publishing Package → YouTube binding → analytics/history.
- Ensure all handoffs preserve project/build/asset IDs, origin IDs, versions, and receipts.
- Verify save/reopen/recovery and empty/no-project states against the canonical persistence owner.
- Make short-form modes reachable only where real generation/editing behavior exists; preserve format and aspect metadata through production.

**Exit:** creators can resume canonical work and move approved outputs between supported tools without identity loss, duplicated stores, or automatic external side effects.

### Wave 5 — Provider and privileged operations (gated)

**Candidates:** #7 Veo Video Generation Integration; #22 Subscriber / API Dispatch Functions; #5 AI Video Editor.

- #7 remains gated until the canonical provider gateway, authorization/configuration, job lifecycle, result asset identity, provenance, failure handling, and tests are established.
- #22 remains gated until each proposed action is enumerated, its server handler and owner are identified, authorization/scopes and side effects are reviewed, and explicit user confirmation is enforced where consequential.
- #5 remains gated to operations with an existing typed editing contract, preview, safe apply/undo, and recovery behavior.
- Do not create generic dispatch endpoints or direct UI-to-provider calls to make these pages appear functional.

**Exit:** each exposed operation has a canonical backend owner, least-privilege authorization, explicit action semantics, observable job/result state, and tested failure/recovery behavior.

### Wave 6 — Reachability and design-system convergence

**Candidates:** #23 Hidden Tools, Widgets, and Pages; #24 Advanced Studio Control Modes; #25 Unified Feature Discovery and Action Registry.

- Build a route/import/consumer inventory and verify the user journey for each candidate surface before adding navigation.
- Use the canonical route registry, BrainCapabilityRegistry, toolbox/subtoolbox registries, and help/user-guide owners.
- For #24, consume production `src/studio-ui` exports and Studio Controls rules; the CPL is a reference/catalog, not a substitute implementation.
- Treat #25 as a navigation/search/contextual-action composition over existing registries, not a new universal database.

**Exit:** every surfaced item is a verified production capability with one canonical owner and a working route/action; no duplicate discovery registry or lookalike control implementation is introduced.

## 7. Standard capability completion record

Maintain a concise record for each of the 25 capabilities with:

- Runtime number and ID (from the existing registry).
- User outcome and explicit in/out of scope.
- Canonical owner(s) and owner documentation.
- Page/route and active production caller.
- Source files, exported contracts, API endpoints, and persistence owner.
- Canonical identities and provenance carried through the flow.
- Permission/scope/provider requirements and external side effects.
- Existing Task Index IDs and related PR/branch lineage.
- Maturity by the Task Authority axes.
- Gap classification and dependency list.
- Observable acceptance criteria.
- Focused test/build/runtime/responsive/security evidence and verification date.
- Known limitations, unsupported states, and release classification.

Do not duplicate this entire record in the runtime registry. Keep this authority focused on completion planning and cross-owner coordination; detailed source evidence belongs in the reconciliation record or owning domain docs.

## 8. Acceptance and verification gates

A capability can be called **implemented** only when its required UI and canonical owner integration exist and focused tests pass. It can be called **verified** only when the relevant user workflow has passed the required runtime, responsive, permission, persistence, and failure-path checks. It can be called **release-ready** only after its release-specific operational, privacy/security, documentation, support, and deployment gates pass.

Minimum evidence by capability class:

| Capability class | Required proof |
|---|---|
| Read-only Brain/analytics | Correct scoped source, canonical identity, provenance/freshness/missingness, empty/error behavior, focused tests, browser workflow |
| Creator profile/project writes | Authenticated persistence, validation, reload/reopen, conflict/error handling, explicit user intent |
| YouTube/API writes | Server-side authorization/scope checks, explicit action, real remote response/state, quota/error/retry behavior, authenticated runtime proof |
| Provider generation | Configured provider path, real job ID/status, result asset identity/lineage, failure/cancellation/retry behavior, cost/permission constraints |
| Cross-tool handoff | Canonical source/destination IDs, provenance, version compatibility, review boundary, no duplicate side effects |
| Route/discovery surface | Reachable route/action, correct canonical owner, loading/empty/error/permission states, keyboard/mobile behavior |
| Studio control | Production export, visual/interaction parity, keyboard/focus/accessibility/responsive tests, owning Studio verification receipt |

Follow `docs/governance/VERIFICATION.md` for the repository's verification profiles and evidence rules. Evidence must be tied to the exact commit/branch under review. A static inspection cannot be described as a runtime test; a unit test cannot certify an authenticated YouTube operation; a PR merge cannot by itself mark a capability DONE.

## 9. Task Index and lifecycle protocol

- `docs/governance/TASK_AUTHORITY.md` remains the sole authority for canonical task identity, lifecycle, acceptance, evidence, and DONE.
- `docs/recovery/task-index/ViewTube-Task-Index.html` remains the canonical shared Task Index workspace/projection under the current governance model.
- `docs/governance/TASK_INDEX_OPERATING_GUIDE.md` governs operating and linking the domain from the Task Index.
- Search existing tasks before proposing any new identity. Preserve existing `vt-*` IDs and lineage.
- A capability is not a task. One capability may be completed by multiple existing tasks; one task may support multiple capabilities.
- This document may link task IDs and describe gaps, but it must not independently set task lifecycle, status, priority, or DONE.
- Submit new task candidates or lifecycle changes through the Task Authority proposal/receipt process. Do not modify Task Index lifecycle projections without the required accepted receipt.

## 10. Maintenance and change control

Update this domain when a capability's canonical owner, scope, dependency, implementation sequence, or acceptance boundary materially changes. Update the corresponding owner document and runtime registry only through their normal ownership/review processes.

Every audit refresh must record exact branch and commit SHA, inspection date, files/callers/tests examined, verification commands and results, unverified areas, and reviewer. Reclassify inherited audit findings when evidence changes; do not preserve stale classifications for continuity.

**Current state:** domain authority draft prepared against the exact head recorded above. The Priority 25 inventory and initial sequence are established; exhaustive per-capability reconciliation, full test/build execution, authenticated browser verification, and release certification remain open.
