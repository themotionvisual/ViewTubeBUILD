import { describe, expect, it } from "vitest"
import {
  diffMasterColumnReveal,
  evaluateMasterColumnReveal,
  isRevealableMasterValue,
  summarizeMasterColumnReveal,
} from "./masterTableColumnReveal"

describe("masterTableColumnReveal", () => {
  it("treats identity columns as always visible and metric columns as data driven", () => {
    const entries = evaluateMasterColumnReveal({ rows: [] })
    const title = entries.find((entry) => entry.header === "Video title")
    const stw = entries.find((entry) => entry.header === "Stayed to watch (%)")

    expect(title?.revealed).toBe(true)
    expect(title?.reason).toBe("identity")
    expect(stw?.revealed).toBe(false)
    expect(stw?.reason).toBe("no_data")
  })

  it("reveals Stayed to watch once a Studio CSV row supplies it", () => {
    const before = evaluateMasterColumnReveal({ rows: [{ "Video title": "Short A" }] })
    const after = evaluateMasterColumnReveal({
      rows: [{ "Video title": "Short A", "Stayed to watch (%)": 48.37 }],
    })

    expect(before.find((entry) => entry.header === "Stayed to watch (%)")?.revealed).toBe(false)
    const revealed = after.find((entry) => entry.header === "Stayed to watch (%)")
    expect(revealed?.revealed).toBe(true)
    expect(revealed?.reason).toBe("data")
    expect(revealed?.populatedRows).toBe(1)
    expect(revealed?.sourceCapability).toBe("csv_only")
    expect(revealed?.applicability).toBe("shorts_only")
  })

  it("counts zero as real data and rejects Studio placeholder tokens", () => {
    expect(isRevealableMasterValue(0)).toBe(true)
    expect(isRevealableMasterValue("-")).toBe(false)
    expect(isRevealableMasterValue("N/A")).toBe(false)
    expect(isRevealableMasterValue("  ")).toBe(false)

    const entries = evaluateMasterColumnReveal({
      rows: [{ Impressions: 0 }, { Impressions: "-" }],
    })
    const impressions = entries.find((entry) => entry.header === "Impressions")
    expect(impressions?.revealed).toBe(true)
    expect(impressions?.populatedRows).toBe(1)
  })

  it("reads canonical metric cells when display headers are absent", () => {
    const entries = evaluateMasterColumnReveal({
      rows: [
        {
          __metricCells: {
            stw: { status: "actual", value: 41.2 },
          },
        },
      ],
    })
    expect(entries.find((entry) => entry.header === "Stayed to watch (%)")?.revealed).toBe(true)
  })

  it("reports which columns an import newly revealed", () => {
    const before = evaluateMasterColumnReveal({ rows: [{ "Video title": "A" }] })
    const after = evaluateMasterColumnReveal({
      rows: [
        {
          "Video title": "A",
          "Stayed to watch (%)": 52.1,
          "Impressions click-through rate (%)": 4.2,
        },
      ],
    })
    const delta = diffMasterColumnReveal(before, after)
    expect(delta.newlyRevealed).toContain("Stayed to watch (%)")
    expect(delta.newlyRevealed).toContain("Impressions click-through rate (%)")
    expect(delta.newlyHidden).toEqual([])
  })

  it("summarises priority metric visibility", () => {
    const summary = summarizeMasterColumnReveal(
      evaluateMasterColumnReveal({
        rows: [{ "Video title": "A", Impressions: 1200 }],
      }),
    )
    const impressions = summary.priority.find((entry) => entry.header === "Impressions")
    const stw = summary.priority.find((entry) => entry.header === "Stayed to watch (%)")
    expect(impressions?.revealed).toBe(true)
    expect(impressions?.populatedRows).toBe(1)
    expect(stw?.revealed).toBe(false)
    expect(summary.revealedCount).toBeGreaterThan(0)
    expect(summary.hiddenCount).toBeGreaterThan(0)
  })
})

describe("masterTableColumnReveal with a Studio CSV import", () => {
  it("reveals Stayed to watch, CTR, impressions and AVP from a CSV-only master row set", async () => {
    // The canonical read path reads the analytics cache from localStorage.
    if (typeof globalThis.localStorage === "undefined") {
      const memory = new Map<string, string>()
      Object.defineProperty(globalThis, "localStorage", {
        value: {
          getItem: (key: string) => memory.get(key) ?? null,
          setItem: (key: string, value: string) => void memory.set(key, value),
          removeItem: (key: string) => void memory.delete(key),
          clear: () => memory.clear(),
          key: () => null,
          get length() {
            return memory.size
          },
        },
        configurable: true,
      })
    }
    const { getMasterRows, canonicalRowsToMasterTableRows } = await import("./Selectors")
    const csvFile = {
      id: "studio-shorts",
      name: "Table data.csv",
      tag: "shorts",
      data: [
        {
          "Video ID": "abc123xyz00",
          "Video title": "A Short",
          Views: "12,400",
          Impressions: "98,200",
          "Impressions click-through rate (%)": "4.2%",
          "Stayed to watch (%)": "48.37%",
          "Average percentage viewed (%)": "62.5%",
          "Average view duration": "0:42",
        },
      ],
      detectedCategory: "content_shorts",
      detectionConfidence: "high",
      packageId: "pkg-1",
      packageMemberRole: "table_data",
      exportKind: "table_data",
      analyticsWindow: "lifetime",
    } as unknown as import("../../types").CsvFileWithTag

    const rows = canonicalRowsToMasterTableRows(getMasterRows("lifetime", "csv", [csvFile]))
    expect(rows.length).toBeGreaterThan(0)

    const summary = summarizeMasterColumnReveal(evaluateMasterColumnReveal({ rows }))
    const byHeader = new Map(summary.entries.map((entry) => [entry.header, entry]))

    expect(byHeader.get("Stayed to watch (%)")?.revealed).toBe(true)
    expect(byHeader.get("Stayed to watch (%)")?.populatedRows).toBe(rows.length)
    expect(byHeader.get("Impressions click-through rate (%)")?.revealed).toBe(true)
    expect(byHeader.get("Impressions")?.revealed).toBe(true)
    expect(byHeader.get("Average percentage viewed (%)")?.revealed).toBe(true)

    const stw = rows[0] as Record<string, unknown>
    expect(stw["Stayed to watch (%)"]).toBeCloseTo(48.37, 2)
    expect(stw["Impressions click-through rate (%)"]).toBeCloseTo(4.2, 2)
  })
})
