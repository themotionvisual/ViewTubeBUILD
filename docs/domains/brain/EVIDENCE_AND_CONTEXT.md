# AI Brain Evidence & Context Subdomain

**Class:** SUBDOMAIN_SPECIFICATION  
**Parent authority:** [ViewTube Brain](../BRAIN.md)  
**Status:** PROPOSED — architecture and audit blueprint; implementation and runtime verification remain separate  
**Created:** 2026-12-13  
**Scope:** Evidence, creator/channel context, creator knowledge, onboarding, user controls, AI Brain chat and journal, YouTube account intelligence, content intelligence, analytics interpretation, knowledge relationships, and governed adaptation.

> This document captures the complete AI Brain Evidence and Context audit report and its recommendations. It is subordinate to `docs/domains/BRAIN.md`; it does not create a second Brain runtime, analytics store, creator profile store, project system, task ledger, or learning authority.

## Default-branch source audit — 2026-12-13

**Audited repository:** `ViewtubeConor/Viewtube`  
**Audited ref:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audited commit:** `311cca09f24b8d99af0af81479228d2c1a9cfb6a` (GitHub compare snapshot)  
**Audit method:** direct source/document/test inspection on the configured default branch, plus current external research. This is a source audit, not a completed test/build certification.

### Executive assessment

The default branch contains a meaningful and unusually broad foundation for an evidence-grounded creator Brain. It already has a canonical analytics evidence resolver, typed evidence records, task-aware context budgeting, a creator-context resolver, channel knowledge projection, creator-editable style profiles, user controls, conversation persistence abstractions, learning decisions, outcome records, and trace contracts.

The core problem is not absence of architecture. It is **uneven end-to-end completion and durability**: some mature services coexist with capability scaffolds, local-only stores, overlapping intake generations, and graph projections that do not yet carry evidence relationships. The immediate programme should close these seams and prove the complete user journey before introducing another knowledge database or agent framework.

### Verified source findings

| Area | Default-branch evidence inspected | Finding |
|---|---|---|
| Domain authority | `docs/domains/BRAIN.md` | Defines BrainRuntime as orchestrator and keeps analytics, profile, projects, assets and publishing under their canonical owners. |
| Evidence contract | `src/services/brain/EvidenceRecord.ts` | Typed owner, source, channel/project/content scope, freshness, epistemic state, confidence, coverage, missingness, limitations and provenance. |
| Evidence resolver | `src/services/brain/EvidenceIntelligenceResolver.ts` | Resolves a single canonical analytics snapshot into evidence records, quality, statistics, audience and opportunity projections. |
| Evidence quality | `src/services/brain/BrainEvidenceQuality.ts` | Deterministic coverage/freshness/scope grading; unscoped or mismatched evidence is insufficient. |
| Evidence-linked answers | `src/features/capabilities/evidence-connected-brain/evidenceLink.ts` and `EvidenceConnectedBrainApi.ts` | Canonical evidence IDs are constrained to the supplied pack; no fake-answer fallback. |
| Evidence lineage | `src/services/asset-engine/EvidenceLineageDiagnostics.ts` | Reconstructs ContentBuild and Brain event ancestry, reporting missing parents, duplicate IDs, cycles and unverified evidence IDs. |
| Context broker | `src/services/brain/BrainContextBroker.ts` and `BrainContextResolution.ts` | Builds bounded task-specific context; records selected/omitted sections and applies task evidence requirements. |
| Creator context | `src/services/brain/CreatorContextResolver.ts` | Read-only facade joins channel profile, knowledge, style, project/ContentBuild, surface and selection context. |
| Creator intake | `src/context/channelContextQuestions.ts`, `ChannelContextProfile.ts`, `ChannelContextScoring.ts` | 30 questions across identity, goals, audience, content, brand and intelligence; the guided first-run flow selects 20 of them (8 opening and 12 progressive); completion score covers required fields only. |
| Context graph | `src/context/ChannelContextGraphBuilder.ts` | Currently creates channel/competitor/topic nodes and edges, but every node has an empty `evidenceIds` array. It is a profile projection, not yet a provenance-linked knowledge graph. |
| Context persistence | `src/services/aiBrainContext.ts`, `src/views/settings/ChannelContextSettingsSection.tsx` | Channel context is saved in browser localStorage under the existing AI Brain context key. The settings section saves locally on edits. |
| Legacy intake | `src/services/aiBrainContext.ts` | A legacy 10-field creator profile remains as a compatibility adapter alongside the 30-question canonical channel-context registry; the guided first-run flow is a 20-question projection of that registry. Synchronization exists; retire the adapter only after caller and saved-data migration is proven. |
| User controls | `src/services/brain/BrainUserControls.ts`, `src/views/BrainControlsPage.tsx` | Controls include personalization, analytics, projects, Vault, comments, publisher handoffs, communication capture, evidence display, learning and external approval. These controls are local-storage-backed. |
| Channel knowledge | `src/services/brain/ChannelProfileAdapter.ts`, `ChannelKnowledgeProjection.ts`, `BrainMemoryClaims.ts` | Existing profile/knowledge claims are projected and retrieved with class, lifecycle, confidence, evidence references and contradiction metadata. |
| Style intelligence | `src/services/brain/StyleProfile.ts` | Creator-editable style descriptor, bounded exemplars (maximum five), stylometric features, confidence and contradiction support; profiles currently use localStorage. |
| Chat/conversation | `src/services/aiBrainConversationStore.ts`, `src/services/brain/BrainOrchestrator.ts` | Conversation threads/turns use persistence adapters and feed learning capture; the orchestrator resolves context and evidence before model execution. |
| Outcome learning | `src/services/brain/BrainOutcomeLedger.ts`, `BrainMemoryClaims.ts` | Outcomes include accepted/rejected/corrected/completed/abandoned and causal/evidence identifiers; promotion logic can hold or ask for confirmation. The local outcome ledger is capped at 500 records. |
| Observability | `src/services/brain/BrainTrace.ts` | Trace contract records evidence, context omissions, claims, model identity and output lineage; the source explicitly describes the default browser-local sink as interim, per-device and not suitable for calibration. |

### Confirmed integration gaps and defects

1. **Channel Context Intake capability is a scaffold, not the canonical intake path.** `src/features/capabilities/channel-context-intake/ChannelContextIntakeApi.ts` calls `scaffold://channel-context-intake`; its save method throws. The real settings path is currently `ChannelContextSettingsSection → saveChannelContextProfile → localStorage`. These must be deliberately unified or the unused scaffold removed after reachability proof.
2. **Evidence Quality Validation capability is a scaffold.** `src/features/capabilities/evidence-quality-validation/EvidenceQualityValidationApi.ts` calls `scaffold://evidence-quality-validation`; its save method throws. The real evidence quality projection already exists in `BrainEvidenceQuality`. The product needs a real adapter/UI over that canonical report, not a parallel pretend API.
3. **The channel-context graph is not evidence-connected.** `ChannelContextGraphBuilder` emits empty evidence references for every node. Connect creator answers to their `USER_PROVIDED` evidence records and imported/public/analytics evidence to their true source IDs, or label the graph clearly as a context-only projection until then.
4. **Local-only persistence is a cross-cutting release limitation.** Creator context, Brain controls, style profiles, outcome ledger and the interim trace sink depend on localStorage. That causes device fragmentation, browser-clear loss, weak multi-device continuity and limits longitudinal evaluation. Preserve local storage as cache/offline fallback, but move canonical records to authenticated channel-scoped durable persistence with sync, versioning, export and deletion.
5. **Intake has overlapping models.** The legacy ten-question `AiBrainCreatorProfile` and 25-question `ChannelContextProfile` coexist. Create one canonical question schema and lifecycle with compatibility adapters for legacy callers.
6. **The capability evidence map is stale by its own metadata.** `governance/convergence/capability-evidence-map.json` says `lastEdited: 2026-10-15`; it must be regenerated/verified against current source callers, tests and release gates. Empty arrays are explicitly unmapped, not proof of absence.
7. **Evidence claim detection requires a stronger evaluation contract.** `evidenceLink.ts` uses a lightweight number-token allowlist and substring-like numeric matching; add unit/scale/timeframe-aware claim extraction and test false positives/negatives. Preserve deterministic analytics as the source for calculations.
8. **Context graph and evidence lineage are different graph types.** Do not merge them into one undifferentiated graph. Build a common graph query/projection layer with typed node/edge semantics and source-specific provenance.
9. **Brain controls are broad but need effective-access receipts.** Every turn should show which controls were read, which capability was allowed/blocked, and which data categories were actually accessed—not merely the saved toggle state.
10. **Style profiles are valuable but need durable provenance and freshness.** Record which published videos/scripts produced each proposed descriptor, extraction version, review decision, scope (channel/format/series), and drift; never silently overwrite creator edits.

