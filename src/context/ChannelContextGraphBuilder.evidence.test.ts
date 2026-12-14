import { describe, expect, it } from "vitest"
import { buildChannelContextGraph } from "./ChannelContextGraphBuilder"

describe("buildChannelContextGraph evidence links", () => {
  it("links only creator answer records whose source refs match each node field", () => {
    const graph = buildChannelContextGraph({
      identity: { name: "History Channel", competitors: ["History Lab"] },
      goals: {}, audience: {},
      content: { priorityThemes: ["Primary sources"] },
      brand: {}, intelligence: {},
    }, [
      { id: "creator-answer:channel-1:name", sourceRef: "ai-brain-context:channelContext.identity.name" },
      { id: "creator-answer:channel-1:competitor", sourceRef: "ai-brain-context:channelContext.identity.competitors" },
      { id: "creator-answer:channel-1:theme", sourceRef: "ai-brain-context:channelContext.content.priorityThemes" },
      { id: "unrelated", sourceRef: "ai-brain-context:channelContext.goals.primaryGoal" },
    ] as never)
    expect(graph.nodes[0].evidenceIds).toEqual(["creator-answer:channel-1:name"])
    expect(graph.nodes[1].evidenceIds).toEqual(["creator-answer:channel-1:competitor"])
    expect(graph.nodes[2].evidenceIds).toEqual(["creator-answer:channel-1:theme"])
  })

  it("keeps evidence references empty when no matching records are supplied", () => {
    const graph = buildChannelContextGraph({
      identity: { name: "History Channel" }, goals: {}, audience: {},
      content: {}, brand: {}, intelligence: {},
    })
    expect(graph.nodes.every((node) => node.evidenceIds.length === 0)).toBe(true)
  })
})
