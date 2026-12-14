export type ContextQuestionCategory = "identity" | "goals" | "audience" | "content" | "brand" | "intelligence"

export interface ChannelContextQuestion {
  id: string
  category: ContextQuestionCategory
  title: string
  description?: string
  required: boolean
  contextField: string
  evidenceWeight: number
  /** First-run stage; untagged questions remain available in the full profile editor. */
  onboardingStage?: "opening" | "progressive"
}

const BASE_CHANNEL_CONTEXT_QUESTIONS: ChannelContextQuestion[] = [
  { id: "channel_name", category: "identity", title: "What is your channel name?", description: "Use the exact display name of the channel currently active in Brain; mismatched names are withheld from prompts.", required: true, contextField: "identity.name", evidenceWeight: 1 },
  { id: "channel_description", category: "identity", title: "Describe your channel in one sentence.", required: true, contextField: "identity.description", evidenceWeight: 1 },
  { id: "primary_niche", category: "identity", title: "What is your primary niche?", required: true, contextField: "identity.niche", evidenceWeight: 1 },
  { id: "sub_niches", category: "identity", title: "What sub-niches do you cover?", required: false, contextField: "identity.subNiches", evidenceWeight: 0.9 },
  { id: "competitors", category: "identity", title: "Who are your top competitors or inspiration channels?", required: false, contextField: "identity.competitors", evidenceWeight: 0.9 },
  { id: "primary_goal", category: "goals", title: "What is the primary goal of your channel?", required: true, contextField: "goals.primaryGoal", evidenceWeight: 1 },
  { id: "success_definition", category: "goals", title: "What does success look like in 12 months?", required: true, contextField: "goals.successDefinition", evidenceWeight: 1 },
  { id: "goal_priority_order", category: "goals", title: "Rank your growth, revenue, watch time, engagement, and authority goals.", required: false, contextField: "goals.priorityRanking", evidenceWeight: 0.9 },
  { id: "offers", category: "goals", title: "What products or services does your content support?", required: false, contextField: "goals.offers", evidenceWeight: 0.8 },
  { id: "cta", category: "goals", title: "What primary action should viewers take?", required: false, contextField: "goals.primaryCTA", evidenceWeight: 0.8 },
  { id: "ideal_viewer", category: "audience", title: "Describe your ideal viewer.", required: true, contextField: "audience.idealViewer", evidenceWeight: 1 },
  { id: "viewer_problem", category: "audience", title: "What problem do you help people solve?", required: true, contextField: "audience.problem", evidenceWeight: 1 },
  { id: "experience_level", category: "audience", title: "Is your audience beginner, intermediate, or advanced?", required: true, contextField: "audience.experienceLevel", evidenceWeight: 0.9 },
  { id: "transformation", category: "audience", title: "What transformation should viewers achieve?", required: true, contextField: "audience.transformation", evidenceWeight: 1 },
  { id: "segments", category: "audience", title: "Which audience segments matter most?", required: false, contextField: "audience.segments", evidenceWeight: 0.8 },
  { id: "content_types", category: "content", title: "What types of content do you publish?", required: true, contextField: "content.types", evidenceWeight: 1 },
  { id: "best_formats", category: "content", title: "Which formats work best for you?", required: false, contextField: "content.bestFormats", evidenceWeight: 0.8 },
  { id: "publish_frequency", category: "content", title: "How often do you publish?", required: true, contextField: "content.frequency", evidenceWeight: 1 },
  { id: "priority_themes", category: "content", title: "Which themes should AI prioritize?", required: false, contextField: "content.priorityThemes", evidenceWeight: 0.9 },
  { id: "blocked_themes", category: "content", title: "Which themes should AI avoid?", required: false, contextField: "content.blockedThemes", evidenceWeight: 0.9 },
  { id: "recurring_series_name", category: "content", title: "What is your recurring series called?", required: false, contextField: "content.recurringSeriesName", evidenceWeight: 0.8 },
  { id: "recurring_series_description", category: "content", title: "What is the recurring series format and viewer payoff?", required: false, contextField: "content.recurringSeriesDescription", evidenceWeight: 0.8 },
  { id: "biggest_weakness", category: "content", title: "What is your biggest creator or channel weakness?", required: false, contextField: "content.biggestWeakness", evidenceWeight: 0.9 },
  { id: "most_successful_video", category: "content", title: "Which video has been most successful, and why?", required: false, contextField: "content.mostSuccessfulVideo", evidenceWeight: 0.9 },
  { id: "brand_voice", category: "brand", title: "How should the channel sound?", required: true, contextField: "brand.voice", evidenceWeight: 1 },
  { id: "style_influences", category: "brand", title: "Which creators have a similar style?", required: false, contextField: "brand.influences", evidenceWeight: 0.7 },
  { id: "creativity_scale", category: "brand", title: "How creative should AI be on a 1–10 scale?", required: true, contextField: "brand.creativity", evidenceWeight: 0.7 },
  { id: "allowed_sources", category: "intelligence", title: "Which evidence sources may AI use?", required: true, contextField: "intelligence.sources", evidenceWeight: 1 },
  { id: "enabled_capabilities", category: "intelligence", title: "Which AI capabilities should the Brain prioritize?", required: true, contextField: "intelligence.capabilities", evidenceWeight: 1 },
  { id: "signup_reason", category: "intelligence", title: "What made you connect ViewTube?", required: false, contextField: "intelligence.signupReason", evidenceWeight: 0.7 },
]


/**
 * The full registry remains canonical for settings, scoring and evidence.
 * Guided onboarding is a stable projection over the same question definitions.
 */
const OPENING_QUESTION_IDS = new Set([
  "channel_name", "channel_description", "primary_niche", "ideal_viewer",
  "primary_goal", "content_types", "brand_voice", "biggest_weakness",
])

const PROGRESSIVE_QUESTION_IDS = new Set([
  "sub_niches", "competitors", "success_definition", "goal_priority_order",
  "offers", "cta", "segments", "publish_frequency", "recurring_series_name",
  "recurring_series_description", "priority_themes", "blocked_themes",
])

export const CHANNEL_CONTEXT_QUESTIONS: ChannelContextQuestion[] =
  BASE_CHANNEL_CONTEXT_QUESTIONS.map((question) => ({
    ...question,
    onboardingStage: OPENING_QUESTION_IDS.has(question.id)
      ? "opening"
      : PROGRESSIVE_QUESTION_IDS.has(question.id)
        ? "progressive"
        : undefined,
  }))

export const CHANNEL_CONTEXT_ONBOARDING_QUESTIONS: ChannelContextQuestion[] =
  CHANNEL_CONTEXT_QUESTIONS.filter((question) => question.onboardingStage)

export const CHANNEL_CONTEXT_OPENING_QUESTIONS: ChannelContextQuestion[] =
  CHANNEL_CONTEXT_ONBOARDING_QUESTIONS.filter((question) => question.onboardingStage === "opening")

export const CHANNEL_CONTEXT_PROGRESSIVE_QUESTIONS: ChannelContextQuestion[] =
  CHANNEL_CONTEXT_ONBOARDING_QUESTIONS.filter((question) => question.onboardingStage === "progressive")