### Revised readiness grades

These are source-based engineering judgments, not benchmark scores or product-performance measurements.

| Dimension | Grade | Reason |
|---|---:|---|
| Canonical analytics/evidence foundations | 8.5/10 | Strong canonical resolver and explicit missingness/scope/freshness semantics. |
| Evidence-to-answer linkage | 7.0/10 | Canonical pack linking exists; capability-level validation API is unfinished and claim parsing needs stronger semantics. |
| Creator/channel context architecture | 7.5/10 | Good resolver and ownership boundaries; intake generations and graph evidence links remain incomplete. |
| Onboarding completeness | 5.5/10 | Rich question coverage exists, but legacy/new flows and persistence need consolidation. |
| Knowledge graph / evidence network | 4.5/10 | Knowledge projection and lineage exist; context graph has no evidence IDs and graph joins are incomplete. |
| Brain chat and context assembly | 7.5/10 | Strong orchestration/context budget foundations; verify all surfaces and durable cross-device continuity. |
| User controls / privacy | 7.0/10 | Broad controls and fail-closed patterns exist; local policy storage and per-turn access receipts need hardening. |
| Content/style intelligence | 7.0/10 | Creator-editable style profile and exemplars exist; durable ingestion, versioning and drift workflow need proof. |
| Analytics interpretation | 8.0/10 | Canonical deterministic projections are strong; expand coverage and causal interpretation without overstating correlation. |
| Learning and outcomes | 6.0/10 | Lifecycle and outcome identifiers exist; local storage and measured promotion/rollback calibration are unfinished. |
| Observability and evaluation | 6.5/10 | Trace/evidence/context contracts exist; interim local sink and end-to-end evaluation coverage remain limitations. |
| Cross-device durability and portability | 3.5/10 | Several core stores remain localStorage-backed or explicitly interim. |
| **Overall current readiness** | **6.5/10** | Strong architecture and promising implemented services; completion, durable storage, graph linkage and end-to-end verification are the main blockers. |

The earlier “potential” grade in the initial blueprint is not a readiness grade. The table above supersedes it for the inspected default-branch source snapshot.

### Research implications

The external research should be applied selectively:

- Separate thread/checkpoint state from durable cross-thread creator knowledge; LangGraph's persistence model explicitly distinguishes checkpointers from long-term stores.
- Use temporal knowledge records with source, valid-time, observed-time, supersession and contradiction semantics; Graphiti is a useful implementation reference, not a mandate to adopt its database/runtime.
- Evaluate retrieval and answer quality independently: context precision/recall, faithfulness, answer correctness, tool-call accuracy, goal accuracy and refusal/insufficient-evidence behavior.
- Use YouTube Analytics API for targeted queries and YouTube Reporting API for bulk historical datasets; respect each report's metric/dimension compatibility, data thresholds and authorization scopes.
- Instrument Brain operations with OpenTelemetry-compatible traces and structured model/evidence/context attributes, while excluding secrets and sensitive raw viewer data.
- Keep explicit OAuth scopes and revocation semantics; a connected account must not imply permission for every data class or external action.

### UI coverage cross-check

The existing UI-coverage specifications themselves mark several important creator-facing experiences as **proposed, not implemented**:

- `docs/brain/ui-coverage/01-evidence-explorer.md`: Evidence Explorer / Evidence Health is proposed. Existing resolver, quality and drawer components are footholds, but the full creator-facing explorer, turn-bound evidence navigation and exact route still require verification.
- `docs/brain/ui-coverage/07-universal-evidence-lineage.md`: Universal Evidence Lineage is proposed. The backend reconstruction is bounded to ContentBuild events and the Algorithm Intelligence ledger; it does not prove every Brain operation or external evidence source.
- `docs/brain/ui-coverage/08-evidence-conflict-explorer.md`: Evidence Conflict Explorer is proposed. A dedicated canonical conflict detector and resolution workflow were not verified.
- `docs/brain/ui-coverage/04-communication-evidence-review.md`: treat as the specification for reviewing captured communications; verify the actual capture, redaction, review, approval and deletion path before claiming the full experience exists.

The test files inspected provide useful focused coverage:
- `EvidenceIntelligenceResolver.test.ts` tests single-snapshot resolution, scope handling and deterministic projections.
- `BrainContextBrokerCreatorContext.test.ts` tests context-pack inclusion, creator controls, style and project context.
- `EvidencePreflightPanel.test.ts` tests readiness blocking and dataset-grade weighting.
- `evidenceLink.test.ts` tests canonical evidence-ID linking and unsupported numeric claims.
- `EvidenceLineageDiagnostics.test.ts` tests ancestry ordering, missing parents, cycles and duplicate IDs.

These tests establish important local contracts, not complete product acceptance. The missing acceptance layer is a real end-to-end trace that proves the same scoped evidence was acquired, selected, rendered, graded, linked to the answer, persisted with the turn, displayed in the UI and joined to its eventual measured outcome.

### Verification status

- **Verified:** the listed source files and the cited code sections were fetched from the configured default branch.
- **Not verified in this audit pass:** repository-wide test execution, typecheck, lint, production build, live YouTube OAuth/API access, multi-device persistence, or end-to-end UI behavior.
- **Next required gate:** run the focused evidence/context tests, then typecheck/build and full release gates on this exact branch head; inspect the live UI and actual persistence/API behavior before declaring any capability complete.

---

## 1. Purpose and intended outcome

The objective is to turn ViewTube's AI Brain into a genuinely adaptive creator intelligence system.

It should not simply remember facts about a YouTube channel, retrieve analytics, or use a collection of onboarding answers. It should develop a continuously improving, evidence-backed understanding of:

- **The creator:** preferences, experience, creative identity, working habits, ambitions and constraints.
- **The channel:** identity, description, branding, history, metadata, performance and evolution.
- **The content:** videos, scripts, thumbnails, titles, descriptions, visual language, subjects and production methods.
- **The audience:** demographics where legitimately available, viewing behavior, interests, responses and expectations.
- **The analytics:** performance, retention, discovery, engagement, revenue, trends and relationships between metrics.
- **The creative process:** brainstorming, research, planning, production, publishing and post-publication evaluation.
- **The user's goals:** short-term projects, long-term direction, priorities and changing ambitions.
- **The evidence:** where information originated, when it was collected, how reliable it is and what conclusions it supports.

**Central architectural principle:** Every important piece of information should become part of a connected, attributable, updateable knowledge system—not an isolated onboarding answer, analytics record, chat message or imported document.

The Brain should understand what it knows, what it does not know, what has changed, what contradicts previous information, and what it should investigate next.

This is an architectural and development audit blueprint. The grades below are preliminary judgments, not a claim that every repository file has been inspected, every test has passed, or every capability is connected to the active user-facing Brain.

## 2. Initial repository findings and existing foundations

The supplied repository paths and repository search results identify substantial existing evidence and context infrastructure. The correct strategy is to consolidate and connect it, not build another independent Brain.

### 2.1 Existing implementation anchors

