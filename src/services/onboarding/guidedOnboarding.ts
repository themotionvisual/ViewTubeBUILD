// Resumable guided creator onboarding state. This extends firstRunState; it does not replace it.
export const GUIDED_STEPS = ["welcome", "syncing", "questions", "profile", "report", "done"] as const
export type GuidedStep = (typeof GUIDED_STEPS)[number]

export interface GuidedAnswer {
  questionId: string
  value: string
  answeredAt: string
  skipped?: boolean
}

export interface GuidedOnboardingState {
  version: 1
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
): GuidedOnboardingState => ({
  version: 1, step: "welcome", mode, syncStatus: "idle", syncedCategories: [],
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
export const deserializeGuidedState = (value: unknown): GuidedOnboardingState | null => {
  if (!value || typeof value !== "object") return null
  const raw = value as Record<string, unknown>
  if (raw.version !== 1 || !GUIDED_STEPS.includes(raw.step as GuidedStep)) return null
  if (raw.mode !== "connected" && raw.mode !== "sample") return null
  const statuses: GuidedOnboardingState["syncStatus"][] = ["idle", "running", "partial", "complete", "failed"]
  const syncStatus = statuses.includes(raw.syncStatus as GuidedOnboardingState["syncStatus"])
    ? raw.syncStatus as GuidedOnboardingState["syncStatus"] : "idle"
  const questionIds = Array.isArray(raw.questionIds) ? raw.questionIds.filter((id): id is string => typeof id === "string").map(id => id.trim()).filter(Boolean).slice(0, 6) : []
  const answers = Array.isArray(raw.answers) ? raw.answers.filter((answer): answer is GuidedAnswer =>
    Boolean(answer) && typeof answer === "object" &&
    typeof (answer as GuidedAnswer).questionId === "string" &&
    typeof (answer as GuidedAnswer).value === "string" &&
    typeof (answer as GuidedAnswer).answeredAt === "string",
  ) : []
  return {
    version: 1,
    step: raw.step as GuidedStep,
    mode: raw.mode,
    syncStatus,
    syncedCategories: Array.isArray(raw.syncedCategories) ? raw.syncedCategories.filter((id): id is string => typeof id === "string") : [],
    questionIds,
    answers,
    profileId: typeof raw.profileId === "string" ? raw.profileId : null,
    reportId: typeof raw.reportId === "string" ? raw.reportId : null,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date(0).toISOString(),
  }
}
