/**
 * Video Genome adapter.
 *
 * Normalizes existing Media Analyzer / content-analysis outputs into a
 * comparable pattern projection. This is not a second analysis store and it
 * never infers causality or generalizes one video into validated knowledge.
 */

export const VIDEO_GENOME_ADAPTER_VERSION = "video-genome-adapter-v1" as const

export type VideoGenomePatternKind =
  | "hook"
  | "retention-shape"
  | "narrative"
  | "packaging"
  | "suggestion"

export interface VideoGenomePattern {
  id: string
  kind: VideoGenomePatternKind
  observation: string
  evidenceIds: string[]
  confidence: number | null
  epistemicState: "OBSERVED" | "INFERRED"
  limitations: string[]
}

export interface VideoGenomeProjection {
  version: typeof VIDEO_GENOME_ADAPTER_VERSION
  videoId: string | null
  title: string | null
  sourceOwner: "media-analyzer" | "content-analysis"
  patterns: VideoGenomePattern[]
  sampleSize: number
  causalClaim: null
  limitations: string[]
}

export interface VideoGenomeAdapterInput {
  videoId?: string | null
  title?: string | null
  analysis?: string | null
  strategicAnalysis?: string | null
  suggestions?: string[] | null
  retentionCurve?: Array<{ timePoint?: string; retention?: number }> | null
  retentionSource?: "measured" | "predicted" | null
  sourceOwner?: "media-analyzer" | "content-analysis"
}

const cleanText = (value: unknown): string =>
  typeof value === "string" ? value.trim() : ""

const finiteRetention = (value: unknown): number | null => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const firstSentence = (value: string): string => {
  const match = value.match(/^[^.!?]+[.!?]?/)
  return (match?.[0] || value).trim().slice(0, 240)
}

export const adaptMediaAnalysisToVideoGenome = (
  input: VideoGenomeAdapterInput,
): VideoGenomeProjection => {
  const videoId = cleanText(input.videoId) || null
  const title = cleanText(input.title) || null
  const analysis = cleanText(input.analysis)
  const strategicAnalysis = cleanText(input.strategicAnalysis)
  const suggestions = Array.isArray(input.suggestions)
    ? input.suggestions.map(cleanText).filter(Boolean)
    : []
  const retentionPoints = Array.isArray(input.retentionCurve)
    ? input.retentionCurve
      .map((point) => ({
        timePoint: cleanText(point?.timePoint),
        retention: finiteRetention(point?.retention),
      }))
      .filter((point) => point.timePoint && point.retention !== null)
    : []

  const evidenceBase = videoId ? `video:${videoId}` : "analysis:unscoped"
  const patterns: VideoGenomePattern[] = []
  const limitations = [
    "Patterns are a projection of existing analysis outputs, not a second genome store.",
    "One video cannot be generalized into validated channel knowledge.",
    "Observed or inferred patterns are not causal findings.",
  ]

  if (retentionPoints.length) {
    const start = retentionPoints[0]
    const end = retentionPoints[retentionPoints.length - 1]
    const lowest = retentionPoints.reduce((current, point) =>
      (point.retention ?? 101) < (current.retention ?? 101) ? point : current,
    )
    const predicted = input.retentionSource !== "measured"
    patterns.push({
      id: `${evidenceBase}:retention-shape`,
      kind: "retention-shape",
      observation: predicted
        ? `Predicted retention moves from ${start.retention}% at ${start.timePoint} to ${end.retention}% at ${end.timePoint}; the lowest sampled point is ${lowest.retention}% at ${lowest.timePoint}.`
        : `Measured retention moves from ${start.retention}% at ${start.timePoint} to ${end.retention}% at ${end.timePoint}; the lowest sampled point is ${lowest.retention}% at ${lowest.timePoint}.`,
      evidenceIds: [`${evidenceBase}:retention-curve`],
      confidence: retentionPoints.length >= 6 ? 0.62 : 0.4,
      epistemicState: predicted ? "INFERRED" : "OBSERVED",
      limitations: [predicted
        ? "This curve is a model prediction, not measured viewer telemetry."
        : "Retention shape describes this sample only; it is not a causal explanation."],
    })
    if ((start.retention ?? 100) - (retentionPoints[Math.min(2, retentionPoints.length - 1)]?.retention ?? start.retention ?? 0) >= 12) {
      patterns.push({
        id: `${evidenceBase}:hook`,
        kind: "hook",
        observation: `Early retention drops quickly after ${start.timePoint}, so the opening is a candidate hook-risk pattern for this video.`,
        evidenceIds: [`${evidenceBase}:retention-curve`],
        confidence: 0.48,
        epistemicState: "INFERRED",
        limitations: ["Hook risk is inferred from the retention curve, not from a verified opening diagnosis."],
      })
    }
  }

  if (analysis) {
    patterns.push({
      id: `${evidenceBase}:narrative`,
      kind: "narrative",
      observation: firstSentence(analysis),
      evidenceIds: [`${evidenceBase}:analysis`],
      confidence: 0.45,
      epistemicState: "INFERRED",
      limitations: ["Narrative notes come from analysis text and remain unverified interpretation."],
    })
  }

  if (strategicAnalysis) {
    patterns.push({
      id: `${evidenceBase}:packaging`,
      kind: "packaging",
      observation: firstSentence(strategicAnalysis),
      evidenceIds: [`${evidenceBase}:strategic-analysis`],
      confidence: 0.42,
      epistemicState: "INFERRED",
      limitations: ["Packaging notes are strategic interpretation, not measured demand."],
    })
  }

  suggestions.slice(0, 3).forEach((suggestion, index) => {
    patterns.push({
      id: `${evidenceBase}:suggestion:${index + 1}`,
      kind: "suggestion",
      observation: suggestion.slice(0, 240),
      evidenceIds: [`${evidenceBase}:suggestion:${index + 1}`],
      confidence: 0.35,
      epistemicState: "INFERRED",
      limitations: ["Suggestions are proposed next looks, not validated patterns."],
    })
  })

  if (!patterns.length) {
    limitations.push("No analysis, retention curve, or suggestion evidence was available to project.")
  }
  if (!videoId) {
    limitations.push("Video identity is missing; patterns stay unscoped.")
  }

  return {
    version: VIDEO_GENOME_ADAPTER_VERSION,
    videoId,
    title,
    sourceOwner: input.sourceOwner || "media-analyzer",
    patterns,
    sampleSize: videoId || analysis || retentionPoints.length ? 1 : 0,
    causalClaim: null,
    limitations,
  }
}
