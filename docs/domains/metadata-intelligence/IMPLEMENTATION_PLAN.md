# Metadata Intelligence Domain — Completion Implementation Plan

**Date:** 2026-12-30  
**Status:** Proposed controlling execution plan; source-level baseline must be refreshed on the implementation branch  
**Authority:** docs/domains/METADATA_INTELLIGENCE.md  
**Architecture:** docs/domains/metadata-intelligence/MASTER_RESOURCE.md  
**Parent governance:** ViewTube Sovereign Master System  
**Working base branch:** fix/studio-controls-regression-recovery-2026-10-31

## 1. Mission and fastest-safe strategy

Finish the existing integrated metadata capability with the least new code and least duplicated architecture.

The delivery strategy is **reconcile → prove the vertical slice → connect canonical context/evidence → make package strategy real → close persistence and publishing handoffs → attribute outcomes → certify all surfaces**.

Do not start by rewriting prompts, building a new UI, creating a new database, or replacing the Gemini pipeline. First prove which pieces already work on the current branch and preserve them.

The first usable end-to-end slice should be: select a real Project/ContentBuild and connected channel → resolve scoped context/evidence → select purpose, package style and creator voice → generate multiple complete candidates through the governed specialist strategy → validate and compare → creator selects/applies → canonical asset/package lineage persists → Publisher preflight/approval remains explicit.

## 2. Current known baseline and confidence

The following facts were visible in the repository sources consulted for this plan. They must be rechecked before code changes because the branch can move.

| Area | Existing foothold | Known gap / verification need |
| --- | --- | --- |
| Product architecture | October 6 master plan, prompt system, backend plan, UI plan, history architecture and MOC | Reconcile against later source and ownership authorities; retain rather than replace |
| Feature crosswalk | FTR-032 metadata candidate generation; FTR-033 package projection/snapshots; FTR-034 history/outcomes | FTR-032 is partial/mixed; FTR-033 and FTR-034 need end-to-end certification |
| Gemini specialist | videoPublisherSeoStrategy, version video-publisher-seo-package-v1 | Verify real callers, schema, model attribution, purpose/style propagation, retries and cost |
| Creator assets | creatorAssets.ts and shared AssetGenerator | Existing CreatorChannelContext evidence assembly is narrower than canonical Brain context; verify if still used |
| Creator voice | StyleProfile.ts and styleMetrics.ts | Do not confuse with package-level style selection |
| Evidence | EvidenceRecord, BrainEvidenceQuality, EvidenceIntelligenceResolver | Verify scoped context/evidence reaches the metadata operation, not just that resolver exists |
| Package | PublishingPackageProjection and ApprovedPublishSnapshot | Projection is read-only; canonical state remains ContentBuild / Video Package |
| Publisher / Manager | VideoPublisher.tsx and VideoManager.tsx; metadata controls/components | Verify real caller coverage, write safety, approval and reload/recovery |
| Learning | metadata history architecture and post-publication outcome pipeline tests/bridge | Verify exact published version attribution, comparability and creator-facing learning |

## 3. Existing task and ledger reconciliation

The central feature reconciliation associates metadata work with existing Task Index IDs:

- FTR-032: vt-1707, vt-1712, vt-2298, vt-2560.
- FTR-033: vt-1714, vt-1679, vt-1709.
- FTR-034: vt-2528, vt-1679, vt-1709, vt-2062.

These IDs are references only. This plan does not assert their current lifecycle, ownership or acceptance state and does not create a new task ledger.

Before adding or editing any task:
1. Search the canonical Task Index HTML and related sovereign task exports for each ID and semantic duplicate.
2. Read the current Task Authority and Task Index operating guide.
3. Classify each proposed outcome as continuation, expansion, duplicate, supersedes, bug-in-existing or verification-only.
4. Reuse the existing task where its acceptance outcome matches; create a new ID only through the authorized Task Index process.
5. Keep status changes and completion claims evidence-gated.

## 4. Fast execution sequence

### Phase 0 — Baseline and ownership audit

**Goal:** remove uncertainty before coding.

