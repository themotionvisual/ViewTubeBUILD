# Ten ViewTube Application Compositions — Implementation Plan

**Work branch:** `feat/ten-viewtube-compositions-2026-12-24`  
**Baseline:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Source of opportunity IDs:** `docs/architecture/PRODUCT_ARCHITECTURE.md`  
**Rule:** an existing compact widget, prototype, service or workflow is evidence to reuse; it is not proof that the full application composition is shipped.

## Goal

Build ten creator-facing application compositions using the existing domain authorities and Studio Controls system. A composition is a cohesive, usable workspace—not a new database, a dashboard card, or a visual-only mockup.

## Initial implementation audit

The following classifications are based on the current baseline branch source inspected for this work. They are deliberately conservative; each item still needs full route, data, interaction, responsive and test certification.

| # | Composition | Opportunity ID | Baseline finding | Implementation target |
|---:|---|---|---|---|
| 1 | Creator Command Center | IDEA-DASH-001 | No dedicated full-page route found. Dashboard has related widgets and historical HTML design material. | New full-page operational workspace. |
| 2 | Opportunity Radar | IDEA-DASH-002 | `OpportunityRadarWidget` exists as a compact dashboard widget. | Expand to a full discovery/research composition; reuse ranking and evidence semantics. |
| 3 | Content Pipeline Visualizer | IDEA-DASH-007 | `ContentPipelineWidget` exists as a compact ContentBuild projection; Projects board is a separate surface. | Full lifecycle visualization and drill-down using canonical ContentBuild state. |
| 4 | Unified Content Builder | IDEA-STUDIO-001 | Project Builder, Studio Hub and specialist tools exist, but no single verified end-to-end creation workspace was established in this audit. | Integrate existing creation stages around one Project/ContentBuild identity. |
| 5 | Research Workbench | IDEA-STUDIO-003 | Research Lab and Research Lab Toolbox routes exist. Project-scoped evidence-to-asset workflow needs reconciliation. | Project-aware research workspace with source/evidence/asset handoffs. |
| 6 | Project Readiness Engine | IDEA-PROJ-003 | `vaultReadiness` and Project Build Command already provide partial packaging readiness. | Expand to whole-project readiness with evidence, explicit unknowns and blocker resolution. |
| 7 | Dependency & Blocker Graph | IDEA-PROJ-004 | No dedicated graph composition was found in the source search. | Build read-only dependency projection from canonical task, asset, decision and approval relationships. |
| 8 | Performance Decomposition | IDEA-AN-002 | Documented in Analytics and Brain authorities; no dedicated full-page composition found. | Build evidence-grounded metric contribution explorer with causality safeguards. |
| 9 | Script-Synchronized Timeline | IDEA-EDIT-002 | Editor authority specifies transcript/timeline synchronization; no dedicated shipped composition was established. | Connect script, transcript, scenes, assets and timeline selection. |
| 10 | Missing Asset Finder | IDEA-VAULT-010 | Existing Project Asset Engine/Vault and pilot workflow material provide reusable foundations; no dedicated finder UI was established. | Compare ContentBuild requirements to Vault assets, reuse before generation. |

### Important audit distinction

Items 2, 3, 5, 6 and 10 have meaningful existing implementations or adjacent foundations. Do not replace those systems. Extend them into the missing composition and preserve their canonical owners. The compact Opportunity Radar and Content Pipeline dashboard widgets remain compact entry points; the new compositions are the expanded workspaces.

## Shared composition contract

Every composition must declare:

- Stable opportunity ID and owning domain.
- Canonical route and entry points.
- Data owners and read/write boundaries.
- Project, ContentBuild, video and asset context propagation.
- Loading, empty, partial, stale, blocked, error and ready states.
- Evidence/provenance and freshness where data is analytical or inferred.
- Explicit action permissions, approval requirements and receipts.
- Desktop/tablet/mobile layout behavior.
- Accessibility and keyboard behavior.
- Unit, integration and route/runtime verification.

Use Studio Controls global defaults, canonical primitives, existing SubToolbox/Toolbox composition patterns and shared responsive layout rules. Do not create a parallel styling or component system.

## Composition specifications

### 1. Creator Command Center — IDEA-DASH-001

Operational overview of channel health, active Projects, ContentBuild state, tasks, publishing status, alerts and recent work. Panels are projections over existing owners and deep-link to the relevant workspaces. It must not create a second task or activity ledger.

**Initial vertical slice in this branch:** full-page route, live dashboard-derived operational metrics, canonical Project and ContentBuild counts, source alerts, today's tasks, workspace handoffs, and pure model tests.

### 2. Opportunity Radar — IDEA-DASH-002

**Initial vertical slice in this branch:** expanded full-page route reusing the canonical Opportunity Radar widget, with explicit evidence-boundary guidance and Project handoff. The compact dashboard widget remains unchanged.

Expanded discovery workspace for ranked content opportunities, catalog/video evidence, audience requests, topic clusters, competitive context and source-backed rationale. Distinguish measured signals from hypotheses. Saving an opportunity hands off into canonical Project creation with its evidence.

### 3. Content Pipeline Visualizer — IDEA-DASH-007

