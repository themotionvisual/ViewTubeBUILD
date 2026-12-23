import { beforeEach, describe, expect, it, vi } from "vitest"

const run = vi.hoisted(() => vi.fn())

vi.mock("./postPublicationOutcomePipeline", () => ({
  runPostPublicationOutcomePipeline: run,
}))

import {
  maybeRunPostPublicationOutcomePipeline,
  readOutcomePipelineSchedulerState,
  shouldRunOutcomePipeline,
} from "./outcomePipelineScheduler"

const RESULT = {
  channelId: "channel-1",
  status: "complete" as const,
  publishedBuildsChecked: 1,
  checkpointsRecorded: 1,
  recommendationEvaluations: 0,
  metadataComparisonsRecorded: 0,
  metadataComparisonsReady: 0,
  skipped: 0,
  failures: [],
  completedAt: new Date().toISOString(),
}

describe("outcome pipeline scheduler", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    run.mockReset()
  })

  it("skips when there is no channel id", async () => {
    const outcome = await maybeRunPostPublicationOutcomePipeline({ channelId: null })
    expect(outcome.status).toBe("skipped")
    if (outcome.status !== "skipped") throw new Error("Expected scheduler to skip without a channel id")
    expect(outcome.reason).toBe("no-channel-id")
    expect(run).not.toHaveBeenCalled()
  })

  it("runs, records the run, then enforces the cooldown", async () => {
    run.mockResolvedValue(RESULT)
    const first = await maybeRunPostPublicationOutcomePipeline({ channelId: "channel-1", now: new Date("2026-12-17T00:00:00.000Z") })
    expect(first.status).toBe("ran")
    expect(run).toHaveBeenCalledTimes(1)
    expect(readOutcomePipelineSchedulerState().lastStatus).toBe("complete")

    const second = await maybeRunPostPublicationOutcomePipeline({ channelId: "channel-1", now: new Date("2026-12-17T01:00:00.000Z") })
    expect(second.status).toBe("skipped")
    if (second.status !== "skipped") throw new Error("Expected scheduler cooldown to skip the second run")
    expect(second.reason).toBe("cooldown-active")
    expect(run).toHaveBeenCalledTimes(1)

    const forced = await maybeRunPostPublicationOutcomePipeline({ channelId: "channel-1", force: true, now: new Date("2026-12-17T01:00:00.000Z") })
    expect(forced.status).toBe("ran")
    expect(run).toHaveBeenCalledTimes(2)
  })

  it("runs again for a different channel even inside the cooldown", async () => {
    run.mockResolvedValue(RESULT)
    await maybeRunPostPublicationOutcomePipeline({ channelId: "channel-1", now: new Date("2026-12-17T00:00:00.000Z") })
    const other = await maybeRunPostPublicationOutcomePipeline({ channelId: "channel-2", now: new Date("2026-12-17T00:00:01.000Z") })
    expect(other.status).toBe("ran")
  })

  it("records failures and keeps the scheduler usable", async () => {
    run.mockRejectedValue(new Error("analytics down"))
    const failed = await maybeRunPostPublicationOutcomePipeline({ channelId: "channel-1", now: new Date("2026-12-17T00:00:00.000Z") })
    expect(failed.status).toBe("failed")
    expect(readOutcomePipelineSchedulerState().lastError).toBe("analytics down")
    expect(shouldRunOutcomePipeline(readOutcomePipelineSchedulerState(), "channel-1", Date.parse("2026-12-17T07:00:00.000Z"))).toBe(true)
  })
})
