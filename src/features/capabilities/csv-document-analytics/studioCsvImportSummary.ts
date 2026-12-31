/**
 * Import-plan model for the CSV upload workspace.
 *
 * Turns raw `CsvFileWithTag[]` (what the ingestion services produced) into the
 * grouped, per-file view the upload surface renders: which report each file is,
 * which dimension shape it carries, which CSV-critical statistics it supplies,
 * and how many canonical metrics its rows actually map to.
 *
 * Pure functions only - no React, no IO - so the organisation and merge review
 * logic is testable without a DOM.
 */

import type { CsvFileWithTag } from "../../../types"
import {
  detectStudioCsvShape,
  isStudioCsvRow,
  type StudioCsvContentSurface,
  type StudioCsvReportShape,
} from "../../../services/analytics/studio-csv/studioCsvSchema"
import { buildStudioCsvMetricMapping } from "../../../services/analytics/studio-csv/studioCsvMetricMapping"

export interface StudioCsvPriorityPresence {
  stw: boolean
  ctr: boolean
  impressions: boolean
  avp: boolean
}

export interface StudioCsvFileSummary {
  id: string
  name: string
  tag: string
  category: string
  role: string
  confidence: string
  windowLabel: string
  rowCount: number
  columnCount: number
  studioShaped: boolean
  shape: StudioCsvReportShape
  contentSurface: StudioCsvContentSurface
  dimensionCount: number
  priority: StudioCsvPriorityPresence
  mappedMetricCount: number
  unmappedHeaders: string[]
  isPrimaryTableData: boolean
  warnings: string[]
}

export interface StudioCsvPackageSummary {
  packageId: string
  packageName: string
  windowLabel: string
  files: StudioCsvFileSummary[]
  primaryFileCount: number
  studioFileCount: number
  totalRows: number
  priorityCoverage: Record<keyof StudioCsvPriorityPresence, number>
}

export interface StudioCsvImportPlan {
  packages: StudioCsvPackageSummary[]
  fileCount: number
  packageCount: number
  studioFileCount: number
  totalRows: number
  priorityCoverage: Record<keyof StudioCsvPriorityPresence, number>
  warnings: string[]
}

const asRecords = (value: unknown): Array<Record<string, unknown>> =>
  Array.isArray(value)
    ? value.filter(
        (row): row is Record<string, unknown> =>
          !!row && typeof row === "object" && !Array.isArray(row),
      )
    : []

export const summarizeStudioCsvFile = (file: CsvFileWithTag): StudioCsvFileSummary => {
  const rows = asRecords(file.data)
  const studioRows = rows.filter(isStudioCsvRow)
  const shape = detectStudioCsvShape(studioRows.length > 0 ? studioRows : rows)
  const sample = studioRows[0]
  const mapping = sample ? buildStudioCsvMetricMapping(sample) : null
  const mappedMetricCount = mapping
    ? Object.values(mapping.metrics).filter((cell) => cell.status !== "unavailable").length
    : 0

  const columnCount = shape.headers.length
  const windowLabel =
    file.analyticsWindow || file.dateRange || (file.exportKind === "totals" ? "totals" : "unscoped")

  const warnings: string[] = []
  if (rows.length === 0) warnings.push("No data rows parsed from this file.")
  if (rows.length > 0 && studioRows.length === 0) {
    warnings.push("Not recognised as a YouTube Studio export; generic CSV inference applies.")
  }
  if (file.exportKind === "chart") warnings.push("Chart series only; table data remains authoritative.")
  if (file.exportKind === "totals") warnings.push("Totals row only; it will not override table data.")
  ;(file.detectionWarnings ?? []).forEach((warning) => warnings.push(warning))

  return {
    id: file.id,
    name: file.name,
    tag: file.tag ?? "unknown",
    category: file.detectedCategory ?? "unknown",
    role: file.packageMemberRole || file.exportKind || "unknown",
    confidence: file.detectionConfidence || "unknown",
    windowLabel,
    rowCount: rows.length,
    columnCount,
    studioShaped: studioRows.length > 0,
    shape: shape.shape,
    contentSurface: shape.contentSurface,
    dimensionCount: shape.dimensions.length,
    priority: {
      stw: shape.hasStayedToWatch,
      ctr: shape.hasClickThroughRate,
      impressions: shape.hasImpressions,
      avp: shape.hasAveragePercentageViewed,
    },
    mappedMetricCount,
    unmappedHeaders: mapping?.unmappedHeaders ?? [],
    isPrimaryTableData: file.packageMemberRole === "table_data" || file.exportKind === "table_data",
    warnings,
  }
}

const countPriority = (
  files: StudioCsvFileSummary[],
): Record<keyof StudioCsvPriorityPresence, number> => ({
  stw: files.filter((file) => file.priority.stw).length,
  ctr: files.filter((file) => file.priority.ctr).length,
  impressions: files.filter((file) => file.priority.impressions).length,
  avp: files.filter((file) => file.priority.avp).length,
})

/**
 * Groups files into their Studio packages so the UI can present one card per
 * export instead of one per sibling file. Loose CSVs (no package metadata) are
 * grouped by their own id and named after the file.
 */
export const summarizeStudioCsvPackages = (files: CsvFileWithTag[]): StudioCsvImportPlan => {
  const groups = new Map<string, CsvFileWithTag[]>()
  files.forEach((file) => {
    const packageId = file.packageId || `loose::${file.id}`
    const existing = groups.get(packageId)
    if (existing) existing.push(file)
    else groups.set(packageId, [file])
  })

  const packages: StudioCsvPackageSummary[] = Array.from(groups.entries())
    .map(([packageId, packageFiles]) => {
      const summaries = packageFiles
        .map(summarizeStudioCsvFile)
        .sort((a, b) => Number(b.isPrimaryTableData) - Number(a.isPrimaryTableData))
      const first = packageFiles[0]
      const windowLabel =
        summaries.find((summary) => summary.windowLabel !== "unscoped")?.windowLabel || "unscoped"
      return {
        packageId,
        packageName: first?.packageName || first?.name || packageId,
        windowLabel,
        files: summaries,
        primaryFileCount: summaries.filter((summary) => summary.isPrimaryTableData).length,
        studioFileCount: summaries.filter((summary) => summary.studioShaped).length,
        totalRows: summaries.reduce((total, summary) => total + summary.rowCount, 0),
        priorityCoverage: countPriority(summaries),
      }
    })
    .sort((a, b) => b.totalRows - a.totalRows)

  const allFiles = packages.flatMap((summary) => summary.files)
  const warnings = allFiles.flatMap((summary) =>
    summary.warnings.map((warning) => `${summary.name}: ${warning}`),
  )

  return {
    packages,
    fileCount: allFiles.length,
    packageCount: packages.length,
    studioFileCount: allFiles.filter((summary) => summary.studioShaped).length,
    totalRows: allFiles.reduce((total, summary) => total + summary.rowCount, 0),
    priorityCoverage: countPriority(allFiles),
    warnings,
  }
}