**Initial vertical slice in this branch:** expanded full-page route reusing the canonical Content Pipeline widget, with direct Project Board handoff and lifecycle/asset ownership guidance. The compact dashboard widget remains unchanged.

Full lifecycle from Idea → Research → Script → Production → Edit → Package → Publish → Measure → Learn. Derive state from Project/ContentBuild and publication/evidence records. Stage selection drills into the owning tool; no independent stage state or guessed progress.

### 4. Unified Content Builder — IDEA-STUDIO-001

A single Project-aware creation workspace that coordinates brief, research, script, storyboard, assets, generation, editing, packaging, publishing and measurement. Specialist tools remain owners of their operations. The builder owns navigation, context, stage orchestration and completeness projection—not duplicate domain persistence.

### 5. Research Workbench — IDEA-STUDIO-003

Project-aware source browser, notes, citations, evidence claims, quotes, reference images/video and research synthesis. Preserve source URL, author/publisher, timestamp, retrieval time, excerpt/provenance and confidence. Approved research can become Project context or canonical assets.

### 6. Project Readiness Engine — IDEA-PROJ-003

Whole-project readiness across research, script, visuals, audio, edit, thumbnail, metadata, policy/disclosure and publishing. Each requirement reports ready, blocked, missing, unknown or not-applicable with source evidence and a direct owner action. Never convert missing data to zero or infer readiness from a generic percentage.

### 7. Dependency & Blocker Graph — IDEA-PROJ-004

Read-only graph of Project, ContentBuild, tasks, assets, decisions, approvals, generations and publication prerequisites. Show edge provenance and unresolved references. Selecting a blocker shows downstream impact and the owning action. No graph-specific persistence.

### 8. Performance Decomposition — IDEA-AN-002

Analytics-canon/VT-SYNC-backed analysis of changes in impressions, CTR, views, watch time, retention, traffic, viewer mix, geography and format. Enforce compatible metric/dimension/window comparisons. Label measured contribution, correlation, plausible explanation, contradicted and untestable; never imply causation without evidence.

### 9. Script-Synchronized Timeline — IDEA-EDIT-002

Editor composition connecting script paragraphs, transcript/narration segments, scenes, time ranges, media assets and timeline selections. Support two-way selection and safe updates with stable IDs. Do not mutate the edit destructively from an AI proposal without review/approval.

### 10. Missing Asset Finder — IDEA-VAULT-010

Compare canonical ContentBuild/Project requirements and package slots against Vault/Asset Engine records. Search reusable assets first, show matches and confidence, expose true gaps, and offer import or governed generation only when no suitable asset exists. Preserve asset lineage, slot assignment and readiness updates.

## Delivery waves

1. **Operational foundation:** Creator Command Center; Content Pipeline Visualizer.
2. **Creation and research:** Unified Content Builder; Research Workbench.
3. **Project intelligence:** Project Readiness Engine; Dependency & Blocker Graph.
4. **Discovery and measurement:** Opportunity Radar; Performance Decomposition.
5. **Production continuity:** Script-Synchronized Timeline; Missing Asset Finder.

The order is intentionally adjusted from the initial concept list: the already-existing compact dashboard widgets and Project/Vault foundations should be reused, while the new full-page workspaces are built around them.

## Verification gates

For each composition:

1. Write/extend behavior tests before implementation.
2. Run focused unit and component tests.
3. Run typecheck, lint and production build using repository scripts.
4. Verify canonical data source and lifecycle identity.
5. Verify all actions, receipts, errors and recovery states.
6. Capture desktop and mobile browser screenshots and inspect console errors.
7. Verify keyboard navigation, focus, labels and contrast.
8. Update the opportunity registry status, domain authority, Task Index and User Guide projection as appropriate.

A visual prototype, route stub, service, compact widget or passing unit test alone does not count as a shipped composition.

## Current branch progress

- [x] Create isolated implementation branch from the repository default branch.
- [x] Record initial ten-item source audit and composition contract.
- [x] Add Creator Command Center projection-model tests.
- [x] Add pure Creator Command Center projection model.
- [x] Add full-page Creator Command Center route and operational UI.
- [x] Add Dashboard quick-action entry to the new route.
- [x] Add expanded Opportunity Radar workspace route reusing the existing canonical widget.
- [x] Add expanded Content Pipeline workspace route reusing the existing canonical widget.
- [x] Connect Command Center workspace cards to the expanded composition routes.
- [ ] Run focused tests, typecheck, lint and production build in a real checkout.
- [ ] Browser-verify Creator Command Center on desktop and mobile.
- [ ] Expand and certify compositions 2–10 beyond their initial vertical slices.
- [ ] Update all owning authorities and promote completed opportunity statuses.

## Non-goals and guardrails

- Do not merge into `main` or change the repository default branch.
- Do not merge legacy donor branches wholesale.
- Do not recreate canonical Project, ContentBuild, asset, analytics, publishing, task or evidence stores.
- Do not use hardcoded demo metrics in production UI.
- Do not claim browser/runtime certification until it has actually been performed.
- Do not mark the ten opportunities shipped until their individual acceptance gates pass.
