import {
  runPostPublicationOutcomePipeline,
  type PostPublicationOutcomePipelineResult,
} from "./postPublicationOutcomePipeline"

/**
 * Scheduler for the post-publication outcome loop (VT-007..VT-011).
 *
 * The pipeline itself is idempotent, but it is not free: every run issues
 * YouTube Analytics reports per published build. This scheduler persists a
 * per-channel cooldown so background syncs, remounts and repeated canonical
 * sync completions cannot re-run it more often than intended. `force: true`
 * bypasses the cooldown for explicit user actions.
 */
export const OUTCOME_PIPELINE_COOLDOWN_MS = 6 * 60 * 60 * 1000

const STORAGE_KEY = "vt_outcome_pipeline_scheduler_v1"

export interface OutcomePipelineSchedulerState {
  channelId: string | null
  lastRunAt: number | null
  lastStatus: PostPublicationOutcomePipelineResult["status"] | null
  lastError: string | null
  running: boolean
}

const EMPTY_STATE: OutcomePipelineSchedulerState = {
  channelId: null,
  lastRunAt: null,
  lastStatus: null,
  lastError: null,
  running: false,
}

const canStore = (): boolean => {
  try {
    return typeof localStorage !== "undefined"
  } catch {
    return false
  }
}

/** In-memory fallback so cooldown semantics survive non-storage runtimes and tests. */
let memoryState: OutcomePipelineSchedulerState | null = null

export const readOutcomePipelineSchedulerState = (): OutcomePipelineSchedulerState => {
  if (!canStore()) return memoryState ? { ...memoryState } : { ...EMPTY_STATE }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY_STATE }
    const parsed = JSON.parse(raw) as Partial<OutcomePipelineSchedulerState>
    return {
      channelId: typeof parsed.channelId === "string" ? parsed.channelId : null,
      lastRunAt: typeof parsed.lastRunAt === "number" ? parsed.lastRunAt : null,
      lastStatus:
        parsed.lastStatus === "complete" || parsed.lastStatus === "partial" || parsed.lastStatus === "idle"
          ? parsed.lastStatus
          : null,
      lastError: typeof parsed.lastError === "string" ? parsed.lastError : null,
      running: parsed.running === true,
    }
  } catch {
    return { ...EMPTY_STATE }
  }
}

const writeState = (state: OutcomePipelineSchedulerState): void => {
  if (!canStore()) {
    memoryState = { ...state }
    return
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Persistence is advisory; the pipeline remains idempotent without it.
  }
}

export const shouldRunOutcomePipeline = (
  state: OutcomePipelineSchedulerState,
  channelId: string | null | undefined,
  now: number = Date.now(),
): boolean =>
  Boolean(channelId) &&
  !state.running &&
  (state.lastRunAt == null || now - state.lastRunAt >= OUTCOME_PIPELINE_COOLDOWN_MS || state.channelId !== channelId)

export type OutcomePipelineRunOutcome =
  | { status: "skipped"; reason: "no-channel-id" | "cooldown-active" | "already-running"; state: OutcomePipelineSchedulerState }
  | { status: "ran"; state: OutcomePipelineSchedulerState; result: PostPublicationOutcomePipelineResult }
  | { status: "failed"; state: OutcomePipelineSchedulerState; error: string }

export const maybeRunPostPublicationOutcomePipeline = async (input: {
  channelId: string | null | undefined
  now?: Date
  force?: boolean
  fetchReport?: Parameters<typeof runPostPublicationOutcomePipeline>[0]["fetchReport"]
}): Promise<OutcomePipelineRunOutcome> => {
  const now = input.now || new Date()
  const state = readOutcomePipelineSchedulerState()
  if (!input.channelId) {
    return { status: "skipped", reason: "no-channel-id", state }
  }
  if (!input.force && !shouldRunOutcomePipeline(state, input.channelId, now.getTime())) {
    return { status: "skipped", reason: state.running ? "already-running" : "cooldown-active", state }
  }
  const runningState: OutcomePipelineSchedulerState = {
    ...state,
    running: true,
    channelId: input.channelId,
    lastError: null,
  }
  writeState(runningState)
  try {
    const result = await runPostPublicationOutcomePipeline({
      channelId: input.channelId,
      now,
      fetchReport: input.fetchReport,
    })
    const finishedState: OutcomePipelineSchedulerState = {
      ...runningState,
      running: false,
      lastRunAt: now.getTime(),
      lastStatus: result.status,
      lastError: null,
    }
    writeState(finishedState)
    return { status: "ran", state: finishedState, result }
  } catch (error) {
    const failedState: OutcomePipelineSchedulerState = {
      ...runningState,
      running: false,
      lastRunAt: now.getTime(),
      lastError: error instanceof Error ? error.message : String(error),
    }
    writeState(failedState)
    return { status: "failed", state: failedState, error: failedState.lastError || "unknown outcome pipeline error" }
  }
}
