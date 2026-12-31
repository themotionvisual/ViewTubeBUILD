# Metadata Intelligence — Master Architecture & Generation Resource

**Date:** 2026-12-30  
**Status:** Canonical domain resource; implementation is partial and requires source-level certification  
**Domain Authority:** docs/domains/METADATA_INTELLIGENCE.md  
**Implementation Plan:** docs/domains/metadata-intelligence/IMPLEMENTATION_PLAN.md  
**Parent:** ViewTube Sovereign Master System

## 1. Executive architecture decision

Complete the existing Integrated Metadata System. Do not restart it.

The October 6 product architecture already defines shared metadata intelligence, full-package generation, field-level operations, purpose/style separation, candidate ranking, Publisher/Manager handoffs and outcome learning. Later source and feature reconciliation show real implementation footholds: governed creator-asset generation, a versioned video-publisher SEO strategy, StyleProfile, canonical ContentBuild and Video Package ownership, PublishingPackageProjection, approved publish snapshots, and post-publication outcome primitives.

The fastest safe route is to connect, verify and complete these existing components. Do not create a new Metadata Engine database, parallel Brain, second evidence resolver, second analytics store, independent Gemini client, or competing publishing-package persistence.

## 2. Product outcome

For every planned or existing video, the system should help the creator answer:

- What is the strongest truthful angle for this specific video?
- Who is the intended viewer, and what motivation or question brings them to it?
- Which purpose and package-level creative direction best fit the opportunity?
- What title, thumbnail concept, description, tags, chapters and supporting assets work together?
- What evidence supports each factual claim and strategic recommendation?
- Which complete candidate is strongest, why, and with what uncertainty?
- What did the creator select and actually publish?
- What happened afterward, and what can safely be learned?

Optimize for qualified discovery, viewer choice, sustained attention, satisfaction and durable channel growth—not clicks in isolation. No system can guarantee impressions, views, rankings or virality. Search ranking and recommendation distribution remain platform-controlled.

## 3. Canonical product ownership

| System | Owns | Metadata integration |
| --- | --- | --- |
| Projects / ContentBuild / Video Package | Content identity, source material, creative assets, revisions and project context | Supply the canonical video and asset context |
| Channel Profile / Channel Knowledge | Confirmed channel facts, audience, niche, goals and durable creator preferences | Supply scoped creator/channel context |
| BrainRuntime / BrainContextBroker | Reasoning, task-specific context selection, evidence planning and orchestration | Coordinate metadata operations |
| Evidence / analytics-canon / VT-SYNC | Evidence identity, provenance, freshness, analytics truth and metric comparability | Supply measured facts and limitations |
| StyleProfile | Creator's enduring voice and stylometric fidelity | Preserve the creator's voice |
| Metadata Intelligence | Purpose, package creative direction, generation contracts, coherence and evaluation policy | Own metadata-specific strategy |
| AssetGenerator / Asset Engine | Governed generation, output records, asset identity, versions and lineage | Generate and record metadata assets |
| Gemini provider / model gateway | Model execution, routing, capability and attribution | Execute governed specialist calls |
| Publisher | Unpublished content preparation, approval, schedule and publication | Present, apply and publish explicitly approved package |
| Manager | Already-published video management | Analyze and propose changes under explicit creator action |
| Content Analysis / Analytics | Outcome analysis and measurement | Compare actual outcomes and promote validated learning |
| Toolbox / Studio Controls | Shared UI shell and controls | Render consistent capability surfaces |

Metadata Master is an advanced shared intelligence view/subtoolbox, not an independent application or persistence owner. Publisher and Manager remain the natural workflow homes.

## 4. Three independent configuration dimensions

A generation request must keep these dimensions separate:

### 4.1 Purpose — what the package should accomplish

The existing prompt specification already lists objectives including search discoverability, browse appeal, suggested-video appeal, CTR, clarity, curiosity, authority, education, entertainment, conversion, subscriber growth, topical relevance, niche authority, evergreen longevity, launch momentum and audience reactivation.

Treat purpose as a goal with measurable evaluation criteria, not a promise of outcome. Multiple objectives may be selected, but conflicts must be made explicit and resolved by priority.

### 4.2 Package creative direction — how this video should communicate

The existing nineteen styles remain the starting vocabulary:

- Direct
- Concise
- Conversational
- Authoritative
- Educational
- Dramatic
- Curiosity-driven
- Understated
- Energetic
- Technical
- Beginner-friendly
- Premium
- Playful
- Documentary
- News-like
- Story-driven
- Contrarian
- Minimalist
- Brand-specific

Extend the registry with clearly defined package-level directions where they add a distinct strategy:

