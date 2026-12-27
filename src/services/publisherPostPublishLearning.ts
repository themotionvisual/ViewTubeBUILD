import {
  getContentBuild,
  listContentBuildEvents,
  listContentBuildMetadataHistory,
} from "./asset-engine/ContentBuildRepository"
import type { ContentBuildEvent, ContentBuildMetadataHistoryEntry } from "./asset-engine/contracts"
import { getCurrentCanonicalRows, type AnalyticsWindow, type CanonicalVideoRow } from "./analytics-canon"
import { buildMetadataChangeEvidenceRecords } from "./brain/MetadataChangeEvidence"
import { listMetadataHistory, recordMetadataAnalyticsAssociation } from "./metadataHistory"

export type PublisherLearningLayer = "observed" | "associated" | "hypothesized" | "concluded"

export type PublisherLearningFinding = {
  id: string
  layer: PublisherLearningLayer
  label: "MEASURED" | "OBSERVED" | "ASSOCIATED" | "HYPOTHESIS" | "CONCLUSION"
  statement: string
  metadataVersionId: string | null
  checkpointId: string | null
  window: string | null
  causality: "unknown" | "suggestive" | "insufficient_evidence"
  limitations: string[]
}

export type PublisherPostPublishLearningView = {
  contentBuildId: string
  videoId: string | null
  published: boolean
  selectedWindow: AnalyticsWindow
  findings: PublisherLearningFinding[]
  metadataVersions: ContentBuildMetadataHistoryEntry[]
  checkpointIds: string[]
  note: string
}

const LEARNING_NOTE =
  "Measured values come from canonical Analytics. Associations and hypotheses are labeled separately and are not causal conclusions."

const CAUSAL_OVERCLAIM = /\b(caused|causes|because the title|the title (made|drove|produced)|proved that)\b/i

const checkpointIdOf = (event: ContentBuildEvent): string | null => {
  const metadata = (event.metadata || {}) as Record<string, unknown>
  if (typeof metadata.checkpointId === "string" && metadata.checkpointId.trim()) return metadata.checkpointId
  if (event.entityType === "analytics-checkpoint" && event.entityId) return event.entityId
  return event.id
}

const checkpointTime = (event: ContentBuildEvent): number => {
  const metadata = (event.metadata || {}) as Record<string, unknown>
  if (typeof metadata.checkpointAt === "number" && Number.isFinite(metadata.checkpointAt)) return metadata.checkpointAt
  return Date.parse(event.timestamp) || 0
}

const metricValue = (row: CanonicalVideoRow | null, key: "views" | "ctr" | "impressions" | "watchHours"): number | null => {
  const cell = row?.metrics?.[key]
  return typeof cell?.value === "number" && Number.isFinite(cell.value) ? cell.value : null
}

const formatMetric = (label: string, value: number | null, suffix = "") =>
  value == null ? `${label} unavailable` : `${label} ${value}${suffix}`

const readCanonicalRow = (
  videoId: string | null,
  window: AnalyticsWindow,
  injected?: CanonicalVideoRow[] | null,
): CanonicalVideoRow | null => {
  if (!videoId) return null
  try {
    const rows = injected || getCurrentCanonicalRows(window)
    return rows.find(row => row.videoId === videoId) || null
  } catch {
    return null
  }
}

export const listPublisherAnalyticsCheckpoints = (contentBuildId: string): ContentBuildEvent[] =>
  listContentBuildEvents(contentBuildId)
    .filter(event =>
      event.eventType === "analytics.checkpoint" &&
      event.entityType !== "metadata-outcome-observation",
    )
    .sort((left, right) => checkpointTime(left) - checkpointTime(right))

