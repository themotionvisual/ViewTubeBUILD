/**
 * Canonical analytics adapter for the Channel Intelligence Engine.
 *
 * Joins two analytics-canon reads that share one snapshot identity:
 *  - `getCurrentCanonicalIntelligenceEvidence` — dataset readiness, coverage,
 *    channel identity, selected window, and provenance for the quality report.
 *  - `getCurrentCanonicalRows` — canonical per-video rows for titles, publish
 *    dates, and window-exact view counts.
 *
 * Integrity rules this adapter enforces:
 *  - Missing view counts stay `null`; they are never coerced to zero.
 *  - Lifetime view counts are never presented as the selected window's views.
 *    When no window-exact rows exist, the inventory falls back to lifetime rows
 *    with views stripped, and the gap is named in `missingInputs`.
 *  - Channel identity is copied from the canonical bundle, never from the
 *    request. A requested-yet-unmatched channel lowers evidence quality rather
 *    than relabelling another channel's evidence.
 *  - Analytics-canon does not infer niches or content pillars, so those stay
 *    unknown (`null` / `[]`) instead of being invented.
 */
import {
  getCurrentCanonicalIntelligenceEvidence,
  getCurrentCanonicalRows,
  type AnalyticsWindow,
  type CanonicalIntelligenceEvidenceBundle,
  type CanonicalVideoRow,
  type IntelligenceEvidenceRequest,
} from "../../../services/analytics-canon"
import {
  buildBrainEvidenceQuality,
  type BrainEvidenceQualityReport,
} from "../../../services/brain/BrainEvidenceQuality"
import type {
  AIBrainContextSnapshotView,
  BrainEvidenceQualityView,
  EvidencePackVideo,
} from "../shared/brainContracts"
import {
  setCapabilityAdapter,
  type ChannelIntelligenceAdapter,
  type ChannelIntelligenceSourceData,
} from "../shared/capabilityAdapter"

/** Datasets the Channel Intelligence Engine actually reads. `videos` is part of the executive summary bundle. */
const CHANNEL_INTELLIGENCE_SECTION_IDS = ["executive-summary"] as const

const MISSING_VIDEO_INVENTORY = "synced video inventory"
const MISSING_WINDOWED_VIEWS = "windowed per-video views"

const UNKNOWN_CHANNEL_LABEL = "Unknown channel"

export interface ChannelIntelligenceAnalyticsSource {
  getEvidence: (request: IntelligenceEvidenceRequest) => CanonicalIntelligenceEvidenceBundle
  getVideoRows: (window: AnalyticsWindow) => CanonicalVideoRow[]
  buildQuality: (
    bundle: CanonicalIntelligenceEvidenceBundle,
    options: { expectedChannelId?: string | null },
  ) => BrainEvidenceQualityReport
}

const canonicalAnalyticsSource: ChannelIntelligenceAnalyticsSource = {
  getEvidence: (request) => getCurrentCanonicalIntelligenceEvidence(request),
  getVideoRows: (window) => getCurrentCanonicalRows(window),
  buildQuality: (bundle, options) => buildBrainEvidenceQuality(bundle, options),
}

const abortError = (): DOMException => new DOMException("The operation was aborted.", "AbortError")

const metricValue = (row: CanonicalVideoRow, key: "views"): number | null => {
  const cell = row.metrics?.[key]
  return cell && typeof cell.value === "number" && Number.isFinite(cell.value) ? cell.value : null
}

const videoFromRow = (row: CanonicalVideoRow, includeViews: boolean): EvidencePackVideo | null => {
  const videoId = String(row.videoId || row.id || "").trim()
  if (!videoId) return null
  return {
    videoId,
    title: String(row.title || ""),
    publishedAt: row.uploadDate ? String(row.uploadDate) : null,
    views: includeViews ? metricValue(row, "views") : null,
  }
}

const newestFirst = (videos: EvidencePackVideo[]): EvidencePackVideo[] =>
  [...videos].sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))

