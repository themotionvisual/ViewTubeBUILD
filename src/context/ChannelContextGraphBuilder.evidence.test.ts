import { describe, expect, it } from "vitest"
import { buildChannelContextGraph } from "./ChannelContextGraphBuilder"

const context = {
  identity: { name: "History Channel", competitors: ["History Lab"] },
  goals: {}, audience: {},
  content: { priorityThemes: ["Primary sources"] },
  brand: {}, intelligence: {},
}

describe("buildChannelContextGraph evidence links", () => {
  it("links only exact source refs belonging to the requested channel", () => {
    const graph = buildChannelContextGraph(context, [
      { id: "creator-answer:channel-1:name", owner: "creator-confirmed", channelId: "channel-1", sourceRef: "ai-brain-context:channelContext.identity.name" },
      { id: "creator-answer:channel-2:name", owner: "creator-confirmed", channelId: "channel-2", sourceRef: "ai-brain-context:channelContext.identity.name" },
      { id: "creator-answer:channel-1:competitor", owner: "creator-confirmed", channelId: "channel-1", sourceRef: "ai-brain-context:channelContext.identity.competitors" },
      { id: "creator-answer:channel-1:theme", owner: "creator-confirmed", channelId: "channel-1", sourceRef: "ai-brain-context:channelContext.content.priorityThemes" },
      { id: "unrelated", owner: "creator-confirmed", channelId: "channel-1", sourceRef: "ai-brain-context:channelContext.goals.primaryGoal" },
    ], "channel-1")

    expect(graph.nodes[0].evidenceIds).toEqual(["creator-answer:channel-1:name"])
    expect(graph.nodes[1].evidenceIds).toEqual(["creator-answer:channel-1:competitor"])
    expect(graph.nodes[2].evidenceIds).toEqual(["creator-answer:channel-1:theme"])
  })


  it("attaches imported YouTube channel metadata only to the exact channel node", () => {
    const graph = buildChannelContextGraph(context, [
      { id: "youtube-read:channel-1:title", owner: "youtube-read", channelId: "channel-1", sourceRef: "youtube-data-api:channels/channel-1" },
      { id: "youtube-read:channel-2:title", owner: "youtube-read", channelId: "channel-2", sourceRef: "youtube-data-api:channels/channel-2" },
      { id: "wrong-owner", owner: "analytics-canon", channelId: "channel-1", sourceRef: "youtube-data-api:channels/channel-1" },
    ], "channel-1")
    expect(graph.nodes[0].evidenceIds).toEqual(["youtube-read:channel-1:title"])
    expect(graph.nodes[1].evidenceIds).toEqual([])
    expect(graph.nodes[2].evidenceIds).toEqual([])
  })

  it("rejects records that are not creator-confirmed even when channel and source match", () => {
    const graph = buildChannelContextGraph(context, [
      { id: "analytics:channel-1:name", owner: "analytics-canon", channelId: "channel-1", sourceRef: "ai-brain-context:channelContext.identity.name" },
    ], "channel-1")
    expect(graph.nodes.every((node) => node.evidenceIds.length === 0)).toBe(true)
  })

  it("fails closed when the expected channel scope is absent", () => {
    const graph = buildChannelContextGraph(context, [
      { id: "creator-answer:channel-1:name", owner: "creator-confirmed", channelId: "channel-1", sourceRef: "ai-brain-context:channelContext.identity.name" },
    ])
    expect(graph.nodes.every((node) => node.evidenceIds.length === 0)).toBe(true)
  })

  it("fails closed when a record has no channel id", () => {
    const graph = buildChannelContextGraph(context, [
      { id: "unscoped:name", owner: "creator-confirmed", sourceRef: "ai-brain-context:channelContext.identity.name" },
    ] as never, "channel-1")
    expect(graph.nodes.every((node) => node.evidenceIds.length === 0)).toBe(true)
  })

  it("keeps evidence references empty when no records are supplied", () => {
    const graph = buildChannelContextGraph(context)
    expect(graph.nodes.every((node) => node.evidenceIds.length === 0)).toBe(true)
  })
})
