// @vitest-environment jsdom
import "fake-indexeddb/auto"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { beforeEach, describe, expect, it } from "vitest"
import { SUPER_TOOLS } from "../superToolRegistry"
import {
  VIEWTUBE_TOOL_CAPABILITIES,
  getViewTubeToolCapability,
  type ViewTubeActionPacket,
} from "../viewTubeToolChains"
import { validateProductionHandoff } from "../productionHandoffContracts"
import {
  getHandoffReceiverContract,
  resolveHandoffReceiverId,
} from "../viewTubeHandoffReceivers"
import { BRAIN_WORKFLOW_RECIPES, type BrainWorkflowRecipeId } from "../brain/BrainWorkflowRecipes"
import { createBrainSuperToolHandoff } from "../brain/BrainSuperToolBridge"
import {
  opportunityEvidenceToBrainClaim,
  opportunityToAlgorithmSignal,
  type OpportunityEvidence,
} from "../brain/OpportunityIntelligence"
import {
  buildOpportunityEvidenceFromBrainPack,
  buildOpportunityEvidenceFromCanonicalBundle,
} from "../brain/OpportunityEvidenceAdapter"
import { normalizeBrainConfidence } from "../brain/BrainEvidenceContract"
import { STUDIO_HUB_CAPABILITY_MAP } from "./studioHubCapabilityMap"
import { buildAudiencePulseSignals } from "../../features/creator-engagement/audiencePulse"
import { buildAudiencePulseProposalPacket } from "../../features/creator-engagement/audiencePulseHandoff"
import type { AIBrainEvidencePack } from "../../types"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

const RECIPE_CASES: Array<{
  id: BrainWorkflowRecipeId
  sourceToolId: string
  destinationToolId: string
  payloadKind: ViewTubeActionPacket["payloadKind"]
  run: () => ReturnType<(typeof BRAIN_WORKFLOW_RECIPES)[BrainWorkflowRecipeId]>
}> = [
  {
    id: "audienceSignalToIdea",
    sourceToolId: "audience-loop-studio",
    destinationToolId: "creator-canvas-os",
    payloadKind: "analysis",
    run: () => BRAIN_WORKFLOW_RECIPES.audienceSignalToIdea({
      channelId: "channel-1",
      projectId: "project-1",
      audienceSignal: "Could you make a tutorial?",
      evidenceIds: ["comment:c1"],
    }),
  },
  {
    id: "ideaToPackaging",
    sourceToolId: "creator-canvas-os",
    destinationToolId: "packaging-lab-pro",
    payloadKind: "metadata",
    run: () => BRAIN_WORKFLOW_RECIPES.ideaToPackaging({
      channelId: "channel-1",
      projectId: "project-1",
      concept: "Cavalry explained",
      hook: "Why the charge worked",
      evidenceIds: ["concept:1"],
    }),
  },
  {
    id: "retentionToProjectRevision",
    sourceToolId: "retention-autopsy-experiment-engine",
    destinationToolId: "project-command-kanban",
    payloadKind: "tactic",
    run: () => BRAIN_WORKFLOW_RECIPES.retentionToProjectRevision({
      channelId: "channel-1",
      projectId: "project-1",
      diagnosis: "Drop at 0:42",
      recommendedChanges: ["Tighten the opening promise"],
      evidenceIds: ["retention:1"],
    }),
  },
  {
    id: "vaultToEditor",
    sourceToolId: "creator-vault-os",
    destinationToolId: "timeline-asset-vault-dock",
    payloadKind: "asset",
    run: () => BRAIN_WORKFLOW_RECIPES.vaultToEditor({
      channelId: "channel-1",
      projectId: "project-1",
      assetIds: ["asset-1"],
      sceneIntent: "Open on the map",
      evidenceIds: ["vault:asset-1"],
    }),
  },
  {
    id: "shortsToEditor",
    sourceToolId: "shorts-extraction-studio",
    destinationToolId: "motion-scene-builder",
    payloadKind: "video",
    run: () => BRAIN_WORKFLOW_RECIPES.shortsToEditor({
      channelId: "channel-1",
      projectId: "project-1",
      clipIds: ["clip-1"],
      editBrief: "Keep the first eight seconds",
      evidenceIds: ["clip:clip-1"],
    }),
  },
]

const latestLivePacket = (): ViewTubeActionPacket => {
  const packets = JSON.parse(window.localStorage.getItem("viewtube:action-packets:v1") || "[]") as ViewTubeActionPacket[]
  expect(packets.length).toBeGreaterThan(0)
  return packets[0]
}

