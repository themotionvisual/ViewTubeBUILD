// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { VideoDirectorJobsDrawer } from "./VideoDirectorJobsDrawer"
import { toVideoDirectorDrawerJobState } from "../../features/video-director/jobClient"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const remoteJob = (overrides: Record<string, unknown> = {}) => ({
  id: "job-1",
  viewtubeUserId: "user-1",
  projectId: "project-1",
  shotId: null,
  variantId: null,
  idempotencyKey: "idem-key-123456789",
  status: "queued",
  stage: "queued",
  progress: 0,
  progressMessage: null,
  previewAssetUri: null,
  eventLog: [],
  priority: 0,
  request: {},
  providerPlan: {},
  providerId: null,
  modelId: null,
  providerJobId: null,
  outputAssetIds: [],
  estimatedCredits: null,
  actualCredits: null,
  attemptCount: 0,
  maxAttempts: 3,
  cancelRequested: false,
  lockedBy: null,
  lockedAt: null,
  heartbeatAt: null,
  availableAt: new Date().toISOString(),
  lastError: null,
  failureMetadata: {},
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
})

const durableCapabilities = {
  persistence: {
    mode: "postgres",
    durable: true,
    available: true,
    reason: null,
    code: null,
  },
  worker: {
    runsInServerless: false,
    host: "local-or-dedicated-worker",
    available: true,
    reason: "A local or dedicated worker can drain queued Video Director jobs outside Vercel serverless functions.",
  },
  jobs: { list: true, poll: true, cancel: true },
}

const jsonResponse = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  })

const flush = async () => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

const renderDrawer = async (ui: React.ReactElement) => {
  const container = document.createElement("div")
  document.body.appendChild(container)
  const root: Root = createRoot(container)
  await act(async () => { root.render(ui) })
  await flush()
  return {
    container,
    unmount() {
      act(() => { root.unmount() })
      container.remove()
    },
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe("toVideoDirectorDrawerJobState", () => {
  it("maps server statuses onto drawer terminal and active states", () => {
    expect(toVideoDirectorDrawerJobState("queued")).toBe("queued")
    expect(toVideoDirectorDrawerJobState("running")).toBe("running")
    expect(toVideoDirectorDrawerJobState("post-processing")).toBe("running")
    expect(toVideoDirectorDrawerJobState("completed")).toBe("succeeded")
    expect(toVideoDirectorDrawerJobState("failed")).toBe("failed")
    expect(toVideoDirectorDrawerJobState("dead-letter")).toBe("failed")
    expect(toVideoDirectorDrawerJobState("cancelled")).toBe("canceled")
  })
})

describe("VideoDirectorJobsDrawer", () => {
  it("lists jobs, shows truthful durable storage, and cancels an active job", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input)
      if (url.includes("/api/video-director/capabilities")) return jsonResponse(durableCapabilities)
      if (url.includes("/cancel") && init?.method === "POST") {
        return jsonResponse({ job: remoteJob({ status: "cancelled", cancelRequested: true }) })
      }
      if (url.includes("/api/video-director/jobs")) {
        return jsonResponse({ jobs: [remoteJob({ status: "running", stage: "rendering", progress: 0.4 })] })
      }
      return jsonResponse({ error: { code: "NOT_FOUND", message: "missing" } }, 404)
    })

    const view = await renderDrawer(<VideoDirectorJobsDrawer projectId="project-1" surface="studio" />)

    expect(view.container.textContent).toContain("Durable Postgres job storage is available.")
    expect(view.container.textContent).toContain("Running")
    expect(view.container.textContent).toContain("rendering")

    const cancel = Array.from(view.container.querySelectorAll("button")).find((button) => button.textContent === "Cancel")
    expect(cancel).toBeTruthy()
    await act(async () => { cancel?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    await flush()

    expect(fetchMock.mock.calls.some(([url, init]) => String(url).includes("/cancel") && init?.method === "POST")).toBe(true)
    view.unmount()
  })

  it("polls while a job is still active", async () => {
    let listCalls = 0
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes("/capabilities")) return jsonResponse(durableCapabilities)
      listCalls += 1
      return jsonResponse({
        jobs: [remoteJob({ status: listCalls > 1 ? "completed" : "queued", progress: listCalls > 1 ? 1 : 0 })],
      })
    })

    const view = await renderDrawer(
      <VideoDirectorJobsDrawer projectId="project-1" surface="studio" pollIntervalMs={1_000} />,
    )
    expect(view.container.textContent).toContain("Queued")

    await act(async () => {
      vi.advanceTimersByTime(1_000)
    })
    await flush()

    expect(listCalls).toBeGreaterThan(1)
    expect(view.container.textContent).toContain("Succeeded")
    view.unmount()
  })

  it("shows a signed-out state instead of an empty durable queue", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes("/capabilities")) return jsonResponse(durableCapabilities)
      return jsonResponse({ error: { code: "SIGNED_OUT", message: "ViewTube sign-in required." } }, 401)
    })

    const view = await renderDrawer(<VideoDirectorJobsDrawer surface="studio" />)
    expect(view.container.textContent).toContain("Sign in to ViewTube to access durable generation jobs.")
    expect(view.container.textContent).toContain("Durable Postgres job storage is available.")
    view.unmount()
  })

  it("surfaces unavailable durable storage instead of pretending local files are durable", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes("/capabilities")) {
        return jsonResponse({
          persistence: {
            mode: "unavailable",
            durable: false,
            available: false,
            reason: "DATABASE_URL is required for durable Video Director jobs in production and on Vercel. Local JSON files are not durable storage on those hosts.",
            code: "VIDEO_DIRECTOR_DURABLE_STORE_UNAVAILABLE",
          },
          worker: {
            runsInServerless: true,
            host: "external-non-vercel",
            available: false,
            reason: "Video Director jobs are drained by a non-Vercel worker. Serverless functions only enqueue, list, poll, and cancel jobs.",
          },
          jobs: { list: false, poll: false, cancel: false },
        })
      }
      throw new Error("jobs should not be listed when durable storage is unavailable")
    })

    const view = await renderDrawer(<VideoDirectorJobsDrawer surface="studio" />)
    expect(view.container.textContent).toContain("DATABASE_URL is required for durable Video Director jobs")
    expect(view.container.textContent).not.toContain("No generation jobs have been submitted")
    view.unmount()
  })

  it("keeps polling active jobs after a transient refresh error", async () => {
    let listCalls = 0
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes("/capabilities")) return jsonResponse(durableCapabilities)
      listCalls += 1
      if (listCalls === 2) {
        return jsonResponse({ error: { code: "VIDEO_DIRECTOR_ERROR", message: "temporary failure" } }, 500)
      }
      return jsonResponse({
        jobs: [remoteJob({ status: listCalls > 2 ? "completed" : "running", progress: listCalls > 2 ? 1 : 0.2 })],
      })
    })

    const view = await renderDrawer(
      <VideoDirectorJobsDrawer projectId="project-1" surface="studio" pollIntervalMs={1_000} />,
    )
    expect(view.container.textContent).toContain("Running")

    await act(async () => { vi.advanceTimersByTime(1_000) })
    await flush()
    await act(async () => { vi.advanceTimersByTime(1_000) })
    await flush()

    expect(listCalls).toBeGreaterThan(2)
    expect(view.container.textContent).toContain("Succeeded")
    view.unmount()
  })
})
