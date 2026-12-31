/**
 * Master table column reveal.
 *
 * A master table column is only useful when something can fill it. This module
 * answers one question per column: does the current row set actually carry a
 * value for it? The answer drives column disclosure on the master data tables so
 * a statistic that arrives later - a Studio CSV upload supplying Shots "Stayed
 * to watch", thumbnail CTR, impressions, or AVP - makes its column appear
 * without any manual column configuration.
 *
 * Column identity comes from `performanceHubTableRegistry` (the single master
 * column authority). Nothing is redefined here: aliases, canonical metric keys,
 * source capability, and applicability are read from the registry entry for each
 * header.
 */

import {
  MASTER_VIDEO_COLUMNS,
  getMasterVideoColumnDefinition,
  type MasterVideoColumnDefinition,
  type MasterVideoColumnSourceCapability,
  type MasterVideoColumnApplicability,
} from "../performanceHubTableRegistry"

export type MasterColumnRevealReason = "identity" | "data" | "no_data"

export interface MasterColumnRevealEntry {
  header: string
  shortLabel: string
  canonicalMetricKey: string | null
  sourceCapability: MasterVideoColumnSourceCapability | null
  applicability: MasterVideoColumnApplicability | null
  preserveWhenEmpty: boolean
  revealed: boolean
  reason: MasterColumnRevealReason
  /** Number of rows carrying a renderable value for this column. */
  populatedRows: number
}

export interface MasterColumnRevealSummary {
  entries: MasterColumnRevealEntry[]
  revealedHeaders: string[]
  hiddenHeaders: string[]
  revealedCount: number
  hiddenCount: number
  priority: Array<{
    header: string
    shortLabel: string
    revealed: boolean
    populatedRows: number
  }>
}

/**
 * The CSV-critical metrics this product prioritises. Kept as master table
 * headers because that is what the tables render and what a reviewer sees.
 */
export const MASTER_PRIORITY_REVEAL_HEADERS: string[] = [
  "Stayed to watch (%)",
  "Impressions click-through rate (%)",
  "Impressions",
  "Average percentage viewed (%)",
]

const EMPTY_TOKENS = new Set(["", "-", "--", "—", "–", "n/a", "na", "null", "undefined", "=="])

/**
 * A value counts as revealable when it can be shown to a user. `0` is real data
 * (a video with zero clicks is not missing), so only null/undefined, empty
 * strings, and the placeholder tokens Studio and the API use for "not reported"
 * are treated as absent.
 */
export const isRevealableMasterValue = (value: unknown): boolean => {
  if (value === null || value === undefined) return false
  if (typeof value === "number") return Number.isFinite(value)
  if (typeof value === "boolean") return true
  if (typeof value === "string") return !EMPTY_TOKENS.has(value.trim().toLowerCase())
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === "object") return Object.keys(value as Record<string, unknown>).length > 0
  return true
}

const tokensForColumn = (column: MasterVideoColumnDefinition): string[] => {
  const tokens = new Set<string>([column.header])
  column.aliases.forEach((alias) => tokens.add(alias))
  if (column.canonicalMetricKey) tokens.add(column.canonicalMetricKey)
  return Array.from(tokens)
}

const rowCarriesColumnValue = (
  row: Record<string, unknown>,
  column: MasterVideoColumnDefinition,
): boolean => {
  const tokens = tokensForColumn(column)
  for (const token of tokens) {
    if (isRevealableMasterValue(row[token])) return true
  }
  // Canonical rows expose their metric cells directly; reading the cell keeps
  // the reveal correct even when a row was built without display headers.
  const cells = row.__metricCells
  if (cells && typeof cells === "object") {
    const key = column.canonicalMetricKey
    if (key) {
      const cell = (cells as Record<string, { status?: string; value?: unknown }>)[key]
      if (cell && cell.status !== "unavailable" && isRevealableMasterValue(cell.value)) {
        return true
      }
    }
  }
  return false
}

const resolveColumns = (headers?: string[]): MasterVideoColumnDefinition[] => {
  if (!headers || headers.length === 0) return MASTER_VIDEO_COLUMNS
  const resolved: MasterVideoColumnDefinition[] = []
  const seen = new Set<string>()
  headers.forEach((header) => {
    const column = getMasterVideoColumnDefinition(header)
    if (!column || seen.has(column.header)) return
    seen.add(column.header)
    resolved.push(column)
  })
  return resolved
}

/**
 * Evaluates every master column against the supplied rows. Identity columns
 * (title, id, date, ...) always stay visible; metric columns appear once at least
 * one row can fill them.
 */
export const evaluateMasterColumnReveal = ({
  rows,
  headers,
}: {
  rows: Array<Record<string, unknown>>
  headers?: string[]
}): MasterColumnRevealEntry[] =>
  resolveColumns(headers).map((column) => {
    const populatedRows = rows.filter((row) => rowCarriesColumnValue(row, column)).length
    const isIdentity = column.preserveWhenEmpty === true
    const revealed = isIdentity || populatedRows > 0
    return {
      header: column.header,
      shortLabel: column.shortLabel,
      canonicalMetricKey: column.canonicalMetricKey ?? null,
      sourceCapability: column.sourceCapability ?? null,
      applicability: column.applicability ?? null,
      preserveWhenEmpty: isIdentity,
      revealed,
      reason: isIdentity ? "identity" : revealed ? "data" : "no_data",
      populatedRows,
    }
  })

export const summarizeMasterColumnReveal = (
  entries: MasterColumnRevealEntry[],
): MasterColumnRevealSummary => {
  const revealedHeaders = entries.filter((entry) => entry.revealed).map((entry) => entry.header)
  const hiddenHeaders = entries.filter((entry) => !entry.revealed).map((entry) => entry.header)
  const priority = MASTER_PRIORITY_REVEAL_HEADERS.map((header) => {
    const entry = entries.find((candidate) => candidate.header === header)
    return {
      header,
      shortLabel: entry?.shortLabel || header,
      revealed: entry?.revealed === true,
      populatedRows: entry?.populatedRows ?? 0,
    }
  })
  return {
    entries,
    revealedHeaders,
    hiddenHeaders,
    revealedCount: revealedHeaders.length,
    hiddenCount: hiddenHeaders.length,
    priority,
  }
}

/**
 * Headers that became visible between two evaluations. A Studio CSV upload that
 * supplies new statistics shows up here as the columns it unlocked, which is the
 * signal the import review surface reports to the user.
 */
export const diffMasterColumnReveal = (
  before: MasterColumnRevealEntry[],
  after: MasterColumnRevealEntry[],
): { newlyRevealed: string[]; newlyHidden: string[] } => {
  const beforeRevealed = new Set(
    before.filter((entry) => entry.revealed).map((entry) => entry.header),
  )
  const afterRevealed = new Set(
    after.filter((entry) => entry.revealed).map((entry) => entry.header),
  )
  return {
    newlyRevealed: Array.from(afterRevealed).filter((header) => !beforeRevealed.has(header)),
    newlyHidden: Array.from(beforeRevealed).filter((header) => !afterRevealed.has(header)),
  }
}
