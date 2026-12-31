# ViewTube Documentation Index

**Purpose:** one clear entry point for current project knowledge.

## Start here

1. Architecture — system structure and boundaries.
2. Organization — repository structure, document ownership, consolidation and migration rules.
3. Tools — complete creator-tool catalog and navigation.
4. Conversation OS — how ViewTube work is routed, executed and verified.
5. Toolbox — Toolbox/SubToolbox/widget capability surface.
6. UI — UI Reference Library, style, tokens, primitives and size system.

## Product systems

| System | Canonical document |
|---|---|
| Account | Account.md |
| AI / Brain | AI.md |
| AI Platform & Monetization | domains/AI_PLATFORM_AND_MONETIZATION.md |\n| Google Cloud & API Compliance | domains/GOOGLE_CLOUD_AND_API_COMPLIANCE.md |
| Features | domains/FEATURES.md |
| Analytics | Analytics.md |
| Context | Context.md |
| Editor | Editor.md |
| Projects | Projects.md |
| Resource Library | Resource-Library.md |
| Studio Hub | Studio-Hub.md |
| Vault | domains/VAULT.md (domain authority); Vault.md (overview) |
| YouTube | YouTube.md |

## Engineering / operations

| Subject | Canonical document |
|---|---|
| Deployment | Deployment.md |
| Security | Security.md |
| Testing | Testing.md |
| Quick Wins | Quick-Wins.md |
| Widgets | Widgets.md |
| Settings | Settings.md |

## Recovery

Recovery state lives at the repository root:

- Recovery.md
- Recovery.yaml

Recovery-specific operating material lives in recovery/Index.md.

Task Index: [ViewTube-Task-Index.html](recovery/task-index/ViewTube-Task-Index.html) — shared human/agent/developer task workspace with its manager skill embedded.  
Task Index provenance: [task-index/PROVENANCE.md](recovery/task-index/PROVENANCE.md).

Registry-generated resource directory: [Resource Directory](generated/RESOURCE_DIRECTORY.md) — category-level primary authorities and supporting documents generated from `docs/registry.json`.

## Navigation rule

Canonical current knowledge belongs directly under docs/.

Recovery and historical evidence belong under docs/recovery/.

Runtime implementation belongs under src/.

Do not create a new document for an existing subject. Update or consolidate its canonical owner first.

## Conversation continuity and work reconciliation

- [Conversation Handoffs](governance/CONVERSATION_HANDOFFS.md) — living unfinished-work log, complete user-instruction register, branch/PR reconciliation, feature integration gaps and cross-agent continuity.
- [Conversation Handoff Schema](governance/conversation-handoff.schema.json) and [Conversation Work-Log Schema](governance/conversation-work-log.schema.json) — machine-readable handoff/worklog contracts, including resumable agent-session identity.
- Continue an existing package in place: **Update the unfinished work log.** See [conversation intake index](../tasks/conversation-intake/INDEX.md).

## AI Platform & Monetization

- [AI Platform & Monetization Domain](domains/AI_PLATFORM_AND_MONETIZATION.md) — provider/model governance, generation infrastructure, account AI settings, usage metering, credits and Stripe billing. Work backlog: [AI Platform & Monetization tasks](../tasks/ai-platform-monetization/todo.md).
- [AI Platform Phase 0 Reconciliation](audits/AI_PLATFORM_MONETIZATION_PHASE_0_RECONCILIATION_2026-12-09.md) — current-source findings, existing Task Index identities and remaining evidence gates.
- [AI Credit Reservation Donor Port Matrix](audits/AI_PLATFORM_MONETIZATION_BETA_DONOR_PORT_MATRIX_2026-12-09.md) — exact current-vs-Beta path comparison and safe selective-port plan.
- [Gemini Model and Provider Modernization Inventory](audits/GEMINI_MODEL_AND_PROVIDER_MODERNIZATION_INVENTORY_2026-12-09.md) — current model candidates/capabilities, SDK/API gap, existing migration authorities and Gemini/provider branch inventory.

## Google Cloud & API Compliance\n\n- [Google Cloud & API Compliance Domain](domains/GOOGLE_CLOUD_AND_API_COMPLIANCE.md) — canonical owner for Google Cloud project configuration, OAuth scope minimization and verification, YouTube API Services compliance, Google-data lifecycle and approval evidence.\n- [Google Cloud & API Compliance Plan](../tasks/google-cloud-compliance/plan.md) — phased source audit, scope review, remediation, demonstration video, Google resubmission and production acceptance.\n\n## Sovereign system program