export const buildPublisherPostPublishLearning = (input: {
  contentBuildId: string
  channelId?: string | null
  projectId?: string | null
  selectedWindow?: AnalyticsWindow
  canonicalRows?: CanonicalVideoRow[] | null
}): PublisherPostPublishLearningView => {
  const selectedWindow = input.selectedWindow || "28d"
  const build = getContentBuild(input.contentBuildId)
  const videoId = build?.youtube?.videoId || null
  const published = Boolean(videoId)
  const metadataVersions = listContentBuildMetadataHistory(input.contentBuildId)
  const checkpoints = listPublisherAnalyticsCheckpoints(input.contentBuildId)
  const findings: PublisherLearningFinding[] = []
  const channelId = input.channelId || build?.channelId || null
  const scopedChannelId = typeof channelId === "string" && channelId.trim() ? channelId : null

  const evidence = scopedChannelId
    ? buildMetadataChangeEvidenceRecords(
      metadataVersions.map(entry => ({
        entry,
        contentBuildId: input.contentBuildId,
        channelId: scopedChannelId,
        projectId: input.projectId || build?.legacyProjectId || null,
      })),
      scopedChannelId,
    )
    : []

  for (const record of evidence) {
    findings.push({
      id: `observed-change:${record.entityId}`,
      layer: "observed",
      label: "OBSERVED",
      statement: `Metadata change logged: ${String(record.value)}. This records the edit; it does not measure performance.`,
      metadataVersionId: record.entityId || null,
      checkpointId: null,
      window: null,
      causality: "insufficient_evidence",
      limitations: record.limitations || [],
    })
  }

  const row = readCanonicalRow(videoId, selectedWindow, input.canonicalRows)
  if (published && row) {
    const measured = [
      formatMetric("views", metricValue(row, "views")),
      formatMetric("impressions", metricValue(row, "impressions")),
      formatMetric("CTR", metricValue(row, "ctr"), "%"),
      formatMetric("watch hours", metricValue(row, "watchHours")),
    ].join(" · ")
    findings.push({
      id: `measured:${videoId}:${selectedWindow}`,
      layer: "observed",
      label: "MEASURED",
      statement: `Canonical Analytics for video ${videoId} in the ${selectedWindow} window: ${measured}.`,
      metadataVersionId: null,
      checkpointId: null,
      window: selectedWindow,
      causality: "insufficient_evidence",
      limitations: [
        row.windowSource === "lifetime_fallback"
          ? "These values are lifetime fallbacks, not exact window measurements."
          : "Values are read from canonical Analytics and are not copied into a metadata store.",
      ],
    })
  } else if (published) {
    findings.push({
      id: `measured-unavailable:${videoId}:${selectedWindow}`,
      layer: "observed",
      label: "MEASURED",
      statement: `No canonical Analytics row is available yet for video ${videoId} in the ${selectedWindow} window.`,
      metadataVersionId: null,
      checkpointId: null,
      window: selectedWindow,
      causality: "insufficient_evidence",
      limitations: ["Missing measurements are reported as unavailable rather than inferred."],
    })
  }

  for (const version of metadataVersions) {
    const versionTime = Date.parse(version.occurredAt) || 0
    const laterCheckpoints = checkpoints.filter(checkpoint => checkpointTime(checkpoint) >= versionTime)
    for (const checkpoint of laterCheckpoints) {
      const checkpointId = checkpointIdOf(checkpoint)
      const fields = version.fields.map(field => field.field).filter(Boolean)
      findings.push({
        id: `associated:${version.metadataVersionId}:${checkpointId}`,
        layer: "associated",
        label: "ASSOCIATED",
        statement: `Analytics checkpoint ${checkpointId} was recorded after metadata version ${version.metadataVersionId} (${fields.join(", ") || "package fields"}). This is a time association, not a demonstrated cause.`,
        metadataVersionId: version.metadataVersionId,
        checkpointId,
        window: selectedWindow,
        causality: "unknown",
        limitations: [
          "A later checkpoint can coincide with traffic-source, seasonality, thumbnail, or audience changes.",
          fields.length > 1 ? "Multiple fields changed together, so the outcome cannot be attributed to one field." : "Single-field timing still does not establish causation.",
        ],
      })
      findings.push({
        id: `hypothesis:${version.metadataVersionId}:${checkpointId}`,
        layer: "hypothesized",
        label: "HYPOTHESIS",
        statement: `The ${fields.join(" / ") || "package"} change in ${version.metadataVersionId} may have contributed to later measured results. This remains a hypothesis until comparable historical evidence exists.`,
        metadataVersionId: version.metadataVersionId,
        checkpointId,
        window: selectedWindow,
        causality: "unknown",
        limitations: [
          "No conclusion is promoted from a single before/after comparison.",
        ],
      })
    }
  }

  for (const finding of findings) {
    if (CAUSAL_OVERCLAIM.test(finding.statement)) {
      finding.statement = finding.statement.replace(CAUSAL_OVERCLAIM, "was associated with")
      finding.causality = "unknown"
    }
  }

  return {
    contentBuildId: input.contentBuildId,
    videoId,
    published,
    selectedWindow,
    findings,
    metadataVersions,
    checkpointIds: checkpoints.map(checkpoint => checkpointIdOf(checkpoint)).filter((id): id is string => Boolean(id)),
    note: LEARNING_NOTE,
  }
}

export const linkPublisherMetadataVersionsToAnalyticsWindows = (input: {
  contentBuildId: string
  projectId?: string | null
  selectedWindow?: AnalyticsWindow
}): number => {
  const view = buildPublisherPostPublishLearning(input)
  if (!view.published || !view.videoId) return 0
  const existing = new Set(
    listMetadataHistory(input.contentBuildId)
      .filter(event => event.entityType === "metadata-outcome-observation")
      .map(event => event.entityId)
      .filter((id): id is string => Boolean(id)),
  )
  let linked = 0
  for (const version of view.metadataVersions) {
    const versionTime = Date.parse(version.occurredAt) || 0
    const later = listPublisherAnalyticsCheckpoints(input.contentBuildId)
      .filter(checkpoint => checkpointTime(checkpoint) >= versionTime)
    later.forEach((checkpoint, index) => {
      const checkpointId = checkpointIdOf(checkpoint)
      if (!checkpointId) return
      const observationId = `publisher-learning:${input.contentBuildId}:${version.metadataVersionId}:${checkpointId}`
      if (existing.has(observationId)) return
      recordMetadataAnalyticsAssociation({
        contentBuildId: input.contentBuildId,
        projectId: input.projectId || null,
        videoId: view.videoId,
        metadataPackageId: version.metadataVersionId,
        packageVersion: index + 1,
        changeEventId: version.operationId,
        observationId,
        analyticsSource: "analytics-canon",
        afterWindow: { start: version.occurredAt, end: checkpoint.timestamp },
        metricReferences: [`video:${view.videoId}`, `window:${view.selectedWindow}`, `checkpoint:${checkpointId}`],
        observation: `Checkpoint ${checkpointId} occurred after metadata version ${version.metadataVersionId}. Association only; causation is unknown.`,
        confidence: "low",
        causality: "unknown",
      })
      existing.add(observationId)
      linked += 1
    })
  }
  return linked
}