| System | Existing implementation identified | Intended role |
|---|---|---|
| Canonical evidence | `src/services/brain/EvidenceRecord.ts` | Typed evidence and epistemic states |
| Evidence intelligence | `src/services/brain/EvidenceIntelligenceResolver.ts` | Read-only evidence projection/facade |
| Evidence lineage | `src/services/asset-engine/EvidenceLineageDiagnostics.ts` | Reconstruct and diagnose evidence ancestry |
| Evidence quality interface | `src/components/IntelligenceHub/EvidencePreflightPanel.tsx` | Inspect dataset readiness and evidence quality |
| Evidence-connected answers | `src/features/capabilities/evidence-connected-brain/evidenceLink.ts` | Link claims and answer references to evidence |
| Channel context graph | `src/context/ChannelContextGraphBuilder.ts` | Project channel-context relationships |
| Channel context scoring | `src/context/ChannelContextScoring.ts` | Score profile completion/context readiness |
| Channel intake | `src/context/ChannelContextIntakeApi.ts` | Channel-context intake boundary |
| Intake questions | `src/context/channelContextQuestions.ts` | Creator/channel question registry |
| Creator context | `docs/capabilities/creator-context.md` and related code | Creator profile/context capability |
| Evidence validation | `src/features/capabilities/evidence-quality-validation/` | Evidence-quality validation capability |
| Brain controls | `src/views/BrainControlsPage.tsx` | User controls and Brain settings |
| Capability evidence governance | `governance/convergence/capability-evidence-map.json` | Capability-to-evidence crosswalk |

The repository also identifies these important sources:

- `src/services/brain/EvidenceRecord.ts`
- `src/services/brain/EvidenceIntelligenceResolver.ts`
- `src/services/brain/BrainEvidenceQuality.ts`
- `src/services/brain/BrainContextBroker.ts`
- `src/services/brain/CreatorAnswerEvidence.ts`
- `src/features/capabilities/evidence-connected-brain/EvidenceConnectedBrainApi.ts`
- `src/features/capabilities/evidence-connected-brain/evidenceLink.ts`
- `src/features/capabilities/shared/EvidencePanel.tsx`
- `src/features/capabilities/evidence-quality-validation/EvidenceQualityValidationApi.ts`
- `src/components/IntelligenceHub/EvidencePreflightPanel.tsx`
- `src/services/asset-engine/EvidenceLineageDiagnostics.ts`
- `src/context/ChannelContextGraphBuilder.ts`
- `src/context/ChannelContextScoring.ts`
- `src/context/channelContextQuestions.ts`
- `src/views/BrainControlsPage.tsx`
- `docs/brain/EVIDENCE_UNIFICATION_PLAN.md`
- `docs/brain/CHANNEL_CONTEXT_SYSTEM.md`
- `docs/brain/ui-coverage/01-evidence-explorer.md`
- `docs/brain/ui-coverage/04-communication-evidence-review.md`
- `docs/brain/ui-coverage/07-universal-evidence-lineage.md`
- `docs/brain/ui-coverage/08-evidence-conflict-explorer.md`
- `tasks/system-convergence/EVIDENCE-RECORD-DERIVED-SIGNAL-CONTRACT.md`
- `tasks/ai-brain-quality/SPEC-evidence-contract.md`
- `tasks/ai-brain-quality/PHASES-0-2-EVIDENCE-CONTEXT-COMPLETION.md`
- `tasks/system-convergence/EVIDENCE-INTELLIGENCE-AUDIT.md`
- `tasks/system-convergence/CREATOR-CONTEXT-REACHABILITY.md`
- `governance/convergence/capability-evidence-map.json`

### 2.2 Existing design strengths

**Epistemic states.** The canonical EvidenceRecord vocabulary distinguishes:

- `KNOWN`
- `OBSERVED`
- `CALCULATED`
- `USER_PROVIDED`
- `INFERRED`
- `HYPOTHESIS`
- `ESTIMATE`
- `STALE`
- `MISSING`
- `CONFLICTING`

These states must remain distinct throughout ingestion, analysis, storage, chat and recommendations.

**Evidence scope.** The existing record model supports channel, project, ContentBuild, video, asset, dataset, metric, population, format and geography scopes. This supports analysis at multiple levels rather than treating a channel as one undifferentiated profile.

**Evidence lineage.** `EvidenceLineageDiagnostics.ts` reconstructs relationships from existing event sources and detects duplicate IDs, missing parents, cycles and unverified references. It is a projection over existing owners, not a new event store.

**Evidence-connected answers.** `evidenceLink.ts` links answer references against evidence supplied to a turn and identifies unsupported numerical claims and limitations.

**Evidence preflight.** `EvidencePreflightPanel.tsx` provides a foundation for inspecting dataset availability, missing metrics, sample rows and evidence quality before generation.

**Brain ownership.** The parent authority `docs/domains/BRAIN.md` establishes BrainRuntime as the reasoning/orchestration owner, analytics-canon as analytics owner, Channel Profile/Channel Knowledge as creator-confirmed knowledge owners, and BrainContextBroker as the task-specific context selection boundary.

### 2.3 Initial integration questions

The first areas requiring repository-wide verification are:

1. Whether onboarding answers reach canonical evidence and knowledge owners.
2. Whether channel metadata, analytics, video content and creator preferences share stable identities.
3. Whether Brain retrieval selects correct evidence for each task.
4. Whether chat messages can become reusable knowledge through a governed review path.
5. Whether corrections update existing knowledge rather than create duplicates.
6. Whether historical evidence remains available without being mistaken for current evidence.
7. Whether users can inspect, edit, correct, approve, expire and delete remembered information.
8. Whether Brain detects missing information and asks useful questions.
9. Whether recommendations are evaluated against later publishing outcomes.
10. Whether creator context reaches brainstorming, projects, scripts, thumbnails, titles, descriptions and publishing.

The central risk is fragmentation: multiple capable subsystems may exist without one reliable way to connect their outputs.

## 3. Preliminary system grading

These are preliminary architectural judgments, not test-pass or runtime certification scores.

| Area | Preliminary score | Assessment |
|---|---:|---|
| Evidence architecture | 9.0/10 | Strong canonical record, provenance, epistemic states and comparability foundations |
| Analytics intelligence | 8.5/10 | Specialist systems and canonical analytics integration are present |
| Creator onboarding | 7.5/10 | Broad intake foundation; lifecycle and adaptive intake require reconciliation |
| Channel context | 7.0/10 | Profile, scoring, graph projection and prompt integration foundations |
| Knowledge graph | 6.0/10 | Initial deterministic graph; not yet a complete temporal evidence network |
| Memory and journal | 6.0/10 | Memory/journal concepts and code need lifecycle and UI verification |
| YouTube account integration | 7.0/10 | Relevant data paths; complete source coverage and refresh behavior need proof |
| Persistence and portability | 4.5/10 | Browser-local persistence seams conflict with durable multi-device intelligence |
| Learning and adaptation | 6.5/10 | Learning infrastructure exists; outcome feedback and governance need completion |
| Evaluation and observability | 7.0/10 | Quality contracts and tests exist; production-wide verification remains |
| User controls and transparency | 7.5/10 | Controls exist; individual knowledge/source inspection needs expansion |

**Overall preliminary architectural potential: 8.1/10.** The underlying contracts and capability inventory are promising; integration, persistence, verification and product experience are the largest gaps.

### 3.1 Critical areas to investigate

**P0 — Creator context persistence.** Repository inspection of the relevant legacy context path identified browser `localStorage` usage and channel-scoped profiles. Brain settings also report browser-local save behavior. This is not a sufficient final persistence architecture for multi-device creator intelligence. Authoritative profile, permissions and durable knowledge should be server-side, with account and channel isolation. Verify current code before changing it.

**P0 — Evidence graph integration.** `ChannelContextGraphBuilder.ts` begins with creator-provided channel identity, competitors and priority themes; the identified graph projection had empty evidence ID arrays. This is a useful projection, not yet the comprehensive evidence graph envisioned here.

**P0 — Learning lifecycle.** A creator answer becoming `USER_PROVIDED` evidence is not equivalent to a durable, validated creator preference. Capture, classification, review, approval, promotion, expiry and correction are distinct operations.

**P1 — Onboarding reconciliation.** Documentation and question registries have differing descriptions/counts. Reconcile actual registry, rendered flow, required fields, completion scoring and legacy/canonical profile synchronization.

**P1 — Reachability and ownership.** A December 3 static status report identified 123 non-test Brain modules: 83 live and tested, 25 live without test importers, 6 test-only and 9 without importers. It also identified 35 non-test files importing `gemini.ts` directly. These are inventory findings, not independently reproduced runtime results. Re-run current reachability and test checks before treating them as current truth.

