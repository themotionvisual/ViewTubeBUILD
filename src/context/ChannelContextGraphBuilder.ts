import type { ChannelContextProfile } from "./ChannelContextProfile"

export interface ChannelContextGraphEvidenceReference {
  id: string
  sourceRef?: string | null
}

export interface ChannelContextGraphNode {
  id: string
  type: "channel" | "competitor" | "topic"
  label: string
  evidenceIds: string[]
}
export interface ChannelContextGraphEdge {
  from: string
  to: string
  relationship: "competes_with" | "contains"
}
export interface ChannelContextGraph {
  nodes: ChannelContextGraphNode[]
  edges: ChannelContextGraphEdge[]
}

const evidenceIdsFor = (
  records: ChannelContextGraphEvidenceReference[],
  sourceRef: string,
): string[] => records
  .filter((record) => record.sourceRef === sourceRef && Boolean(record.id))
  .map((record) => record.id)

/**
 * Deterministic creator-context projection. Evidence links are attached only
 * when an exact canonical CreatorAnswerEvidence sourceRef is supplied. The
 * graph never manufactures evidence IDs and remains context-only by default.
 */
export function buildChannelContextGraph(
  context: ChannelContextProfile,
  evidenceRecords: ChannelContextGraphEvidenceReference[] = [],
): ChannelContextGraph {
  const graph: ChannelContextGraph = { nodes: [], edges: [] }
  const channelName = context.identity.name?.trim() || "Unknown Channel"
  graph.nodes.push({
    id: "channel",
    type: "channel",
    label: channelName,
    evidenceIds: evidenceIdsFor(evidenceRecords, "ai-brain-context:channelContext.identity.name"),
  })

  const seen = new Set<string>(["channel"])
  const seenEdges = new Set<string>()
  for (const competitor of context.identity.competitors ?? []) {
    const label = competitor.trim()
    if (!label) continue
    const id = `competitor:${label.toLocaleLowerCase()}`
    if (!seen.has(id)) {
      graph.nodes.push({
        id,
        type: "competitor",
        label,
        evidenceIds: evidenceIdsFor(evidenceRecords, "ai-brain-context:channelContext.identity.competitors"),
      })
      seen.add(id)
    }
    const edgeId = `competes_with:${id}`
    if (!seenEdges.has(edgeId)) {
      graph.edges.push({ from: "channel", to: id, relationship: "competes_with" })
      seenEdges.add(edgeId)
    }
  }

  for (const topic of context.content.priorityThemes ?? []) {
    const label = topic.trim()
    if (!label) continue
    const id = `topic:${label.toLocaleLowerCase()}`
    if (!seen.has(id)) {
      graph.nodes.push({
        id,
        type: "topic",
        label,
        evidenceIds: evidenceIdsFor(evidenceRecords, "ai-brain-context:channelContext.content.priorityThemes"),
      })
      seen.add(id)
    }
    const edgeId = `contains:${id}`
    if (!seenEdges.has(edgeId)) {
      graph.edges.push({ from: "channel", to: id, relationship: "contains" })
      seenEdges.add(edgeId)
    }
  }
  return graph
}