Actions:
- Confirm base/head commit and working branch; inspect clean diff and relevant existing PRs.
- Re-read the Sovereign Master, Task Authority, Verification, Product Architecture, Brain, Projects/ContentBuild, Asset Engine, Analytics, YouTube API and AI Platform authorities.
- Reconcile every October 6 metadata document against current authorities; mark active, superseded, donor, historical or implementation evidence without deleting useful material.
- Search all metadata generation callers, AssetGenerator strategies, prompt registry entries, direct Gemini calls, UI actions, persistence writes and tests.
- Trace one request from Publisher and one from Manager through operation receipt and selected asset/package state.
- Reconcile FTR-032/033/034 and the existing vt IDs; do not create a second task list.

Deliverable: source-to-contract matrix with exact callers, owners, tests, known gaps and task references.

Exit gate: every proposed code change has a confirmed owner, existing source/test anchor and non-duplicative task destination.

### Phase 1 — Prove and repair the canonical generation vertical slice

**Goal:** one production-backed governed path works before expanding features.

Actions:
- Confirm Publisher/Manager call the shared creator-asset/AssetGenerator pathway.
- Ensure the request preserves channel ID, Project ID, ContentBuild ID/revision, Video Package ID/revision, requested fields/scope, operation ID and explicit creator instructions.
- Verify prompt registry/versioning and actual provider/model attribution through the existing BrainModelGateway / Gemini adapter governance.
- Validate structured output against the existing videoPublisherSeoStrategy schema and rubric.
- Confirm bounded retry/repair, error behavior, rate-limit handling, cost/usage receipts and no duplicate operation side effects.
- Add or repair focused tests before implementation changes.

Exit gate: one real UI action produces schema-valid, traceable candidates with correct identity and safe failure behavior; no direct UI Gemini call remains on this path.

### Phase 2 — Canonical context and evidence integration

**Goal:** eliminate narrow, independently assembled context.

Actions:
- Replace or adapt any narrow CreatorChannelContext evidence builder only after confirming callers and preserving required fields.
- Have BrainContextBroker / canonical Creator Context resolution produce a task-specific context envelope.
- Retrieve evidence through EvidenceIntelligenceResolver and canonical evidence records; preserve channel scope, sourceRef, freshness, quality, snapshot identity and limitations.
- Include source video/script/transcript, Content Analysis findings, relevant Channel Profile facts, audience, niche, creator goals, historical packages and comparable outcomes only when available and relevant.
- Use a field-aware context planner and context budget. Keep missing/stale/conflicting/out-of-scope explicit.
- Store references and provenance in operation receipts; do not copy evidence into a metadata-owned store.

Exit gate: tests prove correct-channel scoping, source provenance, stale/missing/conflict behavior, context budget, and no fabricated values.

### Phase 3 — Make package-level strategy executable

**Goal:** the nineteen documented styles and selected extensions become governed selectable configuration, not merely prose.

Actions:
- Define typed registries for purpose and package creative direction. Preserve the nineteen existing names as stable initial values.
- Add a small initial extension set: suspenseful, investigative, cinematic, high-curiosity, emotional, revelation-led, search-first and browse-first. Add further styles only with distinct definitions and tests.
- Define each style's intent, field-by-field expression, suitable use cases, failure modes, forbidden tactics and evaluation rubric.
- Treat clickbait as a risk classification; allow curiosity only when the content delivers the promise.
- Keep StyleProfile as creator voice. Resolve purpose, package style and creator voice independently with explicit precedence.
- Propagate configuration through request → prompt → candidate metadata → persisted asset/package lineage.
- Add tests proving each selected style affects title, thumbnail concept, description and supporting metadata coherently, while voice fidelity remains independently controlled.
- Preserve existing output schema or introduce a backward-compatible versioned extension; do not break current consumers.

Exit gate: selecting a package style demonstrably changes the full package in the requested direction without factual/policy regressions.

### Phase 4 — Package-first generation and evaluation

**Goal:** improve strategic diversity and candidate quality.