### 3.2 Documentation reconciliation

Historical reports and plans may describe different stages of implementation. In particular, evidence prompt/grade/snapshot parity, epistemic vocabulary, channel-context reachability and persistence must be reconciled against current code and tests before being rebuilt.

Create a verified implementation register. Each item should identify target commit, actual owner, implementation state, tests, runtime verification, UI evidence and remaining work. A merged PR or static document does not prove runtime completion.

## 4. Target architecture

The target is one integrated architecture with six logical layers. These are not six competing databases or six new orchestrators.

1. **Identity and intake:** understand the creator, channel, audience, preferences, goals and constraints.
2. **Acquisition:** collect authorized channel, content, audience and creator information.
3. **Knowledge fabric:** normalize, connect, timestamp and preserve evidence and knowledge.
4. **Intelligence:** analyze, compare, interpret and develop hypotheses.
5. **Brain runtime:** retrieve correct context, apply controls and execute tasks through canonical owners.
6. **Learning:** evaluate decisions and outcomes, improve knowledge and update recommendations through governed promotion.

### 4.1 Data and experience flow

```text
CREATOR INTELLIGENCE PROFILE
  account · channel · goals · preferences · style · audience · schedule · constraints
        |
        +-- Creator onboarding and profile intake
        +-- YouTube metadata, videos and analytics
        +-- Content and style intelligence
        +-- Chat, journal, feedback and decisions
        |
UNIFIED EVIDENCE & KNOWLEDGE FABRIC
  EvidenceRecords · claims · entities · relationships · time
  provenance · source versions · scope · confidence · conflicts
        |
SPECIALIST INTELLIGENCE AND ADAPTIVE MEMORY
  analytics · audience · content · strategy · episodic · semantic
  procedural · strategic · outcome evaluation
        |
BRAIN CONTEXT BROKER & ORCHESTRATOR
  permissions · retrieval · context budget · tool routing · grounding
        |
CREATOR EXPERIENCE
  Brain Chat · Journal · Analytics · Projects · Brainstorming
  Content creation · Publishing · Recommendations
        |
MEASURED OUTCOMES FEED GOVERNED LEARNING
```

### 4.2 Ownership boundaries

Preserve existing source owners:

- Analytics Canon owns normalized analytics truth.
- VT-SYNC / YouTube integration owns authorized acquisition and freshness.
- Channel Profile owns creator-provided profile facts.
- Channel Knowledge owns governed confirmed knowledge projection/promotion.
- Projects own project identity and workflow.
- ContentBuild owns content-build identity and stage.
- Asset Engine/Vault own asset identity, versions and storage.
- Publishing owns publishing transactions and external mutation.
- Outcome owners own measured outcomes.
- BrainRuntime coordinates reasoning and orchestration.
- BrainContextBroker selects bounded task-specific context.

The Brain connects these sources through stable identifiers, evidence projections and relationship contracts. It must not silently become their persistence owner.

## 5. Fifty optimization and integration tasks

### A. Onboarding and creator profile — 1–10

1. **Create one canonical creator profile schema.** Reconcile legacy onboarding answers, ChannelContextProfile and creator preferences without losing fields.
2. **Reconcile all onboarding questions.** Compare the question registry, legacy intake wizard, settings UI and completion calculation.
3. **Introduce progressive onboarding.** Ask essential questions first and defer advanced questions until relevant.
4. **Add adaptive follow-up questions.** Identify missing or ambiguous information using previous answers and authorized evidence.
5. **Add a creator identity interview.** Understand creative background, experience, interests, strengths, influences and channel identity.
6. **Add a content-style questionnaire.** Capture visual aesthetics, tone, pacing, editing, storytelling, structure and recurring style.
7. **Add a production workflow questionnaire.** Understand research, scripting, recording, editing, design, publishing and available resources.
8. **Capture channel history.** Record previous niches, formats, pivots, successful periods and abandoned directions.
9. **Create a goal hierarchy.** Separate primary objectives, secondary objectives, constraints, milestones and measurable targets.
10. **Create profile completeness and confidence indicators.** Show missing, outdated, unverified and contradictory fields separately; completion is not confidence.

### B. User control, AI journal and chat — 11–20

11. **Unify chat and knowledge capture.** Recognize potentially durable creator preferences, decisions and facts in conversation.
12. **Introduce explicit memory promotion.** Allow users to approve, edit, reject or defer proposed knowledge.
13. **Build an AI creator journal.** Support dated entries, reflections, ideas, decisions, goals and lessons.
14. **Connect journal entries to projects and videos.** Make production reflections traceable to the work they concern.
15. **Build a decision register.** Retain why strategic choices were made, expected outcomes and eventual results.
16. **Introduce a knowledge review interface.** Let users inspect and correct the Brain's understanding.
17. **Add granular memory controls.** View, edit, expire, archive and delete individual knowledge records.
18. **Separate conversation history from durable memory.** Not every sentence becomes a permanent fact.
19. **Introduce correction-aware learning.** Identify affected claims and derived summaries when the user corrects an assumption.
20. **Create unified Brain settings.** Distinguish account-, channel-, project- and task-level controls.

### C. YouTube account and channel metadata — 21–30

21. **Build complete channel metadata intake.** Import authorized channel identity, description, branding, country and available public metadata.
22. **Create a channel history index.** Track videos, playlists, publication dates, titles, descriptions and metadata changes.
23. **Build a video content ingestion pipeline.** Collect authorized metadata and available transcripts/captions.
24. **Improve analytics dataset coverage.** Map each available YouTube Analytics report to canonical ownership and evidence contracts.
25. **Build a channel performance timeline.** Connect publishing events, metric changes, experiments and strategic decisions.
26. **Add historical metadata snapshots.** Preserve channel and video state at different times.
27. **Introduce audience evidence integration.** Connect authorized audience, retention, traffic-source and engagement information.
28. **Create a content format classifier.** Distinguish long-form, Shorts, livestreams, series and supported formats.
29. **Improve channel connection health monitoring.** Display authorization, scopes, sync status, missing reports, failures and stale data.
30. **Add incremental synchronization.** Retrieve changed records and new data instead of repeatedly rebuilding the entire channel dataset.

### D. Content style, knowledge and evidence — 31–40

31. **Create a channel Content DNA profile.** Derive a structured understanding of recurring content characteristics.
32. **Build visual style intelligence.** Analyze thumbnails, compositions, color palettes, typography and recurring design patterns.
33. **Build writing and storytelling profiles.** Analyze title structures, scripts, hooks, pacing, descriptions and narrative techniques.
34. **Create a video-to-video relationship network.** Connect related subjects, recurring formats, sequels, series and thematic evolution.
35. **Integrate comments and audience feedback.** Distinguish explicit viewer requests from representative audience trends.
36. **Build evidence-backed creator knowledge graphs.** Connect creator, channel, audience, videos, topics, preferences, projects and outcomes.
37. **Introduce temporal knowledge.** Preserve when a fact was true, when it changed and when the Brain learned it.
38. **Build contradiction detection.** Identify disagreements between old/new profile answers, metadata, analytics and model interpretations.
39. **Introduce evidence-to-knowledge promotion rules.** Separate raw evidence, verified facts, creator-confirmed knowledge, inferred conclusions and hypotheses.
40. **Create evidence-aware retrieval.** Retrieve by intent, entity, channel, project, freshness, authority and evidence quality.

### E. Analytics, adaptation and learning — 41–50

41. **Create a creator performance baseline.** Establish comparable performance ranges for channel and content formats.
42. **Connect content features to performance.** Evaluate subjects, title patterns, thumbnails, duration, storytelling and audience response.
43. **Create audience preference models.** Learn which subjects, formats and characteristics resonate with viewer segments within available evidence.
44. **Build opportunity detection.** Identify content gaps, emerging themes, underdeveloped series and potential improvements.
45. **Introduce adaptive recommendation ranking.** Balance goals, creative preferences, performance evidence, feasibility and uncertainty.
46. **Connect every recommendation to its evidence.** Show source records, analysis, assumptions and limitations.
47. **Implement a post-publication learning loop.** Compare expected and actual performance after publication.
48. **Build creator feedback mechanisms.** Record whether recommendations were accepted, rejected, modified or useful.
49. **Introduce controlled learning experiments.** Test alternatives without confusing correlation with causation.
50. **Create automated Brain health and coverage audits.** Detect unconnected modules, missing producers, untested pathways, stale documents, conflicting ownership and incomplete learning loops.