- Suspenseful / mystery-led
- Investigative
- Cinematic / epic
- Emotional
- High-curiosity
- Provocative / controversial
- Urgent / timely
- Revelation-led
- Search-first / explanatory
- Browse-first / story-led

Do not treat this list as proof that selectable runtime controls already exist. The implementation plan requires a registry, definitions, constraints, prompt mapping and tests.

**Clickbait is a risk/technique classification, not an accuracy exception or a positive default style.** Permit bold curiosity and provocative framing only when the video delivers the implied promise. Label misleading or unsupported claims as blocking failures. A creator may request sensational intensity, but factual claims and platform policies remain hard constraints.

A style definition must include: intent, audience fit, emotional register, title patterns, thumbnail visual grammar, description framing, tag/topic treatment, suitable formats, failure modes, forbidden tactics, and an evaluation rubric. Styles guide all relevant package fields while allowing field-specific expression.

### 4.3 Creator voice — whose enduring voice it is

Reuse StyleProfile. It describes the channel/format/series voice, creator-editable descriptors, vocabulary, pacing, structure, exemplars, confidence and contradictions. It must not be replaced by the temporary package style.

Resolution order:
1. Hard factual, legal, platform and creator constraints.
2. Explicit per-operation creator instruction.
3. Selected package purpose and creative direction.
4. Applicable creator voice profile.
5. Default field conventions.

When constraints conflict, return a visible conflict or safe limitation; do not silently discard a higher-priority rule.

## 5. Canonical generation scope and actions

Retain the existing scope contract:

- Single field: generate/refine/analyze/alternatives/compare/history for one field.
- Selected fields: operate on an explicit field set.
- Complete package: generate coherent full-package candidates.
- Mixed: explicitly described combination of field and package operations.

Retain field actions: Manual, Generate, Refine, Alternatives, Analyze, Compare and History.

AI is optional. Refinement preserves current intent unless the creator asks to reposition. Alternatives do not silently replace selected values. Creator selection and application are explicit.

## 6. Metadata field model

The existing product-level UI order remains canonical and must not be changed by generation mode:

1. Video Upload
2. Title
3. Thumbnail
4. Visibility
5. Audience
6. Timestamps / chapters
7. Description
8. Location
9. Playlists
10. Community
11. AI Use
12. Tags
13. Category

Primary creative fields: title, thumbnail, description, tags and category. Supporting publication settings remain secondary and are validated against YouTube capabilities and the selected account. Community posts, pinned comments, Shorts scripts and social copy are related distribution assets, not substitutes for canonical YouTube video metadata.

Field contracts:

- **Title:** accurate subject recognition, specific angle, legibility, curiosity where earned, natural language and applicable platform limits.
- **Thumbnail:** concept and, where requested, generated image asset; clear focal subject, visual hierarchy, contrast, mobile readability and a promise complementary to—not duplicative of—the title. A text prompt is not a finished thumbnail.
- **Description:** compelling opening, accurate summary, useful context, natural relevant terms, chapters and sources/links where appropriate, clear calls to action without keyword stuffing.
- **Tags:** concise relevant entities, alternate spellings, names and topic variants. Tags are supporting metadata, not a substitute for a strong topic, title, thumbnail or viewer experience. Never invent search volume.
- **Chapters:** transcript/video-derived sections with verified timestamps and meaningful labels.
- **Category / visibility / audience / location / playlist / AI use:** validate values against the current YouTube API and account permissions; do not hallucinate unsupported fields or enum values.
- **Pinned comments, community posts, Shorts and social copy:** consistent derivative assets with their own destination and format constraints.

Character limits and platform requirements must be supplied from a versioned capability contract, not hardcoded from memory in prompts.

## 7. Canonical metadata context envelope

Every generation operation should receive one task-scoped context envelope assembled by the existing Brain context and evidence owners. The envelope is a request-time projection, not a new database.

Required identity and context categories:

- operation ID, request scope, requested fields and package candidate count;
- channel/account identity and exact authorization scope, without exposing credentials;
- Project ID, ContentBuild ID/revision, Video Package ID/revision and selected source/asset IDs;
- video concept, transcript/script, title, duration, format, topic, named entities and content-analysis findings where available;
- confirmed Channel Profile facts, audience, niche, goals and channel constraints;
- StyleProfile reference/version/confidence and creator-approved exemplars;
- selected purpose, creative direction, risk tolerance and diversity setting;
- relevant published videos, comparable packages and historical changes;
- evidence references with source, canonical record ID, channel scope, freshness, confidence/quality, observed date, limitations and evidence state;
- requested output schema, platform capability version and hard constraints.

The planner selects evidence by field relevance and context budget. Missing, stale, conflicting, unavailable and out-of-scope evidence remain distinct states. Missing data is not zero. Never substitute a different channel or infer an account from a display name.

