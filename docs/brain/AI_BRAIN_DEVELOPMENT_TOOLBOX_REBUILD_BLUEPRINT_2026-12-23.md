# AI Brain Development Toolbox — Frontend Reconstruction Blueprint

**Status:** Implementation blueprint; first overview shell merged in PR #290; post-merge build repair is in PR #293; remaining workbenches are pending  
**Date:** 2026-12-23  
**Target surface:** /development  
**Creator workspace:** /ai-brain  
**Owner:** Brain / Development Toolbox  
**Authority:** docs/domains/BRAIN.md remains the Brain runtime authority. This document governs the proposed developer-facing frontend reconstruction only.

## 1. Objective

Rebuild the Brain's developer-facing frontend as a complete, discoverable control environment that exposes the real capabilities, tools, prompts, evidence flows, runtime behavior, settings and diagnostics already present in the repository.

The toolbox must distinguish implemented and operational; implemented but disconnected; registered but not implemented; prototype or deterministic simulation; hidden or not navigable; blocked by permissions, missing context or missing evidence; stale, orphaned, superseded or deprecated; and unknown because there is insufficient evidence.

It must never convert a code symbol, registry entry or roadmap item into a claim that a feature works.

## 2. Non-negotiable architecture boundaries

1. **One Brain runtime.** Reuse BrainRuntime, BrainOrchestrator, BrainModelGateway, BrainContextBroker, CreatorContextResolver and canonical adapters.
2. **One creator conversation system.** The existing /ai-brain workspace remains the creator-facing assistant and conversation owner. A developer chat/turn harness may inspect and invoke the same runtime through an explicitly labelled test path; it must not create a competing reasoning runtime or silently mix test turns into creator history.
3. **No duplicate registries.** Project read-only projections from existing capability, Super Tool, Oracle, YouTube API, prompt, task-profile, model and page registries. Preserve their distinct semantics.
4. **No duplicate evidence store.** Use canonical evidence records, producers, receipts, readiness gates and source-status contracts. The UI is a viewer/reviewer, not a second evidence authority.
5. **No duplicate prompt store.** Treat prompt cards, prompt families, task profiles, Oracle templates, legacy prompt constants and compiler schemas as different source types. Do not imply they are editable from one common source until a governed write path exists.
6. **No false durability.** Show the actual persistence adapter and retention scope. Browser-local data must never be labelled server-persisted.
7. **No implicit side effects.** Tool execution, external actions, learning promotion, publishing and settings changes require explicit permissions and visible confirmation/approval states.
8. **Epistemic distinctions survive the UI.** Preserve known, observed, calculated, user-provided, inferred, hypothesized, estimated and unknown values. Missing data is not numeric zero.
9. **Existing domain owners stay canonical.** Analytics, Projects, ContentBuild, Asset Engine, Vault, Publisher, YouTube binding, learning and evaluation remain owned by their existing systems.

## 3. Product surfaces and ownership

### 3.1 Creator Brain Workspace — /ai-brain

Purpose: help the creator ask questions, create assets, inspect personal context, review learning and manage creator-facing access.

Existing navigation contract: Chat, Profile, Learning and Access. The reconstruction may improve layout, composer, prompt handoff, evidence visibility, chat history, response controls, receipts and responsive behavior, but it must preserve the existing conversation/runtime owner and canonical Studio Controls system.

### 3.2 Brain Development Toolbox — /development

Purpose: inspect, configure, test and diagnose the system itself. This is an engineering/admin surface and a full-width extension of the existing Development page, not a new application shell or replacement for the creator workspace.

## 4. Information architecture

The top-level workbench groups should be full-width, collapsible Supreme intermodules. Each expanded group contains Standard inner collapsible sections. Avoid narrow two-column segmented grids and preserve consistent module geometry across desktop and mobile.

### A. Brain Overview
- Runtime state and selected channel scope.
- Model requested vs model served, provider, availability and identity confidence.
- Current task profile, intent and selected capabilities.
- Evidence readiness, source coverage, missing/stale/conflicting evidence.
- Latest trace, prompt versions, repairs, output receipt and unresolved provenance links.
- Learning/evaluation backlog and read-only Brain health projection.
- Explicit warnings for local-only data, unavailable sources and unverified values.

### B. Brain System Map
Interactive dependency map with drill-through:
- Creator UI → conversation controller → orchestrator → runtime/model gateway.
- Context broker and creator-context resolver.
- Task profile → capability selection → evidence requirements → prompt family/compiler.
- Evidence producers → typed evidence records → assessment/readiness → turn receipt.
- Tool/workflow handoffs → ContentBuild/Asset Engine → output receipt.
- Trace → outcomes → evaluation → reviewed learning candidate.