## 6. Research references and external development resources

The following 25 references are recommended research resources. They are not dependencies selected for automatic installation. Evaluate compatibility, licensing, maintenance, security and architectural fit before adopting any implementation.

### A. Memory and knowledge graphs

1. **Graphiti — temporal knowledge graph framework.** Temporal facts, entity relationships, changing knowledge and hybrid graph retrieval.  
   https://github.com/getzep/graphiti  
   https://www.getzep.com/platform/graphiti/

2. **Mem0 — AI agent persistent memory.** Memory extraction, updating, entity association, retrieval and deletion.  
   https://github.com/mem0ai/mem0  
   https://docs.mem0.ai/

3. **Letta — stateful agents and memory.** Persistent agent identity, editable memory and cross-session continuity.  
   https://docs.letta.com/concepts/stateful-agents

4. **LangGraph — agent orchestration and workflows.** Thread-scoped memory, long-term stores, checkpointing and human approval workflows.  
   https://langchain-ai.github.io/langgraph/concepts/memory/  
   https://langchain-ai.github.io/langgraph/concepts/persistence/

5. **Microsoft GraphRAG — graph-based retrieval research.** Entity extraction, graph construction and community-level retrieval. Treat as a research reference and verify current maintenance status.  
   https://github.com/microsoft/graphrag

### B. Retrieval and evidence engineering

6. **RAGAS.** Retrieval relevance, context precision/recall and groundedness evaluation.  
   https://docs.ragas.io/en/latest/concepts/metrics/available_metrics/

7. **DeepEval.** RAG, agents, multi-turn conversations and tool-use testing.  
   https://github.com/confident-ai/deepeval

8. **Microsoft RAG solution design and evaluation guide.** Retrieval, chunking, embeddings and evaluation.  
   https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-solution-design-and-evaluation-guide

9. **Microsoft retrieval quality guide.** Hybrid search, metadata filtering, reranking and adaptive retrieval.  
   https://learn.microsoft.com/en-us/azure/databricks/ai-search/retrieval-quality

10. **Temporal GraphRAG research.** Knowledge that changes over time and incremental graph updates.  
    https://arxiv.org/abs/2510.13590

11. **Agent Zero Memory research.** Provenance-aware memory combining event history, knowledge graphs and curated documentary memory.  
    https://arxiv.org/abs/2608.29606

12. **Microsoft multi-agent long-term memory architecture.** Memory lifecycle, scope, relevance and privacy.  
    https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Long-Term-Memory.md

### C. AI observability and evaluation

13. **Arize Phoenix.** Trace model calls, retrieval, evidence, tools, latency and token usage.  
    https://github.com/Arize-ai/phoenix  
    https://arize.com/docs/phoenix/

14. **OpenTelemetry GenAI conventions.** Standardized traces and metrics for generative AI systems.  
    https://github.com/open-telemetry/semantic-conventions-genai

15. **NVIDIA RAG evaluation blueprint.** Practical groundedness and retrieval recall evaluation.  
    https://github.com/NVIDIA-AI-Blueprints/rag/blob/main/docs/evaluate.md

16. **ACL Anthology — Evaluating the Hidden Costs of Personalization in LLMs (2026).** Research into preference narrowing, irrelevant personalization and sycophancy.  
    https://aclanthology.org/2026.emnlp-main.679/

17. **Human-centered AI privacy research (2025).** User expectations for reviewing, editing and controlling AI memory.  
    https://doi.org/10.1145/3733816.3760750

### D. YouTube integration and account intelligence

18. **YouTube Analytics API.** Official reporting access and metric documentation.  
    https://developers.google.com/youtube/analytics

19. **YouTube Analytics data model.** Dimensions, metrics, report scope and comparison requirements.  
    https://developers.google.com/youtube/analytics/data_model

20. **YouTube channel reports.** Audience retention, viewer behavior and other channel reporting capabilities.  
    https://developers.google.com/youtube/analytics/channel_reports

21. **YouTube Reporting API.** Bulk historical data acquisition and scheduled reports.  
    https://developers.google.com/youtube/reporting

22. **YouTube Data API authorization.** OAuth, access scopes and least-privilege authorization.  
    https://developers.google.com/youtube/data/guides/authentication

23. **YouTube Content tab analytics guide.** Interpretation of impressions, CTR, views and average view duration.  
    https://support.google.com/youtube/answer/12942217

### E. Developer communities, tools and protocols

24. **Model Context Protocol authorization and security.** Secure connected tools and controlled external actions.  
    https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization

25. **Mem0 memory operations and architecture.** Memory history, corrections, deletion, lifecycle and user-specific filtering.  
    https://github.com/mem0ai/mem0/blob/main/skills/mem0/references/architecture.md  
    https://github.com/mem0ai/mem0/blob/main/docs/core-concepts/memory-operations/delete.mdx

Additional community research destinations:

- LocalLLaMA: https://www.reddit.com/r/LocalLLaMA/
- RAG community: https://www.reddit.com/r/Rag/
- LangChain community: https://www.reddit.com/r/LangChain/
- Machine Learning community: https://www.reddit.com/r/MachineLearning/

### 6.1 What ViewTube should adopt

Do not install all these systems. Adapt the useful patterns using existing TypeScript contracts and service architecture:

| Reference | ViewTube application |
|---|---|
| Graphiti | Temporal, changing creator/channel relationships |
| Mem0 | Governed memory lifecycle and correction workflows |
| Letta | Persistent Brain identity and memory organization |
| LangGraph | Recoverable workflows and approval checkpoints |
| RAGAS / DeepEval | Repeatable quality and retrieval tests |
| Phoenix | AI execution and retrieval observability |
| OpenTelemetry | Standard trace instrumentation |
| YouTube APIs | Authoritative channel and audience data |
| MCP | Secure, explicitly authorized tool integrations |

The strongest direction is to implement these patterns with ViewTube's existing contracts rather than introducing a new Python runtime or external memory service before there is a demonstrated need.

Personalization should not maximize agreement with the creator. The Brain should challenge unsupported assumptions, surface alternative interpretations and preserve creative diversity.

## 7. Fifty additional product and architecture ideas

These ideas extend beyond the 50 implementation tasks. They describe the capabilities that could make ViewTube's Brain distinctive.

### Creator understanding

1. A living creator identity model that changes as the creator evolves.
2. A creative DNA fingerprint derived from actual published work.
3. A personal creative preference ontology.
4. A creator strengths and weaknesses map.
5. A creative influence and inspiration network.
6. A personal production methodology model.
7. A creator ambition and motivation timeline.
8. A constraint-aware planning system.
9. A creator decision history with rationale.
10. A creator development and skill progression model.

### Channel and audience intelligence

11. A complete channel identity graph.
12. A video-to-topic semantic relationship network.
13. A recurring content-series knowledge graph.
14. An audience interest and topic affinity model.
15. A viewer expectation and satisfaction model.
16. A channel evolution and niche-change detector.
17. A competitor and inspiration intelligence network.
18. A content gap and opportunity map.
19. A channel-specific performance benchmark.
20. A cross-video creative pattern discovery engine.

### Evidence and knowledge

21. A unified evidence explorer.
22. A temporal creator knowledge graph.
23. A source authority and reliability hierarchy.
24. A claim-level confidence and uncertainty model.
25. A contradiction resolution workflow.
26. A source freshness and expiration engine.
27. A knowledge provenance visualization.
28. An evidence dependency and derivation graph.
29. A missing-information discovery engine.
30. A knowledge coverage map showing what the Brain understands and does not understand.

### AI Brain intelligence