const capabilityOwnersFor = (toolId: string) =>
  STUDIO_HUB_CAPABILITY_MAP.filter((entry) => entry.superToolIds.includes(toolId as never))

const pack = (): AIBrainEvidencePack => ({
  promptVersion: "brain-chat-v2",
  requestSpec: { count: null, formats: [], since: null, until: null, rankBy: "performance", filters: [], selectionMode: "both" },
  intent: "strategy",
  channelId: "channel-a",
  channelName: "History Workshop",
  channelDescription: null,
  capturedAt: "2026-09-25T12:00:00.000Z",
  dataStatus: "ready",
  topVideos: [
    {
      id: "video-top",
      evidenceId: "ev-top",
      title: "Cavalry Explained",
      publishedAt: "2026-09-01T12:00:00.000Z",
      format: "long",
      descriptionSnippet: null,
      tags: ["cavalry"],
      metrics: { views: 1000, watchTime: 100, subscribers: 20, revenue: null, ctr: 6, averagePercentageViewed: 55, likes: 40, comments: 8 },
    },
  ],
  recentVideos: [],
  searchTerms: [],
  trafficSources: [],
  items: [],
  availableMetrics: ["views", "watchTime", "subscribers", "ctr", "averagePercentageViewed"],
  missingInputs: [],
  evidenceIds: ["ev-top"],
  transcriptRouteRequired: false,
})

describe("Studio Hub Brain recipe handoff contracts", () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it("covers exactly the five BrainWorkflowRecipes handoffs", () => {
    expect(Object.keys(BRAIN_WORKFLOW_RECIPES)).toEqual(RECIPE_CASES.map((recipe) => recipe.id))
  })

  it.each(RECIPE_CASES)("$id keeps Super Tool identity and lands on a compatible receiver contract", async (recipe) => {
    const source = SUPER_TOOLS.find((tool) => tool.id === recipe.sourceToolId)
    const destination = SUPER_TOOLS.find((tool) => tool.id === recipe.destinationToolId)
    expect(source, `missing source Super Tool ${recipe.sourceToolId}`).toBeTruthy()
    expect(destination, `missing destination Super Tool ${recipe.destinationToolId}`).toBeTruthy()

    const owners = capabilityOwnersFor(recipe.destinationToolId)
    expect(owners.length, `${recipe.destinationToolId} has no Studio Hub runtime owner`).toBeGreaterThan(0)

    const contract = getHandoffReceiverContract(recipe.destinationToolId)
    expect(contract, `${recipe.destinationToolId} has no receiver contract`).toBeTruthy()
    expect(contract?.capability.accepts).toContain(recipe.payloadKind)
    expect(resolveHandoffReceiverId(recipe.destinationToolId)).toBe(contract?.receiverId)

    const result = await recipe.run()
    expect(result.packet.toolId).toBe(recipe.sourceToolId)
    expect(result.packet.handoffTargets).toEqual([recipe.destinationToolId])
    expect(result.packet.evidence).toEqual(expect.arrayContaining(
      recipe.id === "audienceSignalToIdea" ? ["comment:c1"]
        : recipe.id === "ideaToPackaging" ? ["concept:1"]
          : recipe.id === "retentionToProjectRevision" ? ["retention:1"]
            : recipe.id === "vaultToEditor" ? ["vault:asset-1"]
              : ["clip:clip-1"],
    ))
    expect(result.packet.projectId).toBe("project-1")
    expect(result.packet.contentBuildId).toBeTruthy()
    expect(result.packet.workflowId).toBeTruthy()
    expect(result.packet.operationId).toBeTruthy()
    expect(result.packet.intent).toBe("prepare")
    expect(result.packet.approvalState).toBe("not-required")

    const live = latestLivePacket()
    expect(live.sourceToolId).toBe(recipe.sourceToolId)
    expect(live.payloadKind).toBe(recipe.payloadKind)
    expect(live.suggestedTargets).toEqual([contract?.receiverId])
    expect(live.projectId).toBe("project-1")
    expect(live.channelId).toBe("channel-1")
    expect(live.contentBuildId).toBe(result.packet.contentBuildId)
    expect(live.workflowId).toBe(result.packet.workflowId)
    expect(live.operationId).toBe(result.packet.operationId)
    expect(live.evidence.length).toBeGreaterThan(0)
    expect(live.intent).toBe("prepare")

    const validation = validateProductionHandoff(live, contract!.capability)
    expect(validation.ok, validation.issues.join(" ")).toBe(true)
  })

  it("rejects a recipe destination that is not a registered Super Tool", async () => {
    await expect(createBrainSuperToolHandoff({
      sourceToolId: "audience-loop-studio",
      destinationToolId: "not-a-tool" as never,
      objective: "Should fail closed",
      payload: { audienceSignal: "x" },
    })).rejects.toThrow("Unknown destination Super Tool: not-a-tool")
  })

  it("fails closed when a destination cannot accept the recipe payload kind", () => {
    const live = {
      id: "packet-json",
      version: 1 as const,
      sourceToolId: "creator-canvas-os",
      sourceKind: "super-tool" as const,
      payloadKind: "json" as const,
      title: "Incompatible packaging handoff",
      summary: "json is not a packaging payload",
      payload: { concept: "x" },
      evidence: ["ev-1"],
      provenance: ["test"],
      suggestedTargets: ["packaging-lab-pro"],
      createdAt: 1,
      workflowId: "workflow-1",
      operationId: "operation-1",
      intent: "prepare" as const,
      approvalState: "not-required" as const,
      identityMode: "canonical" as const,
    }
    const packaging = getViewTubeToolCapability("packaging-lab-pro")
    expect(packaging).toBeTruthy()
    const result = validateProductionHandoff(live, packaging!)
    expect(result.ok).toBe(false)
    expect(result.issues).toContain("packaging-lab-pro cannot accept json payloads.")
  })
})

