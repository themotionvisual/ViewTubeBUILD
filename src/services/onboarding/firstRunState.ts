/**
 * Task 16 — resumable first run.
 *
 * A new creator moves through welcome, sign in, permissions, channel connection,
 * a guided creator conversation, then complete. Sample mode can skip the conversation. Two sources of
 * truth keep that resumable:
 *
 *   - the server's onboarding row (`status` + `nextStep`), which survives a
 *     device change and is the authority once the creator has signed in;
 *   - a local draft, which survives a reload before sign-in.
 *
 * `resumeFirstRunState` merges them by taking the furthest step, so a fresh
 * browser cannot drag an account backwards and a stale local draft cannot
 * overwrite server progress.
 *
 * Sample mode is a labelled fallback, never a silent one: the state records
 * `mode: "sample"` and every surface that reads it must say so.
 */

import { deserializeGuidedState, resumeGuided, type GuidedOnboardingState } from "./guidedOnboarding"

export const FIRST_RUN_STEPS = ["welcome", "sign_in", "permissions", "channel", "creator_conversation", "complete"] as const

export type FirstRunStep = (typeof FIRST_RUN_STEPS)[number]

/** How the creator got data: their own channel, or explicitly sample data. */
export type FirstRunMode = "connected" | "sample" | null

export interface FirstRunState {
  version: 1
  step: FirstRunStep
  mode: FirstRunMode
  /** Steps the creator has finished, in order, for the progress display. */
  completed: FirstRunStep[]
  /** Set when the creator picked sample data, so the UI can never forget it. */
  sampleModeChosenAt: string | null
  /** Explicit first-run consent to read audience comment threads for channel intelligence. */
  commentReadConsent?: boolean
  guidedState?: GuidedOnboardingState
  updatedAt: string
}

const nowIso = () => new Date().toISOString()

export const createFirstRunState = (at: string = nowIso()): FirstRunState => ({
  version: 1,
  step: "welcome",
  mode: null,
  completed: [],
  sampleModeChosenAt: null,
  commentReadConsent: false,
  updatedAt: at,
})

export const stepIndex = (step: FirstRunStep): number => FIRST_RUN_STEPS.indexOf(step)

export const isFirstRunComplete = (state: FirstRunState): boolean => state.step === "complete"

/** A channel is connected only when the authenticated session exposes its channel ID. */
export const hasFirstRunChannelConnection = (channelId: string | null | undefined): boolean =>
  typeof channelId === "string" && channelId.trim().length > 0

/** Advances to the next step, recording the current one as completed. */
export const advanceFirstRun = (state: FirstRunState, at: string = nowIso()): FirstRunState => {
  if (state.step === "complete") return state
  const next = FIRST_RUN_STEPS[stepIndex(state.step) + 1] ?? "complete"
  const completed = state.completed.includes(state.step) ? state.completed : [...state.completed, state.step]
  return { ...state, step: next, completed, updatedAt: at }
}

/** Jumps to a specific step without claiming the ones in between are done. */
export const goToFirstRunStep = (state: FirstRunState, step: FirstRunStep, at: string = nowIso()): FirstRunState => ({
  ...state,
  step,
  updatedAt: at,
})

export const completeChannelConnection = (state: FirstRunState, at: string = nowIso()): FirstRunState => ({
  ...advanceFirstRun({ ...state, step: "channel" }, at),
  mode: "connected",
  sampleModeChosenAt: null,
})

/** Explicit fallback. The timestamp is the audit trail for "they were told". */
export const chooseSampleMode = (state: FirstRunState, at: string = nowIso()): FirstRunState => ({
  ...state,
  mode: "sample",
  sampleModeChosenAt: at,
  completed: state.completed.includes("channel") ? state.completed : [...state.completed, "channel"],
  step: "complete",
  updatedAt: at,
})

// --- Resume ---------------------------------------------------------------------

const isStep = (value: unknown): value is FirstRunStep =>
  typeof value === "string" && (FIRST_RUN_STEPS as readonly string[]).includes(value)

/** Accepts anything read back from storage or the server without trusting it. */
export const deserializeFirstRunState = (value: unknown): FirstRunState | null => {
  if (!value || typeof value !== "object") return null
  const raw = value as Record<string, unknown>
  if (!isStep(raw.step)) return null
  const completed = Array.isArray(raw.completed) ? raw.completed.filter(isStep) : []
  const mode = raw.mode === "connected" || raw.mode === "sample" ? raw.mode : null
  return {
    version: 1,
    step: raw.step,
    mode,
    completed,
    sampleModeChosenAt: typeof raw.sampleModeChosenAt === "string" ? raw.sampleModeChosenAt : null,
    commentReadConsent: raw.commentReadConsent === true,
    guidedState: deserializeGuidedState(raw.guidedState) || undefined,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : nowIso(),
  }
}

