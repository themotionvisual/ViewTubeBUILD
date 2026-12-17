/**
 * Task 18 — the client side of the canonical analytics store.
 *
 * The server owns ingestion and freshness; this module only reads it. Every
 * result carries the freshness stamp and the metrics that were not reported, so
 * a widget can say "not reported" rather than drawing a zero, and can say how
 * old the number is.
 */

export interface CanonicalFreshness {
  fetchedAt: string
  ingestedAt: string
  staleAfter: string
  ageSeconds: number
  stale: boolean
}

export interface CanonicalProvenance {
  source: string
  fetchedAt: string
  ingestedAt: string
  importer: string
  note: string | null
}

export interface CanonicalAnalyticsRead {
  ok: boolean
  reason?: string
  rows: Array<Record<string, unknown> & { date: string }>
  freshness: CanonicalFreshness | null
  provenance: CanonicalProvenance | null
  missingMetrics: string[]
  partial?: boolean
  summary?: { totals: Record<string, number>; missingMetrics: string[]; rows: number }
}

const accountUrl = (path: string): string => {
  const base = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_ACCOUNT_API_BASE
  return `${base || ""}${path}`
}

export const fetchCanonicalAnalytics = async (windowKey: string): Promise<CanonicalAnalyticsRead> => {
  const response = await fetch(accountUrl(`/api/account/analytics/canonical?window=${encodeURIComponent(windowKey)}`), {
    credentials: "include",
    headers: { Accept: "application/json" },
  })
  const body = (await response.json()) as CanonicalAnalyticsRead
  return {
    ok: Boolean(body?.ok),
    reason: body?.reason,
    rows: body?.rows ?? [],
    freshness: body?.freshness ?? null,
    provenance: body?.provenance ?? null,
    missingMetrics: body?.missingMetrics ?? [],
    partial: body?.partial,
    summary: body?.summary,
  }
}

/**
 * One sentence a widget can render under a number. Says which metrics are
 * missing and how old the rest are; never returns "0" for absent data.
 */
export const describeCanonicalCoverage = (read: CanonicalAnalyticsRead): string => {
  if (!read.ok) {
    return read.reason === "no_data"
      ? "No analytics have arrived for this window yet."
      : "Analytics are unavailable right now."
  }
  const parts: string[] = []
  if (read.missingMetrics.length > 0) {
    parts.push(`Not reported: ${read.missingMetrics.join(", ")}.`)
  }
  if (read.freshness) {
    parts.push(
      read.freshness.stale
        ? `Data is stale (fetched ${read.freshness.fetchedAt}).`
        : `Data fetched ${read.freshness.fetchedAt}.`,
    )
  }
  if (read.provenance?.source === "csv_import") parts.push("Imported from a CSV file.")
  return parts.join(" ") || "Data is current."
}

/** True when a specific metric may be rendered as a number at all. */
export const hasMetric = (read: CanonicalAnalyticsRead, metric: string): boolean =>
  read.ok && !read.missingMetrics.includes(metric)
