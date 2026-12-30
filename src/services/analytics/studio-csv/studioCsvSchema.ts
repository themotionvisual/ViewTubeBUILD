/**
 * YouTube Studio CSV format model.
 *
 * This module owns the *shape* of a YouTube Studio export: which columns are
 * dimensions, which are statistics, what unit each statistic is expressed in,
 * and how Studio renders values on disk. It deliberately contains no metric
 * registry of its own - canonical metric identity is resolved by the shared
 * METRIC_REGISTRY in `../DataStore`, so Studio headers stay aliases of a single
 * canonical vocabulary.
 *
 * Consumer contract:
 * - `parseStudioCsvNumber` / `parseStudioCsvDurationSeconds` understand the
 *   literal encodings Studio writes ("1,234", "4.2%", "0:42", "1:02:03", "-").
 * - `identifyStudioDimension` maps a Studio header to a stable dimension id.
 * - `detectStudioCsvShape` classifies the report and detects the Shorts signal
 *   ("Stayed to watch (%)"), which is the only reliable CSV-side marker of the
 *   Shorts surface.
 */

export type StudioCsvDimensionId =
  | "videoId"
  | "videoTitle"
  | "publishTime"
  | "duration"
  | "date"
  | "trafficSource"
  | "trafficSourceType"
  | "country"
  | "city"
  | "deviceType"
  | "operatingSystem"
  | "ageGroup"
  | "gender"
  | "subscriptionStatus"
  | "subscriptionSource"
  | "sharingService"
  | "playlist"
  | "cardType"
  | "endScreenElementType"
  | "contentType"
  | "videoInfoLanguage"
  | "subtitlesCc"
  | "translationUse"
  | "playbackLocation"
  | "videoPosition"
  | "watchBehavior"
  | "newReturningViewers"
  | "audienceType"

export type StudioCsvReportShape =
  | "video_table"
  | "date_series"
  | "traffic"
  | "geography"
  | "device"
  | "audience"
  | "surface"
  | "retention"
  | "unknown"

export type StudioCsvContentSurface = "shorts" | "long_form" | "mixed" | "unknown"

export type StudioCsvMetricUnit = "count" | "percent" | "duration_seconds" | "hours" | "currency"

export interface StudioCsvDimensionColumn {
  id: StudioCsvDimensionId
  aliases: string[]
}

export interface StudioCsvShape {
  shape: StudioCsvReportShape
  contentSurface: StudioCsvContentSurface
  dimensions: StudioCsvDimensionId[]
  headers: string[]
  hasStayedToWatch: boolean
  hasImpressions: boolean
  hasClickThroughRate: boolean
  hasAveragePercentageViewed: boolean
  hasCorePerformance: boolean
}

export const STUDIO_CSV_DIMENSION_COLUMNS: StudioCsvDimensionColumn[] = [
  { id: "videoId", aliases: ["Video ID", "Video", "Content", "Dimension"] },
  { id: "videoTitle", aliases: ["Video title", "Title"] },
  { id: "publishTime", aliases: ["Video publish time", "Upload date", "Published time"] },
  { id: "duration", aliases: ["Duration", "Length", "Video length"] },
  { id: "date", aliases: ["Date", "Day"] },
  { id: "trafficSource", aliases: ["Traffic source", "Traffic source title", "Source title"] },
  { id: "trafficSourceType", aliases: ["Traffic source type", "Source type"] },
  { id: "country", aliases: ["Geography", "Country", "Country name", "Country code"] },
  { id: "city", aliases: ["City name", "Cities", "City"] },
  { id: "deviceType", aliases: ["Device type"] },
  { id: "operatingSystem", aliases: ["Operating system"] },
  { id: "ageGroup", aliases: ["Viewer age", "Age group", "Age"] },
  { id: "gender", aliases: ["Viewer gender", "Gender"] },
  { id: "subscriptionStatus", aliases: ["Subscription status"] },
  { id: "subscriptionSource", aliases: ["Subscription source"] },
  { id: "sharingService", aliases: ["Sharing service"] },
  { id: "playlist", aliases: ["Playlist", "Playlist title"] },
  { id: "cardType", aliases: ["Card type", "Card"] },
  { id: "endScreenElementType", aliases: ["End screen element type", "End screen element"] },
  { id: "contentType", aliases: ["Content type"] },
  { id: "videoInfoLanguage", aliases: ["Video info language"] },
  { id: "subtitlesCc", aliases: ["Subtitles and CC", "Subtitles/CC"] },
  { id: "translationUse", aliases: ["Translation use"] },
  { id: "playbackLocation", aliases: ["Playback location", "Playback location detail"] },
  { id: "videoPosition", aliases: ["Video position (%)", "Video position"] },
  { id: "watchBehavior", aliases: ["Audience by watch behavior"] },
  { id: "newReturningViewers", aliases: ["New and Returning Viewers"] },
  { id: "audienceType", aliases: ["Audience type"] },
]