Do not let UI components assemble their own reduced evidence packs or call Gemini directly. Retire such paths only after zero-caller and regression proof.

## 8. Gemini generation pipeline

Use the existing governed specialist pathway and extend it incrementally:

1. **Preflight:** validate operation, selected channel/account, ContentBuild identity, permissions needed for requested read operations, fields, count, constraints and schema.
2. **Context planning:** Brain resolves relevant creator/channel context and canonical evidence; record omissions and conflicts.
3. **Video understanding:** identify topic, subject, audience question, distinctive value, factual claims, entities, narrative and visual opportunities from actual source material.
4. **Opportunity framing:** evaluate search intent, browse/suggested positioning and audience fit using supplied evidence. Distinguish observed facts from hypotheses.
5. **Strategy construction:** choose or apply purpose, package style, creator voice, and risk/diversity constraints.
6. **Package concept generation:** create genuinely different package concepts before drafting every field; each concept has one core promise and audience rationale.
7. **Field realization:** generate title, thumbnail direction/asset prompt, description, tags, chapters and relevant derivative assets as a coherent set.
8. **Independent evaluation:** run schema, factual grounding, promise/content alignment, package coherence, channel/audience fit, SEO relevance, novelty, policy and creator-voice checks.
9. **Repair:** permit bounded repair for schema/contract failures; do not repair factual uncertainty by inventing.
10. **Rank and explain:** return dimension-level scores, evidence links, uncertainty, strengths, weaknesses and trade-offs.
11. **Creator review:** compare complete packages, refine fields, choose a candidate and explicitly apply it.
12. **Persist and hand off:** write through existing Asset Engine / ContentBuild / Video Package contracts and preserve operation lineage; Publisher owns approval and publication.

Use adaptive depth: routine field refinement can use a lightweight path; flagship packages can use deeper evidence retrieval, strategy diversity and independent review. Model choice and reasoning depth must follow provider capability and cost governance, not a hardcoded promise of a particular Gemini model.

## 9. Candidate evaluation and ranking

Use a transparent multi-objective evaluation. Suggested dimensions:

- factual accuracy and claim support (hard gate);
- content-to-promise alignment (hard gate);
- package coherence (hard gate);
- policy/platform compliance (hard gate);
- audience and channel fit;
- topic/search-intent relevance;
- browse clarity and curiosity;
- title/thumbnail complementarity;
- description usefulness and semantic coverage;
- creator voice fidelity;
- novelty/differentiation;
- readability/accessibility;
- evidence quality and freshness;
- predicted risks and uncertainty.

Do not collapse all dimensions into an opaque universal score. First enforce hard gates; then present weighted trade-offs based on the selected purpose. Keep observed evidence, model judgment and predicted performance separate. Ranking is decision support, not a forecast of views.

## 10. Package coherence contract

Every full candidate must include a package-level promise statement and audience rationale. Evaluate:

- title and thumbnail make one complementary promise;
- description reinforces the same promise and accurately previews the video;
- tags represent the actual topic/entities and do not imply unrelated subjects;
- chapters reflect the real video structure;
- category and settings match platform constraints;
- derivatives preserve the core idea while adapting to their destination;
- all factual claims have evidence or are clearly marked as creator-supplied/unverified.

A package fails if any field materially misrepresents the video, even if other fields score highly.

## 11. Research and discovery

Where enabled and supported, use evidence-backed research for:

- viewer search language and intent;
- relevant named entities, spelling variants and topic clusters;
- comparable public videos and packaging patterns;
- topical saturation and differentiation;
- evergreen versus timely opportunity;
- channel portfolio gaps and series relationships.

Record query/source, retrieval time, scope, source reliability and limitations. Public competitor view counts or titles do not reveal impressions, CTR, watch time or causal success. Do not reverse-engineer hidden metrics. Do not present keyword-volume estimates unless an actual trustworthy source supplies them.

## 12. YouTube account and platform integration

Use the authenticated account/channel binding and existing OAuth/session/API capability model. Respect granted scopes, account selection, channel identity and token lifecycle. Read-only research and analytics access must be distinguished from write permissions.

The system may prepare and validate fields before upload. Applying metadata, changing a published video's metadata, scheduling, uploading, and publishing are explicit creator actions handled by Publisher/Manager and the existing transaction/snapshot/recovery contracts. Do not treat generated recommendations as permission to mutate YouTube.

Revalidate current YouTube API field support, limits, policies and account permissions before write operations. Store no credentials in prompts, generated assets, evidence summaries or user-visible logs.

## 13. Persistence, identity and provenance

Use existing canonical owners:

- ContentBuild owns source and selected creative asset references/revisions.
- Video Package owns its canonical packaging/publication configuration.
- Asset Engine owns generated asset records, versions and lineage.
- PublishingPackageProjection remains read-only; it projects ContentBuild and Video Package state.
- ApprovedPublishSnapshot and PublishTransaction preserve the approved publication payload and transaction identity.
- Existing metadata-change and post-publication outcome systems record events and attribution.

Every generation operation should preserve: operation ID, channel/account scope, project/content/package identity and revision, requested scope, purpose, style, StyleProfile reference/version, evidence references/snapshot identity, prompt ID/version, provider/model/actual served model where available, schema version, candidate IDs, validation findings, creator selection/application event and resulting asset/package version.

Do not create a parallel package database or duplicate analytics/evidence persistence to store this information. Extend canonical event/asset contracts only where an audited gap requires it.

## 14. Learning and experimentation

Connect the exact published package/version to available analytics checkpoints. Compare appropriate time windows and traffic sources. Record exposure/sample size, data freshness, video age, changes made during the observation period, content/topic differences and known confounders.

Support native YouTube title/thumbnail experiments only when the account, product surface and API/tooling actually support them. Otherwise offer documented manual comparison or staged observation, not a fictitious automated A/B testing feature.

Separate:
- observation: what the data directly reports;
- association: what changed alongside an outcome;
- hypothesis: a plausible explanation not yet established;
- experiment: a defined comparison with assignment and outcome;
- conclusion: supported only when evidence and comparability are adequate;
- learning candidate: proposed reusable pattern;
- promoted knowledge: accepted through the existing Brain/Channel Knowledge learning governance.

Do not train on or silently promote one video's outcome as a universal rule. Learn conditionally by topic, format, audience, traffic source, channel state and strategy.

## 15. Studio Hub experience and integration surfaces

- **Video Publisher:** primary pre-publication workspace; field-level actions and complete-package strategy/review; explicit selection, readiness, approval and publication.
- **Video Manager:** same shared capability for already-published content; analyze current metadata and propose changes with before/after context; explicit confirmation for writes.
- **Metadata Master:** advanced intelligence view embedded as a shared SubToolbox/page, context-bound to the current video/package; not a new source of truth.
- **ContentBuild / Project Builder:** pass source identity, brief, script/transcript, assets, goals and phase; receive selected metadata strategy and asset references without owning metadata history separately.
- **Content Analysis:** consume actual content and performance evidence; provide analysis to generation and receive metadata/outcome associations.
- **Thumbnail Studio / Asset Engine:** create real thumbnail assets from selected concepts and preserve lineage; prompt text alone is not a rendered image.
- **Channel Profile / Settings:** provide confirmed audience, niche, goals, channel facts and creator preferences.
- **AI Brain:** orchestrate context, evidence, reasoning and governed model calls.
- **Evidence Explorer / Analytics:** expose source quality, scope, freshness, metrics and limitations.
- **SubToolbox registry:** register shared UI capability through existing composition and routing conventions; no parallel page shell.

## 16. Quality, privacy and safety requirements

- Treat user/channel data as account-scoped and least-privilege.
- Do not expose provider credentials or tokens to model prompts or logs.
- Use source attribution for factual historical/educational claims.
- Distinguish creator-provided claims from independently verified claims.
- Avoid deceptive, impersonating, discriminatory, policy-violating or spammy metadata.
- Do not keyword-stuff descriptions or tags.
- Provide accessible candidate comparison and explainable differences.
- Preserve creator edits and explicit selections; never silently overwrite manual work.
- Fail closed on wrong channel, missing authorization, unresolved identity, invalid schema, unsupported platform field, or blocking factual mismatch.

## 17. Canonical source and reference inventory

### Existing metadata design documents

- docs/product/studio-hub/INTEGRATED_METADATA_SYSTEM_MASTER_PLAN_2026-10-06.md
- docs/product/studio-hub/INTEGRATED_METADATA_SYSTEM_EXECUTION_PLAN_2026-10-06.md
- docs/product/studio-hub/INTEGRATED_METADATA_BACKEND_AI_BRAIN_PLAN_2026-10-06.md
- docs/product/studio-hub/METADATA_GENERATION_PROMPT_SYSTEM_2026-10-06.md
- docs/product/studio-hub/METADATA_INTELLIGENCE_HISTORY_AND_ANALYTICS_ARCHITECTURE_2026-10-06.md
- docs/product/studio-hub/VIDEO_PUBLISHER_MANAGER_HYBRID_UI_PLAN_2026-10-06.md
- docs/product/studio-hub/METADATA_SYSTEM_FRONTEND_COMPONENT_CATALOG_2026-10-06.md
- docs/product/studio-hub/INTEGRATED_METADATA_SYSTEM_MOC_2026-10-06.md
- docs/brain/VIEWTUBE_COMPLETE_PROMPT_INVENTORY.md