export interface ServerOnboardingHint {
  status?: string | null
  nextStep?: string | null
  context?: Record<string, unknown> | null
}

/**
 * Merges the local draft with the server row, keeping the furthest progress.
 * A server row that says "complete" wins outright: signing in on a new device
 * must not re-run onboarding for an account that already finished it.
 */
export const resumeFirstRunState = (
  local: FirstRunState | null,
  server: ServerOnboardingHint | null,
  at: string = nowIso(),
): FirstRunState => {
  const baseline = local ?? createFirstRunState(at)
  // Existing local consent is authoritative, especially for revocation. Server consent
  // seeds a new device only when there is no local onboarding record yet.
  const serverConsent = local ? undefined : server?.context?.commentReadConsent
  const serverGuided = deserializeGuidedState(server?.context?.guidedState)
  const guidedState = resumeGuided(serverGuided, baseline.guidedState || null) || undefined
  const mergedBaseline = {
    ...(typeof serverConsent === "boolean" ? { ...baseline, commentReadConsent: serverConsent } : baseline),
    guidedState,
  }

  if (server) {
    if (server.status === "complete" || server.status === "skipped") {
      return { ...mergedBaseline, step: "complete", completed: [...FIRST_RUN_STEPS].slice(0, -1), updatedAt: at }
    }
    if (isStep(server.nextStep) && stepIndex(server.nextStep) > stepIndex(baseline.step)) {
      return { ...mergedBaseline, step: server.nextStep, updatedAt: at }
    }
  }

  return mergedBaseline
}

/** What to persist to the server. `complete` and `skipped` are the terminal ones. */
export const serverOnboardingPayload = (state: FirstRunState): {
  status: "in_progress" | "complete" | "skipped"
  nextStep: string | null
  context: Record<string, unknown>
} => ({
  status: state.step === "complete" ? (state.mode === "sample" ? "skipped" : "complete") : "in_progress",
  nextStep: state.step === "complete" ? null : state.step,
  context: {
    mode: state.mode,
    sampleModeChosenAt: state.sampleModeChosenAt,
    completed: state.completed,
    commentReadConsent: state.commentReadConsent === true,
    guidedState: state.guidedState || null,
  },
})

export const firstRunProgress = (state: FirstRunState) => ({
  current: Math.min(stepIndex(state.step) + 1, FIRST_RUN_STEPS.length),
  total: FIRST_RUN_STEPS.length,
  label: state.step === "complete" ? "Done" : STEP_LABELS[state.step],
})

// --- Copy -----------------------------------------------------------------------

export const STEP_LABELS: Record<FirstRunStep, string> = {
  welcome: "Welcome",
  sign_in: "Sign in",
  permissions: "Permissions",
  channel: "Your channel",
  creator_conversation: "Creator conversation",
  complete: "Done",
}

/**
 * Permission explanations. Each says what is asked for, what ViewTube does with
 * it, and what happens if it is declined — the last part is the one that makes
 * the consent meaningful.
 */
export const CHANNEL_PERMISSION_EXPLANATIONS = [
  {
    scope: "youtube_read",
    title: "Read your channel",
    grants: "Channel name, video list, titles, descriptions, and thumbnails.",
    usedFor: "Building your performance dashboard and letting the Brain answer questions about your own videos.",
    ifDeclined: "You can still explore the app with sample data, but nothing will reflect your channel.",
    required: true,
  },
  {
    scope: "youtube_analytics_read",
    title: "Read your analytics",
    grants: "Views, watch time, impressions, and audience figures YouTube already computes.",
    usedFor: "Trend charts, retention comparisons, and the evidence the Brain cites when it answers.",
    ifDeclined: "Views and watch time stay empty until you connect; the app shows that they are missing rather than zero.",
    required: false,
  },
  {
    scope: "youtube_monetary_read",
    title: "Read revenue figures",
    grants: "Estimated revenue and RPM as reported to your channel.",
    usedFor: "The revenue tab only. Nothing is used for advertising or shared with third parties.",
    ifDeclined: "Revenue panels stay hidden. Everything else keeps working.",
    required: false,
  },
  {
    scope: "youtube_upload",
    title: "Upload and edit videos",
    grants: "The ability to upload, update metadata, and set thumbnails on your channel.",
    usedFor: "Publishing from Studio. Nothing uploads unless you press publish.",
    ifDeclined: "Studio stays read-only. Drafts are kept locally.",
    required: false,
  },
] as const

/** Reads only the explicit consent captured by the first-run permissions step. */
export const readFirstRunCommentConsent = (): boolean => {
  try {
    if (typeof localStorage === "undefined") return false
    const parsed = JSON.parse(localStorage.getItem("vt_first_run_draft_v1") || "null")
    return parsed?.commentReadConsent === true
  } catch {
    return false
  }
}