/**
 * Studio writes a trailing `#`-prefixed footer ("# Date range: ...", separators)
 * in several export flavours. Those lines must never be treated as data rows.
 */
export const isStudioCsvCommentRow = (row: Record<string, unknown>): boolean => {
  const keys = Object.keys(row)
  if (keys.length === 0) return true
  const firstKey = String(keys[0] ?? "").trim()
  const firstValue = String(row[keys[0]] ?? "").trim()
  return (
    firstKey.startsWith("#") ||
    firstKey.startsWith("//") ||
    firstValue.startsWith("#") ||
    firstValue.startsWith("//")
  )
}

/** Attach-unit encoding used by Studio for metric headers. */
const headerUnitHints: Array<{ unit: StudioCsvMetricUnit; patterns: RegExp[] }> = [
  {
    unit: "percent",
    patterns: [/\(%\)$/, /\bpercent\b/i, /\brate\b/i, /%\s*$/],
  },
  { unit: "duration_seconds", patterns: [/average view duration/i, /watch time per/i] },
  { unit: "hours", patterns: [/\(hours\)$/i, /watch time\s*(?:in\s*)?hours?\b/i] },
  { unit: "currency", patterns: [/\(usd\)$/i, /\brevenue\b/i, /\bcpm\b/i, /\brpm\b/i] },
]

