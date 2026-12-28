// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest"
import { resetContentBuildRepositoryForTests } from "./asset-engine/ContentBuildRepository"
import {
  createViewTubeActionPacket,
  persistViewTubeActionPacket,
} from "./viewTubeToolChains"
import { projectWorkflowChainHistory } from "./viewTubeWorkflowChainHistory"

describe("workflow chain history projection", () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetContentBuildRepositoryForTests()
  })

  it("reads persisted packets and ContentBuild handoff events without a second store", () => {
    const packet = createViewTubeActionPacket({
      sourceToolId: "comment-responder",
      sourceKind: "studio-tool",
      payloadKind: "comment",
      title: "Audience request",
      summary: "Viewer asked for a follow-up.",
      payload: { commentId: "c1" },
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: ["comment:c1"],
      provenance: ["comment-responder"],
      suggestedTargets: ["ai-brain"],
      workflowId: "workflow-history-1",
      intent: "prepare",
      approvalState: "pending",
    })
    persistViewTubeActionPacket(packet)

    const history = projectWorkflowChainHistory()
    expect(history.packetCount).toBe(1)
    expect(history.handoffEventCount).toBe(1)
    expect(history.runs).toHaveLength(1)
    expect(history.runs[0]?.workflowId).toBe("workflow-history-1")
    expect(history.runs[0]?.hops[0]?.identities).toMatchObject({
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidenceIds: ["comment:c1"],
    })
    expect(history.runs[0]?.hops[0]?.contentBuildEventIds.length).toBe(1)
    expect(window.localStorage.getItem("viewtube:action-packets:v1")).toContain(packet.id)
    expect(window.localStorage.getItem("viewtube:workflow-chain-history:v1")).toBeNull()
  })

  it("labels a hinted Comment to New Video workflow without confusing it with Audience Request → Content", () => {
    const first = createViewTubeActionPacket({
      sourceToolId: "comment-responder",
      sourceKind: "studio-tool",
      payloadKind: "comment",
      title: "Collect source comments",
      summary: "Review-only comment hop",
      payload: { commentId: "c1" },
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: ["comment:c1"],
      provenance: ["comment-responder"],
      suggestedTargets: ["ai-brain"],
      workflowId: "workflow:comment-to-new-video",
      intent: "prepare",
      approvalState: "pending",
    })
    persistViewTubeActionPacket(first)
    const second = createViewTubeActionPacket({
      sourceToolId: "ai-brain",
      sourceKind: "brain",
      payloadKind: "analysis",
      title: "Cluster repeated requests",
      summary: "Review-only brain hop",
      payload: { cluster: true },
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: ["comment:c1"],
      provenance: ["ai-brain"],
      suggestedTargets: ["opportunity-radar"],
      workflowId: "workflow:comment-to-new-video",
      parentPacketId: first.id,
      intent: "prepare",
      approvalState: "pending",
    })
    persistViewTubeActionPacket(second)
    const run = projectWorkflowChainHistory().runs[0]
    expect(run?.recipeId).toBe("comment-to-new-video")
    expect(run?.recipeTitle).toBe("Comment to New Video")
  })

  it("shows missing identities instead of inventing them", () => {
    const packet = createViewTubeActionPacket({
      sourceToolId: "vault",
      sourceKind: "vault",
      payloadKind: "asset",
      title: "Unscoped asset",
      summary: "No project identity attached.",
      payload: { assetId: "asset-1" },
      evidence: [],
      provenance: ["vault"],
      suggestedTargets: ["thumbnail-studio"],
      workflowId: "workflow-missing-1",
    })
    persistViewTubeActionPacket(packet)
    const run = projectWorkflowChainHistory().runs[0]
    expect(run?.missing).toEqual(expect.arrayContaining(["projectId", "contentBuildId", "videoId", "evidenceIds"]))
    expect(run?.identityContinuity.project).toBe(false)
    expect(run?.identityContinuity.evidence).toBe(false)
  })

  it("does not treat empty evidence as surviving continuity", () => {
    const first = createViewTubeActionPacket({
      sourceToolId: "comment-responder",
      sourceKind: "studio-tool",
      payloadKind: "comment",
      title: "No evidence hop",
      summary: "Missing evidence",
      payload: {},
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: [],
      provenance: ["comment-responder"],
      suggestedTargets: ["ai-brain"],
      workflowId: "workflow-empty-evidence",
      intent: "prepare",
      approvalState: "pending",
    })
    persistViewTubeActionPacket(first)
    const second = createViewTubeActionPacket({
      sourceToolId: "ai-brain",
      sourceKind: "brain",
      payloadKind: "analysis",
      title: "Still no evidence",
      summary: "Missing evidence",
      payload: {},
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: [],
      provenance: ["ai-brain"],
      suggestedTargets: ["opportunity-radar"],
      workflowId: "workflow-empty-evidence",
      parentPacketId: first.id,
      intent: "prepare",
      approvalState: "pending",
    })
    persistViewTubeActionPacket(second)
    const run = projectWorkflowChainHistory().runs[0]
    expect(run?.identityContinuity.evidence).toBe(false)
    expect(run?.missing).toEqual(expect.arrayContaining(["evidence continuity", "evidenceIds"]))
  })

  it("groups parent-linked hops even when producers assign different workflow IDs", () => {
    const first = createViewTubeActionPacket({
      sourceToolId: "comment-responder",
      sourceKind: "studio-tool",
      payloadKind: "comment",
      title: "Collect source comments",
      summary: "First hop",
      payload: { commentId: "c1" },
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: ["comment:c1"],
      provenance: ["comment-responder"],
      suggestedTargets: ["ai-brain"],
      workflowId: "workflow-a",
      intent: "prepare",
      approvalState: "pending",
    })
    persistViewTubeActionPacket(first)
    const second = createViewTubeActionPacket({
      sourceToolId: "ai-brain",
      sourceKind: "brain",
      payloadKind: "analysis",
      title: "Cluster repeated requests",
      summary: "Second hop",
      payload: { cluster: true },
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: ["comment:c1"],
      provenance: ["ai-brain"],
      suggestedTargets: ["opportunity-radar"],
      workflowId: "workflow-b",
      parentPacketId: first.id,
      intent: "prepare",
      approvalState: "pending",
    })
    persistViewTubeActionPacket(second)
    const history = projectWorkflowChainHistory()
    expect(history.runs).toHaveLength(1)
    expect(history.runs[0]?.hops.map((hop) => hop.packetId)).toEqual([first.id, second.id])
  })

  it("leaves a hinted recipe unmatched when hops do not follow that recipe", () => {
    const packet = createViewTubeActionPacket({
      sourceToolId: "vault",
      sourceKind: "vault",
      payloadKind: "asset",
      title: "Unrelated vault hop",
      summary: "Does not follow Comment to New Video",
      payload: { assetId: "asset-1" },
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: ["asset:1"],
      provenance: ["vault"],
      suggestedTargets: ["thumbnail-studio"],
      workflowId: "workflow:comment-to-new-video",
      intent: "prepare",
      approvalState: "pending",
    })
    persistViewTubeActionPacket(packet)
    const run = projectWorkflowChainHistory().runs[0]
    expect(run?.recipeId).toBeNull()
    expect(run?.recipeTitle).toBeNull()
  })
})
