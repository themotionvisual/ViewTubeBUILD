/**
 * Studio CSV -> canonical metric mapping.
 *
 * Metric identity is *not* redefined here. Every Studio header is resolved
 * through the shared `resolveAlias` / `METRIC_REGISTRY` vocabulary in
 * `../DataStore`, and this module adds the two things CSV lacks:
 *
 * 1. Unit fidelity. Studio percent columns are already percent-scaled
 *    ("4.2%" -> 4.2), durations are clock strings ("0:42"), money is
 *    "$1,234.56", counts may carry thousands separators. Values are parsed
 *    per canonical unit so a 0.42% CTR stays 0.42 and never becomes 42.
 * 2. Provenance. Each cell records the exact Studio column it came from, so the
 *    merge layer and the audit surface can explain every number.
 */

import {
  METRIC_REGISTRY,
  buildActualMetricCell,
  buildUnavailableMetricCell,
  canonicalMetricOrder,
  emptyMetricCells,
  resolveAlias,
  type CanonicalMetricKey,
  type CanonicalVideoRow,
  type MetricCell,
  type MetricSource,
} from "../DataStore"
import {
  identifyStudioDimension,
  inferStudioHeaderUnit,
  isStudioCsvCommentRow,
  isStudioCsvRow,
  parseStudioCsvMetricValue,
  type StudioCsvMetricUnit,
} from "./studioCsvSchema"

/**
 * Merge priority for YouTube Studio CSV metrics. The metrics the product treats
 * as CSV-critical (Shorts "Stayed to watch", thumbnail CTR, impressions,
 * average percentage viewed) are resolved and surfaced first; the rest follow.
 */
export const STUDIO_CSV_PRIORITY_METRICS: CanonicalMetricKey[] = [
  "stw",
  "ctr",
  "impressions",
  "avp",
  "views",
  "engagedViews",
  "watchHours",
  "avdSeconds",
  "likes",
  "comments",
  "shares",
  "subscribersGained",
  "subscribersLost",
  "revenue",
  "uniqueViewers",
  "newViewers",
  "returningViewers",
  "casualViewers",
  "regularViewers",
  "cardClickRate",
  "endScreenClickRate",
  "clicksPerEndScreenElementShown",
  "clicksPerCardShown",
]

const PRIORITY_INDEX = new Map<CanonicalMetricKey, number>(
  STUDIO_CSV_PRIORITY_METRICS.map((key, index) => [key, index]),
)

export const getStudioCsvMetricPriority = (metricKey: CanonicalMetricKey): number =>
  PRIORITY_INDEX.get(metricKey) ?? STUDIO_CSV_PRIORITY_METRICS.length + 1

export const isStudioCsvPriorityMetric = (metricKey: CanonicalMetricKey): boolean =>
  PRIORITY_INDEX.has(metricKey)

const unitForMetric = (metricKey: CanonicalMetricKey): StudioCsvMetricUnit => {
  switch (METRIC_REGISTRY[metricKey]?.unit) {
    case "percent":
      return "percent"
    case "rate":
      return "percent"
    case "seconds":
      return "duration_seconds"
    case "hours":
      return "hours"
    case "currency":
      return "currency"
    case "count":
    default:
      return "count"
  }
}

export interface StudioCsvMetricEvidence {
  metricKey: CanonicalMetricKey
  header: string
  rawValue: unknown
  value: number | null
  unit: StudioCsvMetricUnit
  priority: number
}

export interface StudioCsvMetricMapping {
  metrics: Record<CanonicalMetricKey, MetricCell>
  evidence: StudioCsvMetricEvidence[]
  /** Studio headers that shaped a canonical metric, in row order. */
  consumedHeaders: string[]
  /** Studio statistic headers that no canonical metric claims. */
  unmappedHeaders: string[]
  isStudioShaped: boolean
}

export interface StudioCsvMetricMappingOptions {
  source?: MetricSource
  windowScope?: MetricCell["windowScope"]
  syncedAt?: number
}