Actions:
- Generate a concise strategy brief: content promise, intended viewer, purpose, creative direction, evidence basis and known uncertainty.
- Generate genuinely distinct package concepts before field-level realization.
- Ensure each candidate contains title, thumbnail concept/prompt, description, tags, category and applicable chapters/settings; add derivative assets only when requested.
- Evaluate factual support, promise/content alignment, title-thumbnail complementarity, audience/channel fit, search relevance, browse clarity, novelty, creator voice and platform compliance.
- Apply hard gates before purpose-weighted ranking; show score dimensions, explanations, evidence references and trade-offs rather than one opaque score.
- Support similar/balanced/diverse/experimental diversity settings and adaptive generation depth.
- Keep per-field Generate/Refine/Alternatives/Analyze/Compare/History behavior available.

Exit gate: candidate comparison displays complete packages, hard failures, uncertainty and differentiated strengths; manual edits are preserved.

### Phase 5 — Canonical persistence and publishing integration

**Goal:** the selected package is exactly what Publisher approves and sends.

Actions:
- Confirm metadata assets are stored and selected through ContentBuild / Video Package / Asset Engine owners.
- Confirm PublishingPackageProjection remains read-only and derives from canonical ContentBuild and Video Package state.
- Verify approved snapshot captures the exact selected metadata and asset IDs/revisions.
- Verify save/reload, version history, manual edits, candidate reapply, scheduling and publish recovery.
- Keep generation, selection, application, approval, upload and publication as distinct events.
- Verify connected account/channel binding and permission checks; fail closed on identity mismatch or missing authorization.
- Make Manager reuse the same metadata capability for already-published videos with explicit before/after confirmation and write controls.

Exit gate: selected candidate survives reload and produces the exact approved publication snapshot; no silent apply or publish occurs.

### Phase 6 — Outcome attribution, experiments and learning

**Goal:** connect what was published to what happened.

Actions:
- Record immutable metadata change and package selection/application events using existing event/Asset Engine/outcome owners.
- Attribute each measurement checkpoint to the exact published package/version and YouTube video/channel identity.
- Compare only compatible windows and traffic sources; record video age, exposure, sample size, changes and confounders.
- Distinguish observed metrics from correlation, hypothesis, experiment and validated conclusion.
- Use native YouTube testing only where current product/account capabilities support it; otherwise provide manual/observational comparison without claiming automated randomized testing.
- Promote reusable patterns through existing Brain / Channel Knowledge learning governance, with confidence and scope.

Exit gate: a published metadata version can be traced to measured outcomes, and insufficient evidence prevents overconfident learning.

### Phase 7 — Studio Hub surface integration and certification

**Goal:** one capability is consistently available in the correct workflow homes.

Actions:
- Publisher: pre-publication strategy, generation, comparison, selection, readiness and explicit publish.
- Manager: current-state analysis, proposed optimization, version comparison and explicit update.
- Metadata Master: advanced shared intelligence view, not a separate persistence or runtime owner.
- ContentBuild / Project: pass canonical content identity and receive selected strategy/assets.
- Content Analysis: supply findings and consume attributable outcomes.
- Thumbnail Studio / Asset Engine: render selected concepts into actual assets with lineage.
- Channel Profile / Settings: expose confirmed context and creator voice controls.
- Brain / Evidence / Analytics: expose evidence provenance and learning state.
- Register shared surfaces through existing SubToolbox conventions and reuse Studio Controls.

Run focused unit/contract tests, typecheck, lint where applicable, production build, architecture/governance audits, and browser-level Publisher/Manager journeys. Test desktop and mobile, empty/loading/error/stale/conflict states, keyboard access and responsive candidate comparison.

Exit gate: all surfaces use the same contracts and owners; tests and real rendered workflows verify behavior.

## 5. Required contracts and schemas

Do not create all of these as new files automatically. First search existing types and extend the narrowest canonical owner.

