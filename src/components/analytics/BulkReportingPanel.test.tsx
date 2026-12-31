// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ReportingJobsClientError } from "../../services/youtube/reportingJobsClient"
import {
  BulkReportingPanel,
  describeReportingPanelError,
  isReportingJobsAllowedForAccount,
  resolveBulkReportingAccountContext,
} from "./BulkReportingPanel"

const listReportingReportTypes = vi.fn()
const listReportingJobs = vi.fn()
const createReportingJob = vi.fn()
const listReportingReports = vi.fn()
const deleteReportingJob = vi.fn()
const getReportingReportDownloadUrl = vi.fn()
const fetchReportingCsvText = vi.fn()
const ingestDownloadedReportingCsv = vi.fn()

vi.mock("../../services/youtube/reportingJobsClient", async () => {
  const actual = await vi.importActual<typeof import("../../services/youtube/reportingJobsClient")>(
    "../../services/youtube/reportingJobsClient",
  )
  return {
    ...actual,
    listReportingReportTypes: (...args: unknown[]) => listReportingReportTypes(...args),
    listReportingJobs: (...args: unknown[]) => listReportingJobs(...args),
    createReportingJob: (...args: unknown[]) => createReportingJob(...args),
    listReportingReports: (...args: unknown[]) => listReportingReports(...args),
    deleteReportingJob: (...args: unknown[]) => deleteReportingJob(...args),
    getReportingReportDownloadUrl: (...args: unknown[]) => getReportingReportDownloadUrl(...args),
  }
})

vi.mock("../../services/analytics/reportingCsvIngest", () => ({
  fetchReportingCsvText: (...args: unknown[]) => fetchReportingCsvText(...args),
  ingestDownloadedReportingCsv: (...args: unknown[]) => ingestDownloadedReportingCsv(...args),
}))

const waitFor = async (assertion: () => void, timeoutMs = 1000) => {
  const started = Date.now()
  let lastError: unknown
  while (Date.now() - started < timeoutMs) {
    try {
      assertion()
      return
    } catch (error) {
      lastError = error
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20))
      })
    }
  }
  throw lastError
}

describe("BulkReportingPanel helpers", () => {
  it("allows reporting jobs only for content-owner accounts", () => {
    expect(isReportingJobsAllowedForAccount("content_owner")).toBe(true)
    expect(isReportingJobsAllowedForAccount("creator")).toBe(false)
    expect(isReportingJobsAllowedForAccount("unknown")).toBe(false)
  })

  it("resolves account context from content-owner snapshot fields", () => {
    expect(resolveBulkReportingAccountContext({ activeContentOwnerId: "owner-1" })).toBe("content_owner")
    expect(resolveBulkReportingAccountContext({ contentOwners: [{ id: "owner-1" }] })).toBe("content_owner")
    expect(resolveBulkReportingAccountContext({ channelId: "channel-1" })).toBe("creator")
    expect(resolveBulkReportingAccountContext({})).toBe("unknown")
  })

  it("maps reconnect, scope, and owner errors without treating them as a retry loop", () => {
    expect(describeReportingPanelError(new ReportingJobsClientError("Reconnect Google", {
      code: "RECONNECT_REQUIRED",
      status: 401,
      reconnectRequired: true,
    })).status).toBe("reconnect")
    expect(describeReportingPanelError(new ReportingJobsClientError("Missing scope", {
      code: "SCOPE_REQUIRED",
      status: 403,
    })).status).toBe("scope")
    expect(describeReportingPanelError(new ReportingJobsClientError("Need owner", {
      code: "CONTENT_OWNER_REQUIRED",
      status: 403,
    })).status).toBe("owner")
  })
})

