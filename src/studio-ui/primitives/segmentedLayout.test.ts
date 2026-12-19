import { describe, expect, it } from "vitest"
import { packSegmentRows } from "./segmentedLayout"

const rowLoads = (rows: number[][], widths: number[]) =>
  rows.map(row => row.reduce((sum, index) => sum + widths[index], 0))

describe("packSegmentRows", () => {
  it("uses the minimum possible number of rows and keeps every option", () => {
    const widths = [92, 84, 76, 64, 56]
    const rows = packSegmentRows(widths, 220, 3)

    expect(rows).toHaveLength(2)
    expect(rows.flat().sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4])
    expect(rowLoads(rows, widths).every(load => load - 3 <= 220)).toBe(true)
  })

  it("does not strand a short option when it can share a row with other options", () => {
    const widths = [48, 54, 66, 82, 94]
    const rows = packSegmentRows(widths, 170, 3)

    expect(rows).toHaveLength(2)
    expect(rows.every(row => row.length >= 2)).toBe(true)
    expect(rowLoads(rows, widths).every(load => load - 3 <= 170)).toBe(true)
  })

  it("packs options in a way that balances row fill instead of stopping at first-fit", () => {
    const widths = [105, 96, 82, 72, 68, 58]
    const rows = packSegmentRows(widths, 220, 3)
    const loads = rowLoads(rows, widths).map(load => load - 3)

    expect(rows).toHaveLength(2)
    expect(Math.max(...loads) - Math.min(...loads)).toBeLessThanOrEqual(30)
  })

  it("retains source order within each row and accounts for shared dividers once", () => {
    const widths = [70, 90, 60, 80]
    const rows = packSegmentRows(widths, 180, 3)

    expect(rows.every(row => row.every((value, index) => index === 0 || row[index - 1] < value))).toBe(true)
    expect(rows.flat().sort((a, b) => a - b)).toEqual([0, 1, 2, 3])
  })

  it("puts each option on its own row only when no other option can fit", () => {
    const widths = [120, 118, 116, 114]
    const rows = packSegmentRows(widths, 100, 3)

    expect(rows).toEqual([[0], [1], [2], [3]])
  })
})