31. A persistent creator-specific AI collaborator.
32. An adaptive interview agent that knows when to ask questions.
33. A context-aware brainstorming engine.
34. A proactive daily creator briefing.
35. A strategic planning and goal-coaching agent.
36. A creative style consistency evaluator.
37. A hypothesis generator that distinguishes possibilities from facts.
38. An evidence-driven recommendation comparison engine.
39. A multi-specialist intelligence workflow with a single orchestrator.
40. A self-auditing reasoning process that checks its sources and assumptions without exposing private chain-of-thought.

### Learning and product experience

41. A publishing-outcome learning engine.
42. A recommendation acceptance and usefulness ledger.
43. A controlled creative experiment manager.
44. An AI journal with automatic project and topic linking.
45. A creator-facing knowledge editing workspace.
46. A personalized content development workspace.
47. An intelligent channel strategy dashboard.
48. A creator memory portability and export system.
49. A Brain transparency center showing what influenced each answer.
50. A continuous system optimization engine that identifies and prioritizes the next most valuable improvement.

## 8. Fifty important code and documentation inspection targets

This is a prioritized inspection and improvement register, not a claim that all 50 paths have been verified as existing. Paths explicitly identified by repository searches are distinguished from logical owner candidates that require reachability verification. Do not create a file solely because it appears in this candidate register.

### A. Canonical Brain and evidence infrastructure — 1–15

| # | File/path | Required improvement |
|---:|---|---|
| 1 | `src/services/brain/EvidenceRecord.ts` | Maintain canonical evidence schema; strengthen temporal, source-version and lifecycle semantics where needed. |
| 2 | `src/services/brain/EvidenceIntelligenceResolver.ts` | Keep one authoritative evidence projection facade; integrate source owners without duplicating analytics. |
| 3 | `src/services/brain/BrainEvidenceContract.ts` | Consolidate evidence claims, epistemic states, scope and validation. |
| 4 | `src/services/brain/BrainEvidenceQuality.ts` | Improve quality grading, freshness, coverage, contradictions and task-specific readiness. |
| 5 | `src/services/brain/BrainContextBroker.ts` | Keep one governed context assembly point. |
| 6 | `src/services/brain/BrainContextResolution.ts` | Improve task-specific evidence requirements and missing-context detection; verify exact owner/path. |
| 7 | `src/services/brain/BrainOrchestrator.ts` | Consolidate retrieval, specialist routing, context assembly, reasoning and outcome capture. |
| 8 | `src/services/brain/BrainRuntimeSnapshot.ts` | Preserve the existing generation/ContentBuild provenance meaning; do not repurpose it for unrelated chat turns. |
| 9 | `src/services/asset-engine/EvidenceLineageDiagnostics.ts` | Extend verified lineage projections to creator knowledge, content assets, analytics and publishing without creating another ledger. |
| 10 | `src/features/capabilities/evidence-connected-brain/evidenceLink.ts` | Improve claim-level grounding, numeric validation and evidence references. |
| 11 | `src/features/capabilities/evidence-connected-brain/EvidenceConnectedBrainApi.ts` | Route through canonical Brain runtime and preserve source ownership. |
| 12 | `src/features/capabilities/evidence-connected-brain/index.ts` | Reconcile exports, registrations and ownership. |
| 13 | `src/features/capabilities/evidence-quality-validation/index.ts` | Consolidate validation capability contracts and integration. |
| 14 | `src/features/capabilities/evidence-quality-validation/EvidenceQualityValidationApi.ts` | Improve validation reporting and evidence-health outputs. |
| 15 | `src/features/capabilities/shared/EvidencePanel.tsx` | Standardize evidence presentation across Brain experiences. |

### B. Creator profile, onboarding and knowledge — 16–27

| # | File/path | Required improvement |
|---:|---|---|
| 16 | `src/context/ChannelContextProfile.ts` | Reconcile into canonical structured creator/channel profile with versioned fields; verify exact path. |
| 17 | `src/context/channelContextQuestions.ts` | Consolidate onboarding questions and add adaptive question metadata. |
| 18 | `src/context/ChannelContextScoring.ts` | Separate completion, confidence, evidence coverage and profile freshness. |
| 19 | `src/context/ChannelContextGraphBuilder.ts` | Connect creator-provided entities to verified knowledge and evidence relationships. |
| 20 | `src/context/channelContextScope.ts` | Enforce account, channel and profile identity boundaries. |
| 21 | `src/services/aiBrainContext.ts` | Reconcile legacy fields and move authoritative persistence away from browser-only storage where current code confirms it. |
| 22 | `src/services/brain/CreatorAnswerEvidence.ts` | Improve creator-answer provenance, updates, correction and promotion workflows. |
| 23 | `src/views/settings/ChannelContextSettingsSection.tsx` | Build complete creator profile editing and review experience. |
| 24 | `src/services/brain/OnboardingBootstrap.ts` | Connect onboarding progression to profile and channel readiness. |
| 25 | Creator context resolver / broker integration | Verify unified retrieval of creator, channel and project context; locate actual owner before changes. |
| 26 | Brain controls and permissions implementation | Expand granular controls; distinguish global, channel and project permissions using current canonical settings owner. |
| 27 | Channel Knowledge and learning promotion | Verify durable learning, review, retention and correction through existing canonical owners. |

### C. Chat, journal, intelligence and adaptation — 28–40

| # | File/path or owner | Required improvement |
|---:|---|---|
| 28 | AI Brain Command Interface | Integrate contextual chat, evidence inspection and knowledge review; locate current route/component. |
| 29 | `src/services/brain/BrainCapabilityRegistry.ts` | Establish canonical capability inventory and evidence requirement contract; verify path. |
| 30 | Brain capability browser | Improve capability discovery and availability explanations; verify current component. |
| 31 | Brain composer draft store | Connect drafts to durable conversation and project workflows; verify owner/path. |
| 32 | Brain context presentation | Standardize knowledge, evidence and context presentation; verify owner/path. |
| 33 | Communication ingestion and review path | Audit actual writer, schema, read path and governance; do not assume a named ingestion symbol exists. |
| 34 | Journal and memory owner | Verify canonical journal implementation; integrate decisions and reflections without a parallel store. |
| 35 | Brain evaluation loop | Connect recommendation evaluation to real publishing outcomes. |
| 36 | Canonical outcome ledger/projection | Ensure outcomes and evidence are recorded by existing owners. |
| 37 | `src/services/brain/BrainAnalyticsEvidence.ts` | Consolidate analytics evidence projections without duplicating analytics truth. |
| 38 | `src/services/brain/CreatorAnswerEvidence.ts` | Keep creator knowledge distinct from analytics evidence while connecting them. |
| 39 | Brain statistics bridge | Verify and reduce duplicate statistics-to-Brain pathways. |
| 40 | Analytics finding context | Consolidate derived findings and their limitations through current specialist owners. |

### D. Analytics, YouTube and content intelligence — 41–46

| # | File/path or owner | Required improvement |
|---:|---|---|
| 41 | `src/services/analytics-canon/` | Maintain canonical analytics dataset owner, report definitions and metric semantics. |
| 42 | Audience Intelligence owner | Improve audience interpretation, segmentation and evidence boundaries. |
| 43 | Statistics Intelligence owner | Consolidate comparable performance analysis and historical baselines. |
| 44 | Opportunity Intelligence owner | Connect opportunity identification to creator goals and outcomes. |
| 45 | Algorithm Intelligence orchestration | Connect channel performance and publishing lifecycle signals. |
| 46 | Analytics Intelligence workflow | Unify analytics findings, comparisons, derived signals and specialist interpretation. |

### E. Tests, governance and documentation — 47–50

| # | File/path | Required improvement |
|---:|---|---|
| 47 | `src/services/brain/__tests__/EvidenceIntelligenceResolver.test.ts` | Expand source, scope, freshness and projection coverage. |
| 48 | `src/features/capabilities/evidence-connected-brain/evidenceLink.test.ts` | Test unsupported claims, fabricated references and grounding edge cases. |
| 49 | `governance/convergence/capability-evidence-map.json` | Reconcile capabilities with real implementations, tests, documents and verification gates. |
| 50 | `docs/brain/EVIDENCE_UNIFICATION_PLAN.md` | Reconcile historical plans against verified code and document final architecture. |

