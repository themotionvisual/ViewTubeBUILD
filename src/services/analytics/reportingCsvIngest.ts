import { parseCSV } from "../csvImportUtils"
import { getReportingReportDownloadUrl } from "../youtube/reportingJobsClient"

export const CANONICAL_ANALYTICS_INGEST_PATH = "/api/account/analytics/ingest"
export const REPORTING_CSV_INGEST_SOURCE = "csv_import" as const

export interface CanonicalAnalyticsIngestRow {
  date: string
  views?: number | null
  watchTimeMinutes?: number | null
  likes?: number | null
  comments?: number | null
  shares?: number | null
  subscribersGained?: number | null
  subscribersLost?: number | null
  videoId?: string | null
}

export interface CanonicalAnalyticsIngestPayload {
  channelId: string
  window: string
  source: typeof REPORTING_CSV_INGEST_SOURCE
  fetchedAt: string
  importer: string
  note: string
  rows: CanonicalAnalyticsIngestRow[]
}

export interface ReportingCsvIngestResult {
  ok: boolean
  status: number
  error?: string
  id?: string
  missingMetrics?: string[]
  partial?: boolean
}

const DATE_HEADERS = ["date", "day"]
type CanonicalMetricKey = "views" | "watchTimeMinutes" | "likes" | "comments" | "shares" | "subscribersGained" | "subscribersLost"

const METRIC_MAP: Array<{ canonical: CanonicalMetricKey; headers: string[] }> = [
  { canonical: "views", headers: ["views"] },
  { canonical: "watchTimeMinutes", headers: ["watch_time_minutes", "watchtimeminutes", "estimated_minutes_watched", "estimatedminuteswatched"] },
  { canonical: "likes", headers: ["likes"] },
  { canonical: "comments", headers: ["comments"] },
  { canonical: "shares", headers: ["shares"] },
  { canonical: "subscribersGained", headers: ["subscribers_gained", "subscribersgained"] },
  { canonical: "subscribersLost", headers: ["subscribers_lost", "subscriberslost"] },
]

const normalizeHeader = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, "")

const readCell = (row: Record<string, unknown>, headers: string[]): unknown => {
  const entries = Object.entries(row)
  for (const header of headers) {
    const match = entries.find(([key]) => normalizeHeader(key) === normalizeHeader(header))
    if (match) return match[1]
  }
  return undefined
}

export const normalizeReportingDate = (value: unknown): string | null => {
  const raw = String(value ?? "").trim()
  if (!raw) return null
  if (/^\d{8}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10)
  const parsed = Date.parse(raw)
  if (!Number.isFinite(parsed)) return null
  return new Date(parsed).toISOString().slice(0, 10)
}

const toMetric = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export const parseReportingCsvToCanonicalRows = (csvText: string): CanonicalAnalyticsIngestRow[] => {
  const parsed = parseCSV(csvText)
  const byDate = new Map<string, CanonicalAnalyticsIngestRow>()

  for (const raw of parsed) {
    const date = normalizeReportingDate(readCell(raw, DATE_HEADERS))
    if (!date) continue
    const current = byDate.get(date) || { date }
    for (const metric of METRIC_MAP) {
      const value = toMetric(readCell(raw, metric.headers))
      if (value === null) continue
      const previous = current[metric.canonical]
      current[metric.canonical] = typeof previous === "number" ? previous + value : value
    }
    const videoId = readCell(raw, ["video_id", "videoid"])
    if (typeof videoId === "string" && videoId.trim() && !current.videoId) {
      current.videoId = videoId.trim()
    }
    byDate.set(date, current)
  }

  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
}

export const buildReportingCsvIngestPayload = (input: {
  csvText: string
  channelId: string
  jobId: string
  reportId: string
  fetchedAt?: string
  startTime?: string
  endTime?: string
}): CanonicalAnalyticsIngestPayload => {
  const channelId = String(input.channelId || "").trim()
  if (!channelId) throw new Error("Connect a channel before importing analytics.")
  const rows = parseReportingCsvToCanonicalRows(input.csvText)
  if (!rows.length) throw new Error("The reporting CSV did not contain dated analytics rows.")
  const windowStart = input.startTime ? normalizeReportingDate(input.startTime) : rows[0].date
  const windowEnd = input.endTime ? normalizeReportingDate(input.endTime) : rows[rows.length - 1].date
  return {
    channelId,
    window: `youtube_reporting:${input.jobId}:${input.reportId}`,
    source: REPORTING_CSV_INGEST_SOURCE,
    fetchedAt: input.fetchedAt || new Date().toISOString(),
    importer: "youtube-reporting-csv",
    note: `YouTube bulk report ${input.reportId} for job ${input.jobId} (${windowStart || "unknown"} to ${windowEnd || "unknown"}).`,
    rows,
  }
}

const accountUrl = (path: string): string => {
  const base = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_ACCOUNT_API_BASE
  return `${base || ""}${path}`
}

export const fetchReportingCsvText = async (jobId: string, reportId: string): Promise<string> => {
  const url = getReportingReportDownloadUrl(jobId, reportId)
  const response = await fetch(url, { credentials: "include" })
  if (!response.ok) {
    const error = new Error(response.status === 401
      ? "Reconnect Google to download this YouTube report."
      : "CSV download failed.") as Error & { status?: number }
    error.status = response.status
    throw error
  }
  return response.text()
}

export const ingestCanonicalAnalytics = async (
  payload: CanonicalAnalyticsIngestPayload,
): Promise<ReportingCsvIngestResult> => {
  const response = await fetch(accountUrl(CANONICAL_ANALYTICS_INGEST_PATH), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  })
  const body = await response.json().catch(() => ({})) as {
    ok?: boolean
    error?: string
    id?: string
    missingMetrics?: string[]
    partial?: boolean
    errors?: string[]
  }
  if (!response.ok || body.ok === false) {
    return {
      ok: false,
      status: response.status,
      error: body.error || (Array.isArray(body.errors) ? body.errors.join(" ") : "The import was rejected."),
    }
  }
  return {
    ok: true,
    status: response.status,
    id: body.id,
    missingMetrics: body.missingMetrics,
    partial: body.partial,
  }
}

export const ingestDownloadedReportingCsv = async (input: {
  csvText: string
  channelId: string
  jobId: string
  reportId: string
  fetchedAt?: string
  startTime?: string
  endTime?: string
}): Promise<ReportingCsvIngestResult> => {
  const payload = buildReportingCsvIngestPayload(input)
  return ingestCanonicalAnalytics(payload)
}
