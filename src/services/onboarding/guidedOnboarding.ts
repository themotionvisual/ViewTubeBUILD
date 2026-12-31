// Resumable guided creator onboarding state. This extends firstRunState; it does not replace it.
export const GUIDED_STEPS = ["welcome", "syncing", "questions", "profile", "report", "done"] as const
export type GuidedStep = (typeof GUIDED_STEPS)[number]

export interface GuidedAnswer {
  questionId: string
  value: string
  answeredAt: string
  skipped?: boolean
}

export interface GuidedQuestionCopy {
  questionId: string
  text: string
  chips: string[]
  evidenceIds: string[]
}

export interface GuidedOnboardingArtifacts {
  profile?: unknown
  gamePlan?: unknown
  facts?: unknown
  audienceAnalytics?: unknown
  profileSource?: "model" | "fallback"
  gamePlanSource?: "model" | "fallback"
  generatedAt?: string
  channelTitle?: string
  channelSummary?: string
  sourceVideoCount?: number
  profileSync?: { status: string; message?: string; revision?: number }
}

export interface GuidedOnboardingState {
  version: 1
  channelId?: string | null
  greeting?: string
  nextStepLine?: string
  questions?: GuidedQuestionCopy[]
  artifacts?: GuidedOnboardingArtifacts
  step: GuidedStep
  mode: "connected" | "sample"
  syncStatus: "idle" | "running" | "partial" | "complete" | "failed"
  syncedCategories: string[]
  questionIds: string[]
  answers: GuidedAnswer[]
  profileId: string | null
  reportId: string | null
  updatedAt: string
}

const stepIndex = (step: GuidedStep): number => GUIDED_STEPS.indexOf(step)
const syncRank: Record<GuidedOnboardingState["syncStatus"], number> = {
  idle: 0, running: 1, failed: 1, partial: 2, complete: 3,
}

export const createGuidedState = (
  mode: "connected" | "sample",
  at = new Date().toISOString(),
  channelId?: string | null,
): GuidedOnboardingState => ({
  version: 1, channelId: channelId || null, step: "welcome", mode, syncStatus: "idle", syncedCategories: [],
  questionIds: [], answers: [], profileId: null, reportId: null, updatedAt: at,
})

export const setGuidedQuestions = (
  state: GuidedOnboardingState,
  questionIds: string[],
  at = new Date().toISOString(),
): GuidedOnboardingState => {
  const unique = Array.from(new Set(questionIds.map(id => id.trim()).filter(Boolean))).slice(0, 6)
  if (unique.length < 2) throw new Error("Guided onboarding requires between 2 and 6 selected questions.")
  return { ...state, questionIds: unique, updatedAt: at }
}

export const advanceGuided = (
  state: GuidedOnboardingState,
  at = new Date().toISOString(),
): GuidedOnboardingState => {
  if (state.step === "done") return state
  const next = GUIDED_STEPS[stepIndex(state.step) + 1]
  // Questions can be asked while sync continues; profile requires a usable evidence state.
  if (next === "profile" && state.mode === "connected" && state.syncStatus !== "complete" && state.syncStatus !== "partial") return state
  if (next === "profile" && state.mode === "sample" && state.syncStatus === "failed") return state
  return { ...state, step: next, updatedAt: at }
}

export const recordAnswer = (
  state: GuidedOnboardingState,
  answer: GuidedAnswer,
): GuidedOnboardingState => {
  const questionId = answer.questionId.trim()
  if (!questionId || !state.questionIds.includes(questionId)) {
    throw new Error("Answer must belong to a question selected for this onboarding session.")
  }
  const normalized: GuidedAnswer = {
    ...answer,
    questionId,
    value: answer.skipped ? "" : answer.value.trim().slice(0, 4000),
    answeredAt: answer.answeredAt || new Date().toISOString(),
  }
  if (!normalized.skipped && !normalized.value) throw new Error("Answer text is required unless the question is skipped.")
  return {
    ...state,
    answers: [...state.answers.filter(item => item.questionId !== questionId), normalized],
    updatedAt: normalized.answeredAt,
  }
}

export const questionsComplete = (state: GuidedOnboardingState): boolean =>
  state.questionIds.length >= 2 &&
  state.questionIds.length <= 6 &&
  state.questionIds.every(id => state.answers.some(answer => answer.questionId === id))

