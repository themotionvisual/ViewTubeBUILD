import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  createReportingJob,
  deleteReportingJob,
  getReportingReportDownloadUrl,
  isReportingJobsClientError,
  listReportingJobs,
  listReportingReportTypes,
  listReportingReports,
  ReportingJobsClientError,
} from "./reportingJobsClient"

const jsonResponse = (status: number, payload: unknown) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  })

const apiError = (status: number, code: string, message: string) =>
  jsonResponse(status, { error: { code, message } })

describe("reportingJobsClient", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("lists typed report types from the existing reporting types route", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, {
      reportTypes: [
        { id: "channel_basic_a2", name: "Channel basic", systemManaged: false },
        { id: "", name: "ignored" },
      ],
      nextPageToken: "types-2",
    }))
    vi.stubGlobal("fetch", fetchMock)

    await expect(listReportingReportTypes()).resolves.toEqual({
      reportTypes: [{ id: "channel_basic_a2", name: "Channel basic", systemManaged: false }],
      nextPageToken: "types-2",
    })
    expect(fetchMock).toHaveBeenCalledWith("/api/youtube/reporting/types", expect.objectContaining({
      credentials: "include",
    }))
  })

  it("lists typed reporting jobs and treats a missing jobs array as empty", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, {})))

    await expect(listReportingJobs()).resolves.toEqual({ jobs: [], nextPageToken: "" })
  })

  it("creates a reporting job through the existing create route", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, {
      id: "job-1",
      reportTypeId: "channel_basic_a2",
      name: "Daily basics",
      createTime: "2026-12-24T00:00:00Z",
    }))
    vi.stubGlobal("fetch", fetchMock)

    await expect(createReportingJob("channel_basic_a2", "Daily basics")).resolves.toMatchObject({
      id: "job-1",
      reportTypeId: "channel_basic_a2",
      name: "Daily basics",
    })
    expect(fetchMock).toHaveBeenCalledWith("/api/youtube/reporting/jobs", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ reportTypeId: "channel_basic_a2", name: "Daily basics" }),
    }))
  })

  it("returns an empty reports state when a job has no reports yet", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, { reports: [] })))

    await expect(listReportingReports("job-1")).resolves.toEqual({
      jobId: "job-1",
      reports: [],
      state: "empty",
      nextPageToken: "",
    })
  })

  it("returns a pending reports state when reports exist without download URLs", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, {
      reports: [{
        id: "report-pending",
        jobId: "job-1",
        startTime: "2026-12-22T00:00:00Z",
        endTime: "2026-12-23T00:00:00Z",
        createTime: "2026-12-24T00:00:00Z",
      }],
    })))

    const result = await listReportingReports("job-1")
    expect(result.state).toBe("pending")
    expect(result.reports).toEqual([expect.objectContaining({
      id: "report-pending",
      downloadUrl: "",
      downloadable: false,
    })])
  })

  it("returns a ready reports state and a download URL for completed reports", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, {
      reports: [{
        id: "report-ready",
        jobId: "job-1",
        downloadUrl: "https://youtubereporting.googleapis.com/v1/media/report-ready",
      }],
    })))

    const result = await listReportingReports("job-1", { createdAfter: "2026-12-01T00:00:00Z" })
    expect(result.state).toBe("ready")
    expect(result.reports[0]?.downloadable).toBe(true)
    expect(getReportingReportDownloadUrl("job-1", "report-ready")).toBe(
      "/api/youtube/reporting/jobs/job-1/reports/report-ready/download",
    )
  })

  it("deletes a reporting job through the existing delete route", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { success: true }))
    vi.stubGlobal("fetch", fetchMock)

    await expect(deleteReportingJob("job-1")).resolves.toEqual({ jobId: "job-1", deleted: true })
    expect(fetchMock).toHaveBeenCalledWith("/api/youtube/reporting/jobs/job-1", expect.objectContaining({
      method: "DELETE",
    }))
  })

  it("maps 401 reconnect failures into a structured reconnect error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(apiError(401, "RECONNECT_REQUIRED", "Google authorization expired; reconnect required.")))

    await expect(listReportingJobs()).rejects.toSatisfy((error: unknown) => {
      expect(isReportingJobsClientError(error)).toBe(true)
      expect(error).toMatchObject({
        name: "ReportingJobsClientError",
        code: "RECONNECT_REQUIRED",
        status: 401,
        reconnectRequired: true,
      })
      return true
    })
  })

  it("maps 403 scope failures into a structured scope error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(apiError(403, "MISSING_GOOGLE_SCOPE", "Reconnect Google to grant YouTube Analytics access.")))

    await expect(listReportingReportTypes()).rejects.toMatchObject({
      code: "SCOPE_REQUIRED",
      status: 403,
      reconnectRequired: false,
    })
  })

  it("maps 403 content-owner failures into a structured content-owner error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(apiError(
      403,
      "YOUTUBE_REQUEST_FAILED",
      "The caller does not have permission for this content owner.",
    )))

    await expect(listReportingJobs()).rejects.toMatchObject({
      code: "CONTENT_OWNER_REQUIRED",
      status: 403,
    })
  })

  it("rejects empty reportTypeId and jobId before calling fetch", async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)

    await expect(createReportingJob("  ")).rejects.toBeInstanceOf(ReportingJobsClientError)
    await expect(createReportingJob("")).rejects.toMatchObject({ code: "VALIDATION", status: 400 })
    await expect(listReportingReports("")).rejects.toMatchObject({ code: "VALIDATION" })
    expect(() => getReportingReportDownloadUrl("job-1", "")).toThrow(/reportId is required/)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("maps server validation failures into a structured validation error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(apiError(400, "YOUTUBE_REQUEST_FAILED", "reportTypeId is required.")))

    await expect(createReportingJob("channel_basic_a2")).rejects.toMatchObject({
      code: "VALIDATION",
      status: 400,
    })
  })
})