Each node links to source files, tests, owning docs, active callers, registry entries and current lifecycle state.

### C. Capability Radar
Separate views for:
- 14 runtime reasoning capabilities in BRAIN_CAPABILITY_REGISTRY.
- 25 roadmap capability scaffold entries and their flags/routes.
- Page-registry/navigation visibility and lifecycle.
- Runtime availability checks: channel data, project context, creator policy, evidence and research freshness.
- Unverified, partial, hidden, unreachable, orphaned and operational status with evidence.

The 25-item scaffold must not be represented as the canonical runtime registry. Its current two partial review previews and 23 unverified candidates must remain visibly distinct.

### D. Tool Library
Show distinct tool types in separate tabs/filters:

1. **Super Tools:** 16 registry definitions; 12 mounted destinations (11 internal destinations plus the supporting Creator Vault utility). Four editor-bound tools remain inside the canonical editor boundary.
2. **Oracle:** 7 agent profiles, 7 skill specifications and 7 tool contracts. Mark the current manual Oracle job path as deterministic simulation, not a live model/tool executor.
3. **YouTube API capabilities:** 9 Data API / Analytics API / Reporting API capability definitions, including scopes, endpoint family, account context, associated tools and fallback behavior.
4. **Handoffs/action packets:** show packet type, approval state, local/server persistence owner, workflow chain and receipt linkage.
5. **SubToolbox composition recipes:** 7 recipes and 84 component families, with ready/prototype/migrating states. These are UI composition contracts, not Brain-executable tools.

Every tool card must show source, owning registry, caller/mount status, permissions, required inputs, output contract, side effects, persistence, tests and known limitations.

### E. Prompt Studio
A source-aware inventory and preview/editor framework, not a false unified editor.

Inventory:
- 11 Brain prompt families and their context/forbidden-context/output validation contracts.
- 14 Brain task profiles.
- 12 creator-facing prompt cards generated by buildCreatorBrainPromptCards().
- 7 Oracle prompt templates.
- Legacy prompt constants and Gemini exports.
- Registered governed asset strategies and implementation-only counterparts.
- Prompt compiler/schema sources, including the Video Director compiler.
- Prompt run receipts with prompt family/version, model identity, evidence IDs, context revision and repair count.

Initial implementation should be read-only. Enable editing only for sources that have an explicit, validated, versioned write path and approval policy. Every preview must show source identity and whether it is active in production.

### F. Evidence Center
Use the existing evidence architecture and the 11-owner inventory (7 live producers, 4 deferred owners).

Views:
- Evidence source registry and producer coverage.
- Evidence intake/read-status and source freshness.
- Typed records with canonical IDs, source, timestamp, scope, limitations and provenance.
- Evidence pack supplied to a specific turn.
- Requested / returned / missing evidence.
- Readiness gates, coverage, confidence and blocked requirements.
- Conflicting, stale, mismatched-scope and unsupported claims.
- Evidence lineage across turn → output → trace → outcome.
- Existing nine UI coverage plans: Evidence Explorer, Universal Trace Inspector, Channel Knowledge Map, Communication Evidence Review, Creator Style Fingerprint, Learning Performance/Calibration, Universal Evidence Lineage, Evidence Conflict Explorer and Research Provenance.

The UI must not synthesize missing evidence, promote learning or silently change evidence classifications.

### G. Trace & Run Inspector
Use BrainTrace, BrainRuntimeSnapshot, prompt run receipts, action packets, workflow records and ToolReceipts.

Show trace identity, operation/workflow IDs, status, latency and failure reason; requested/served model and provider identity status; task profile, capabilities and prompt versions; context sections included/dropped and token estimate; requested/returned/missing evidence and typed records; unsupported/fabricated/derived claims; repair attempts and grades; output reference, ContentBuild, generation record and receipt chain; unresolved joins and attribution state.

Current trace sink is browser-local, capped at 200 records, and no production server-backed sink installation was found. Display this warning until a real server sink is installed and verified.

### H. Model & Provider Workbench
- Read canonical model registry and routing policy.
- Separate selectable models from candidate records.
- Display lifecycle, capabilities, credential/region/API-dependent availability and requested-vs-served identity.
- Clearly mark the 8 selectable model entries and the additional non-selectable candidate as unverified in the audited registry.
- Mark legacy-app pricing estimates as unverified; never use them as provider-verified pricing.
- Inspect provider-key status without exposing secret values.
- Inspect Gemini key settings and provider errors through redacted diagnostic summaries.
- No secret reveal, key copying or credential logging.