/** Merge progress without losing answers or sync coverage from either device. */
export const resumeGuided = (
  server: GuidedOnboardingState | null,
  local: GuidedOnboardingState | null,
): GuidedOnboardingState | null => {
  if (!server) return local
  if (!local) return server
  if (server.mode !== local.mode) {
    // Connected-channel state is authoritative over sample mode; sample cannot
    // silently replace a real channel session.
    if (server.mode === "connected") local = { ...local, mode: "connected" }
    else if (local.mode === "connected") return local
  }
  const answers = new Map<string, GuidedAnswer>()
  ;[...server.answers, ...local.answers].forEach(answer => {
    const previous = answers.get(answer.questionId)
    if (!previous || Date.parse(answer.answeredAt) >= Date.parse(previous.answeredAt)) answers.set(answer.questionId, answer)
  })
  const serverStep = stepIndex(server.step)
  const localStep = stepIndex(local.step)
  const winner = localStep > serverStep
    ? local
    : serverStep > localStep
      ? server
      : Date.parse(local.updatedAt) >= Date.parse(server.updatedAt) ? local : server
  const syncStatus = syncRank[server.syncStatus] >= syncRank[local.syncStatus] ? server.syncStatus : local.syncStatus
  return {
    ...winner,
    channelId: winner.channelId || server.channelId || local.channelId || null,
    greeting: winner.greeting || server.greeting || local.greeting,
    nextStepLine: winner.nextStepLine || server.nextStepLine || local.nextStepLine,
    questions: winner.questions?.length ? winner.questions : (local.questions?.length ? local.questions : server.questions),
    artifacts: winner.artifacts || server.artifacts || local.artifacts,
    mode: server.mode === "connected" || local.mode === "connected" ? "connected" : "sample",
    syncStatus,
    syncedCategories: Array.from(new Set([...server.syncedCategories, ...local.syncedCategories])),
    questionIds: winner.questionIds.length ? winner.questionIds : (local.questionIds.length ? local.questionIds : server.questionIds),
    answers: Array.from(answers.values()).sort((a, b) => a.questionId.localeCompare(b.questionId)),
    profileId: winner.profileId || server.profileId || local.profileId,
    reportId: winner.reportId || server.reportId || local.reportId,
    updatedAt: winner.updatedAt,
  }
}

/** Defensive parser for local/server snapshots; malformed persisted data is ignored. */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value)

const isProfileArtifact = (value: unknown): boolean => {
  if (!isRecord(value)) return false
  const claimFields = ["creatorType", "channel", "contentStyle", "audience", "goals"]
  return typeof value.channelId === "string" &&
    claimFields.every(field => isRecord(value[field]) && typeof (value[field] as Record<string, unknown>).text === "string") &&
    isRecord(value.trajectory) && isRecord(value.trajectory.claim) &&
    Array.isArray(value.recentActivity) && Array.isArray(value.inferredReasons)
}

const isGamePlanArtifact = (value: unknown): boolean =>
  isRecord(value) && typeof value.summaryLine === "string" &&
  Array.isArray(value.steps) && value.steps.length >= 3 && value.steps.length <= 5 &&
  value.steps.every(step => isRecord(step) &&
    ["id", "title", "studioTool", "action", "whyItMatters", "successMetric"].every(key => typeof step[key] === "string"))