export const normalizeStudioHeader = (header: string): string =>
  header
    .toLowerCase()
    .replace(/["']/g, "")
    .replace(/[^a-z0-9%]+/g, "")

export const inferStudioHeaderUnit = (header: string): StudioCsvMetricUnit | null => {
  const trimmed = header.trim()
  for (const hint of headerUnitHints) {
    if (hint.patterns.some((pattern) => pattern.test(trimmed))) return hint.unit
  }
  return null
}

/**
 * Parses a numeric cell exactly as Studio encodes it. Percent columns arrive as
 * percent-scaled numbers ("4.2%" or "4.2"); they are never re-scaled here, which
 * is what keeps sub-1% CTR/AVP/STW values intact.
 */
export const parseStudioCsvNumber = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null
  if (typeof value !== "string") return null
  const trimmed = value.replace(/"/g, "").replace(/\u00a0/g, " ").trim()
  if (!trimmed) return null
  if (trimmed === "-" || trimmed === "--" || trimmed === "—" || trimmed === "N/A" || trimmed.toLowerCase() === "n/a") {
    return null
  }
  const cleaned = trimmed.replace(/[,\s]/g, "").replace(/%/g, "").replace(/^\$/, "")
  if (!cleaned) return null
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : null
}

/** Studio renders average view duration as `0:42` / `1:02:03` rather than seconds. */
export const parseStudioCsvDurationSeconds = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null
  if (typeof value !== "string") return null
  const raw = value.trim()
  if (!raw) return null
  if (raw.includes(":")) {
    const parts = raw.split(":").map((part) => Number(part.replace(/[^0-9.]/g, "")))
    if (parts.some((part) => !Number.isFinite(part))) return null
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
    if (parts.length === 2) return parts[0] * 60 + parts[1]
    return null
  }
  return parseStudioCsvNumber(raw)
}

export const parseStudioCsvMetricValue = (
  value: unknown,
  unit: StudioCsvMetricUnit,
): number | null => {
  if (unit === "duration_seconds") return parseStudioCsvDurationSeconds(value)
  return parseStudioCsvNumber(value)
}

const headerLookup = (() => {
  const map = new Map<string, StudioCsvDimensionId>()
  STUDIO_CSV_DIMENSION_COLUMNS.forEach((column) => {
    column.aliases.forEach((alias) => {
      const key = normalizeStudioHeader(alias)
      if (!map.has(key)) map.set(key, column.id)
    })
  })
  return map
})()

export const identifyStudioDimension = (header: string): StudioCsvDimensionId | null =>
  headerLookup.get(normalizeStudioHeader(header)) ?? null

const IMPRESSION_HEADERS = ["impressions", "videothumbnailimpressions"]
const CTR_HEADERS = ["impressionsclickthroughrate", "impressionsclickthroughrate%", "ctr", "ctr%", "ctr(%)"]
const AVP_HEADERS = ["averagepercentageviewed", "averagepercentageviewed(%)", "averageviewpercentage"]
const STW_HEADERS = ["stayedtowatch", "stayedtowatch(%)", "stayedtowatchat030(%)", "stayedtowatchat030"]
const CORE_PERFORMANCE_HEADERS = ["views", "watchtime(hours)", "watchtimehours", "engagedviews", "averageviewduration"]

const headerSetHasAny = (headers: Set<string>, candidates: string[]): boolean =>
  candidates.some((candidate) => headers.has(normalizeStudioHeader(candidate)))

export const detectStudioCsvShape = (
  rows: Array<Record<string, unknown>>,
): StudioCsvShape => {
  const headers = rows.length > 0 ? Object.keys(rows[0] ?? {}) : []
  const normalized = new Set(headers.map(normalizeStudioHeader))
  const dimensions: StudioCsvDimensionId[] = []
  headers.forEach((header) => {
    const dimension = identifyStudioDimension(header)
    if (dimension && !dimensions.includes(dimension)) dimensions.push(dimension)
  })

  const hasStayedToWatch = headerSetHasAny(normalized, STW_HEADERS)
  const hasImpressions = headerSetHasAny(normalized, IMPRESSION_HEADERS)
  const hasClickThroughRate = headerSetHasAny(normalized, CTR_HEADERS)
  const hasAveragePercentageViewed = headerSetHasAny(normalized, AVP_HEADERS)
  const hasCorePerformance = headerSetHasAny(normalized, CORE_PERFORMANCE_HEADERS)

  let shape: StudioCsvReportShape = "unknown"
  if (dimensions.includes("videoPosition")) shape = "retention"
  else if (dimensions.includes("trafficSource") || dimensions.includes("trafficSourceType")) shape = "traffic"
  else if (dimensions.includes("country") || dimensions.includes("city")) shape = "geography"
  else if (dimensions.includes("deviceType") || dimensions.includes("operatingSystem")) shape = "device"
  else if (dimensions.includes("ageGroup") || dimensions.includes("gender")) shape = "audience"
  else if (
    dimensions.includes("subscriptionStatus") ||
    dimensions.includes("subscriptionSource") ||
    dimensions.includes("sharingService") ||
    dimensions.includes("playlist") ||
    dimensions.includes("cardType") ||
    dimensions.includes("endScreenElementType") ||
    dimensions.includes("playbackLocation") ||
    dimensions.includes("contentType")
  ) {
    shape = "surface"
  } else if (dimensions.includes("videoId") || dimensions.includes("videoTitle")) shape = "video_table"
  else if (dimensions.includes("date")) shape = "date_series"

  /**
   * Studio only emits "Stayed to watch (%)" for Shorts; the long-form card and
   * end-screen columns are the complementary signal. Presence of STW therefore
   * marks the row as Shorts-surface evidence.
   */
  const hasLongFormSurfaceSignal = headerSetHasAny(normalized, [
    "cardclicks",
    "cardclickrate(%)",
    "cardimpressions",
    "cardsshown",
    "clickspercardshown(%)",
    "endscreenelementclicks",
    "endscreenelementclickrate(%)",
    "endscreenelementimpressions",
    "endscreenelementshown",
  ])
  const contentSurface: StudioCsvContentSurface = hasStayedToWatch && !hasLongFormSurfaceSignal
    ? "shorts"
    : hasLongFormSurfaceSignal && !hasStayedToWatch
      ? "long_form"
      : hasStayedToWatch && hasLongFormSurfaceSignal
        ? "mixed"
        : "unknown"

  return {
    shape,
    contentSurface,
    dimensions,
    headers,
    hasStayedToWatch,
    hasImpressions,
    hasClickThroughRate,
    hasAveragePercentageViewed,
    hasCorePerformance,
  }
}

/**
 * A row is "Studio-shaped" when it carries at least one Studio identity column
 * and at least one Studio statistic. Unrecognised third-party CSVs fall through
 * to the legacy inference path rather than being force-fitted into this model.
 */
export const isStudioCsvRow = (row: Record<string, unknown>): boolean => {
  const keys = Object.keys(row)
  if (keys.length === 0) return false
  const dimensions = keys.map(identifyStudioDimension).filter(Boolean)
  if (dimensions.length === 0) return false
  const hasMetricHeader = keys.some((key) => inferStudioHeaderUnit(key) !== null)
  const hasKnownPerformanceHeader = keys.some((key) =>
    headerSetHasAny(
      new Set([normalizeStudioHeader(key)]),
      ["views", "impressions", "stayedtowatch(%)", "engagedviews", "subscribers"],
    ),
  )
  return hasMetricHeader || hasKnownPerformanceHeader
}