### Implementation anchors to re-audit

- src/services/brain/creatorAssets.ts
- src/services/brain/AssetGenerator.ts
- src/services/brain/assetStrategies/videoPublisherSeo.ts
- src/services/brain/StyleProfile.ts and styleMetrics.ts
- src/services/brain/BrainContextBroker.ts / current Creator Context resolver
- src/services/brain/EvidenceIntelligenceResolver.ts / BrainEvidenceQuality.ts / EvidenceRecord.ts
- src/services/asset-engine/ContentBuildRepository.ts
- src/services/asset-engine/PublishingPackageProjection.ts
- src/services/asset-engine/ApprovedPublishSnapshot.ts
- src/services/asset-engine/PublishTransaction.ts
- src/views/VideoPublisher.tsx and src/views/VideoManager.tsx
- src/components/PublisherMetadataPackageOptions.tsx
- src/components/metadata/PublishingControls.tsx
- src/components/subtoolbox/registry.ts
- existing metadata history and post-publication outcome pipeline files/tests

## 18. Existing capability maturity — do not overclaim

The repository feature reconciliation records FTR-032 as partial/mixed maturity: metadata options and publishing controls exist, but actual generator callers, purpose/intensity/style propagation, package persistence, comparison and creator approval need verification. FTR-033 has a read-only Publishing Package projection and approved snapshot layer, with persistence/caller integration requiring verification. FTR-034 has documented history/analytics architecture and partial event/outcome primitives, but no proof of a complete durable creator-facing experiment ledger.

The known SEO strategy is versioned as video-publisher-seo-package-v1 and already requests title candidates with thumbnail prompts/text, descriptions, tags, category, pinned comments, community posts, Shorts and social copy. Its evidence classes are currently channel_profile and top_videos; its prompt includes Google Search and evidence limitations. This is a strong existing foothold, not proof of the full context envelope or package-level style selection.

The StyleProfile source is creator-voice modeling, not the package-style registry. Preserve that distinction.

## 19. Success measures

Measure what the platform and data actually expose:

- percentage of operations with correct channel/content identity and complete context provenance;
- percentage of factual claims supported or explicitly marked uncertain;
- schema-valid candidate rate and repair rate;
- package-coherence and content-truth pass rate;
- creator acceptance, edit distance and time-to-approved-package;
- generation latency and provider/model cost;
- completeness of published-version attribution;
- analytics coverage and comparable outcome windows;
- quality of learning candidates and false-promotion rate;
- CTR, impressions, views, watch time and retention only with metric definitions, traffic source, date window and denominator.

Do not optimize one metric at the expense of viewer satisfaction or trust.

## 20. Operating rule

Before any implementation: inspect current canonical authorities, search Task Index for existing task IDs, classify work as continuation/expansion/duplicate/new, identify the owning code and tests, then implement the smallest end-to-end vertical slice. Preserve prior documents and provenance. Report verified facts separately from design proposals and remaining unknowns.


---

# Product & Experience Specification — The Metadata Intelligence Command Center

**Added:** 2026-12-30  
**Purpose:** Preserve the complete product vision, interaction model, integration design and creator experience brief developed for the Metadata Intelligence domain.  
**Status:** Product/design specification; described capabilities are target-state requirements, not claims of existing implementation.

## 1. Product vision

Metadata Intelligence is ViewTube's unified AI-powered publishing intelligence system. It helps YouTube creators understand their content, identify its strongest audience and discovery opportunities, develop compelling creative strategies, generate coordinated metadata packages, publish confidently, and learn from actual performance.

It combines the capabilities of a YouTube strategist, SEO researcher, creative director, thumbnail consultant, metadata specialist, channel analyst, and publishing assistant into one connected experience.

Its purpose is not simply to generate more titles or descriptions. Its purpose is to improve the entire process through which a video is positioned, discovered, selected, watched, and connected to the rest of a channel.

The system should help creators answer five essential questions:

1. What makes this video valuable and interesting?
2. Who is most likely to want to watch it?
3. How should it be positioned to attract those viewers?
4. What complete publishing package gives it the strongest opportunity?
5. What can we learn after publication to improve the next video?

The system should be powerful enough for professional creator teams while remaining understandable and useful to an independent creator.

## 2. The central experience

Metadata Intelligence is a dedicated domain within Studio Hub, accessible as a first-class workspace and integrated throughout the rest of ViewTube.

It has two complementary modes:

- **Strategic Workspace:** research, planning, generation, comparison, evaluation and learning.
- **Publishing Workspace:** prepare, edit, approve and hand off the selected package to Video Publisher or Video Manager.

