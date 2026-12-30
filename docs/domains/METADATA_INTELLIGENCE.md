# Metadata Intelligence Domain Authority

**Production Date:** 2026-12-30  
**Last Edited:** 2026-12-30  
**Class:** DOMAIN_AUTHORITY  
**Status:** ACTIVE — implementation maturity is partial and certification remains evidence-gated  
**Concern:** metadata-strategy-generation-package-coherence-publishing-optimization-and-outcome-learning  
**Owner:** Metadata Intelligence  
**Registry ID:** DOC-DOMAIN-METADATA-INTELLIGENCE  
**Parent Authority:** ViewTube Sovereign Master System  
**Canonical Resource:** docs/domains/metadata-intelligence/MASTER_RESOURCE.md  
**Implementation Plan:** docs/domains/metadata-intelligence/IMPLEMENTATION_PLAN.md

## Purpose

Metadata Intelligence is the bounded domain for pre-publication metadata strategy, evidence-grounded generation, coordinated publication-package design, candidate evaluation, creator selection, and the connection of published outcomes to future recommendations.

It turns metadata generation into a shared, evidence-led capability across the video lifecycle. It is not a separate top-level application, model runtime, prompt platform, evidence store, analytics database, asset repository, or publishing transaction system.

This domain is a sibling beneath the Sovereign Master System. It inherits Master governance, Task Authority, Task Index, Documentation Governance, Product Architecture, Verification, and applicable compliance authorities. It does not create a parallel governance or task system.

## Ownership boundary

Metadata Intelligence owns:

- Metadata strategy and purpose taxonomy, including package-level creative direction.
- The metadata generation request and result contracts, field semantics, package-coherence rules, candidate evaluation rubric, and generation-quality policy.
- The metadata-specific orchestration requirements and integration contracts for the existing Brain and Gemini specialist generation pathway.
- Metadata candidate comparison, recommendation explanation, and metadata-specific history/outcome interpretation requirements.
- Shared metadata capability requirements consumed by Publisher, Manager, Metadata Master, Content Analysis, and relevant Studio Hub workflows.
- Metadata-specific documentation, implementation sequencing, and verification criteria.

Metadata Intelligence does not own:

- Creator identity, confirmed channel facts, creator voice profile, or durable channel knowledge — Channel Profile / Brain / Channel Knowledge.
- Reasoning runtime, context brokerage, model gateway, provider credentials, prompt governance infrastructure, or general AI memory — Brain and AI Platform authorities.
- Evidence records, analytics truth, metric definitions, acquisition, freshness, or canonical outcome measurements — Evidence, analytics-canon, and VT-SYNC.
- Project, ContentBuild, Video Package, or content identity — Projects / ContentBuild / Video Package.
- Generated asset identity, storage, lineage, and asset lifecycle — Asset Engine / Vault.
- Publishing Package projection, approval snapshot, upload transaction, YouTube write, publication verification, and remote mutation — their existing Asset Engine / Publisher / YouTube owners.
- UI primitive/token behavior — Studio Controls; shared shell/layout — Toolbox UI.
- Global task IDs, lifecycle, or completion status — Task Authority and the canonical Task Index.

## Canonical authority and resource map

| Concern | Authority / resource |
| --- | --- |
| Sovereign governance and domain registration | docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md; docs/registry.json |
| This domain boundary | docs/domains/METADATA_INTELLIGENCE.md |
| Metadata architecture and generation contract | docs/domains/metadata-intelligence/MASTER_RESOURCE.md |
| Delivery sequence and acceptance gates | docs/domains/metadata-intelligence/IMPLEMENTATION_PLAN.md |
| Existing product-level metadata plan | docs/product/studio-hub/INTEGRATED_METADATA_SYSTEM_MASTER_PLAN_2026-10-06.md |
| Existing generation prompt design | docs/product/studio-hub/METADATA_GENERATION_PROMPT_SYSTEM_2026-10-06.md |
| Existing metadata execution plan and document map | docs/product/studio-hub/INTEGRATED_METADATA_SYSTEM_EXECUTION_PLAN_2026-10-06.md; docs/product/studio-hub/INTEGRATED_METADATA_SYSTEM_MOC_2026-10-06.md |
| Creator reasoning, context and evidence | docs/domains/BRAIN.md; docs/brain/CHANNEL_CONTEXT_SYSTEM.md; docs/brain/EVIDENCE_SYSTEM_REFERENCE.md |
| Projects and ContentBuild | docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md |
| Asset and package lineage | docs/architecture/VIEWTUBE_ASSET_ENGINE_MASTER_RESOURCE.md |
| Analytics and post-publication outcomes | docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md; docs/product/studio-hub/METADATA_INTELLIGENCE_HISTORY_AND_ANALYTICS_ARCHITECTURE_2026-10-06.md |
| Gemini/provider/prompt governance | docs/architecture/GEMINI_MODEL_CALLSITE_INVENTORY.md; docs/specifications/PROMPTS.md; docs/specifications/prompt-registry.json |
| Product feature crosswalk | docs/domains/FEATURES.md; docs/domains/FEATURES_RECONCILIATION.md |