- MetadataGenerationRequest: operation identity, scope, channel/account binding, content identity/revisions, requested fields, purpose, style, voice profile reference, constraints, diversity and depth.
- MetadataContextEnvelope: task-specific context/evidence references, scope, freshness, confidence/quality, omissions and budget.
- MetadataPackageCandidate: candidate identity, core promise, audience rationale, field values/assets, purpose/style, evidence references, scores, risks and lineage.
- MetadataEvaluation: hard gates, dimension scores, explanation, uncertainty and reviewer/model provenance.
- MetadataApplicationEvent: explicit creator choice, source candidate, before/after values and resulting canonical asset/package revision.
- MetadataOutcomeAttribution: published video/account/package version, measurement window, metric definitions, comparability, exposure and confounders.
- MetadataLearningCandidate: scoped observation/hypothesis/conclusion, evidence, confidence, expiry/review and governed promotion state.

All persisted contracts must be versioned and backward-compatible where possible. Prefer existing AssetRecord, operation receipts, package fields and event contracts over parallel stores.

## 6. Test-first verification matrix

| Contract | Required proof |
| --- | --- |
| Identity and scope | Wrong channel/account/project/package is rejected; IDs/revisions preserved |
| Context | Relevant evidence selected; budget enforced; omissions and conflicts retained |
| Evidence | Provenance, sourceRef, freshness and scope match survive prompt/result |
| Purpose/style/voice | Independent selection and precedence; field-specific behavior; voice not overwritten |
| Gemini governance | Prompt/model/schema/operation attribution; retries, rate limits, errors and usage |
| Structured output | Valid schema; missing fields/duplicate candidates/blocking rubric findings rejected |
| Package coherence | Title/thumbnail/description/tags/chapters align with actual content |
| Truth and policy | Unsupported claims, deceptive promises and platform-invalid values blocked |
| Candidate quality | Distinct candidates, explainable dimensions, no opaque guaranteed-performance score |
| Persistence | Selection, edits, version, reload and approved snapshot match |
| Publisher/Manager | Explicit actions, correct account, safe write, idempotency and recovery |
| Outcome learning | Exact published version attribution; comparable windows; confounders; insufficient-data handling |
| UX/accessibility | Responsive layouts, keyboard/screen reader, empty/error/loading states |

Use the repository's current package scripts and established test runners discovered during Phase 0; do not invent command names.

## 7. Work packaging for speed

Work in vertical slices with minimal overlap:

1. Baseline audit and task reconciliation.
2. Generation contract + existing strategy caller.
3. Context/evidence propagation.
4. Purpose/style/voice propagation and tests.
5. Complete package generation/evaluation.
6. Persistence/approval/publish verification.
7. Outcome attribution/learning.
8. Publisher/Manager UI coverage and final certification.

Parallelize only independent audits or documentation/test inventory. Do not parallelize edits to shared canonical contracts, prompt registry, registry.json, Task Index HTML or the same caller. Land small PRs against the designated working branch, not production or an unrelated default branch. Keep each PR reviewable and preserve source provenance.

## 8. Risks and controls

- **Parallel architecture:** prevent new databases, brokers, model clients and page shells.
- **Stale plan assumptions:** re-open every cited file on the actual implementation branch.
- **Style explosion:** start with the existing nineteen styles and a small distinct extension set; avoid a giant untestable taxonomy.
- **Prompt-only illusion:** require caller propagation and runtime tests, not merely prompt text.
- **SEO overclaim:** no guaranteed ranking, impressions or views; no invented keyword metrics.
- **Misleading clickbait:** factual and promise-alignment gates are blocking.
- **Wrong account:** bind every operation to explicit authenticated channel/account scope.
- **History ambiguity:** attribute changes to exact package versions and preserve confounders.
- **Scope creep:** complete the minimum coherent vertical slice before advanced research, autonomous advisor or broad portfolio features.

## 9. Definition of done

- Domain authority, master resource and implementation plan are registered and discoverable.
- Existing metadata docs are reconciled and linked, not duplicated or discarded.
- One canonical governed generation pathway is used by Publisher and Manager.
- Context/evidence/creator voice/purpose/package style are independently and correctly propagated.
- Gemini output is structured, attributable, validated and safely repairable.
- Complete package candidates are coherent, genuinely distinct, explainable and creator-controlled.
- Canonical asset/package lineage and approved publish snapshot are correct after reload/recovery.
- Published version is linked to comparable outcome evidence and governed learning.
- Focused tests, typecheck/build, architecture audits and real UI journeys pass.
- Task Index status and completion claims are updated only with evidence under Task Authority.
- A final receipt records exact branch/commit, files, tests, UI evidence, PRs and remaining limitations.