### I. Settings & Permissions
Mirror the actual current controls:
- 12 creator policy fields.
- 6 engine enable/disable switches.
- 3 numeric engine thresholds.

The current page saves channel-scoped settings to browser localStorage. Its Save/Cancel/reset-preview behavior and scope must remain explicit. The server settings store supports revisions/tombstones but its source currently states that it is not routed; do not claim the existing UI uses it.

Separate creator privacy/learning policy; data-access permissions; external action approval; engine toggles and thresholds; model/provider configuration; feature flags and capability rollout; developer-only diagnostics.

### J. Diagnostics & Governance
- Route registry vs AppRoutes vs navigation reconciliation.
- Capability lazy-module resolution.
- Source/test/caller reachability.
- Unreferenced/orphaned modules and disposition.
- Feature-flag coverage.
- Prompt caller/source reconciliation.
- Evidence producer readiness.
- API scope/permission coverage.
- Test suites and CI status.
- Generated resource directory freshness.
- Governance/task references and audit history.

Diagnostics must be evidence-backed. Static code search is a candidate signal, not conclusive runtime reachability.

## 5. Canonical data contracts and source map

| Domain | Canonical source(s) | Frontend rule |
|---|---|---|
| Runtime | BrainRuntime, BrainOrchestrator, BrainModelGateway | Read snapshots/receipts; never reimplement orchestration |
| Context | BrainContextBroker, CreatorContextResolver | Show provenance and scope |
| Capabilities | BrainCapabilityRegistry, task profile registry | Runtime capabilities distinct from roadmap pages |
| Product tools | SUPER_TOOLS, superToolRegistry, Oracle contracts | Separate tool types and mountability |
| API | YouTube API capability registry | Show scopes, endpoint and fallback |
| Prompts | Prompt governance, task profiles, card builders, legacy modules, compiler | Source-aware; read-only until governed write path |
| Evidence | Evidence records, source registry, producers, readiness and receipts | Exact IDs and status; no invented evidence |
| Trace | BrainTrace, BrainRuntimeSnapshot | State local 200-record retention honestly |
| Learning | outcome/evaluation/learning ledgers | Review and promotion are distinct states |
| Settings | BrainUserControls, BrainEngineControls | Current browser-local scope visible |
| Server settings | server/brain-settings-store.mjs | Mark not routed until verified |
| Health | buildBrainHealthSnapshot, BrainHealthPanel | Read-only; wire through canonical adapters |
| Navigation | PAGE_REGISTRY, AppRoutes, navigation contracts | Reconcile rather than create a second page registry |

## 6. Studio Controls and responsive UI contract

The toolbox must be built from the existing Studio UI library and its confirmed production primitives.

Preferred composition:
- Supreme full-width collapsible intermodules for each major group.
- Standard full-width collapsible inner sections for subsections.
- Canonical split modules for headers and actions.
- Canonical text inputs, text areas, dropdowns, switches, counters, sliders, badges and square icon buttons.
- Global tokens own size, stroke, radius, icon geometry, color pairing, focus and motion.
- No feature-local redefinition of primitive geometry.
- No emoji icons.
- Avoid unnecessary wrappers, duplicated aliases, !important patches and parallel CSS systems.

Responsive contract:
- 100% width within the Development content area.
- Single-column stacking for the main workbench; avoid squeezed two-column segmented layouts.
- Search/filter rails wrap or stack without clipping.
- Tables become labelled cards or horizontally scrollable with clear affordances.
- Full keyboard navigation, visible focus, accessible labels and status announcements.
- No interaction-induced page zoom or forced scroll jumps.
- Preserve mobile visual hierarchy and full-width intermodules.

## 7. Implementation sequence

### Wave 0 — Baseline and route safety
Complete the source/caller/test inventory; repair and certify capability page loading; reconcile the resource directory and task authority; establish current CI baseline and isolate pre-existing failures.

### Wave 1 — Toolbox shell and navigation
Add Brain Toolbox entry to the existing Development page; build full-width Studio Controls intermodule shell; add stable section navigation, search and status legend; add a read-only source-backed data adapter layer, with no duplicate domain stores.

### Wave 2 — Overview, System Map and Capability Radar
Render current runtime snapshots; connect capability registries and page registry; show hidden/partial/unverified states and route diagnostics.

### Wave 3 — Tool Library and Prompt Studio
Build typed tool inventory and caller/mountability view; build source-aware prompt inventory, preview, schema and receipt inspection; keep non-governed sources read-only.

