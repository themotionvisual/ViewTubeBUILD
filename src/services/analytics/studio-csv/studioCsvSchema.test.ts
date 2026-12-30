import { describe, expect, it } from "vitest"
import {
  detectStudioCsvShape,
  identifyStudioDimension,
  isStudioCsvCommentRow,
  isStudioCsvRow,
  parseStudioCsvDurationSeconds,
  parseStudioCsvNumber,
} from "./studioCsvSchema"

describe("studioCsvSchema", () => {
  it("parses the numeric encodings YouTube Studio writes", () => {
    expect(parseStudioCsvNumber("1,234")).toBe(1234)
    expect(parseStudioCsvNumber("4.2%")).toBe(4.2)
    expect(parseStudioCsvNumber("0.42%")).toBe(0.42)
    expect(parseStudioCsvNumber("$1,234.56")).toBe(1234.56)
    expect(parseStudioCsvNumber("12.75")).toBe(12.75)
    expect(parseStudioCsvNumber("-")).toBeNull()
    expect(parseStudioCsvNumber("")).toBeNull()
    expect(parseStudioCsvNumber("N/A")).toBeNull()
  })

  it("parses clock-style durations into seconds", () => {
    expect(parseStudioCsvDurationSeconds("0:42")).toBe(42)
    expect(parseStudioCsvDurationSeconds("1:02:03")).toBe(3723)
    expect(parseStudioCsvDurationSeconds(95)).toBe(95)
    expect(parseStudioCsvDurationSeconds("1,234")).toBe(1234)
  })

  it("identifies Studio dimensions but not statistics", () => {
    expect(identifyStudioDimension("Video ID")).toBe("videoId")
    expect(identifyStudioDimension("Video title")).toBe("videoTitle")
    expect(identifyStudioDimension("Traffic source")).toBe("trafficSource")
    expect(identifyStudioDimension("Viewer age")).toBe("ageGroup")
    expect(identifyStudioDimension("Stayed to watch (%)")).toBeNull()
    expect(identifyStudioDimension("Impressions")).toBeNull()
  })

  it("detects the Shorts surface from the stayed-to-watch column", () => {
    const shape = detectStudioCsvShape([
      {
        "Video title": "Short one",
        "Video ID": "abc123XYZ89",
        Views: 1200,
        "Stayed to watch (%)": 61.4,
        Impressions: 9800,
        "Impressions click-through rate (%)": 0.9,
      },
    ])
    expect(shape.shape).toBe("video_table")
    expect(shape.contentSurface).toBe("shorts")
    expect(shape.hasStayedToWatch).toBe(true)
    expect(shape.hasImpressions).toBe(true)
    expect(shape.hasClickThroughRate).toBe(true)
  })

  it("detects the long-form surface from card and end-screen columns", () => {
    const shape = detectStudioCsvShape([
      {
        "Video title": "Long one",
        "Video ID": "def456UVW01",
        Views: 5000,
        "Card clicks": 12,
        "End screen element clicks": 30,
        "Average percentage viewed (%)": 44.1,
      },
    ])
    expect(shape.contentSurface).toBe("long_form")
    expect(shape.hasAveragePercentageViewed).toBe(true)
  })

  it("classifies date, traffic and geography reports", () => {
    expect(detectStudioCsvShape([{ Date: "Dec 1, 2025", Views: 10 }]).shape).toBe("date_series")
    expect(detectStudioCsvShape([{ "Traffic source": "Browse features", Views: 10 }]).shape).toBe("traffic")
    expect(detectStudioCsvShape([{ Geography: "United States", Views: 10 }]).shape).toBe("geography")
  })

  it("rejects Studio comment footers and non-Studio rows", () => {
    expect(isStudioCsvCommentRow({ "# ----------------------------------------": "", "": "" })).toBe(true)
    expect(isStudioCsvCommentRow({ "Video ID": "abc123XYZ89", Views: 1 })).toBe(false)
    expect(isStudioCsvRow({ sessionSource: "google", sessions: 12 })).toBe(false)
  })
})