The October 6 metadata documents remain valuable design and planning sources. This domain consolidates their intended direction with later canonical ownership and implementation evidence. They are not discarded or treated as proof that every planned behavior is shipped.

## Canonical implementation footholds

The following paths are known repository anchors and must be re-opened on the implementation branch before changes:

- src/services/brain/creatorAssets.ts
- src/services/brain/AssetGenerator.ts
- src/services/brain/assetStrategies/videoPublisherSeo.ts
- src/services/brain/StyleProfile.ts
- src/services/brain/BrainContextBroker.ts and current Creator Context resolver
- src/services/brain/EvidenceIntelligenceResolver.ts
- src/services/asset-engine/PublishingPackageProjection.ts
- src/services/asset-engine/ApprovedPublishSnapshot.ts
- src/services/asset-engine/ContentBuildRepository.ts
- src/views/VideoPublisher.tsx
- src/views/VideoManager.tsx
- src/components/PublisherMetadataPackageOptions.tsx
- src/components/metadata/PublishingControls.tsx
- src/components/subtoolbox/registry.ts

These are audit anchors, not a claim that every caller or behavior is production-complete. Confirm live call paths, current branch content, tests, and ownership before implementation.

## Domain invariants

1. One canonical generation pathway: extend the existing governed AssetGenerator / specialist strategy pathway; do not create a second Gemini client or metadata generator.
2. Brain coordinates: task-specific context and reasoning use BrainRuntime, BrainContextBroker, Creator Context, and the canonical model gateway/provider governance.
3. Evidence stays canonical: consume scoped, provenance-bearing evidence; never create metadata-specific copies of channel analytics, evidence records, or profile truth.
4. Creator voice is distinct from package style: StyleProfile represents the creator's enduring voice; Metadata Creative Direction represents the intent for one video/package; Purpose represents the desired outcome.
5. One package, coherent promise: title, thumbnail, description, tags, chapters and supporting copy must agree with each other and the actual video.
6. No fabricated optimization: no invented search volume, trend, competitor performance, audience metric, forecast, or causal conclusion.
7. Accuracy outranks attention: style, CTR ambition, novelty and SEO never override factual accuracy, creator intent, content truth, legal/platform constraints, or audience trust.
8. Preserve canonical identity and lineage: Project, ContentBuild, Video Package, Asset Engine asset IDs, package revision, operation ID, prompt version, model attribution and evidence references travel through operations.
9. Publishing remains explicit: generation never silently applies metadata, approves a package, changes a YouTube account, or publishes.
10. No parallel persistence: PublishingPackageProjection remains a read-only projection of canonical ContentBuild and Video Package state. Do not add a competing Publishing Package database.
11. Learn cautiously: separate observed outcome, correlation, hypothesis, experiment result and validated learning; account for traffic source, timing, sample size and confounders.
12. Verify before declaring done: documentation, code presence, tests, production callers and end-to-end creator workflow are separate evidence levels.

## Completion definition

The domain is complete only when the canonical request reaches real Publisher and Manager callers; context, evidence, channel scope, creator voice and selected package strategy are correctly propagated; Gemini outputs are schema-validated and attributable; complete packages are coherent and grounded; creator approval and publishing ownership are preserved; package/version history is durable under existing owners; post-publication outcomes are attributable to the exact published version; and focused tests plus end-to-end verification pass.

A generated document, a merged PR, or a passing isolated unit test alone does not satisfy this definition.