## PR 1 — Enforce review and request scope (implementation record)

**Branch:** `feature/metadata-pr1-clean-default-2026-12-30`  
**PR:** [#369 — Complete field-scoped metadata generation and review gates](https://github.com/ViewtubeConor/Viewtube/pull/369)  
**Status:** Draft; do not merge until the full PR 1 gate below is satisfied.

### Required contract
Extend the shared metadata request/result contract with:
- `scope: "field" | "package"`;
- operation type (generate/refine/repair, using the existing operation vocabulary where available);
- requested field for field-scoped work;
- applicable Project, ContentBuild, Video Package and context revisions/identities.

Keep legacy `SeoResult` consumers source-compatible. Field-scoped requests must instruct and validate only the requested field, must not silently fall back to package generation, and must preserve unrelated/manual edits. Package-scoped requests may produce coordinated complete candidates.

### Review eligibility rule
`needs_review` is diagnostic-only. Its findings remain visible in the trace/receipt, but its output must not enter selectable candidate state, versioned candidate assets, complete package options or handoffs. Failed generation, failed repair, malformed output and stale identity/revision context are also ineligible. Only `delivered` and `delivered_with_warnings` may proceed, with warnings retained for display.

### Implemented in this branch so far
- Added `assertMetadataGenerationSelectable` in `src/services/brain/creatorAssets.ts`; only `delivered` and `delivered_with_warnings` can proceed. Review reasons are included in the diagnostic error.
- Applied the eligibility gate before Publisher consumes generated output and before Metadata Master creates package options.
- Added a backwards-compatible `scope`, `operationType` and `targetField` contract to the shared GenerationWorkflow request/context manifest and AssetGenerator request/result record. Existing callers may omit these optional fields.
- Captured optional Video Package ID, version, ContentBuild revision and video ID alongside Project, channel, ContentBuild ID and ContentBuild revision. The shared creatorAssets entry points validate the Video Package identity before and after provider generation.
- Added a dedicated field strategy with a field-specific schema, prompt and rubric for title, description and tags. Publisher field actions and Video Uploader description generation now request only the targeted field; they do not call the complete-package strategy. Governed tag suggestions also carry field scope and use the shared review gate.
- Publisher resolves only the script plus targeted field context for field actions, records only that field's candidate versions and receipt, and leaves working values untouched until the creator explicitly applies a candidate. Video Uploader description generation updates only the target description after the creator explicitly invokes that action.
- Package generation remains on the existing `SeoResult` path. Metadata Master explicitly marks its request as package-scoped.
- Added focused tests for review eligibility, field strategy prompts/rubrics, field candidate mapping, GenerationWorkflow field-scope identity/revision propagation and Video Uploader's field-only path. Registered the field strategy in the governed prompt registry and source inventory.

### Remaining PR 1 work
1. Audit every candidate, versioned-asset, complete-set, saved-option and handoff promotion boundary, including consumers outside the known package-generator call sites and any direct AssetGenerator consumers.
2. Add a race regression where ContentBuild or Video Package identity changes while the provider is in flight, and verify no output can be promoted.
3. Ensure repair failure and malformed output retain useful diagnostics and cannot be promoted through alternate entry points.
4. Add regression coverage for Publisher field-action manual-edit preservation, package traceability, malformed output, failed repair, stale context and Metadata Master parity.
5. Execute focused Vitest tests, typecheck, build and all required CI checks on the latest branch commit.

### PR 1 merge gate
One Publisher package action yields traceable eligible candidates; one field action requests only that field; malformed output, failed repair and stale context cannot become selectable candidates or handoffs; Metadata Master enforces the same eligibility rule. Existing `SeoResult` consumers remain compatible. Run focused tests and the repository's required CI checks before merge.