### Wave 4 — Evidence Center and Trace Inspector
Wire evidence sources, records, readiness, turn receipts and lineage; build universal trace inspection and health projection; expose local-only trace limitations and missing server sink.

### Wave 5 — Model, Provider and Settings Workbenches
Inspect models, credentials status and provider routing; rebuild controls UI using existing settings owners; do not silently migrate persistence or reveal secrets.

### Wave 6 — Diagnostics, governance and certification
Reachability/orphan reports; CI/test integration; responsive/accessibility certification; full inventory-to-UI coverage audit; user-visible documentation and operator guide.

### Wave 7 — Creator workspace integration
Reconcile chat, composer, prompt handoff, evidence ribbon, profile, learning, access and history. Preserve the existing conversation/runtime owner. Ensure developer test turns cannot be confused with creator conversations or production actions.

## 8. Required test strategy

- Unit tests for each registry adapter and status classifier.
- Contract tests for every canonical registry projection.
- Route tests for all 25 capability page modules.
- Component tests for empty, loading, blocked, unavailable, stale, local-only and error states.
- Interaction tests for save/cancel/reset, approval gates, prompt preview and evidence drill-through.
- Snapshot/provenance tests that assert canonical IDs remain unchanged.
- Accessibility tests for keyboard/focus/labels/announcements.
- Responsive browser tests at narrow phone, tablet and desktop widths.
- E2E test proving a diagnostic turn uses the existing Brain runtime and does not silently publish, mutate creator data or contaminate creator history.
- CI gate that distinguishes product failures from stale repository governance fixtures and unrelated Studio Controls failures.

## 9. Acceptance criteria

The rebuild is complete only when:
1. Every canonical Brain subsystem has a source-backed UI destination or an explicit documented exclusion.
2. Every displayed capability/tool/prompt/model has a source, owner, lifecycle, caller and verification state.
3. Hidden and unregistered capabilities are discoverable without falsely enabling them.
4. Every evidence item shown retains its canonical identity, source, scope and limitations.
5. Every trace can show what was requested, what actually ran, which model served, what evidence returned, what output was produced and which joins remain unresolved.
6. Settings accurately show scope, persistence owner, dirty state, approval boundary and save result.
7. Prompt editing is restricted to governed/versioned sources.
8. Tool execution is permission-gated and has visible input/output/receipt states.
9. Creator-facing chat and developer test tooling share the canonical runtime without creating duplicate stores.
10. The interface follows Studio Controls global defaults and passes mobile/accessibility checks.
11. No page labels a prototype, local cache, unverified model, simulated tool or untested route as production-ready.
12. All existing tests are reconciled and relevant CI checks pass.

## 10. Known implementation blockers

- Capability route loader was found constructing slug-derived filenames that did not match the 25 registered page files; the draft repair now uses CAPABILITIES[].files.page and is awaiting CI verification.
- Current full-suite CI has substantial failures, including Studio Controls governance/type errors and Brain UI/evidence test failures. Root causes must be triaged, not hidden by disabling tests.
- Trace sink remains browser-local and capped at 200 records; production server sink is not installed.
- Server Brain settings store is not routed; current controls use browser localStorage.
- Oracle manual job runner is a deterministic simulation, not a model-backed tool executor.
- BrainHealthSnapshot and BrainHealthPanel exist but no production caller was found.
- Prompt registry and legacy prompt sources have not yet been reconciled to a complete production caller graph.
- Several Brain source modules are unreferenced/test-only and require explicit disposition; do not delete or expose them automatically.
- Some Development path and API entries are directory metadata, not proof of upstream service health.

## 11. Source documents

- docs/domains/BRAIN.md
- docs/brain/EVIDENCE_SYSTEM_REFERENCE.md
- docs/brain/EVIDENCE_SOURCES_REGISTRY.md
- docs/brain/VIEWTUBE_COMPLETE_PROMPT_INVENTORY.md
- docs/brain/AI_BRAIN_TOOLBOX_DISCOVERY_AUDIT_2026-12-23.md
- docs/brain/AI_BRAIN_CAPABILITY_ROUTE_REPAIR_CHECKLIST.md
- docs/specifications/PROMPTS.md
- docs/specifications/prompt-registry.json
- src/services/brain/BrainCapabilityRegistry.ts
- src/services/brain/BrainPromptGovernance.ts
- src/services/brain/BrainTaskProfileRegistry.ts
- src/services/brain/BrainTrace.ts
- src/services/brain/BrainRuntimeSnapshot.ts
- src/views/DevelopmentPage.tsx
- src/views/AIBrainCommandInterface.tsx
- src/views/BrainControlsPage.tsx
- src/studio-ui/index.ts
