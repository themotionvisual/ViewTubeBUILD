import { afterEach, describe, expect, it, vi } from "vitest"
import {
  buildReportingCsvIngestPayload,
  ingestCanonicalAnalytics,
  normalizeReportingDate,
  parseReportingCsvToCanonicalRows,
} from "./reportingCsvIngest"

describe("reporting CSV ingest", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("normalizes YouTube reporting dates and aggregates metrics by day", () => {
    expect(normalizeReportingDate("20261222")).toBe("2026-12-22")
    const rows = parseReportingCsvToCanonicalRows([
      "date,video_id,views,watch_time_minutes,likes,comments,shares,subscribers_gained,subscribers_lost",
      "20261222,video-a,10,4,1,2,0,1,0",
      "20261222,video-b,5,3,1,0,1,0,1",
      "2026-12-23,video-a,7,2,0,1,0,0,0",
    ].join("\n"))

    expect(rows).toEqual([
      {
        date: "2026-12-22",
        views: 15,
        watchTimeMinutes: 7,
        likes: 2,
        comments: 2,
        shares: 1,
        subscribersGained: 1,
        subscribersLost: 1,
        videoId: "video-a",
      },
      {
        date: "2026-12-23",
        views: 7,
        watchTimeMinutes: 2,
        likes: 0,
        comments: 1,
        shares: 0,
        subscribersGained: 0,
        subscribersLost: 0,
        videoId: "video-a",
      },
    ])
  })

  it("builds a csv_import payload for the existing canonical ingest path", () => {
    const payload = buildReportingCsvIngestPayload({
      csvText: "date,views\n2026-12-22,12\n",
      channelId: "channel-1",
      jobId: "job-1",
      reportId: "report-1",
      fetchedAt: "2026-12-27T00:00:00.000Z",
      startTime: "2026-12-22T00:00:00Z",
      endTime: "2026-12-22T00:00:00Z",
    })
    expect(payload.source).toBe("csv_import")
    expect(payload.window).toBe("youtube_reporting:job-1:report-1")
    expect(payload.importer).toBe("youtube-reporting-csv")
    expect(payload.rows).toEqual([{ date: "2026-12-22", views: 12 }])
  })

  it("rejects a CSV with no dated analytics rows instead of inventing zeros", () => {
    expect(() => buildReportingCsvIngestPayload({
      csvText: "country,views\nUS,12\n",
      channelId: "channel-1",
      jobId: "job-1",
      reportId: "report-1",
    })).toThrow("dated analytics rows")
  })

  it("posts to the existing canonical analytics ingest route", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      ok: true,
      id: "channel-1:youtube_reporting:job-1:report-1:csv_import:2026-12-27T00:00:00.000Z",
      missingMetrics: ["revenue"],
      partial: true,
    }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    const result = await ingestCanonicalAnalytics({
      channelId: "channel-1",
      window: "youtube_reporting:job-1:report-1",
      source: "csv_import",
      fetchedAt: "2026-12-27T00:00:00.000Z",
      importer: "youtube-reporting-csv",
      note: "test",
      rows: [{ date: "2026-12-22", views: 12 }],
    })

    expect(result.ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/account/analytics/ingest",
      expect.objectContaining({ method: "POST", credentials: "include" }),
    )
  })
})
