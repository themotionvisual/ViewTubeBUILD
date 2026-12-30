// src/services/onboarding/guidedOnboarding.ts
// Extends the resumable pattern in firstRunState.ts. Keep server + local merge (furthest step wins).
export const GUIDED_STEPS = ["welcome", "syncing", "questions", "profile", "report", "done"] as const
export type GuidedStep = (typeof GUIDED_STEPS)[number]

export interface GuidedAnswer { questionId: string; value: string; answeredAt: string; skipped?: boolean }

export interface GuidedOnboardingState {
  version: 1
  step: GuidedStep
  mode: "connected" | "sample"
  syncStatus: "idle" | "running" | "partial" | "complete" | "failed"
  syncedCategories: string[]
  questionIds: string[]            // 2-6, chosen by selectGuidedQuestions
  answers: GuidedAnswer[]
  profileId: string | null
  reportId: string | null
  updatedAt: string
}

export const createGuidedState = (mode: "connected" | "sample", at = new Date().toISOString()): GuidedOnboardingState => ({
  version: 1, step: "welcome", mode, syncStatus: "idle", syncedCategories: [],
  questionIds: [], answers: [], profileId: null, reportId: null, updatedAt: at,
})

const idx = (s: GuidedStep) => GUIDED_STEPS.indexOf(s)

export const advanceGuided = (s: GuidedOnboardingState): GuidedOnboardingState => {
  if (s.step === "done") return s
  const next = GUIDED_STEPS[idx(s.step) + 1]
  // questions may start while sync still runs; profile needs at least core data or sample mode
  if (next === "profile" && s.mode === "connected" && s.syncStatus !== "complete" && s.syncStatus !== "partial") return s
  return { ...s, step: next, updatedAt: new Date().toISOString() }
}

export const recordAnswer = (s: GuidedOnboardingState, a: GuidedAnswer): GuidedOnboardingState => ({
  ...s,
  answers: [...s.answers.filter(x => x.questionId !== a.questionId), a],
  updatedAt: new Date().toISOString(),
})

export const questionsComplete = (s: GuidedOnboardingState) =>
  s.questionIds.length > 0 && s.questionIds.every(id => s.answers.some(a => a.questionId === id))

// Resume: take the furthest step; never move an account backwards.
export const resumeGuided = (server: GuidedOnboardingState | null, local: GuidedOnboardingState | null) => {
  if (!server) return local
  if (!local) return server
  return idx(local.step) > idx(server.step) ? local : server
}