### 8.1 Additional governing documents

- `docs/domains/BRAIN.md` — parent Brain domain authority.
- `docs/brain/CHANNEL_CONTEXT_SYSTEM.md`
- `docs/brain/EVIDENCE_UNIFICATION_PLAN.md`
- `docs/brain/ui-coverage/01-evidence-explorer.md`
- `docs/brain/ui-coverage/04-communication-evidence-review.md`
- `docs/brain/ui-coverage/07-universal-evidence-lineage.md`
- `docs/brain/ui-coverage/08-evidence-conflict-explorer.md`
- `tasks/system-convergence/EVIDENCE-RECORD-DERIVED-SIGNAL-CONTRACT.md`
- `tasks/system-convergence/EVIDENCE-INTELLIGENCE-AUDIT.md`
- `tasks/ai-brain-quality/SPEC-evidence-contract.md`
- `tasks/ai-brain-quality/PHASES-0-2-EVIDENCE-CONTEXT-COMPLETION.md`
- `tasks/system-convergence/CREATOR-CONTEXT-REACHABILITY.md`
- `docs/capabilities/creator-context.md`
- `docs/capabilities/evidence-intelligence.md`
- `docs/brain/WORKSPACES_MASTER_TOOL_CONTEXT.md`
- `docs/Context.md`
- `docs/governance/TASK_AUTHORITY.md`
- `docs/governance/VERIFICATION.md`
- `docs/specifications/PROMPTS.md`

Consolidate duplicates only after references and authority are reconciled. Preserve historical provenance.

## 9. Proposed progressive onboarding experience

Do not force every creator to answer 50 questions before using ViewTube. Use progressive intake: begin with a compact profile, inspect available connected information, identify gaps, and ask increasingly sophisticated questions.

### Stage 1 — Identity

Who are you? What do you create? What is the channel's identity?

### Stage 2 — Channel

What is the channel's history, current positioning, niche, format and direction?

### Stage 3 — Audience

Who watches? Who should watch? What interests, needs and expectations are supported by available evidence?

### Stage 4 — Content DNA

What makes videos recognizable? What are the creator's writing, visual and storytelling characteristics?

### Stage 5 — Goals and strategy

What are the ambitions, priorities, success criteria and constraints?

### Stage 6 — Creative workflow

How does the creator research, brainstorm, plan, create, edit, publish and evaluate?

### Stage 7 — Brain preferences

What should Brain learn, what may it access, what should it retain, and when should it ask before taking action?

### 9.1 Key question domains

| Domain | What Brain should understand |
|---|---|
| Creative identity | What makes the work distinctive? |
| Visual identity | What aesthetic should content maintain? |
| Writing | What voice, structure and storytelling style are preferred? |
| Research | Which sources are trusted? |
| Audience | Who is the creator trying to reach? |
| Channel positioning | What should the channel become? |
| Content strategy | Which subjects and formats receive priority? |
| Production | What takes the most time? |
| Publishing | What schedule is realistic? |
| Performance | Which results matter most? |
| Learning | What should Brain retain from each project? |
| Collaboration | How much autonomy should Brain have? |

Brain should not repeatedly ask questions it can already answer from reliable connected information. If YouTube connection identifies channel name, video inventory and publication history, Brain should use that information and ask the creator to confirm its interpretation rather than request everything again.

### 9.2 My Creator Knowledge

Introduce a dedicated **My Creator Knowledge** experience showing:

- What Brain knows about the creator.
- What it knows about the channel.
- What it knows about the audience.
- What it understands about content style.
- What it knows about current goals.
- What it learned from previous projects.
- What it has inferred.
- What remains uncertain.
- What is outdated.
- What contradicts other records.
- What it needs to ask next.

Each item should expose source, scope, confidence, last update and retention status. Users should be able to correct knowledge directly from this page.

## 10. Five essential architectural decisions

### Decision 1 — One knowledge fabric, not another database

Keep existing source owners. Connect them through common identifiers, evidence projections and relationship contracts. Do not create a parallel universal store.

### Decision 2 — Four distinct memory forms

**Episodic memory:** What happened? A conversation, decision, project, upload, experiment or correction.

**Semantic memory:** What is understood? Creator style, goals, channel identity, audience interests and established facts.

**Procedural memory:** How does the creator work? Research methods, production workflow, preferences and established processes.

**Strategic memory:** Where is the creator going? Long-term goals, priorities, experiments, decisions and evolving channel direction.

These are logical memory categories, not permission to create four independent persistence systems. They share provenance, permissions and lifecycle rules.

### Decision 3 — Separate learning from automatic retention

```text
CAPTURE
  -> CLASSIFY
  -> EXTRACT CLAIMS
  -> IDENTIFY SOURCE AND SCOPE
  -> CHECK DUPLICATES
  -> CHECK CONTRADICTIONS
  -> ASSESS CONFIDENCE AND RELEVANCE
  -> PROPOSE KNOWLEDGE UPDATE
  -> CREATOR APPROVAL (where required)
  -> PERSIST THROUGH CANONICAL OWNER
  -> CONNECT TO KNOWLEDGE PROJECTION
  -> MAKE AVAILABLE TO RELEVANT TASKS
  -> REVIEW AND UPDATE OVER TIME
```

The Brain may observe an interaction, extract a candidate lesson and evaluate relevance. It must not silently convert every inference into an established creator preference.

### Decision 4 — Make every important answer traceable

For an important recommendation, let the user inspect creator preferences considered, channel/content information retrieved, analytics used, missing evidence, calculations, inferences and assumptions. Do not expose private chain-of-thought; provide concise evidence and decision explanations.

### Decision 5 — Implement learning through measured outcomes

```text
Study previous videos and identify a pattern
  -> compare with creator preferences and goals
  -> recommend a new episode with evidence
  -> creator accepts or modifies
  -> connect project and publication to recommendation
  -> collect comparable performance checkpoints
  -> evaluate whether hypothesis was supported
  -> propose governed knowledge update
  -> improve future recommendations
```

This creates a real learning loop instead of merely accumulating conversation history.

## 11. Implementation roadmap

### Phase 0 — Complete audit and reconciliation (P0)

- Establish exact target branch and commit.
- Audit Brain modules and actual callers.
- Reconcile historical implementation plans.
- Identify duplicate owners and missing integrations.
- Establish verified file and test inventory.
- Map user-facing Brain experiences.

### Phase 1 — Canonical creator knowledge (P0)

- Reconcile onboarding and ChannelContextProfile.
- Establish authoritative server-side persistence.
- Connect creator answers to evidence.
- Introduce governed memory lifecycle.
- Implement My Creator Knowledge.

### Phase 2 — Channel and content intelligence (P1)

- Complete YouTube metadata ingestion.
- Improve historical analytics intake.
- Connect transcripts and content assets.
- Introduce Content DNA.
- Connect audience and channel evidence.

### Phase 3 — Knowledge graph and retrieval (P1)

- Connect entities and evidence.
- Add temporal relationships.
- Implement contradiction detection.
- Improve hybrid retrieval and ranking.
- Connect graph projections to BrainContextBroker.

### Phase 4 — Adaptive Brain (P2)

- Integrate journal and chat learning.
- Improve proactive questioning.
- Connect recommendations to creator goals.
- Implement controlled experiments.
- Introduce outcome-based adaptation.

### Phase 5 — Verification and optimization (P2)

- Build end-to-end evaluation.
- Verify every production capability.
- Introduce retrieval and answer-quality benchmarks.
- Verify account isolation and deletion.
- Reconcile documentation and governance.

### 11.1 Verification requirements

| Test category | What must be proven |
|---|---|
| Onboarding | Answers save, reload, update and scope correctly |
| Persistence | Creator knowledge survives sessions and devices |
| Permissions | Disabled sources cannot enter the prompt |
| Retrieval | Relevant knowledge is retrieved without cross-channel leakage |
| Evidence | Prompt, quality grade and recorded evidence agree |
| Conflicts | Contradictions are identified rather than silently overwritten |
| Learning | Approved updates persist and affect appropriate future tasks |
| Analytics | Comparisons use compatible metrics and time windows |
| Outcomes | Recommendations connect to publishing and measured results |
| UI | Mobile, desktop, accessibility and empty/error states work |