The creator retains the ability to work manually. AI is an intelligent assistant, not a requirement or an authority over creator decisions.

## 3. Main interface and navigation

The primary Metadata Intelligence screen is a sophisticated, information-dense creator workspace with a clear visual hierarchy.

### Global workspace header

Show:

- Current project and video identity.
- Connected YouTube channel.
- ContentBuild and package status.
- Current publishing stage.
- Last context and analytics refresh.
- AI generation status and usage where relevant.

The user should always understand which video, project, channel and package they are working with.

### Primary navigation

**Overview**
- Video readiness and metadata health.
- Recommended strategy.
- Important research findings.
- Strongest package candidate.
- Outstanding decisions and actions.
- Publishing readiness.

**Strategy & Research**
- Audience and viewer intent.
- Topic and keyword opportunities.
- Research dossier.
- Competitor and comparable-video analysis.
- Creative styles and positioning.
- Evidence and confidence.

**Package Studio**
- Complete metadata package generation.
- Multiple strategic concepts.
- Title and thumbnail pairing.
- Descriptions, tags, chapters and other publishing fields.
- Editing, alternatives, refinement and comparison.
- Package scoring and selection.

**Visual Creative**
- Thumbnail concepts.
- Image and asset generation.
- Composition and visual hierarchy.
- Title–thumbnail alignment.
- Asset Engine integration.
- Thumbnail variants and testing.

**Performance Intelligence**
- Impressions and click-through rate.
- Views and traffic sources.
- Audience retention.
- New versus returning viewers where available.
- Historical comparisons.
- Optimization recommendations.

**History & Learning**
- Generated and published package versions.
- Manual changes.
- AI recommendations.
- Publication events.
- Performance outcomes.
- Learned channel patterns and strategy history.

## 4. Intelligent generation workflow

### Stage A — Understand the video

Automatically retrieve relevant information from the existing ContentBuild and canonical Video Package.

Inputs include:
- Video topic and premise.
- Script and transcript.
- Actual video or relevant visual assets.
- Content analysis.
- Key subjects, events, people, places and terminology.
- Intended audience and creator objectives.
- Existing metadata and publishing decisions.

Gemini first produces a concise understanding of the video's strongest selling points, factual boundaries and distinctive value.

### Stage B — Understand the opportunity

Combine the video's content with channel and audience intelligence.

Retrieve:
- Creator profile and voice.
- Channel profile and channel context.
- Audience characteristics and interests.
- Relevant channel history.
- Historical metadata performance.
- Available YouTube analytics.
- Relevant evidence and research.
- Comparable public videos and topic trends.

Identify possible search, browse, suggested-video, audience and positioning opportunities. Distinguish actual evidence from hypotheses. Do not represent predictions as guaranteed outcomes.

### Stage C — Develop creative strategies

Before generating individual fields, develop several different complete packaging strategies.

Each strategy defines:
- Target viewer.
- Primary objective.
- Central creative angle.
- Desired emotional or intellectual response.
- Title approach.
- Thumbnail concept.
- Description positioning.
- Search terminology.
- Supporting metadata approach.
- Risks and factual limitations.

The creator can select a strategy or ask Gemini to explore more alternatives.

### Stage D — Generate complete packages

Generate several coherent packages, not disconnected lists of titles and descriptions.

Every package should include relevant publishing fields:
- Title.
- Thumbnail concept and associated asset.
- Description.
- Tags.
- Chapters and timestamps.
- Category.
- Playlist recommendations.
- Relevant location and other applicable metadata.
- Supporting community or pinned-comment copy when requested.

The system should generate different approaches, such as documentary, suspenseful, curiosity-driven, educational, authoritative, cinematic, historical, provocative and search-focused.

Creator voice, creative style and generation purpose remain separate controls.

### Stage E — Evaluate and rank

Evaluate packages using multiple independent dimensions:
- Factual accuracy.
- Content alignment.
- Audience relevance.
- Search relevance.
- Browse appeal.
- Title clarity.
- Thumbnail strength.
- Title–thumbnail coherence.
- Description quality.
- Keyword relevance.
- Novelty and differentiation.
- Creator voice alignment.
- Evidence strength.
- Risk of misleading expectations.

Show explanations for recommendations, not just unexplained scores.

Allow the creator to compare packages and choose the final direction.

### Stage F — Approve and publish

Once selected, the package becomes the approved publishing version. Pass it to the existing Video Publisher workflow, preserving canonical ContentBuild, package identity and publication state.

Do not create a competing publishing engine.

## 5. Gemini intelligence system

Gemini is the primary creative and reasoning engine, coordinated through the existing AI Brain and governed model infrastructure.

