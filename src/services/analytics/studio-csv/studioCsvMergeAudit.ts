/**
 * Merge audit for YouTube Studio CSV metrics inside canonical master rows.
 *
 * This module does not arbitrate values - `analytics/Selectors` remains the
 * single read-path merger. It *explains* the result of that merge: for every
 * canonical metric it reports which source actually won, how much of the row set
 * carries CSV evidence, and which authority the master metric contract assigns.
 *
 * That is what makes the CSV-critical metrics verifiable end to end: a reviewer
 * can see that "Stayed to watch (%)" is CSV-authoritative, that thumbnail CTR
 * defers to the Analytics API when both sides exist, and how many rows received
 * impressions / AVP from a Studio upload.
 */

import {
  METRIC_REGISTRY,
  type CanonicalMetricKey,
  type CanonicalVideoRow,
} from "../DataStore"
import {
  getMasterMetricContract,
  type MasterMetricSourcePolicy,
} from "../../masterTable/contracts"
import { getStudioCsvMetricPriority, STUDIO_CSV_PRIORITY_METRICS } from "./studioCsvMetricMapping"

export type StudioCsvMergeAuthority = "api" | "csv" | "mixed" | "none"

export interface StudioCsvMetricMergeAuditRow {
  metricKey: CanonicalMetricKey
  label: string
  priority: number
  policy: MasterMetricSourcePolicy
  authority: StudioCsvMergeAuthority
  apiCount: number
  csvCount: number
  hybridCount: number
  missingCount: number
  presentCount: number
  csvSharePct: number
  isPriorityMetric: boolean
}

export interface StudioCsvMergeAudit {
  rowCount: number
  apiRowCount: number
  csvRowCount: number
  hybridRowCount: number
  metrics: StudioCsvMetricMergeAuditRow[]
  prioritizedMetrics: StudioCsvMetricMergeAuditRow[]
}

const authorityForPolicy = (policy: MasterMetricSourcePolicy): StudioCsvMergeAuthority => {
  if (policy === "csv_only") return "csv"
  if (policy === "api_first" || policy === "max_total" || policy === "identity_locked") return "api"
  if (policy === "derived_only") return "none"
  return "mixed"
}

export const explainStudioCsvMetricAuthority = (
  metricKey: CanonicalMetricKey,
): { policy: MasterMetricSourcePolicy; authority: StudioCsvMergeAuthority } => {
  const contract = getMasterMetricContract(metricKey)
  return {
    policy: contract?.sourcePolicy ?? "api_first",
    authority: authorityForPolicy(contract?.sourcePolicy ?? "api_first"),
  }
}

export const buildStudioCsvMergeAudit = (
  rows: CanonicalVideoRow[],
): StudioCsvMergeAudit => {
  const audited = new Map<
    CanonicalMetricKey,
    { api: number; csv: number; hybrid: number; missing: number }
  >()
  let apiRowCount = 0
  let csvRowCount = 0
  let hybridRowCount = 0

  rows.forEach((row) => {
    if (row.coverageState === "hybrid_complete" || row.coverageState === "hybrid_partial") hybridRowCount += 1
    else if (row.sourceMode === "csv_table") csvRowCount += 1
    else apiRowCount += 1

    Object.entries(row.metrics ?? {}).forEach(([key, cell]) => {
      const metricKey = key as CanonicalMetricKey
      if (!METRIC_REGISTRY[metricKey]) return
      const bucket = audited.get(metricKey) ?? { api: 0, csv: 0, hybrid: 0, missing: 0 }
      if (!cell || cell.status === "unavailable") bucket.missing += 1
      else if (cell.source === "csv_table") bucket.csv += 1
      else if (cell.source === "api") bucket.api += 1
      else bucket.hybrid += 1
      audited.set(metricKey, bucket)
    })
  })

  const metrics: StudioCsvMetricMergeAuditRow[] = Array.from(audited.entries())
    .map(([metricKey, bucket]) => {
      const contract = getMasterMetricContract(metricKey)
      const policy = contract?.sourcePolicy ?? "api_first"
      const presentCount = bucket.api + bucket.csv + bucket.hybrid
      return {
        metricKey,
        label: METRIC_REGISTRY[metricKey]?.label ?? metricKey,
        priority: getStudioCsvMetricPriority(metricKey),
        policy,
        authority: authorityForPolicy(policy),
        apiCount: bucket.api,
        csvCount: bucket.csv,
        hybridCount: bucket.hybrid,
        missingCount: bucket.missing,
        presentCount,
        csvSharePct: presentCount > 0 ? (bucket.csv / presentCount) * 100 : 0,
        isPriorityMetric: STUDIO_CSV_PRIORITY_METRICS.includes(metricKey),
      }
    })
    .sort((a, b) => a.priority - b.priority)

  return {
    rowCount: rows.length,
    apiRowCount,
    csvRowCount,
    hybridRowCount,
    metrics,
    prioritizedMetrics: metrics.filter((metric) =>
      ["stw", "ctr", "impressions", "avp"].includes(metric.metricKey),
    ),
  }
}

/**
 * Convenience assertion surface for import flows: which of the CSV-critical
 * metrics actually landed in the master rows, and from where.
 */
export const summarizeStudioCsvMergeCoverage = (audit: StudioCsvMergeAudit) =>
  audit.prioritizedMetrics.map((metric) => ({
    metricKey: metric.metricKey,
    label: metric.label,
    authority: metric.authority,
    presentCount: metric.presentCount,
    csvCount: metric.csvCount,
    missingCount: metric.missingCount,
    coveragePct: audit.rowCount > 0 ? (metric.presentCount / audit.rowCount) * 100 : 0,
  }))