## 12. Final priorities

1. **Make creator knowledge persistent and authoritative.** Resolve browser-local persistence seams. Without durable, scoped knowledge, Brain cannot reliably maintain continuity across devices and sessions.
2. **Connect every existing knowledge and evidence source.** The largest opportunity is making existing systems work together through canonical contracts.
3. **Build the creator knowledge review experience.** Users should see and correct what Brain knows, not merely answer onboarding questions.
4. **Connect content intelligence to analytics and outcomes.** Brain should learn which content characteristics contribute to successful work and under what conditions.
5. **Make Brain progressively adaptive.** Improve through verified evidence, creator corrections, project history, experiments and outcomes—not simply more conversation history.

## 13. Ultimate product vision

**ViewTube Creator Intelligence — a continuously learning creator knowledge and intelligence system.**

The AI Brain should become an intelligent collaborator that develops a deep, evolving understanding of the creator and their entire YouTube operation.

It should know the creator's identity, understand the channel's history, interpret the content, study the audience, analyze performance, remember decisions, understand creative preferences, recognize opportunities and help execute projects.

It should know the difference between what the creator said, what YouTube measured, what the system calculated, what it inferred and what remains unknown.

It should connect those forms of knowledge, explain its conclusions, accept corrections and improve through measured outcomes.

The goal is not simply a chatbot that knows more about a YouTube channel. It is an intelligent system that understands the creator's entire creative operation and becomes more useful as that operation evolves.

## 14. Immediate next action

Perform a repository-wide AI Brain and Creator Intelligence convergence audit on the actual working branch. Inspect production files, callers, persistence owners, tests, capability registrations, onboarding screens, account settings, chat workflows, journal systems, YouTube integration, analytics and governance documents. Produce a verified implementation matrix mapping existing capabilities to the 50 optimization tasks, 50 additional ideas and 50 code/document inspection targets.

Perform integration and verification before expansion. The December 3 static status report is a starting point, not a substitute for current execution.

**Audit limitation:** This document records the initial analysis, repository anchors and recommendations. No test suite, authenticated runtime flow or full repository-wide reachability audit is certified by this document. Grades are preliminary architectural judgments. Proposed file paths are marked as candidates where exact current ownership was not confirmed. External references are research resources, not adopted dependencies.

## 15. Relationship to parent Brain authority

This subdomain is subordinate to `docs/domains/BRAIN.md`.

- Parent Brain authority owns runtime, orchestration, evidence/context principles, specialist boundaries, model/provider routing, actions, outcomes and governed learning.
- This subdomain provides the focused evidence/context audit, creator intelligence requirements, research references, candidate implementation inventory and product direction.
- Analytics truth remains with analytics-canon.
- Creator/channel confirmed knowledge remains with Channel Profile / Channel Knowledge and its governed promotion path.
- Project, ContentBuild, assets, publishing and outcomes remain with their canonical owners.
- Task identity and lifecycle remain with Task Authority and the canonical Task Index.
- Verification claims remain governed by `docs/governance/VERIFICATION.md`.

Before implementing any recommendation, inspect current code and owners, reconcile existing tasks, define observable acceptance criteria and prove reachability. Do not create parallel stores, ledgers, registries or runtimes.


---

## Implementation update — Batches 3–4 on reconciled default base (2026-12-14)

The current-default implementation branch is `feat/brain-foundation-reconciled-default-2026-12-14`. It is based on the repository's actual default branch, `fix/studio-controls-regression-recovery-2026-10-31`, so it preserves later default-branch onboarding and Brain UI changes rather than overwriting them with older feature-branch versions.

### Batch 3 — scaffold quarantine

- The registered Channel Context Intake page no longer invokes its placeholder scaffold API; it is now a compatibility landing page directing creators to canonical onboarding/settings.
- The old hook/API and capability registry metadata are retained pending route, import, feature-flag and deep-link review.
- Evidence Quality Validation now uses a read-only adapter over `resolveEvidenceIntelligence`, with quality ownership remaining in `BrainEvidenceQuality`.
- The quality page's misleading stub label was removed.
- No new evidence store, profile store or write endpoint was introduced.

### Batch 4 — evidence/context linkage

- `ChannelContextGraphBuilder` accepts optional creator-answer evidence references.
- It attaches IDs only when a supplied record's exact `sourceRef` matches the known channel-name, competitor or priority-theme mapping.
- It never creates evidence IDs. With no evidence references, the graph remains a context-only projection.
- The evidence quality adapter preserves channel scope, source owner and snapshot provenance, and honors aborted requests.
- Regression tests cover the adapter's report/provenance/scope/abort behavior and the graph's evidence-reference behavior.

### Current limitations

The production caller for the graph evidence-reference input has not yet been verified or wired. End-to-end graph connectivity is therefore not certified. Repository-local Vitest, typecheck, production build, connected-channel data and browser checks remain required. Prompt-selected, quality-graded and turn-snapshot evidence must be proven identical by ordered IDs/content fingerprint before claiming evidence parity.

### Reconciliation note

The current default branch's onboarding documents describe 30 full-profile questions and a 20-question guided first-run projection. This differs from the older feature branch's 20-question total-registry claim. The reconciled implementation preserves the default branch's current onboarding implementation and documentation; any further question-count consolidation requires a fresh source audit rather than copying the stale feature branch.


## Merge and CI verification update — 2026-12-14

- Batches 3–4 merged to the actual default branch through [PR #129](https://github.com/ViewtubeConor/Viewtube/pull/129).
- Squash merge commit: `87f8f436e7b84642850b30b226089639e90d0a61`.
- Default branch and merge commit compare as identical (zero ahead/behind).
- The PR's new graph-evidence, evidence-quality adapter and Channel Context Intake regression tests passed in the full-suite run. `npm run typecheck` and `npm run build` also passed.
- The release-gate workflow remains red because several unrelated baseline suites already fail on the parent default commit: Studio primitive registry, runtime lint, full-suite legacy evidence/UI and focused Studio control contracts. The same failing job categories were present on the base commit before this PR; these are not represented as newly introduced Brain failures.
- The complete full-suite run is not green: 59 test files failed and 273 tests failed, while 642 files and 3,702 tests passed. Treat these as pre-existing baseline debt requiring separate triage, not as certified passing verification.
- Production graph caller wiring, connected-channel data checks, browser route checks, and prompt/quality/snapshot evidence parity remain open acceptance items.


### Follow-up production caller trace

A follow-up source search found that `CreatorAnswerEvidence.ts` already creates channel-scoped creator-answer EvidenceRecords and `AIBrainCommandInterface.tsx` already merges them into the response evidence pack. The context graph builder, however, has no production caller in the indexed code; only its implementation and tests reference it. Its optional evidence links therefore remain an unconsumed projection API, not a live knowledge graph connection.

The three current sourceRef mappings align with the existing producer's canonical field paths. Before production use, the graph contract must also carry an explicit expected channel ID and reject any record whose channelId is missing or mismatched. Exact sourceRef matching alone is not sufficient to prevent cross-channel links. Do not create a second creator-answer producer or evidence store.


## Batch 4A implementation — channel-scoped context graph (2026-12-14)

- Added a real read-only consumer for `buildChannelContextGraph` in `BrainControlsPage`, inside the existing Creator profile + evidence panel.
- The consumer reuses `buildCreatorAnswerEvidenceRecords`; it does not create another producer or persistence owner.
- Graph evidence attachment now fails closed without an expected channel ID. Every attached record must be `creator-confirmed`, carry the exact expected `channelId`, have a non-empty ID and match the exact canonical sourceRef for channel identity, competitors or priority themes.
- The UI displays context relationships and whether each node has a scoped evidence reference. It does not promote creator statements to verified analytics.
- Regression tests cover cross-channel records, missing expected scope, missing record scope, non-creator owners, unrelated sourceRefs and context-only behavior.
- Focused tests, typecheck, build and browser verification are pending CI/runtime execution; prompt/quality/snapshot evidence parity remains a separate acceptance gate.