- [Master Operating Document](governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md) — front door, **logging journal**, and read-only major→micro / Task Index mirrors.
- [Sovereign AI Agent Prompt](governance/SOVEREIGN_AI_AGENT_PROMPT.md) — **copy-ready agent prompt**: session start/end, journal fields, module grid, status rules, and privacy-safe identity handling.
- [Task Index Operating Guide](governance/TASK_INDEX_OPERATING_GUIDE.md) — shared HTML workflow, human/agent collaboration, 8 statuses and embedded AI-efficient manager skill.
- [Task Index ↔ Task Authority Bind](governance/TASK_INDEX_TASK_AUTHORITY_BIND.md) — UI status ↔ lifecycle mapping.
- [Update Implementation Plan](governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md) — Phases A–F.
- [Registry-Generated Resource Directory](generated/RESOURCE_DIRECTORY.md) — category-level primary authorities and supporting documents, projected from `docs/registry.json`.
- [Initial Implementation Plan](governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md) — requirements baseline.
- [Studio Controls Domain](domains/STUDIO_CONTROLS.md) — control primitives, tokens, catalog and visual certification.
- [Beta Branch Collection Domain](domains/BETA_BRANCH_COLLECTION.md) — branch provenance, feature preservation and selective integration.
- [Studio branch-preservation matrix](domains/studio-controls/BRANCH_PRESERVATION_MATRIX.md) — candidate branch inventory, feature families, design conflicts and selective-review order.
- [Studio donor resource index](domains/studio-controls/DONOR_RESOURCE_INDEX.md) — preserved Master–Studio audits, plans and handoffs, explicitly historical/non-authoritative.
- [Studio PR #1 source disposition](domains/studio-controls/PR1_STUDIO_SOURCE_DISPOSITION.md) — lexical path triage routed to existing owners; not an import list or feature count.
- [Beta feature-preservation matrix](domains/beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md) — initial commit/path inventory and owning-domain routing; patch review remains open.
- [Beta PR #1 source disposition](domains/beta-branch-collection/PR1_BETA_SOURCE_DISPOSITION.md) — bounded Beta/release/account/billing path triage; no runtime import authorization.
- [PR #4 sectioned default-branch reconciliation](handoffs/PR4_SECTIONED_DEFAULT_RECONCILIATION_2026-12-09.md) — file-family dispositions, registry comparison, and stale-source exclusions.

## Domain authorities

- [Studio Controls](domains/STUDIO_CONTROLS.md) — canonical ownership for control primitives, tokens, control CSS, catalog and visual certification.
- [Beta Branch Collection](domains/BETA_BRANCH_COLLECTION.md) — branch provenance and selective feature preservation; not a second release or task authority.
- [Beta feature-preservation matrix](domains/beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md) — initial 121-commit source inventory, changed-path records and owning-domain routing; patch review remains open.
- [Studio branch-preservation matrix](domains/studio-controls/BRANCH_PRESERVATION_MATRIX.md) — initial 12-candidate inventory, feature families, design conflicts and selective-review order.
- [Studio donor resource index](domains/studio-controls/DONOR_RESOURCE_INDEX.md) — preserved Master–Studio audit, plan and handoff sources, all explicitly historical/non-authoritative.

## Documentation operations

| Subject | Canonical document |
|---|---|
| Document System | Document-System.md |
| Document Health / Migration | Document-Health.md |
| Conversation synchronization | recovery/Sync.md |
| Repository document history | recovery/History.md |

## UI implementation guide

- [Studio Controls Authoring Guide](Studio-Controls-Authoring-Guide.md)
- [Studio Controls Global Defaults & Exception Index](ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md)

## Current implementation / conversation records

- [Publisher metadata persistence plan](plans/VIEWTUBE_PUBLISHER_METADATA_PROJECT_PACKAGE_PERSISTENCE_PLAN_2026-10-08.md)
- [Publisher/Manager channel-connected controls plan](plans/VIEWTUBE_PUBLISHER_MANAGER_CHANNEL_CONNECTED_CONTROLS_PLAN_2026-10-09.md)
- [Publisher metadata and Render conversation record](recovery/Conversation-Publisher-Metadata-Render-2026-10-09.md)
- [Publisher Render API Startup Blocker](recovery/Publisher-Render-API-Startup-Blocker-2026-10-16.md)

## Partnerships & Strategic Resources

- [Partnerships & Strategic Resources Domain](domains/PARTNERSHIPS_AND_STRATEGIC_RESOURCES.md) — external partners, startup programs, grants, funding, provider/cloud credits, creator sponsorships, applications, pitches and agreements.
- [Betaworks Camp Application Strategy](domains/partnerships-and-strategic-resources/BETAWORKS_CAMP_APPLICATION_STRATEGY.md) — program research, ViewTube positioning, evidence matrix and interview preparation.
- [Betaworks Partner Pitch](domains/partnerships-and-strategic-resources/BETAWORKS_PARTNER_PITCH.md) — founder-review pitch and outreach draft; not submitted.
- [Betaworks Application Readiness Plan](domains/partnerships-and-strategic-resources/BETAWORKS_APPLICATION_READINESS_PLAN.md) — gated execution plan; founder facts, product evidence and submission require human review.
- [Partnership Source Inventory](domains/partnerships-and-strategic-resources/SOURCE_INVENTORY.md) and [Opportunity Register](domains/partnerships-and-strategic-resources/OPPORTUNITY_REGISTER.md) — source provenance and opportunity status.
- [Partner Pipeline & Data Room](domains/partnerships-and-strategic-resources/PIPELINE_AND_DATA_ROOM.md) — operational workflow and evidence safeguards.
- Historical donor material is retained under [partnerships-and-strategic-resources/historical](domains/partnerships-and-strategic-resources/historical/README.md).
- [Historical reconciliation](domains/partnerships-and-strategic-resources/HISTORICAL_RECONCILIATION.md) — prior-source reconciliation and disposition.
- [Implementation plan](domains/partnerships-and-strategic-resources/IMPLEMENTATION_PLAN.md) — bounded delivery plan for the domain.
