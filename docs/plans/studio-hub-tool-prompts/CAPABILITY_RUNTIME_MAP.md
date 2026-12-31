# Studio Hub capability runtime map

**Production Date:** 2026-12-24  
**Last Edited:** 2026-12-24  
**Class:** EVIDENCE  
**Status:** ACTIVE  
**Concern:** verified mapping of the 13 canonical Studio Hub capabilities onto current routes, Super Tool IDs, tool-chain IDs, service owners, and persistence  
**Owner:** Studio Hub planned-tools reconciliation  
**Related Authorities:** `docs/plans/STUDIO_HUB_PLANNED_TOOLS_INTEGRATION_RECONCILIATION_2026-10-17.md`; `src/services/studioHub/studioHubCapabilityMap.ts`

This document summarizes the data-only runtime map. It does not add routes, merge `superToolRegistry.ts` with `viewTubeToolChains.ts`, or claim that any capability is production-complete. Executable truth lives in `src/services/studioHub/studioHubCapabilityMap.ts` and is locked by `src/services/studioHub/studioHubCapabilityMap.test.ts`.

Status meanings:

- `native` — a dedicated owner already performs the capability.
- `composed` — existing tools/services cover the transformation when used together.
- `partial` — related runtime exists, but the canonical capability is incomplete.
- `missing` — no adequate owner exists beyond adjacent analytics, planning, or Brain services.

| Capability | Disposition | Status | Existing routes | Super Tool IDs | Tool-chain IDs | Persistence owner |
|---|---|---|---|---|---|---|
| Opportunity Radar | Extend | partial | `/opportunity-radar`, `/studio` | — | `opportunity-radar`, `tactics-engine`, `opportunity-radar-to-tactics` | Analytics Canon current evidence |
| Content Architect | Merge capability, not persistence | composed | `/studio`, `/script-architect`, `/projects` | `creator-canvas-os` | `hook-generator`, `project-calendar` | Script Architect project store |
| Video Genome | Validate first; likely compose | partial | `/media-analyzer`, `/studio`, `/analytics` | `cinematic-analytics-lab` | `content-analysis`, `ai-brain` | Analytics Canon current evidence |
| Story Engine | Merge | composed | `/script-architect`, `/storyboard-studio`, `/studio`, `/editor` | `creator-canvas-os`, `motion-scene-builder` | `storyboard-studio`, `video-editor`, `script-to-production` | Script Architect project store |
| Asset Forge | Compose / extend | composed | `/vault`, `/studio`, `/thumbnail-studio`, `/editor` | `creator-vault-os`, `packaging-lab-pro`, `timeline-asset-vault-dock` | `vault`, `thumbnail-studio`, `end-screen-architect`, `asset-to-editor` | Vault adapter |
| Audience Pulse | Merge | partial | `/studio`, `/studio#comment-responder`, `/studio#community-posts` | `audience-loop-studio` | `comment-responder`, `community-posts`, `comment-to-content` | Community post store |
| Content Autopilot | Extend | partial | `/studio`, `/editor`, `/tools/shorts-extraction-studio`, `/projects` | `shorts-extraction-studio` | `video-manager`, `video-to-next-video`, `end-screen-architect` | ContentBuild repository |
| Experiment Lab | Compose / extend | partial | `/tools/retention-autopsy-experiment-engine`, `/performance`, `/graphs/shorts-retention`, `/packaging-lab-pro` | `retention-autopsy-experiment-engine`, `packaging-lab-pro`, `project-command-kanban` | `tactic-to-experiment`, `packaging-lab-pro`, `tactics-engine`, `project-calendar` | Brain outcome ledger |
| Causal Intelligence | Compose / extend | missing | `/analytics`, `/performance`, `/ai-brain` | `cinematic-analytics-lab`, `brain-command-center` | `ai-brain`, `content-analysis` | Brain evidence contract |
| Channel Simulator | Validate first; add narrowly if missing | missing | `/projects`, `/analytics`, `/ai-brain` | `brain-command-center` | `ai-brain`, `project-calendar` | Channel Intelligence |
| Revenue Architect | Merge / extend | partial | `/analytics`, `/performance`, `/projects` | `cinematic-analytics-lab` | `ai-brain` | Analytics Canon current evidence |
| Channel Flywheel | Compose | partial | `/analytics`, `/performance`, `/ai-brain` | `cinematic-analytics-lab`, `brain-command-center` | `ai-brain`, `content-analysis` | Channel Intelligence |
| Creator Strategy Engine | Merge / extend | partial | `/ai-brain`, `/tools/brain-command-center`, `/studio` | `brain-command-center`, `workflow-chain-builder` | `ai-brain`, `tactics-engine` | Brain outcome ledger |

## Verified findings

- Opportunity Radar has a dedicated workspace route and a partial tool-chain registration. The dashboard widget remains a separate surface.
- Content Architect and Story Engine compose Concept Scene Studio, Script Architect, Storyboard Studio, and Video Director. They share Script Architect persistence and ContentBuild identity.
- Video Genome has Media Analyzer and content-analysis services, but no reusable pattern schema.
- Asset Forge can compose Vault, Asset Engine generation workflow, Thumbnail Studio, and editor handoff. Vault remains the asset store.
- Audience Pulse is a read-only projection inside Comment Responder. Content Architect and Experiment Lab are explicitly not registered handoff receivers.
- Content Autopilot can reuse post-publish outcome, ContentBuild, and Shorts extraction paths. No Autopilot capability ID is registered.
- Experiment Lab has a Super Tool prototype and tactic-to-experiment chain, without assignment/exposure/validity contracts.
- Causal Intelligence and Channel Simulator have adjacent evidence, comparability, and planning services only.
- Revenue Architect and Channel Flywheel can read monetization metrics, Channel Intelligence, and algorithm signals. Neither has a dedicated owner.
- Creator Strategy Engine can reuse Brain command, workflow recipes, and Algorithm Strategy Engine. Brain remains the evidence and learning owner.

## Boundaries preserved

- Super Tool IDs describe work surfaces. Tool-chain IDs describe payload capabilities and suggested handoffs. This map connects them; it does not flatten them into one registry.
- No new product routes were added.
- Super Tool documentation links now resolve to `docs/plans/STUDIO_HUB_PLANNED_TOOLS_INTEGRATION_RECONCILIATION_2026-10-17.md` instead of the absent `docs/VT Brain` tree.
