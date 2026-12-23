/**
 * Channel-grounded video performance prediction.
 *
 * Every number is derived from the creator's own synchronized video history
 * (the canonical analytics cache). No cross-channel data, no invented
 * benchmarks: when the channel's own history cannot answer, the result says
 * so instead of guessing.
 */
export const PERFORMANCE_PREDICTION_VERSION = "performance-prediction-v1"

const DAY_MS = 24 * 60 * 60 * 1000

export interface PerformanceBaselineInput {
  excludeShorts?: boolean
  maxAgeDays?: number
}

export interface PerformanceBaselineVideo {
  videoId: string
  title: string
  publishedAt: string
  views: number
  likes: number
  comments: number
  isShort: boolean
}

export interface PerformanceBaseline {
  sampleCount: number
  medianViewsPerDay: number | null
  p25ViewsPerDay: number | null
  p75ViewsPerDay: number | null
  medianViews: number | null
  medianEngagementRate: number | null
}

export interface TitleFeatureEffect {
  feature: string
  present: boolean
  channelDeltaPercent: number | null
  verdict: "helps" | "hurts" | "neutral" | "not-enough-data"
}

export interface PerformancePrediction {
  version: typeof PERFORMANCE_PREDICTION_VERSION
  trainedOn: number
  horizonDays: number
  predictedViews: number | null
  predictedRange: { low: number | null; high: number | null }
  predictedEngagementRate: number | null
  confidence: "low" | "medium" | "high"
  titleEffects: TitleFeatureEffect[]
  method: "channel-history-baseline-v1"
  notes: string[]
  generatedAt: string
}

export const toFiniteNumber = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null
  if (typeof value === "string" && value.trim()) {
    const number = Number(value)
    return Number.isFinite(number) ? number : null
  }
  return null
}

export const medianOf = (values: number[]): number | null => {
  if (!values.length) return null
  const sorted = [...values].sort((left, right) => left - right)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

const percentileOf = (values: number[], p: number): number | null => {
  if (!values.length) return null
  const sorted = [...values].sort((left, right) => left - right)
  const index = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)))
  return sorted[index]
}

/** Extracts clean per-video samples from the canonical analytics cache video list. */
export const extractBaselineVideos = (
  videos: unknown,
  options: PerformanceBaselineInput = {},
  now: Date = new Date(),
): PerformanceBaselineVideo[] => {
  const list = Array.isArray(videos) ? videos : []
  const nowMs = now.getTime()
  const maxAgeDays = options.maxAgeDays ?? 365
  return list.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return []
    const video = raw as Record<string, unknown>
    const metrics = (video["analyticsMetrics"] && typeof video["analyticsMetrics"] === "object"
      ? video["analyticsMetrics"]
      : {}) as Record<string, unknown>
    const videoId = String(video["videoId"] || video["id"] || "").trim()
    if (!videoId) return []
    const views = toFiniteNumber(metrics["views"]) ?? toFiniteNumber(video["viewCount"])
    if (views == null || views < 0) return []
    const publishedAt = typeof video["publishedAt"] === "string" && video["publishedAt"] ? video["publishedAt"] : ""
    const publishedMs = publishedAt ? Date.parse(publishedAt) : Number.NaN
    if (!Number.isFinite(publishedMs)) return []
    const ageDays = (nowMs - publishedMs) / DAY_MS
    if (ageDays < 1 || ageDays > maxAgeDays) return []
    const isShort = video["isShort"] === true || String(video["format"] || "").toLowerCase() === "short"
    if (options.excludeShorts && isShort) return []
    const likes = toFiniteNumber(metrics["likes"]) ?? toFiniteNumber(video["likeCount"]) ?? 0
    const comments = toFiniteNumber(metrics["comments"]) ?? toFiniteNumber(video["commentCount"]) ?? 0
    return [{ videoId, title: String(video["title"] || ""), publishedAt, views, likes, comments, isShort }]
  })
}

const ageDaysOf = (video: PerformanceBaselineVideo, nowMs: number): number =>
  Math.max(1, (nowMs - Date.parse(video.publishedAt)) / DAY_MS)

export const buildPerformanceBaseline = (
  videos: unknown,
  options: PerformanceBaselineInput = {},
  now: Date = new Date(),
): PerformanceBaseline => {
  const samples = extractBaselineVideos(videos, options, now)
  const nowMs = now.getTime()
  const viewsPerDay = samples.map((video) => video.views / ageDaysOf(video, nowMs))
  const engagementRates = samples
    .filter((video) => video.views > 0)
    .map((video) => (video.likes + video.comments) / video.views)
  return {
    sampleCount: samples.length,
    medianViewsPerDay: medianOf(viewsPerDay),
    p25ViewsPerDay: percentileOf(viewsPerDay, 0.25),
    p75ViewsPerDay: percentileOf(viewsPerDay, 0.75),
    medianViews: medianOf(samples.map((video) => video.views)),
    medianEngagementRate: medianOf(engagementRates),
  }
}