describe("opportunity-to-claim evidence contract", () => {
  it("declares the percent source scale on the opportunity-to-claim adapter path", () => {
    const source = read("src/services/brain/OpportunityIntelligence.ts")
    expect(source).toContain('normalizeBrainConfidence(opportunity.confidence, "percent")')
    expect(source).toContain("opportunityEvidenceToBrainClaim")
  })

  it("normalizes 0–100 opportunity confidence onto the 0–1 Brain claim scale", () => {
    const opportunity: OpportunityEvidence = {
      id: "op-scale",
      kind: "performance_candidate",
      channelId: "channel-1",
      videoId: "video-1",
      metric: "views",
      currentValue: 1200,
      baselineValue: null,
      relativeDelta: null,
      confidence: 72,
      impactScore: 80,
      evidenceIds: ["ev-1"],
    }
    const claim = opportunityEvidenceToBrainClaim(opportunity)
    expect(claim.confidence).toBe(normalizeBrainConfidence(72, "percent"))
    expect(claim.confidence).toBe(0.72)
    expect(claim.confidence).not.toBe(normalizeBrainConfidence(72))
    expect(opportunity.baselineValue).toBeNull()
    expect(claim.limitations).toContain("Baseline is unknown; this is not a measured trend.")
    expect(claim.entityType).toBe("performance_candidate")
  })

  it("keeps newly derived adapter rows as performance_candidate with a null baseline", () => {
    const derived = buildOpportunityEvidenceFromBrainPack({
      channelId: "channel-a",
      evidencePack: pack(),
      now: new Date("2026-09-25T12:00:00.000Z"),
    })
    expect(derived.length).toBeGreaterThan(0)
    for (const opportunity of derived) {
      expect(opportunity.kind).toBe("performance_candidate")
      expect(opportunity.baselineValue).toBeNull()
      expect(opportunity.relativeDelta).toBeNull()
      const claim = opportunityEvidenceToBrainClaim(opportunity)
      expect(claim.entityType).toBe("performance_candidate")
      expect(claim.confidence).toBe(normalizeBrainConfidence(opportunity.confidence, "percent"))
    }
  })

  it("does not relabel a persisted catalog_gap enum when projecting a claim or algorithm signal", () => {
    const persisted: OpportunityEvidence = {
      id: "op-legacy",
      kind: "catalog_gap",
      channelId: "channel-1",
      videoId: "video-1",
      currentValue: 900,
      baselineValue: null,
      relativeDelta: null,
      confidence: 64,
      impactScore: 50,
      evidenceIds: ["ev-legacy"],
    }
    const claim = opportunityEvidenceToBrainClaim(persisted)
    const signal = opportunityToAlgorithmSignal(persisted)
    expect(persisted.kind).toBe("catalog_gap")
    expect(claim.entityType).toBe("catalog_gap")
    expect(claim.claim).toContain("catalog gap")
    expect(signal.kind).toBe("unknown")
    expect(signal.baselineValue).toBeNull()
    expect(claim.confidence).toBe(0.64)
  })

  it("projects canonical opportunity rows through the same percent-scale claim adapter", () => {
    const bundle = {
      version: "vt-intelligence-evidence-v1",
      snapshotId: "snapshot-canonical-1",
      channelId: "channel-1",
      channelName: "Test channel",
      capturedAt: "2026-10-15T00:00:00.000Z",
      generatedAt: "2026-10-15T00:00:00.000Z",
      selectedWindow: "90d",
      coverage: { total: 1, available: 1, partial: 0, stale: 0, failed: 0, unavailable: 0, represented: 1 },
      requestedSectionIds: ["strategy-engine"],
      omittedDatasetIds: [],
      contextText: "",
      datasets: [{
        id: "videos",
        label: "Video Catalog Analytics",
        description: "",
        categoryIds: ["videos"],
        status: "available",
        rowCount: 1,
        sources: ["youtube_analytics_v2"],
        missingMetrics: [],
        updatedAt: "2026-10-15T00:00:00.000Z",
        columns: [],
        metrics: {},
        evidenceRefs: ["snapshot-canonical-1:videos:1"],
        sampleRows: [{ videoId: "video-1", title: "Measured video", views: 240, watchTime: 12, publishedAt: "2026-09-01" }],
      }],
    } as any
    const [opportunity] = buildOpportunityEvidenceFromCanonicalBundle({
      channelId: "channel-1",
      bundle,
      now: new Date("2026-10-15T00:00:00.000Z"),
    })
    expect(opportunity.kind).toBe("performance_candidate")
    expect(opportunity.baselineValue).toBeNull()
    const claim = opportunityEvidenceToBrainClaim(opportunity)
    expect(claim.entityType).toBe("performance_candidate")
    expect(claim.sourceSnapshotId).toBe("snapshot-canonical-1")
    expect(claim.confidence).toBe(normalizeBrainConfidence(opportunity.confidence, "percent"))
  })
})