export const deserializeGuidedState = (value: unknown): GuidedOnboardingState | null => {
  if (!isRecord(value)) return null
  const raw = value
  if (raw.version !== 1 || !GUIDED_STEPS.includes(raw.step as GuidedStep)) return null
  if (raw.mode !== "connected" && raw.mode !== "sample") return null
  const statuses: GuidedOnboardingState["syncStatus"][] = ["idle", "running", "partial", "complete", "failed"]
  const syncStatus = statuses.includes(raw.syncStatus as GuidedOnboardingState["syncStatus"])
    ? raw.syncStatus as GuidedOnboardingState["syncStatus"] : "idle"
  const questionIds = Array.isArray(raw.questionIds)
    ? Array.from(new Set(raw.questionIds.filter((id): id is string => typeof id === "string").map(id => id.trim()).filter(Boolean))).slice(0, 6)
    : []
  const answers = Array.isArray(raw.answers) ? raw.answers.filter((answer): answer is GuidedAnswer =>
    isRecord(answer) &&
    typeof answer.questionId === "string" && questionIds.includes(answer.questionId) &&
    typeof answer.value === "string" && typeof answer.answeredAt === "string",
  ).map(answer => ({
    questionId: answer.questionId.trim(),
    value: answer.value.slice(0, 4000),
    answeredAt: answer.answeredAt,
    ...(answer.skipped === true ? { skipped: true } : {}),
  })) : []
  const questions = Array.isArray(raw.questions) ? raw.questions.flatMap(question => {
    if (!isRecord(question) || typeof question.questionId !== "string" || !questionIds.includes(question.questionId) || typeof question.text !== "string") return []
    return [{
      questionId: question.questionId,
      text: question.text.slice(0, 220),
      chips: Array.isArray(question.chips) ? question.chips.filter((chip): chip is string => typeof chip === "string").map(chip => chip.slice(0, 120)).slice(0, 4) : [],
      evidenceIds: Array.isArray(question.evidenceIds) ? question.evidenceIds.filter((id): id is string => typeof id === "string").slice(0, 24) : [],
    }]
  }) : undefined
  const rawArtifacts = isRecord(raw.artifacts) ? raw.artifacts : null
  const artifacts: GuidedOnboardingArtifacts | undefined =
    rawArtifacts && isProfileArtifact(rawArtifacts.profile) && isGamePlanArtifact(rawArtifacts.gamePlan)
      ? {
        profile: rawArtifacts.profile,
        gamePlan: rawArtifacts.gamePlan,
        facts: isRecord(rawArtifacts.facts) ? rawArtifacts.facts : undefined,
        audienceAnalytics: Array.isArray(rawArtifacts.audienceAnalytics) ? rawArtifacts.audienceAnalytics.filter(item => isRecord(item) && typeof item.id === "string" && typeof item.label === "string" && typeof item.summary === "string").slice(0, 40) : undefined,
        profileSource: rawArtifacts.profileSource === "model" || rawArtifacts.profileSource === "fallback" ? rawArtifacts.profileSource : undefined,
        gamePlanSource: rawArtifacts.gamePlanSource === "model" || rawArtifacts.gamePlanSource === "fallback" ? rawArtifacts.gamePlanSource : undefined,
        generatedAt: typeof rawArtifacts.generatedAt === "string" ? rawArtifacts.generatedAt : undefined,
        channelTitle: typeof rawArtifacts.channelTitle === "string" ? rawArtifacts.channelTitle : undefined,
        channelSummary: typeof rawArtifacts.channelSummary === "string" ? rawArtifacts.channelSummary : undefined,
        sourceVideoCount: typeof rawArtifacts.sourceVideoCount === "number" && Number.isFinite(rawArtifacts.sourceVideoCount) ? rawArtifacts.sourceVideoCount : undefined,
        profileSync: isRecord(rawArtifacts.profileSync) && typeof rawArtifacts.profileSync.status === "string" ? {
          status: rawArtifacts.profileSync.status,
          message: typeof rawArtifacts.profileSync.message === "string" ? rawArtifacts.profileSync.message.slice(0, 500) : undefined,
          revision: typeof rawArtifacts.profileSync.revision === "number" ? rawArtifacts.profileSync.revision : undefined,
        } : undefined,
      }
      : undefined
  return {
    version: 1,
    channelId: typeof raw.channelId === "string" ? raw.channelId : null,
    greeting: typeof raw.greeting === "string" ? raw.greeting.slice(0, 500) : undefined,
    nextStepLine: typeof raw.nextStepLine === "string" ? raw.nextStepLine.slice(0, 500) : undefined,
    questions,
    artifacts,
    step: raw.step as GuidedStep,
    mode: raw.mode,
    syncStatus,
    syncedCategories: Array.isArray(raw.syncedCategories) ? raw.syncedCategories.filter((id): id is string => typeof id === "string").slice(0, 100) : [],
    questionIds,
    answers,
    profileId: typeof raw.profileId === "string" ? raw.profileId : null,
    reportId: typeof raw.reportId === "string" ? raw.reportId : null,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date(0).toISOString(),
  }
}