export const titleFeatures = (title: string): Record<TitleFeatureKey, boolean> => ({
  shortTitle: title.trim().length > 0 && title.trim().length <= 30,
  longTitle: title.trim().length > 60,
  hasNumber: /\d/.test(title),
  hasSeparator: /[[(|:·—]/.test(title),
  hasCapsWords: (title.match(/\b[A-Z]{2,}\b/g) || []).length >= 2,
})

export type TitleFeatureKey = "shortTitle" | "longTitle" | "hasNumber" | "hasSeparator" | "hasCapsWords"

export const TITLE_FEATURE_LABELS: Record<TitleFeatureKey, string> = {
  shortTitle: "title is 30 characters or fewer",
  longTitle: "title is longer than 60 characters",
  hasNumber: "title contains a number",
  hasSeparator: "title contains a bracket, pipe or colon separator",
  hasCapsWords: "title has two or more ALL-CAPS words",
}

const TITLE_FEATURE_KEYS = Object.keys(TITLE_FEATURE_LABELS) as TitleFeatureKey[]

/**
 * Channel-grounded delta for one title feature: the median views-per-day of
 * this channel's videos with the feature versus without it. Requires at least
 * three samples on each side before saying anything at all.
 */
export const measureTitleFeature = (
  featureKey: TitleFeatureKey,
  samples: PerformanceBaselineVideo[],
  now: Date = new Date(),
): { sampleWith: number; sampleWithout: number; medianWith: number | null; medianWithout: number | null; deltaPercent: number | null; verdict: "helps" | "hurts" | "neutral" | "not-enough-data" } => {
  const nowMs = now.getTime()
  const perDay = (video: PerformanceBaselineVideo) => video.views / ageDaysOf(video, nowMs)
  const withFeature = samples.filter((video) => titleFeatures(video.title)[featureKey])
  const withoutFeature = samples.filter((video) => !titleFeatures(video.title)[featureKey])
  const medianWith = medianOf(withFeature.map(perDay))
  const medianWithout = medianOf(withoutFeature.map(perDay))
  if (withFeature.length < 3 || withoutFeature.length < 3 || medianWith == null || medianWithout == null || medianWithout <= 0) {
    return { sampleWith: withFeature.length, sampleWithout: withoutFeature.length, medianWith, medianWithout, deltaPercent: null, verdict: "not-enough-data" }
  }
  const deltaPercent = Math.round((medianWith / medianWithout - 1) * 100)
  const verdict = deltaPercent >= 10 ? "helps" : deltaPercent <= -10 ? "hurts" : "neutral"
  return { sampleWith: withFeature.length, sampleWithout: withoutFeature.length, medianWith, medianWithout, deltaPercent, verdict }
}

export const predictVideoPerformance = (input: {
  title: string
  videos: unknown
  horizonDays?: number
  now?: Date
}): PerformancePrediction => {
  const now = input.now || new Date()
  const horizonDays = input.horizonDays && input.horizonDays > 0 ? input.horizonDays : 28
  const samples = extractBaselineVideos(input.videos, {}, now)
  const baseline = buildPerformanceBaseline(input.videos, {}, now)
  const notes: string[] = []
  if (!samples.length) notes.push("No synchronized video history qualified for a baseline; connect and sync a channel first.")
  else if (samples.length < 6) notes.push("Baseline is small (fewer than 6 videos); treat the prediction as directional only.")

  const draftFeatures = titleFeatures(String(input.title || ""))
  const titleEffects: TitleFeatureEffect[] = TITLE_FEATURE_KEYS.map((featureKey) => {
    const measurement = measureTitleFeature(featureKey, samples, now)
    return {
      feature: TITLE_FEATURE_LABELS[featureKey],
      present: draftFeatures[featureKey],
      channelDeltaPercent: measurement.deltaPercent,
      verdict: draftFeatures[featureKey] ? measurement.verdict : "neutral",
    }
  })

  // Title effects only adjust the prediction for features the draft actually
  // carries, and the combined adjustment is clamped so a draft matching every
  // historical pattern cannot claim an unbounded multiplier.
  const appliedDelta = titleEffects
    .filter((effect) => effect.present && effect.channelDeltaPercent != null)
    .reduce((sum, effect) => sum + (effect.channelDeltaPercent as number), 0)
  const adjustment = Math.min(50, Math.max(-50, appliedDelta)) / 100

  const scale = (viewsPerDay: number | null) =>
    viewsPerDay == null ? null : Math.max(0, Math.round(viewsPerDay * horizonDays * (1 + adjustment)))

  const confidence = samples.length >= 12 ? "high" : samples.length >= 6 ? "medium" : "low"
  if (confidence !== "high") notes.push(`Confidence is ${confidence}: only ${samples.length} qualifying videos in the baseline.`)

  return {
    version: PERFORMANCE_PREDICTION_VERSION,
    trainedOn: samples.length,
    horizonDays,
    predictedViews: scale(baseline.medianViewsPerDay),
    predictedRange: { low: scale(baseline.p25ViewsPerDay), high: scale(baseline.p75ViewsPerDay) },
    predictedEngagementRate: baseline.medianEngagementRate,
    confidence,
    titleEffects,
    method: "channel-history-baseline-v1",
    notes,
    generatedAt: now.toISOString(),
  }
}

/**
 * Convenience wrapper used by pre-publish surfaces; reads the canonical
 * analytics cache directly. The cache module loads lazily so prediction stays
 * unit-testable without touching storage-backed imports.
 */
export const predictDraftVideoPerformance = async (
  input: { title: string; horizonDays?: number },
  now: Date = new Date(),
): Promise<PerformancePrediction> => {
  const { readYouTubeAnalyticsCache } = await import("./analytics/DataStore")
  const cache = readYouTubeAnalyticsCache() as { videos?: unknown }
  return predictVideoPerformance({ title: input.title, videos: cache?.videos, horizonDays: input.horizonDays, now })
}
