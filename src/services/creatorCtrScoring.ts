import {
  extractBaselineVideos,
  measureTitleFeature,
  titleFeatures,
  TITLE_FEATURE_LABELS,
  type TitleFeatureKey,
} from "./performancePredictor"

/**
 * CTR-aware title scoring grounded in the creator's own measured history.
 *
 * A draft title is scored only against patterns observed on this channel:
 * each feature's verdict comes from `measureTitleFeature` (median views-per-day
 * with the feature vs without it). There is no generic "SEO score" — when the
 * channel history cannot support a claim, the insight says "not enough data".
 */
export const CREATOR_CTR_SCORING_VERSION = "creator-ctr-scoring-v1"

const TITLE_FEATURE_KEYS = Object.keys(TITLE_FEATURE_LABELS) as TitleFeatureKey[]

export interface CreatorTitleFeatureInsight {
  key: TitleFeatureKey
  feature: string
  sampleWith: number
  sampleWithout: number
  medianViewsPerDayWith: number | null
  medianViewsPerDayWithout: number | null
  deltaPercent: number | null
  verdict: "helps" | "hurts" | "neutral" | "not-enough-data"
}

export interface CreatorTitleScore {
  version: typeof CREATOR_CTR_SCORING_VERSION
  title: string
  trainedOn: number
  score: number
  grade: "strong" | "mixed" | "weak" | "not-enough-data"
  insights: CreatorTitleFeatureInsight[]
  summary: string
  generatedAt: string
}

/** Full per-feature breakdown of the channel's own title patterns. */
export const buildChannelTitleInsights = (videos: unknown, now: Date = new Date()): CreatorTitleFeatureInsight[] => {
  const samples = extractBaselineVideos(videos, {}, now)
  return TITLE_FEATURE_KEYS.map((featureKey) => {
    const measurement = measureTitleFeature(featureKey, samples, now)
    return {
      key: featureKey,
      feature: TITLE_FEATURE_LABELS[featureKey],
      sampleWith: measurement.sampleWith,
      sampleWithout: measurement.sampleWithout,
      medianViewsPerDayWith: measurement.medianWith,
      medianViewsPerDayWithout: measurement.medianWithout,
      deltaPercent: measurement.deltaPercent,
      verdict: measurement.verdict,
    }
  })
}

const SCORE_STEP = 12

export const scoreTitleAgainstChannelHistory = (
  title: string,
  videos: unknown,
  now: Date = new Date(),
): CreatorTitleScore => {
  const samples = extractBaselineVideos(videos, {}, now)
  const insights = buildChannelTitleInsights(videos, now)
  const draftFeatures = titleFeatures(String(title || ""))
  let score = 50
  for (const key of TITLE_FEATURE_KEYS) {
    if (!draftFeatures[key]) continue
    const insight = insights.find(candidate => candidate.key === key)
    if (!insight) continue
    if (insight.verdict === "helps") score += SCORE_STEP
    else if (insight.verdict === "hurts") score -= SCORE_STEP
  }
  score = Math.min(95, Math.max(5, Math.round(score)))
  const supported = insights.filter(
    insight => draftFeatures[insight.key] && insight.verdict !== "not-enough-data" && insight.verdict !== "neutral",
  )
  let grade: CreatorTitleScore["grade"]
  if (samples.length < 6) grade = "not-enough-data"
  else if (score >= 70) grade = "strong"
  else if (score >= 45) grade = "mixed"
  else grade = "weak"
  const summary = samples.length < 6
    ? "Fewer than 6 qualifying videos on this channel; a history-grounded score needs more published videos."
    : supported.length
      ? `Based on ${samples.length} of your videos: ${supported.map(insight => `${insight.feature} (${insight.verdict === "helps" ? "+" : ""}${insight.deltaPercent}% views/day)`).join("; ")}.`
      : `Based on ${samples.length} of your videos, none of this title's patterns have a measurable effect on your channel yet.`
  return {
    version: CREATOR_CTR_SCORING_VERSION,
    title,
    trainedOn: samples.length,
    score,
    grade,
    insights,
    summary,
    generatedAt: now.toISOString(),
  }
}

/**
 * Reads the canonical analytics cache and scores the title; null when no
 * channel data is synced. The cache module loads lazily so scoring stays
 * unit-testable without touching storage-backed imports.
 */
export const readChannelTitleScore = async (
  title: string,
  now: Date = new Date(),
): Promise<CreatorTitleScore | null> => {
  const { readYouTubeAnalyticsCache } = await import("./analytics/DataStore")
  const cache = readYouTubeAnalyticsCache() as { videos?: unknown }
  if (!Array.isArray(cache?.videos) || !cache.videos.length) return null
  return scoreTitleAgainstChannelHistory(title, cache.videos, now)
}