describe("BulkReportingPanel", () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
    listReportingReportTypes.mockReset()
    listReportingJobs.mockReset()
    createReportingJob.mockReset()
    listReportingReports.mockReset()
    deleteReportingJob.mockReset()
    getReportingReportDownloadUrl.mockReset()
    getReportingReportDownloadUrl.mockReturnValue("/api/youtube/reporting/jobs/job-1/reports/report-ready/download")
    fetchReportingCsvText.mockReset()
    ingestDownloadedReportingCsv.mockReset()
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  })

  it("shows a blocked explanation for creator accounts and never lists jobs", async () => {
    await act(async () => {
      root.render(<BulkReportingPanel accountContext="creator" />)
    })

    expect(container.querySelector("[data-bulk-reporting-panel]")?.getAttribute("data-state")).toBe("blocked")
    expect(container.textContent).toContain("content-owner accounts")
    expect(listReportingJobs).not.toHaveBeenCalled()
    expect(listReportingReportTypes).not.toHaveBeenCalled()
    expect(container.textContent).not.toContain("Ingest analytics")
    expect(ingestDownloadedReportingCsv).not.toHaveBeenCalled()
  })

  it("loads jobs for content owners and shows empty, pending, and ready report states", async () => {
    listReportingReportTypes.mockResolvedValue({
      reportTypes: [{ id: "channel_basic_a2", name: "Channel basic", systemManaged: false }],
      nextPageToken: "",
    })
    listReportingJobs.mockResolvedValue({
      jobs: [{
        id: "job-1",
        reportTypeId: "channel_basic_a2",
        name: "Daily basics",
        createTime: "2026-12-24T00:00:00Z",
        expireTime: "",
        systemManaged: false,
      }],
      nextPageToken: "",
    })
    listReportingReports
      .mockResolvedValueOnce({ jobId: "job-1", reports: [], state: "empty", nextPageToken: "" })
      .mockResolvedValueOnce({
        jobId: "job-1",
        reports: [{
          id: "report-pending",
          jobId: "job-1",
          startTime: "",
          endTime: "",
          createTime: "",
          jobExpireTime: "",
          downloadUrl: "",
          downloadable: false,
        }],
        state: "pending",
        nextPageToken: "",
      })
      .mockResolvedValueOnce({
        jobId: "job-1",
        reports: [{
          id: "report-ready",
          jobId: "job-1",
          startTime: "2026-12-22T00:00:00Z",
          endTime: "2026-12-23T00:00:00Z",
          createTime: "2026-12-24T00:00:00Z",
          jobExpireTime: "",
          downloadUrl: "https://example.test/report",
          downloadable: true,
        }],
        state: "ready",
        nextPageToken: "",
      })

    await act(async () => {
      root.render(<BulkReportingPanel accountContext="content_owner" />)
    })

    await waitFor(() => {
      expect(container.querySelector("[data-bulk-reporting-reports]")?.getAttribute("data-bulk-reporting-reports")).toBe("empty")
    })
    expect(container.textContent).toContain("No reports yet")

    const refreshReports = Array.from(container.querySelectorAll("button")).find((button) => button.textContent?.includes("Refresh reports"))
    await act(async () => {
      refreshReports?.click()
    })
    await waitFor(() => {
      expect(container.querySelector("[data-bulk-reporting-reports]")?.getAttribute("data-bulk-reporting-reports")).toBe("pending")
    })
    expect(container.textContent).toContain("still generating")
    expect(container.textContent).not.toContain("Ingest analytics")

    await act(async () => {
      refreshReports?.click()
    })
    await waitFor(() => {
      expect(container.querySelector("[data-bulk-reporting-reports]")?.getAttribute("data-bulk-reporting-reports")).toBe("ready")
    })
    expect(container.textContent).toContain("Download CSV")
    expect(container.textContent).toContain("Ingest analytics")
  })

  it("creates a reporting job after the owner chooses a report type", async () => {
    listReportingReportTypes.mockResolvedValue({
      reportTypes: [{ id: "channel_basic_a2", name: "Channel basic", systemManaged: false }],
      nextPageToken: "",
    })
    listReportingJobs.mockResolvedValue({ jobs: [], nextPageToken: "" })
    createReportingJob.mockResolvedValue({
      id: "job-2",
      reportTypeId: "channel_basic_a2",
      name: "channel_basic_a2",
      createTime: "2026-12-24T00:00:00Z",
      expireTime: "",
      systemManaged: false,
    })
    listReportingReports.mockResolvedValue({ jobId: "job-2", reports: [], state: "empty", nextPageToken: "" })

    await act(async () => {
      root.render(<BulkReportingPanel accountContext="content_owner" />)
    })
    await waitFor(() => {
      expect(container.textContent).toContain("Create job")
    })

    const createButton = Array.from(container.querySelectorAll("button")).find((button) => button.textContent?.includes("Create job"))
    await act(async () => {
      createButton?.click()
    })
    await waitFor(() => {
      expect(createReportingJob).toHaveBeenCalledWith("channel_basic_a2", "")
      expect(container.textContent).toContain("job-2")
    })
  })

  it("shows reconnect recovery on 401 without retrying automatically", async () => {
    const onReconnect = vi.fn()
    listReportingReportTypes.mockRejectedValue(new ReportingJobsClientError("Google authorization expired; reconnect required.", {
      code: "RECONNECT_REQUIRED",
      status: 401,
      reconnectRequired: true,
    }))
    listReportingJobs.mockRejectedValue(new ReportingJobsClientError("Google authorization expired; reconnect required.", {
      code: "RECONNECT_REQUIRED",
      status: 401,
      reconnectRequired: true,
    }))

    await act(async () => {
      root.render(<BulkReportingPanel accountContext="content_owner" onReconnect={onReconnect} />)
    })
    await waitFor(() => {
      expect(container.querySelector("[data-bulk-reporting-reconnect]")).toBeTruthy()
    })
    expect(listReportingJobs).toHaveBeenCalledTimes(1)

    const reconnect = Array.from(container.querySelectorAll("button")).find((button) => button.textContent?.includes("Reconnect Google"))
    await act(async () => {
      reconnect?.click()
    })
    expect(onReconnect).toHaveBeenCalledTimes(1)
    expect(listReportingJobs).toHaveBeenCalledTimes(1)
  })

  it("shows a scope message on 403 without retrying automatically", async () => {
    listReportingReportTypes.mockRejectedValue(new ReportingJobsClientError("Reconnect Google to grant YouTube Analytics access.", {
      code: "SCOPE_REQUIRED",
      status: 403,
    }))
    listReportingJobs.mockRejectedValue(new ReportingJobsClientError("Reconnect Google to grant YouTube Analytics access.", {
      code: "SCOPE_REQUIRED",
      status: 403,
    }))

    await act(async () => {
      root.render(<BulkReportingPanel accountContext="content_owner" />)
    })
    await waitFor(() => {
      expect(container.querySelector("[data-bulk-reporting-scope]")).toBeTruthy()
    })
    expect(container.textContent).toContain("YouTube Analytics access")
    expect(listReportingJobs).toHaveBeenCalledTimes(1)
  })

  it("downloads a ready CSV through the reporting download route", async () => {
    listReportingReportTypes.mockResolvedValue({
      reportTypes: [{ id: "channel_basic_a2", name: "Channel basic", systemManaged: false }],
      nextPageToken: "",
    })
    listReportingJobs.mockResolvedValue({
      jobs: [{
        id: "job-1",
        reportTypeId: "channel_basic_a2",
        name: "Daily basics",
        createTime: "",
        expireTime: "",
        systemManaged: false,
      }],
      nextPageToken: "",
    })
    listReportingReports.mockResolvedValue({
      jobId: "job-1",
      reports: [{
        id: "report-ready",
        jobId: "job-1",
        startTime: "",
        endTime: "",
        createTime: "",
        jobExpireTime: "",
        downloadUrl: "https://example.test/report",
        downloadable: true,
      }],
      state: "ready",
      nextPageToken: "",
    })
    const fetchMock = vi.fn().mockResolvedValue(new Response("a,b\n1,2", { status: 200 }))
    vi.stubGlobal("fetch", fetchMock)
    const createObjectURL = vi.fn(() => "blob:report")
    const revokeObjectURL = vi.fn()
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL })
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL })

    await act(async () => {
      root.render(<BulkReportingPanel accountContext="content_owner" />)
    })
    await waitFor(() => {
      expect(container.textContent).toContain("Download CSV")
    })
    const download = Array.from(container.querySelectorAll("button")).find((button) => button.textContent?.includes("Download CSV"))
    await act(async () => {
      download?.click()
    })
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/youtube/reporting/jobs/job-1/reports/report-ready/download",
        expect.objectContaining({ credentials: "include" }),
      )
    })
  })

  it("ingests a ready report through canonical analytics and skips pending files", async () => {
    listReportingReportTypes.mockResolvedValue({
      reportTypes: [{ id: "channel_basic_a2", name: "Channel basic", systemManaged: false }],
      nextPageToken: "",
    })
    listReportingJobs.mockResolvedValue({
      jobs: [{
        id: "job-1",
        reportTypeId: "channel_basic_a2",
        name: "Daily basics",
        createTime: "",
        expireTime: "",
        systemManaged: false,
      }],
      nextPageToken: "",
    })
    listReportingReports.mockResolvedValue({
      jobId: "job-1",
      reports: [{
        id: "report-ready",
        jobId: "job-1",
        startTime: "2026-12-22T00:00:00Z",
        endTime: "2026-12-23T00:00:00Z",
        createTime: "2026-12-24T00:00:00Z",
        jobExpireTime: "",
        downloadUrl: "https://example.test/report",
        downloadable: true,
      }],
      state: "ready",
      nextPageToken: "",
    })
    fetchReportingCsvText.mockResolvedValue("date,views\n2026-12-22,12\n")
    ingestDownloadedReportingCsv.mockResolvedValue({ ok: true, status: 200, partial: true })

    await act(async () => {
      root.render(<BulkReportingPanel accountContext="content_owner" channelId="channel-1" />)
    })
    await waitFor(() => {
      expect(container.textContent).toContain("Ingest analytics")
    })
    const ingest = Array.from(container.querySelectorAll("button")).find((button) => button.textContent?.includes("Ingest analytics"))
    await act(async () => {
      ingest?.click()
    })
    await waitFor(() => {
      expect(ingestDownloadedReportingCsv).toHaveBeenCalledWith(expect.objectContaining({
        csvText: "date,views\n2026-12-22,12\n",
        channelId: "channel-1",
        jobId: "job-1",
        reportId: "report-ready",
      }))
    })
    expect(container.textContent).toContain("canonical analytics")
  })
})
