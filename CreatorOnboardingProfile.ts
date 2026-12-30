// src/services/brain/CreatorOnboardingProfile.ts
export type Confidence = "high" | "medium" | "low"
export type Trajectory = "growing" | "flat" | "declining" | "recovering" | "insufficient_data"

export interface ProfileClaim {
  text: string
  evidenceIds: string[]      // required, non-empty
  confidence: Confidence
  isHypothesis: boolean      // true for inferred reasons/purpose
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
  recentActivity: ProfileClaim[]       // what they did lately
  inferredReasons: ProfileClaim[]      // why (always hypotheses)
  trajectory: { label: Trajectory; claim: ProfileClaim }
  userCorrections: { field: string; value: string; at: string }[]
}

export interface FirstReportStep {
  id: string
  title: string
  studioTool: string          // e.g. "Studio > Content > Test & compare"
  action: string              // concrete step
  successMetric: string
  impact: 1 | 2 | 3
  effort: 1 | 2 | 3
  evidenceIds: string[]
  insightId?: string          // maps to INITIAL_CREATOR_INSIGHT_DEFINITIONS
}

export const validateProfile = (p: CreatorOnboardingProfile, known: Set<string>) => {
  const claims = [p.creatorType, p.channel, p.contentStyle, p.audience, p.goals,
    ...p.recentActivity, ...p.inferredReasons, p.trajectory.claim]
  const problems: string[] = []
  for (const c of claims) {
    if (!c.evidenceIds.length) problems.push(`no evidence: ${c.text.slice(0, 40)}`)
    else if (c.evidenceIds.some(id => !known.has(id))) problems.push(`unknown evidence id: ${c.text.slice(0, 40)}`)
  }
  p.inferredReasons.forEach(c => { if (!c.isHypothesis) problems.push("reason must be hypothesis") })
  return { ok: problems.length === 0, problems }
}

export const rankSteps = (steps: FirstReportStep[], limit = 5) =>
  [...steps].sort((a, b) => (b.impact / b.effort) - (a.impact / a.effort)).slice(0, limit)
