// @vitest-environment jsdom
import "fake-indexeddb/auto"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { beforeEach, describe, expect, it } from "vitest"
import { listAllContentBuildEvents, resetContentBuildRepositoryForTests } from "./asset-engine/ContentBuildRepository"
import { recordBrainOutcome } from "./brain/BrainOutcomeLedger"
import { validateProductionHandoff } from "./productionHandoffContracts"
import {
  createViewTubeActionPacket,
  getViewTubeToolCapability,
  listViewTubeActionPackets,
  loadViewTubeActionPacket,
  persistViewTubeActionPacket,
  type ViewTubeActionPacket,
  type ViewTubePayloadKind,
} from "./viewTubeToolChains"
import {
  certifyWorkflowChainIdentityContinuity,
  projectWorkflowChainHistory,
} from "./viewTubeWorkflowChainHistory"
import { getViewTubeWorkflowRecipe } from "./viewTubeWorkflowRecipes"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

const IDENTITIES = {
  projectId: "project-pilot-continuity",
  contentBuildId: "cb-pilot-continuity",
  videoId: "video-pilot-continuity",
  channelId: "channel-pilot-continuity",
  evidenceIds: ["comment:c-origin", "video:video-pilot-continuity"],
  assetIds: ["asset-slot-thumb"],
}

interface HopSpec {
  sourceToolId: string
  payloadKind: ViewTubePayloadKind
  title: string
  suggestedTargets: string[]
}

const persistHop = (
  spec: HopSpec,
  workflowId: string,
  parentPacketId: string | null,
  extraEvidence: string[] = [],
): ViewTubeActionPacket => {
  const packet = createViewTubeActionPacket({
    sourceToolId: spec.sourceToolId,
    sourceKind: spec.sourceToolId === "ai-brain" ? "brain" : spec.sourceToolId === "vault" ? "vault" : spec.sourceToolId === "project-calendar" ? "project" : "studio-tool",
    payloadKind: spec.payloadKind,
    title: spec.title,
    summary: `${spec.title} remains review-only.`,
    payload: { hop: spec.title },
    projectId: IDENTITIES.projectId,
    contentBuildId: IDENTITIES.contentBuildId,
    videoId: IDENTITIES.videoId,
    channelId: IDENTITIES.channelId,
    assetIds: [...IDENTITIES.assetIds],
    evidence: [...IDENTITIES.evidenceIds, ...extraEvidence],
    provenance: [spec.sourceToolId, "identity-continuity-certification"],
    suggestedTargets: spec.suggestedTargets,
    workflowId,
    parentPacketId,
    intent: "prepare",
    approvalState: "pending",
  })
  persistViewTubeActionPacket(packet)
  return packet
}

const walkRecipe = (recipeId: string, hops: HopSpec[]) => {
  const workflowId = `workflow:${recipeId}`
  const packets: ViewTubeActionPacket[] = []
  hops.forEach((hop, index) => {
    packets.push(persistHop(hop, workflowId, packets[index - 1]?.id || null))
  })
  return { workflowId, packets }
}

