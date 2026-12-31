import type { ChannelContextProfile } from "./ChannelContextProfile"

export interface ChannelContextGraphEvidenceReference {
  id: string
  owner?: string
  channelId?: string | null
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
  expectedChannelId?: string | null,
  owner = "creator-confirmed",
): string[] => {
  const scope = String(expectedChannelId || "").trim()
  if (!scope) return []
  return records
    .filter((record) =>
      record.owner === owner
      && record.channelId === scope
      && record.sourceRef === sourceRef
      && Boolean(record.id.trim()),
    )
    .map((record) => record.id)
}

/**
 * Deterministic creator-context projection. Evidence links are attached only
 * for canonical creator-confirmed records with an exact channel and sourceRef
 * match. Imported YouTube channel metadata may attach only to the channel node
 * when its canonical channels/{channelId} source ref matches exactly. Without an
 * expected channel ID, the graph remains context-only.
 */
export function buildChannelContextGraph(
  context: ChannelContextProfile,
  evidenceRecords: ChannelContextGraphEvidenceReference[] = [],
  expectedChannelId?: string | null,
): ChannelContextGraph {
  const graph: ChannelContextGraph = { nodes: [], edges: [] }
  const channelName = context.identity.name?.trim() || "Unknown Channel"
  graph.nodes.push({
    id: "channel",
    type: "channel",
    label: channelName,
    evidenceIds: [
      ...evidenceIdsFor(evidenceRecords, "ai-brain-context:channelContext.identity.name", expectedChannelId),
      ...evidenceIdsFor(evidenceRecords, `youtube-data-api:channels/${String(expectedChannelId || "").trim()}`, expectedChannelId, "youtube-read"),
    ],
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
        evidenceIds: evidenceIdsFor(evidenceRecords, "ai-brain-context:channelContext.identity.competitors", expectedChannelId),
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
        evidenceIds: evidenceIdsFor(evidenceRecords, "ai-brain-context:channelContext.content.priorityThemes", expectedChannelId),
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
