/**
 * Data-only Studio Hub capability → runtime map.
 *
 * This module does not register routes, merge Super Tool and tool-chain
 * registries, or change runtime behavior. It records the verified mapping
 * from the 13 canonical capabilities in
 * docs/plans/STUDIO_HUB_PLANNED_TOOLS_INTEGRATION_RECONCILIATION_2026-10-17.md
 * onto existing surfaces, registries, services, and persistence owners.
 */

import type { SuperToolId } from "../../types"

export const STUDIO_HUB_CAPABILITY_STATUSES = [
  "native",
  "composed",
  "partial",
  "missing",
] as const

export type StudioHubCapabilityStatus = (typeof STUDIO_HUB_CAPABILITY_STATUSES)[number]

export const STUDIO_HUB_CANONICAL_CAPABILITY_IDS = [
  "opportunity-radar",
  "content-architect",
  "video-genome",
  "story-engine",
  "asset-forge",
  "audience-pulse",
  "content-autopilot",
  "experiment-lab",
  "causal-intelligence",
  "channel-simulator",
  "revenue-architect",
  "channel-flywheel",
  "creator-strategy-engine",
] as const

export type StudioHubCanonicalCapabilityId =
  (typeof STUDIO_HUB_CANONICAL_CAPABILITY_IDS)[number]

export interface StudioHubCapabilityEvidence {
  path: string
  note: string
}

export interface StudioHubCapabilityMapEntry {
  id: StudioHubCanonicalCapabilityId
  name: string
  disposition: string
  status: StudioHubCapabilityStatus
  routes: string[]
  superToolIds: SuperToolId[]
  toolChainIds: string[]
  serviceOwners: string[]
  persistenceOwner: string
  evidence: StudioHubCapabilityEvidence[]
}