describe("workflow identity-continuity certification", () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetContentBuildRepositoryForTests()
  })

  it("round-trips Comment to New Video identities across persisted packet hops", async () => {
    const recipe = getViewTubeWorkflowRecipe("comment-to-new-video")
    expect(recipe?.approvalBoundary).toBe("creator-review")
    expect(recipe?.survivingIdentities).toEqual(expect.arrayContaining(["project", "contentBuild", "video", "evidence"]))

    const { workflowId, packets } = walkRecipe("comment-to-new-video", [
      { sourceToolId: "comment-responder", payloadKind: "comment", title: "Collect source comments", suggestedTargets: ["ai-brain"] },
      { sourceToolId: "ai-brain", payloadKind: "analysis", title: "Cluster repeated requests", suggestedTargets: ["opportunity-radar"] },
      { sourceToolId: "opportunity-radar", payloadKind: "evidence", title: "Rank supported demand", suggestedTargets: ["project-calendar"] },
      { sourceToolId: "project-calendar", payloadKind: "project", title: "Stage project candidates for review", suggestedTargets: ["ai-brain"] },
    ])

    expect(packets).toHaveLength(4)
    for (const packet of packets) {
      const loaded = loadViewTubeActionPacket(packet.id)
      expect(loaded?.projectId).toBe(IDENTITIES.projectId)
      expect(loaded?.contentBuildId).toBe(IDENTITIES.contentBuildId)
      expect(loaded?.videoId).toBe(IDENTITIES.videoId)
      expect(loaded?.evidence).toEqual(expect.arrayContaining(IDENTITIES.evidenceIds))
      expect(loaded?.approvalState).toBe("pending")
      expect(loaded?.intent).toBe("prepare")
      expect(loaded?.workflowId).toBe(workflowId)
    }

    const stored = listViewTubeActionPackets()
    expect(stored.map((packet) => packet.id)).toEqual(expect.arrayContaining(packets.map((packet) => packet.id)))

    const events = listAllContentBuildEvents().filter((event) => event.eventType === "handoff.created")
    expect(events).toHaveLength(4)
    for (const packet of packets) {
      const event = events.find((item) => item.actionPacketId === packet.id)
      expect(event?.contentBuildId).toBe(IDENTITIES.contentBuildId)
      expect(event?.evidenceIds).toEqual(expect.arrayContaining(IDENTITIES.evidenceIds))
    }

    await recordBrainOutcome({
      channelId: IDENTITIES.channelId,
      sourceToolId: "workflow-chain-builder",
      targetToolId: "workflow-chain-builder",
      actionPacketId: packets[packets.length - 1].id,
      workflowId,
      contentBuildId: IDENTITIES.contentBuildId,
      projectId: IDENTITIES.projectId,
      evidenceIds: IDENTITIES.evidenceIds,
      outcome: "accepted",
      summary: "Creator reviewed Comment to New Video candidates without publishing.",
      evidence: IDENTITIES.evidenceIds,
      confidence: "medium",
    })

    const history = projectWorkflowChainHistory()
    const run = history.runs.find((item) => item.workflowId === workflowId)
    expect(run?.hops).toHaveLength(4)
    expect(run?.recipeId).toBe("comment-to-new-video")
    expect(run?.identityContinuity).toEqual({ project: true, contentBuild: true, video: true, evidence: true })
    expect(run?.reviewOnly).toBe(true)
    expect(run?.hops.find((hop) => hop.packetId === packets[packets.length - 1].id)?.outcomeIds.length).toBe(1)
    expect(run?.hops[0]?.outcomeIds.length).toBe(0)
    expect(run?.hops.every((hop) => hop.contentBuildEventIds.length > 0)).toBe(true)

    const certification = certifyWorkflowChainIdentityContinuity(workflowId, IDENTITIES)
    expect(certification.issues).toEqual([])
    expect(certification.ok).toBe(true)
  })

  it("round-trips Missing Asset Finder identities while reusing Vault before generation", () => {
    const recipe = getViewTubeWorkflowRecipe("missing-asset-finder-loop")
    expect(recipe?.approvalBoundary).toBe("creator-review")
    expect(recipe?.steps.some((step) => step.toolId === "vault")).toBe(true)

    const { workflowId, packets } = walkRecipe("missing-asset-finder-loop", [
      { sourceToolId: "vault", payloadKind: "asset", title: "Reuse existing Vault asset for empty slot", suggestedTargets: ["thumbnail-studio"] },
      { sourceToolId: "thumbnail-studio", payloadKind: "thumbnail", title: "Generate only the unresolved visual slot", suggestedTargets: ["vault"] },
      { sourceToolId: "vault", payloadKind: "asset", title: "Return filled slot with provenance", suggestedTargets: ["project-calendar"] },
      { sourceToolId: "project-calendar", payloadKind: "asset", title: "Reflect readiness on surviving Project identity", suggestedTargets: ["vault"] },
    ])

    for (const packet of packets) {
      const loaded = loadViewTubeActionPacket(packet.id)
      expect(loaded?.projectId).toBe(IDENTITIES.projectId)
      expect(loaded?.contentBuildId).toBe(IDENTITIES.contentBuildId)
      expect(loaded?.videoId).toBe(IDENTITIES.videoId)
      expect(loaded?.evidence).toEqual(expect.arrayContaining(IDENTITIES.evidenceIds))
      expect(loaded?.assetIds).toEqual(IDENTITIES.assetIds)
      expect(loaded?.approvalState).toBe("pending")
      expect(loaded?.intent).not.toBe("execute")
    }

    const certification = certifyWorkflowChainIdentityContinuity(workflowId, IDENTITIES)
    expect(certification.ok).toBe(true)
    expect(certification.run?.recipeId).toBe("missing-asset-finder-loop")
    expect(certification.run?.identities.assetIds).toEqual(IDENTITIES.assetIds)
  })

  it("fails certification when a later hop drops a surviving identity", () => {
    const { workflowId, packets } = walkRecipe("comment-to-new-video", [
      { sourceToolId: "comment-responder", payloadKind: "comment", title: "Collect source comments", suggestedTargets: ["ai-brain"] },
      { sourceToolId: "ai-brain", payloadKind: "analysis", title: "Cluster repeated requests", suggestedTargets: ["opportunity-radar"] },
    ])
    const dropped = { ...packets[1], videoId: null }
    persistViewTubeActionPacket(dropped)
    const certification = certifyWorkflowChainIdentityContinuity(workflowId, IDENTITIES)
    expect(certification.ok).toBe(false)
    expect(certification.issues.some((issue) => issue.includes("video ID"))).toBe(true)
  })

  it("rejects disconnected packets that only share a workflow ID and identities", () => {
    const workflowId = "workflow:comment-to-new-video"
    persistHop(
      { sourceToolId: "comment-responder", payloadKind: "comment", title: "Collect source comments", suggestedTargets: ["ai-brain"] },
      workflowId,
      null,
    )
    persistHop(
      { sourceToolId: "ai-brain", payloadKind: "analysis", title: "Cluster repeated requests", suggestedTargets: ["opportunity-radar"] },
      workflowId,
      null,
    )
    const certification = certifyWorkflowChainIdentityContinuity(workflowId, IDENTITIES)
    expect(certification.ok).toBe(false)
    expect(certification.issues.some((issue) => issue.includes("not linked"))).toBe(true)
  })

  it("rejects certification when required evidence IDs are empty", () => {
    const { workflowId } = walkRecipe("comment-to-new-video", [
      { sourceToolId: "comment-responder", payloadKind: "comment", title: "Collect source comments", suggestedTargets: ["ai-brain"] },
      { sourceToolId: "ai-brain", payloadKind: "analysis", title: "Cluster repeated requests", suggestedTargets: ["opportunity-radar"] },
    ])
    const certification = certifyWorkflowChainIdentityContinuity(workflowId, { ...IDENTITIES, evidenceIds: [] })
    expect(certification.ok).toBe(false)
    expect(certification.issues).toContain("Certification requires originating evidence IDs.")
  })

  it("keeps review-only approval boundaries and refuses auto-publish or auto-moderate execution", () => {
    const publisher = getViewTubeToolCapability("video-publisher")
    const commentResponder = getViewTubeToolCapability("comment-responder")
    expect(publisher).toBeTruthy()
    expect(commentResponder).toBeTruthy()

    const publishPacket = createViewTubeActionPacket({
      sourceToolId: "metadata-master",
      sourceKind: "studio-tool",
      payloadKind: "metadata",
      title: "Publish candidate",
      summary: "Would publish if auto-executed.",
      payload: { title: "Nope" },
      projectId: IDENTITIES.projectId,
      contentBuildId: IDENTITIES.contentBuildId,
      videoId: IDENTITIES.videoId,
      evidence: IDENTITIES.evidenceIds,
      provenance: ["identity-continuity-certification"],
      intent: "execute",
      approvalState: "pending",
    })
    const publishCheck = validateProductionHandoff(publishPacket, publisher!)
    expect(publishCheck.ok).toBe(false)
    expect(publishCheck.issues).toContain("External-write execution requires explicit creator approval.")

    const moderatePacket = createViewTubeActionPacket({
      sourceToolId: "ai-brain",
      sourceKind: "brain",
      payloadKind: "comment",
      title: "Moderation candidate",
      summary: "Would moderate if auto-executed.",
      payload: { commentId: "c-origin" },
      projectId: IDENTITIES.projectId,
      contentBuildId: IDENTITIES.contentBuildId,
      videoId: IDENTITIES.videoId,
      evidence: IDENTITIES.evidenceIds,
      provenance: ["identity-continuity-certification"],
      intent: "execute",
      approvalState: "pending",
    })
    expect(commentResponder?.accepts).toContain("comment")
    expect(moderatePacket.approvalState).toBe("pending")
    expect(read("src/components/CommentResponder.tsx")).toContain("does not post, moderate, or mutate YouTube")
    expect(read("src/components/CommentResponder.tsx")).toContain('data-comment-handoff-prefill="review-only"')
    expect(read("src/views/WorkflowChainBuilder.tsx")).toContain("projectWorkflowChainHistory")
    expect(read("src/views/WorkflowChainBuilder.tsx")).not.toContain("viewtube:workflow-chain-history")
  })
})