export const buildStudioCsvMetricMapping = (
  row: Record<string, unknown>,
  options: StudioCsvMetricMappingOptions = {},
): StudioCsvMetricMapping => {
  const source: MetricSource = options.source ?? "csv_table"
  const metrics = emptyMetricCells(source)
  const evidence: StudioCsvMetricEvidence[] = []
  const consumedHeaders: string[] = []
  const unmappedHeaders: string[] = []
  const claimed = new Set<CanonicalMetricKey>()

  Object.entries(row).forEach(([header, rawValue]) => {
    const metricKey = resolveAlias(header)
    if (!metricKey) {
      if (inferStudioHeaderUnit(header) !== null && !identifyStudioDimension(header)) {
        unmappedHeaders.push(header)
      }
      return
    }
    // Identity columns such as "Duration" describe the video, not a statistic.
    if (identifyStudioDimension(header) && metricKey !== "stw") {
      const isStatisticHeader = inferStudioHeaderUnit(header) !== null
      if (!isStatisticHeader) return
    }

    const unit = unitForMetric(metricKey)
    const value = parseStudioCsvMetricValue(rawValue, unit)
    const priority = getStudioCsvMetricPriority(metricKey)
    evidence.push({ metricKey, header, rawValue, value, unit, priority })

    if (value === null) {
      if (!claimed.has(metricKey)) {
        metrics[metricKey] = buildUnavailableMetricCell(source, "csv_metric_missing", {
          sourceField: header,
          windowScope: options.windowScope ?? "unknown",
        })
        claimed.add(metricKey)
      }
      return
    }

    if (claimed.has(metricKey)) return

    const meta: Partial<Omit<MetricCell, "value" | "status" | "source" | "availability" | "confidence">> = {
      sourceField: header,
      windowScope: options.windowScope ?? "unknown",
      sourceClass: "reporting_exports",
      officialStatus: "imported",
      importedAt: options.syncedAt,
    }
    metrics[metricKey] = buildActualMetricCell(value, source, meta)
    consumedHeaders.push(header)
    claimed.add(metricKey)
  })

  return {
    metrics,
    evidence: evidence.sort((a, b) => a.priority - b.priority),
    consumedHeaders,
    unmappedHeaders,
    isStudioShaped: isStudioCsvRow(row),
  }
}

/**
 * Convenience entry point for the canonical CSV row builder. Returns `null` when
 * the row is not recognisably a YouTube Studio export so callers can fall back
 * to their generic inference path.
 */
export const buildStudioCsvMetricCellsOrNull = (
  row: Record<string, unknown>,
  options: StudioCsvMetricMappingOptions = {},
): Record<CanonicalMetricKey, MetricCell> | null => {
  if (!isStudioCsvRow(row) || isStudioCsvCommentRow(row)) return null
  return buildStudioCsvMetricMapping(row, options).metrics
}

export interface StudioCsvMetricCoverageRow {
  metricKey: CanonicalMetricKey
  label: string
  present: boolean
  value: number | null
  header: string | null
  priority: number
}

/**
 * Coverage report for one parsed Studio row, ordered by merge priority. Used by
 * the import review surface and by tests that assert the CSV-critical metrics
 * (STW, CTR, impressions, AVP) survive the merge.
 */
export const buildStudioCsvMetricCoverage = (
  mapping: StudioCsvMetricMapping,
): StudioCsvMetricCoverageRow[] =>
  canonicalMetricOrder
    .filter((metricKey) => mapping.metrics[metricKey])
    .map((metricKey) => {
      const cell = mapping.metrics[metricKey]
      const record = mapping.evidence.find((entry) => entry.metricKey === metricKey)
      return {
        metricKey,
        label: METRIC_REGISTRY[metricKey]?.label ?? metricKey,
        present: cell.status !== "unavailable",
        value: cell.value,
        header: record?.header ?? cell.sourceField ?? null,
        priority: getStudioCsvMetricPriority(metricKey),
      }
    })
    .filter((row) => row.header !== null)
    .sort((a, b) => a.priority - b.priority)

/**
 * Detects the CSV-critical metric set arriving from Studio. The merge layer uses
 * this to decide whether a CSV import can carry the row on its own or whether
 * the API snapshot remains the authoritative side.
 */
export const summarizeStudioCsvPriorityCoverage = (
  rows: Array<Pick<CanonicalVideoRow, "metrics">>,
): Record<"stw" | "ctr" | "impressions" | "avp", number> => {
  const keys = ["stw", "ctr", "impressions", "avp"] as const
  const coverage = { stw: 0, ctr: 0, impressions: 0, avp: 0 }
  rows.forEach((row) => {
    keys.forEach((key) => {
      if (row.metrics?.[key]?.status !== "unavailable") coverage[key] += 1
    })
  })
  return coverage
}