export const STUDIO_HUB_CAPABILITY_MAP: readonly StudioHubCapabilityMapEntry[] = [
  {
    id: "opportunity-radar",
    name: "Opportunity Radar",
    disposition: "Extend",
    status: "partial",
    routes: ["/opportunity-radar", "/studio"],
    superToolIds: [],
    toolChainIds: ["opportunity-radar", "tactics-engine", "opportunity-radar-to-tactics"],
    serviceOwners: [
      "src/services/brain/OpportunityIntelligence.ts",
      "src/services/brain/OpportunityEvidenceAdapter.ts",
      "src/services/brain/BrainEvidenceContract.ts",
      "src/services/studioHub/studioHubWorkflowComposition.ts",
      "src/views/OpportunityRadarWorkspace.tsx",
      "src/views/dashboard/widgets/OpportunityRadarWidget.tsx",
    ],
    persistenceOwner: "src/services/analytics-canon/currentEvidence.ts",
    evidence: [
      {
        path: "src/app/AppRoutes.tsx",
        note: "Dedicated /opportunity-radar workspace route mounts OpportunityRadarWorkspace.",
      },
      {
        path: "src/services/viewTubeToolChains.ts",
        note: "Tool-chain capability opportunity-radar is registered with status partial; widget identity stays separate.",
      },
      {
        path: "src/services/brain/OpportunityEvidenceAdapter.ts",
        note: "Brain-pack and Analytics Canon adapters emit measured performance candidates with evidence IDs.",
      },
      {
        path: "src/views/dashboard/widgets/OpportunityRadarWidget.tsx",
        note: "Dashboard widget remains independently registered and is reused by the workspace, not merged into it.",
      },
      {
        path: "src/services/studioHub/studioHubWorkflowComposition.ts",
        note: "Selected radar candidates continue into Content Architect and Story Engine on existing /studio and /script-architect routes.",
      },
    ],
  },
  {
    id: "content-architect",
    name: "Content Architect",
    disposition: "Merge capability, not persistence",
    status: "composed",
    routes: ["/studio", "/script-architect", "/projects"],
    superToolIds: ["creator-canvas-os"],
    toolChainIds: ["hook-generator", "project-calendar"],
    serviceOwners: [
      "src/features/concept-scene-studio/model.ts",
      "src/features/script-architect/useScriptArchitect.ts",
      "src/features/script-architect/scriptBrainRuntime.ts",
      "src/features/script-architect/scriptProjectStore.ts",
      "src/services/asset-engine/ProjectContentBuildBridge.ts",
      "src/views/ConceptSceneStudio.tsx",
      "src/views/ScriptArchitect.tsx",
      "src/services/studioHub/studioHubWorkflowComposition.ts",
    ],
    persistenceOwner: "src/features/script-architect/scriptProjectStore.ts",
    evidence: [
      {
        path: "src/views/StudioHub.tsx",
        note: "Studio Hub mounts Concept Scene Studio and Script Architect as the concept-to-script flow.",
      },
      {
        path: "src/features/script-architect/scriptProjectStore.ts",
        note: "Script Architect persists drafts locally; Content Architect must reuse this store rather than add another.",
      },
      {
        path: "src/services/asset-engine/ProjectContentBuildBridge.ts",
        note: "Project identity maps into ContentBuild; concept work should travel on that identity.",
      },
      {
        path: "src/features/creator-engagement/audiencePulse.ts",
        note: "Audience Pulse records that Content Architect is not a registered handoff receiver.",
      },
      {
        path: "src/views/ConceptSceneStudio.tsx",
        note: "Concept Scene Studio consumes Opportunity Radar query context on /studio without a new route or store.",
      },
    ],
  },
  {
    id: "video-genome",
    name: "Video Genome",
    disposition: "Validate first; likely compose",
    status: "partial",
    routes: ["/media-analyzer", "/studio", "/analytics"],
    superToolIds: ["cinematic-analytics-lab"],
    toolChainIds: ["content-analysis", "ai-brain"],
    serviceOwners: [
      "src/services/contentAnalysis.ts",
      "src/views/MediaAnalyzer.tsx",
      "src/services/longformOptimization.ts",
      "src/services/analytics-canon/contracts.ts",
      "src/services/brain/BrainEvidenceContract.ts",
      "src/services/studioHub/videoGenomeAdapter.ts",
    ],
    persistenceOwner: "src/services/analytics-canon/currentEvidence.ts",
    evidence: [
      {
        path: "src/views/MediaAnalyzer.tsx",
        note: "Media Analyzer is the current content-analysis surface; no Video Genome pattern store exists.",
      },
      {
        path: "src/services/contentAnalysis.ts",
        note: "Retention measurement and content-analysis helpers exist without a reusable genome schema.",
      },
      {
        path: "src/services/viewTubeToolChains.ts",
        note: "content-analysis is the registered operational capability for analysis handoffs.",
      },
      {
        path: "src/services/studioHub/videoGenomeAdapter.ts",
        note: "Video Genome is a pattern adapter over Media Analyzer outputs; it does not add a genome store or route.",
      },
    ],
  },
  {
    id: "story-engine",
    name: "Story Engine",
    disposition: "Merge",
    status: "composed",
    routes: ["/script-architect", "/storyboard-studio", "/studio", "/editor"],
    superToolIds: ["creator-canvas-os", "motion-scene-builder"],
    toolChainIds: ["storyboard-studio", "video-editor", "script-to-production"],
    serviceOwners: [
      "src/features/script-architect/useScriptArchitect.ts",
      "src/features/video-director/generationContracts.ts",
      "src/features/video-director/promptCompiler.ts",
      "src/features/video-director/storyboard.ts",
      "src/services/asset-engine/ContentBuildRepository.ts",
      "src/services/productionHandoffContracts.ts",
      "src/services/studioHub/studioHubWorkflowComposition.ts",
    ],
    persistenceOwner: "src/features/script-architect/scriptProjectStore.ts",
    evidence: [
      {
        path: "src/features/script-architect/useScriptArchitect.ts",
        note: "Script Architect owns narrative drafting and Brain-backed script generation.",
      },
      {
        path: "src/features/video-director/generationContracts.ts",
        note: "Video Director owns typed production/generation contracts consumed after story planning.",
      },
      {
        path: "src/views/StoryboardStudio.tsx",
        note: "Storyboard Studio is the existing scene-plan surface on /storyboard-studio.",
      },
      {
        path: "src/views/ScriptArchitect.tsx",
        note: "Script Architect seeds an empty topic from the composed Opportunity Radar / Content Architect query on /script-architect.",
      },
    ],
  },
  {
    id: "asset-forge",
    name: "Asset Forge",
    disposition: "Compose / extend",
    status: "composed",
    routes: ["/vault", "/studio", "/thumbnail-studio", "/editor"],
    superToolIds: ["creator-vault-os", "packaging-lab-pro", "timeline-asset-vault-dock"],
    toolChainIds: ["vault", "thumbnail-studio", "end-screen-architect", "asset-to-editor"],
    serviceOwners: [
      "src/services/asset-engine/GenerationWorkflow.ts",
      "src/services/asset-engine/ContentBuildRepository.ts",
      "src/services/vaultAdapter.ts",
      "src/services/vaultProjectHandoff.ts",
      "src/services/vaultReadiness.ts",
      "src/services/vaultManifest.ts",
      "src/features/video-director/generationContracts.ts",
    ],
    persistenceOwner: "src/services/vaultAdapter.ts",
    evidence: [
      {
        path: "src/services/vaultAdapter.ts",
        note: "Vault remains the canonical asset store; Asset Forge must orchestrate rather than replace it.",
      },
      {
        path: "src/services/asset-engine/GenerationWorkflow.ts",
        note: "Generation workflow and ContentBuild lineage already own asset creation provenance.",
      },
      {
        path: "src/app/AppRoutes.tsx",
        note: "/vault is the live Creator Vault route; /thumbnail-studio redirects into Reference Studio.",
      },
    ],
  },
  {
    id: "audience-pulse",
    name: "Audience Pulse",
    disposition: "Merge",
    status: "partial",
    routes: ["/studio", "/studio#comment-responder", "/studio#community-posts"],
    superToolIds: ["audience-loop-studio"],
    toolChainIds: ["comment-responder", "community-posts", "comment-to-content"],
    serviceOwners: [
      "src/features/creator-engagement/audiencePulse.ts",
      "src/features/creator-engagement/audiencePulseHandoff.ts",
      "src/features/creator-engagement/useCommentResponderController.ts",
      "src/features/creator-engagement/useCommunityPostController.ts",
      "src/features/creator-engagement/communityPostStore.ts",
      "src/services/brain/AudienceIntelligence.ts",
      "src/services/studioHub/studioHubWorkflowComposition.ts",
    ],
    persistenceOwner: "src/features/creator-engagement/communityPostStore.ts",
    evidence: [
      {
        path: "src/features/creator-engagement/audiencePulse.ts",
        note: "Read-only intent projection over comment and community records; it stores no second audience database.",
      },
      {
        path: "src/views/StudioHub.tsx",
        note: "Studio Hub mounts Comment Responder and Community Posts; Audience Pulse is embedded in Comment Responder.",
      },
      {
        path: "src/services/brain/phaseOneIntegration.ts",
        note: "Brain phase-one binding audience-pulse points at /studio community and comment surfaces.",
      },
      {
        path: "src/services/studioHub/studioHubWorkflowComposition.ts",
        note: "Audience Pulse follow-up stays review-only and continues through /ai-brain, /opportunity-radar, and existing Studio Hub owners.",
      },
    ],
  },
  {
    id: "content-autopilot",
    name: "Content Autopilot",
    disposition: "Extend",
    status: "partial",
    routes: ["/studio", "/editor", "/tools/shorts-extraction-studio", "/projects"],
    superToolIds: ["shorts-extraction-studio"],
    toolChainIds: ["video-manager", "video-to-next-video", "end-screen-architect"],
    serviceOwners: [
      "src/services/asset-engine/PostPublishAnalyticsBridge.ts",
      "src/services/asset-engine/ContentBuildRepository.ts",
      "src/services/postPublicationOutcomePipeline.ts",
      "src/services/brain/OpportunityIntelligence.ts",
      "src/services/vaultAdapter.ts",
    ],
    persistenceOwner: "src/services/asset-engine/ContentBuildRepository.ts",
    evidence: [
      {
        path: "src/services/postPublicationOutcomePipeline.ts",
        note: "Published-video outcomes already bind ContentBuild identity to analytics checkpoints.",
      },
      {
        path: "src/services/viewTubeToolChains.ts",
        note: "video-to-next-video is the existing next-content chain; no Content Autopilot capability ID is registered.",
      },
      {
        path: "src/app/superToolViewRegistry.ts",
        note: "shorts-extraction-studio is mountable at /tools/shorts-extraction-studio for derivative clip work.",
      },
    ],
  },
  {
    id: "experiment-lab",
    name: "Experiment Lab",
    disposition: "Compose / extend",
    status: "partial",
    routes: [
      "/tools/retention-autopsy-experiment-engine",
      "/performance",
      "/graphs/shorts-retention",
      "/packaging-lab-pro",
    ],
    superToolIds: ["retention-autopsy-experiment-engine", "packaging-lab-pro", "project-command-kanban"],
    toolChainIds: ["tactic-to-experiment", "packaging-lab-pro", "tactics-engine", "project-calendar"],
    serviceOwners: [
      "src/services/longformOptimizationComparison.ts",
      "src/services/analytics-canon/metricComparability.ts",
      "src/services/brain/BrainEvaluationLoop.ts",
      "src/services/brain/BrainOutcomeLedger.ts",
      "src/services/productionHandoffContracts.ts",
      "src/services/studioHub/experimentExposure.ts",
    ],
    persistenceOwner: "src/services/brain/BrainOutcomeLedger.ts",
    evidence: [
      {
        path: "src/services/superToolRegistry.ts",
        note: "retention-autopsy-experiment-engine is the Super Tool surface for retention experiments.",
      },
      {
        path: "src/services/viewTubeToolChains.ts",
        note: "tactic-to-experiment proposes a measurable experiment path without a dedicated Experiment Lab capability ID.",
      },
      {
        path: "src/services/longformOptimizationComparison.ts",
        note: "Baseline-versus-observed comparison exists; assignment, exposure, and validity contracts are incomplete.",
      },
      {
        path: "src/features/creator-engagement/audiencePulse.ts",
        note: "Audience Pulse records that Experiment Lab is not a registered handoff receiver.",
      },
      {
        path: "src/services/brain/BrainWorkflowRecipes.ts",
        note: "retentionToProjectRevision hands retention findings to project-command-kanban, which maps onto the project-calendar receiver.",
      },
      {
        path: "src/services/studioHub/experimentExposure.ts",
        note: "Queued retention experiments stay unattributed until an exposed variant, baseline, and sample exist.",
      },
    ],
  },
  {
    id: "causal-intelligence",
    name: "Causal Intelligence",
    disposition: "Compose / extend",
    status: "partial",
    routes: ["/analytics", "/performance", "/ai-brain"],
    superToolIds: ["cinematic-analytics-lab", "brain-command-center"],
    toolChainIds: ["ai-brain", "content-analysis"],
    serviceOwners: [
      "src/services/analytics-canon/contracts.ts",
      "src/services/analytics-canon/metricComparability.ts",
      "src/services/brain/BrainEvidenceContract.ts",
      "src/services/brain/BrainEvaluationLoop.ts",
      "src/services/longformOptimizationComparison.ts",
      "src/services/studioHub/causalGrading.ts",
    ],
    persistenceOwner: "src/services/brain/BrainEvidenceContract.ts",
    evidence: [
      {
        path: "src/components/brain/BrainHealthPanel.tsx",
        note: "Brain health copy states that evidence summaries do not promote learning or infer causality.",
      },
      {
        path: "src/services/analytics-canon/metricComparability.ts",
        note: "Comparability helpers exist for measured windows; causal grading now sits beside them as a read-only strength label.",
      },
      {
        path: "src/services/brain/BrainEvidenceContract.ts",
        note: "Claim projections can carry confidence and provenance, but they are not a causal engine.",
      },
      {
        path: "src/services/studioHub/causalGrading.ts",
        note: "Causal grading labels correlation, temporal association, hypothesis, and experiment-backed strength without adding a route.",
      },
    ],
  },
  {
    id: "channel-simulator",
    name: "Channel Simulator",
    disposition: "Validate first; add narrowly if missing",
    status: "missing",
    routes: ["/projects", "/analytics", "/ai-brain"],
    superToolIds: ["brain-command-center"],
    toolChainIds: ["ai-brain", "project-calendar"],
    serviceOwners: [
      "src/services/channelPlanningIntelligence.ts",
      "src/services/projectPlanningIntelligence.ts",
      "src/services/analytics-canon/contracts.ts",
      "src/services/brain/ChannelIntelligence.ts",
    ],
    persistenceOwner: "src/services/brain/ChannelIntelligence.ts",
    evidence: [
      {
        path: "src/services/channelPlanningIntelligence.ts",
        note: "Channel planning emits categorized suggestions, not assumption-driven scenario ranges.",
      },
      {
        path: "src/services/brain/ChannelIntelligence.ts",
        note: "Channel Intelligence snapshots learned patterns and outcomes; they are not a simulator.",
      },
    ],
  },
  {
    id: "revenue-architect",
    name: "Revenue Architect",
    disposition: "Merge / extend",
    status: "partial",
    routes: ["/analytics", "/performance", "/projects"],
    superToolIds: ["cinematic-analytics-lab"],
    toolChainIds: ["ai-brain"],
    serviceOwners: [
      "src/services/channelPlanningIntelligence.ts",
      "src/services/analytics-canon/contracts.ts",
      "src/services/brain/AlgorithmStrategyEngine.ts",
      "src/services/brain/BrainEvidenceContract.ts",
      "src/services/asset-engine/ContentBuildRepository.ts",
    ],
    persistenceOwner: "src/services/analytics-canon/currentEvidence.ts",
    evidence: [
      {
        path: "src/services/channelPlanningIntelligence.ts",
        note: "Planning suggestions include a Revenue category; there is no Revenue Architect owner or route.",
      },
      {
        path: "src/services/brain/AlgorithmStrategyEngine.ts",
        note: "Algorithm signals include revenue_shift as a measured change, not a monetization plan.",
      },
      {
        path: "src/content/guide-v2/metricRegistry.ts",
        note: "Canonical analytics already define estimated revenue metrics when the dataset permits them.",
      },
    ],
  },
  {
    id: "channel-flywheel",
    name: "Channel Flywheel",
    disposition: "Compose",
    status: "partial",
    routes: ["/analytics", "/performance", "/ai-brain"],
    superToolIds: ["cinematic-analytics-lab", "brain-command-center"],
    toolChainIds: ["ai-brain", "content-analysis"],
    serviceOwners: [
      "src/services/brain/ChannelIntelligence.ts",
      "src/services/brain/AlgorithmStrategyEngine.ts",
      "src/services/analytics-canon/contracts.ts",
      "src/services/brain/OpportunityIntelligence.ts",
      "src/services/brain/BrainOutcomeLedger.ts",
    ],
    persistenceOwner: "src/services/brain/ChannelIntelligence.ts",
    evidence: [
      {
        path: "src/services/brain/ChannelIntelligence.ts",
        note: "Channel Intelligence aggregates workflow strengths, learned claims, and outcomes.",
      },
      {
        path: "src/services/brain/AlgorithmStrategyEngine.ts",
        note: "Algorithm strategy classifies traffic, retention, and packaging signals without a flywheel bottleneck model.",
      },
    ],
  },
  {
    id: "creator-strategy-engine",
    name: "Creator Strategy Engine",
    disposition: "Merge / extend",
    status: "partial",
    routes: ["/ai-brain", "/tools/brain-command-center", "/studio"],
    superToolIds: ["brain-command-center", "workflow-chain-builder"],
    toolChainIds: ["ai-brain", "tactics-engine"],
    serviceOwners: [
      "src/services/brain/AlgorithmStrategyEngine.ts",
      "src/services/brain/ChannelIntelligence.ts",
      "src/services/brain/BrainWorkflowRecipes.ts",
      "src/services/brainAdaptiveOrchestrator.ts",
      "src/services/brainWorkflowExecution.ts",
      "src/services/brainWorkflowLearning.ts",
      "src/services/aiBrainSelfImprovement.ts",
      "src/services/productionHandoffContracts.ts",
    ],
    persistenceOwner: "src/services/brain/BrainOutcomeLedger.ts",
    evidence: [
      {
        path: "src/services/superToolRegistry.ts",
        note: "brain-command-center is the Super Tool orchestration surface for next-best-action routing.",
      },
      {
        path: "src/services/brain/BrainWorkflowRecipes.ts",
        note: "Five Brain recipes orchestrate Super Tool handoffs; they are not the 13-capability strategy engine.",
      },
      {
        path: "src/app/AppRoutes.tsx",
        note: "/ai-brain is the live Brain command route used for cross-tool synthesis.",
      },
    ],
  },
]

export const getStudioHubCapability = (
  id: string,
): StudioHubCapabilityMapEntry | undefined =>
  STUDIO_HUB_CAPABILITY_MAP.find((entry) => entry.id === id)