Its specialist responsibilities are:
1. Content understanding.
2. Context and evidence planning.
3. Audience and search-intent analysis.
4. Topic and positioning research.
5. Creative strategy development.
6. Complete metadata generation.
7. Thumbnail concept development.
8. Package evaluation.
9. Factual and consistency validation.
10. Performance analysis and optimization recommendations.

Each operation uses structured inputs and outputs, identifiable prompt versions, model attribution and recorded provenance.

Extend the existing specialist video-publisher SEO strategy and AssetGenerator architecture rather than replacing them.

## 6. Intelligence connections

Metadata Intelligence consumes existing ViewTube capabilities through their established interfaces.

### AI Brain
- Coordinates specialist tasks.
- Retrieves relevant creator and channel context.
- Constructs generation context.
- Selects models and prompts.
- Records operations and provenance.
- Makes intelligence available throughout Studio Hub.

### Evidence Intelligence
- Retrieves video-specific facts and sources.
- Scores relevance and confidence.
- Distinguishes verified facts from inference.
- Supplies evidence to generation and evaluation.
- Records which evidence supports important recommendations.

### Channel Profile and Channel Context
- Supplies channel identity, niche, audience, goals, creator preferences and channel positioning.
- Identifies missing or contradictory context.
- Improves recommendations as the channel profile evolves.

### YouTube Account Integration
- Uses the authenticated channel connection.
- Retrieves authorized channel, video and analytics information.
- Associates publishing actions with the correct channel.
- Preserves account permissions and approval boundaries.

### ContentBuild and Asset Engine
- Supplies authoritative content and source assets.
- Connects generated thumbnail and creative assets to the correct project.
- Maintains associations between assets, metadata and package versions.

### Content Analysis
- Identifies the video's strongest facts, moments, narrative structure and audience-relevant themes.
- Provides insights for package creation and post-publication review.

### Video Publisher
- Receives the approved new-video package.
- Handles publishing configuration, review and publication.

### Video Manager
- Applies the same intelligence to already-published videos.
- Supports carefully reviewed metadata changes and optimization.

### Analytics and History
- Associates published package versions with subsequent outcomes.
- Makes performance evidence available to future generation and strategy decisions.

## 7. Visual design direction

The interface should feel like a professional creator operating system rather than a conventional AI chatbot.

Use the existing ViewTube and Studio Controls design language, canonical primitives, sizing rules, typography, controls and shared components. Avoid creating a second design system.

Emphasize:
- Strong information hierarchy.
- Compact, readable data presentation.
- Clear section organization.
- Consistent split controls and field geometry.
- Reusable elements and compositions.
- Precise status indicators.
- Minimal unnecessary decoration.
- Responsive layouts for desktop and mobile.

The most important screen is the **Package Studio**. Its central region shows complete creative package candidates in a comparison-oriented workspace. Each candidate communicates its strategy, title, thumbnail, description opening and evaluation results without requiring navigation through unrelated tools.

Selecting a candidate opens its complete editable package. The creator can refine one field, regenerate selected fields, or regenerate the entire package while preserving the chosen strategy and relevant context.

## 8. Performance and learning

After publication, the system continues working.

Monitor available YouTube performance information and compare results against the exact package version that was published.

Help distinguish:
- Low impressions from weak click-through performance.
- Strong click-through from weak retention.
- Search discovery from browse and suggested-video discovery.
- Audience mismatch from packaging problems.
- Temporary fluctuations from meaningful performance patterns.

Recommend specific actions only when sufficient evidence exists.

Where YouTube's available experimentation capabilities permit, support controlled title and thumbnail experiments. Historical learning must be contextual: a successful title pattern for one topic must not automatically become a rule for every video.

## 9. Technical and architectural principles

Reuse existing canonical ViewTube architecture:

- Project owns project identity.
- ContentBuild owns source content and content identity.
- The canonical Video Package owns the structured video package.
- Asset Engine owns generated assets and variants.
- Publishing Package represents the approved publication package and its versions.
- Video Publisher owns new-video publishing.
- Video Manager owns already-published video changes.
- AI Brain coordinates intelligence.
- Evidence Intelligence supplies grounded context.
- Analytics remains the measurement authority.
- History preserves immutable provenance and events.
- Toolbox and Studio Controls provide the shared UI system.

Do not introduce a competing metadata database, separate channel profile, duplicate analytics store or independent AI orchestration layer.

Use the existing Gemini credentials arrangement and governance unless a separate change is explicitly approved.

Every state-changing operation must be auditable. Publication and changes to live videos require the appropriate user approval.

## 10. Exceptional end-to-end experience

A creator opens a video project. ViewTube already understands the video, its assets, the channel, its audience and relevant history.

