import { describe, expect, it } from "vitest"
import {
  addCalendarDays,
  addCalendarMonths,
  buildCalendarDayIndex,
  calendarMonthGrid,
  isValidCalendarDateKey,
  toCalendarDateKey,
} from "./calendarDates"
import type { CalendarEventProjection } from "./calendarEventContract"

const event = (id: string, startDate: string, endDate?: string): CalendarEventProjection => ({
  id,
  source: { owner: "projects", recordType: "project", recordId: id, projectId: id },
  kind: "publish",
  title: id,
  status: "scheduled",
  startDate: startDate as CalendarEventProjection["startDate"],
  endDate: endDate as CalendarEventProjection["endDate"],
})

describe("calendar date keys", () => {
  it("normalizes date-only, timestamped and Date inputs to local keys", () => {
    expect(toCalendarDateKey("2026-11-18")).toBe("2026-11-18")
    expect(toCalendarDateKey("2026-11-18T23:30:00.000Z")).toBe("2026-11-18")
    expect(toCalendarDateKey(new Date(2026, 10, 18, 22))).toBe("2026-11-18")
    expect(toCalendarDateKey(new Date(2026, 0, 5).getTime())).toBe("2026-01-05")
  })

  it("rejects empty, impossible and unparseable dates", () => {
    expect(toCalendarDateKey("")).toBeNull()
    expect(toCalendarDateKey("   ")).toBeNull()
    expect(toCalendarDateKey(null)).toBeNull()
    expect(toCalendarDateKey("2026-02-30")).toBeNull()
    expect(toCalendarDateKey("not a date")).toBeNull()
    expect(toCalendarDateKey(new Date(Number.NaN))).toBeNull()
    expect(isValidCalendarDateKey("2026-02-28")).toBe(true)
    expect(isValidCalendarDateKey("2026-2-28")).toBe(false)
  })

  it("adds days and clamps month arithmetic", () => {
    expect(addCalendarDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(addCalendarDays("2026-03-01", -1)).toBe("2026-02-28")
    expect(addCalendarMonths("2026-01-31", 1)).toBe("2026-02-28")
    expect(addCalendarMonths("2028-01-31", 1)).toBe("2028-02-29")
    expect(addCalendarMonths("2026-11-15", -12)).toBe("2025-11-15")
  })

  it("builds a 6-week Sunday-first month grid", () => {
    const grid = calendarMonthGrid("2026-11-24")
    expect(grid).toHaveLength(42)
    expect(grid[0]).toBe("2026-11-01")
    expect(grid[41]).toBe("2026-12-12")
    const february = calendarMonthGrid("2026-02-10")
    expect(february[0]).toBe("2026-02-01")
    expect(calendarMonthGrid("2026-12-01")[0]).toBe("2026-11-29")
  })

  it("indexes single-day and range events by every covered date", () => {
    const index = buildCalendarDayIndex([event("a", "2026-11-18"), event("b", "2026-11-17", "2026-11-19"), event("c", "2026-11-18")])
    expect(index.get("2026-11-18")?.map(item => item.id)).toEqual(["a", "b", "c"])
    expect(index.get("2026-11-17")?.map(item => item.id)).toEqual(["b"])
    expect(index.get("2026-11-19")?.map(item => item.id)).toEqual(["b"])
    expect(index.has("2026-11-20")).toBe(false)
  })

  it("caps malformed ranges instead of looping indefinitely", () => {
    const index = buildCalendarDayIndex([event("long", "2026-01-01", "2099-01-01")])
    expect(index.size).toBe(366)
  })
})