describe("Audience Pulse evidence packets stay review-only", () => {
  it("builds a pending proposal that cannot auto-mutate external state", () => {
    const [signal] = buildAudiencePulseSignals([
      { sourceId: "c-review", source: "comment", text: "Could you make a tutorial?", channelId: "ch-review", videoId: "v-review" },
    ])
    const packet = buildAudiencePulseProposalPacket(signal)
    expect(packet).not.toBeNull()
    expect(packet?.payloadKind).toBe("evidence")
    expect(packet?.intent).toBe("propose")
    expect(packet?.approvalState).toBe("pending")
    expect(packet?.summary).toContain("No reply, post, experiment, or publication has been executed.")
    expect(packet?.suggestedTargets).toEqual(["ai-brain", "opportunity-radar"])
    expect(packet?.suggestedTargets).not.toContain("comment-responder")

    for (const targetId of packet?.suggestedTargets || []) {
      const contract = getHandoffReceiverContract(targetId)
      expect(contract, `${targetId} is missing a receiver contract`).toBeTruthy()
      expect(contract?.capability.accepts).toContain("evidence")
      const validation = validateProductionHandoff(packet!, contract!.capability)
      expect(validation.ok, validation.issues.join(" ")).toBe(true)
    }

    const publisher = VIEWTUBE_TOOL_CAPABILITIES.find((tool) => tool.id === "video-publisher")
    expect(publisher).toBeTruthy()
    const executeAttempt = validateProductionHandoff({
      ...packet!,
      intent: "execute",
      payloadKind: "metadata",
    }, publisher!)
    expect(executeAttempt.ok).toBe(false)
    expect(executeAttempt.issues).toContain("External-write execution requires explicit creator approval.")
  })

  it("keeps Brain intake of Audience Pulse packets review-only", () => {
    const brain = read("src/views/AIBrainCommandInterface.tsx")
    expect(brain).toContain('data-vt-brain-handoff-review="review-only"')
    expect(brain).toContain("Review only. This packet does not send a reply, publish, or change external state.")
    const handoff = read("src/features/creator-engagement/audiencePulseHandoff.ts")
    expect(handoff).toContain('intent: "propose"')
    expect(handoff).toContain('approvalState: "pending"')
    expect(handoff).not.toContain("postSimpleCommentReply")
    expect(handoff).not.toContain("publish")
  })
})
