export type Confidence = "high" | "medium" | "low"
export type Trajectory = "growing" | "flat" | "declining" | "recovering" | "insufficient_data"

export interface ProfileClaim {
  text: string
  evidenceIds: string[]
  confidence: Confidence
  isHypothesis: boolean
}

export interface CreatorOnboardingProfile {
  id: string
  channelId: string
  createdAt: string
  creatorType: ProfileClaim
  channel: ProfileClaim
  contentStyle: ProfileClaim
  audience: ProfileClaim
  goals: ProfileClaim
  recentActivity: ProfileClaim[]
  inferredReasons: ProfileClaim[]
  trajectory: { label: Trajectory; claim: ProfileClaim }
  userCorrections: { field: string; value: string; at: string }[]
}

export interface FirstReportStep {
  id: string
  title: string
  studioTool: string
  action: string
  successMetric: string
  impact: 1 | 2 | 3
  effort: 1 | 2 | 3
  evidenceIds: string[]
  insightId?: string
}

/** Strictly validates profile claims against the evidence index supplied by the caller. */
export const validateProfile = (profile: CreatorOnboardingProfile, known: Set<string>) => {
  const problems: string[] = []
  if (!profile || typeof profile !== "object") return { ok: false, problems: ["profile is not an object"] }
  if (!profile.channelId?.trim()) problems.push("missing channel scope")
  const claims = [
    profile.creatorType, profile.channel, profile.contentStyle, profile.audience,
    profile.goals, ...(profile.recentActivity || []), ...(profile.inferredReasons || []),
    profile.trajectory?.claim,
  ].filter(Boolean) as ProfileClaim[]
  claims.forEach((item, index) => {
    const label = item.text?.slice(0, 40) || "claim " + (index + 1)
    if (!item.text?.trim()) problems.push("empty claim: " + label)
    const ids = Array.isArray(item.evidenceIds) ? item.evidenceIds : []
    if (!ids.length) problems.push("no evidence: " + label)
    else if (ids.some(id => typeof id !== "string" || !known.has(id))) problems.push("unknown evidence id: " + label)
    if (!["high", "medium", "low"].includes(item.confidence)) problems.push("invalid confidence: " + label)
  })
  ;(profile.inferredReasons || []).forEach(item => {
    if (!item.isHypothesis) problems.push("reason must be hypothesis")
    if (item.confidence === "high") problems.push("inferred reason cannot have high confidence")
  })
  if (profile.trajectory && !["growing", "flat", "declining", "recovering", "insufficient_data"].includes(profile.trajectory.label)) {
    problems.push("invalid trajectory label")
  }
  return { ok: problems.length === 0, problems }
}

/** Stable impact/effort ranking; malformed zero-effort values cannot divide by zero. */
export const rankSteps = (steps: FirstReportStep[], limit = 5) =>
  [...steps]
    .sort((a, b) => (b.impact / Math.max(1, b.effort)) - (a.impact / Math.max(1, a.effort)) || a.id.localeCompare(b.id))
    .slice(0, Math.max(0, Math.floor(limit)))