/**
 * Maps a Brain evidence quality report onto the capability view. `insufficient`
 * has no view-level equivalent, so it fails closed to `low`. Scope values the
 * view cannot express (`mismatch`, `unscoped`, `not_requested`) map to `none`;
 * the report's limitations still carry the reason.
 */
export const toBrainEvidenceQualityView = (
  report: BrainEvidenceQualityReport | null,
): BrainEvidenceQualityView | null => {
  if (!report) return null
  return {
    confidence: report.confidence === "high" || report.confidence === "medium" ? report.confidence : "low",
    coverageRatio: report.coverageRatio,
    scopeMatch: report.scopeMatch === "exact" ? "exact" : "none",
    evidenceReferenceCount: report.evidenceReferenceCount,
    missingness: {
      unavailableDatasetIds: [...report.missingness.unavailableDatasetIds],
      failedDatasetIds: [...report.missingness.failedDatasetIds],
      partialDatasetIds: [...report.missingness.partialDatasetIds],
    },
    freshness: {
      staleDatasetIds: [...report.freshness.staleDatasetIds],
    },
    limitations: [...report.limitations],
  }
}

export const buildChannelIntelligenceSourceData = (
  bundle: CanonicalIntelligenceEvidenceBundle,
  requestedChannelId: string | null,
  source: Pick<ChannelIntelligenceAnalyticsSource, "getVideoRows" | "buildQuality">,
): ChannelIntelligenceSourceData => {
  const windowedRows = source.getVideoRows(bundle.selectedWindow)
  const hasWindowedRows = windowedRows.length > 0
  const includeViews = bundle.selectedWindow === "lifetime" || hasWindowedRows
  const inventoryRows = includeViews ? windowedRows : source.getVideoRows("lifetime")

  const videos = newestFirst(
    inventoryRows
      .map((row) => videoFromRow(row, includeViews))
      .filter((video): video is EvidencePackVideo => video !== null),
  )

  const missingInputs: string[] = []
  if (!inventoryRows.length) missingInputs.push(MISSING_VIDEO_INVENTORY)
  else if (!includeViews) missingInputs.push(MISSING_WINDOWED_VIEWS)

  const snapshot: AIBrainContextSnapshotView = {
    channel: {
      channelId: bundle.channelId,
      label: bundle.channelName?.trim() || UNKNOWN_CHANNEL_LABEL,
    },
    inferredProfile: {
      niche: null,
      contentPillars: [],
      videoCount: videos.length ? videos.length : null,
      topEvidenceVideos: [],
    },
    evidencePack: {
      packId: bundle.snapshotId,
      channelLabel: bundle.channelName?.trim() || UNKNOWN_CHANNEL_LABEL,
      videos,
      missingInputs,
    },
  }

  const quality = source.buildQuality(bundle, {
    expectedChannelId: requestedChannelId ?? undefined,
  })

  return { snapshot, evidenceQuality: toBrainEvidenceQualityView(quality) }
}

export const createChannelIntelligenceAnalyticsAdapter = (
  source: ChannelIntelligenceAnalyticsSource = canonicalAnalyticsSource,
): ChannelIntelligenceAdapter => async ({ channelId, signal }) => {
  if (signal.aborted) throw abortError()
  const bundle = source.getEvidence({ sectionIds: [...CHANNEL_INTELLIGENCE_SECTION_IDS] })
  if (signal.aborted) throw abortError()
  return buildChannelIntelligenceSourceData(bundle, channelId, source)
}

/**
 * Registers the canonical analytics-canon source on the capability boundary.
 * Dependencies are injectable so tests can register synthetic snapshots without
 * touching VT-SYNC storage.
 */
export const registerChannelIntelligenceAnalyticsAdapter = (
  dependencies: Partial<ChannelIntelligenceAnalyticsSource> = {},
): ChannelIntelligenceAdapter => {
  const source: ChannelIntelligenceAnalyticsSource = {
    ...canonicalAnalyticsSource,
    ...dependencies,
  }
  const adapter = createChannelIntelligenceAnalyticsAdapter(source)
  setCapabilityAdapter("channel-intelligence-engine", adapter)
  return adapter
}