Metadata Intelligence identifies the video's strongest opportunity, explains the reasoning and proposes several distinctive strategies.

Gemini generates complete packages. The system evaluates them, checks factual accuracy, aligns thumbnails and titles, and identifies the strongest alternatives.

The creator compares the options, makes adjustments and approves a package.

Video Publisher takes over and publishes it.

After publication, Metadata Intelligence monitors performance, identifies opportunities and records what was learned.

That learning improves the next video.

The result is a continuous publishing intelligence system that becomes more useful as the creator uses ViewTube.

## 11. Definition of success

A successful implementation should:
- Reduce the time required to prepare high-quality publishing packages.
- Produce more accurate and distinctive metadata.
- Improve the consistency of title and thumbnail concepts.
- Make channel and video intelligence available across Studio Hub.
- Give creators clear reasons for AI recommendations.
- Improve the quality of publishing decisions.
- Connect publication history to actual performance.
- Make the system progressively more knowledgeable about each channel.
- Preserve creator control and existing application architecture.

**Ultimate vision:** ViewTube should not merely help creators upload videos. It should help them make better publishing decisions, reach the right audiences and continuously improve their ability to grow their channels.

## 12. Signature product experiences

Three experiences should define the product:

### A. Opportunity Briefing
Before generation, show the creator what makes this particular video worth clicking on, who it should reach, and which positioning opportunities have evidence behind them.

### B. Package Studio
Compare complete strategies side by side. This is the signature experience: a creator choosing between fully developed publishing concepts, not scrolling through 30 AI-generated titles.

### C. Growth Intelligence Loop
Connect published packages to actual performance, identify what needs attention, and use validated learning to make future recommendations more relevant.

## 13. Competitive capability benchmarks

The following products were identified as useful capability references, not mandatory dependencies:

- **TubeIQ** — channel DNA, competitor outliers and evidence-backed topic opportunities. https://tubeiq.org
- **Thumbalyze** — thumbnail evaluation, visual suggestions and mobile readability. https://www.thumbalyze.com
- **TitleGen** — channel-aligned titles, descriptions, tags and timestamps. https://titlegen.ai
- **Viewlytics** — channel diagnostics, CTR patterns and prioritized recommendations. https://www.viewlytics.co.in

The objective is to deliver useful capabilities through ViewTube's existing systems wherever possible, rather than introduce unnecessary external dependencies.

## 14. Product decision: a destination and a capability

Metadata Intelligence is both a dedicated destination and a shared capability.

It has its own sophisticated workspace, but its intelligence appears contextually wherever creators work:

- ContentBuild: discover the strongest content angle.
- Asset Engine: develop the visual packaging.
- Video Publisher: prepare and approve the package.
- Video Manager: improve existing videos.
- AI Brain: understand and coordinate.
- Analytics: learn and recommend.

This is how it becomes genuinely integrated rather than another isolated Studio Hub page.

**Architectural priority:** finish the existing system by connecting existing code and contracts before creating new infrastructure. The existing metadata generation strategy, Brain context broker, evidence resolver, creator StyleProfile, Asset Engine and Publishing Package projection are the foundation.

The specification describes the target product and design; it does not assert that the screens or integrations are already implemented.


## Implementation control — PR 1 review and request scope

PR 1 is the first executable slice of the five-PR completion roadmap. Its shared contract must distinguish field-scoped and package-scoped requests, operation type, target field, and relevant canonical identities/revisions while preserving existing `SeoResult` consumers. Field actions must request and validate only their target field and must preserve unrelated manual edits.

**Eligibility invariant:** `needs_review` is diagnostic-only. Findings remain available in the trace/receipt, but blocked output cannot become a selectable candidate, versioned candidate asset, complete package option, or handoff. Failed generation/repair, malformed output and stale context are likewise ineligible. Only `delivered` and `delivered_with_warnings` can be promoted; warnings remain visible.

The initial PR 1 code slice adds a shared eligibility assertion in `creatorAssets.ts` and enforces it in Video Publisher and Metadata Master before consuming generated output. This is not completion of PR 1 now has a backward-compatible field/package scope contract, a dedicated field-only title/description/tags strategy, and a shared review-eligibility gate covering governed SEO package callers and tag suggestions. Publisher field actions and Video Uploader description generation request only their target field; Publisher preserves manual working values until explicit candidate application. Generation records capture Project, channel, ContentBuild and optional Video Package identity/revisions; provider-return and pre-promotion checks reject stale context. The field strategy is registered in the prompt governance inventory. The remaining work is a complete audit of every promotion/handoff boundary plus race and CI verification. See `IMPLEMENTATION_PLAN.md` for the detailed implementation record and merge gate.
