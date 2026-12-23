import type { CalendarDateKey, CalendarEventProjection } from "./calendarEventContract"

/**
 * Local-calendar date helpers shared by every calendar surface.
 *
 * Calendar dates are date-only `YYYY-MM-DD` keys in the user's local time zone.
 * Date-only ISO strings are parsed as local dates so a time-zone offset can never
 * shift a scheduled publish date to the previous or next day.
 */

const pad = (value: number) => String(value).padStart(2, "0")

const keyFromParts = (year: number, month: number, day: number): CalendarDateKey =>
  `${year}-${pad(month)}-${pad(day)}` as CalendarDateKey

export const calendarDateKeyFromDate = (date: Date): CalendarDateKey =>
  keyFromParts(date.getFullYear(), date.getMonth() + 1, date.getDate())

/** Strict check: `YYYY-MM-DD` that names a real calendar day. */
export const isValidCalendarDateKey = (value: unknown): value is CalendarDateKey => {
  if (typeof value !== "string") return false
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

/**
 * Normalize any stored project/task date into a calendar key.
 * Accepts date-only or timestamped ISO strings, Date objects, epoch numbers and
 * legacy display strings. Impossible dates (e.g. 2026-02-30) return null rather
 * than silently rolling into the next month.
 */
export const toCalendarDateKey = (value?: string | Date | number | null): CalendarDateKey | null => {
  if (value == null || value === "") return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : calendarDateKeyFromDate(value)
  if (typeof value === "number") {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : calendarDateKeyFromDate(date)
  }
  const trimmed = value.trim()
  if (!trimmed) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(trimmed)
  if (match) {
    const candidate = keyFromParts(Number(match[1]), Number(match[2]), Number(match[3]))
    return isValidCalendarDateKey(candidate) ? candidate : null
  }
  const fallback = new Date(trimmed)
  return Number.isNaN(fallback.getTime()) ? null : calendarDateKeyFromDate(fallback)
}

/** Local midnight Date for a valid key; null otherwise. */
export const calendarKeyToDate = (key: string): Date | null => {
  if (!isValidCalendarDateKey(key)) return null
  const [year, month, day] = key.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export const addCalendarDays = (key: CalendarDateKey, amount: number): CalendarDateKey => {
  const date = calendarKeyToDate(key)
  if (!date) return key
  date.setDate(date.getDate() + amount)
  return calendarDateKeyFromDate(date)
}

/** Move by whole months, clamping the day (Jan 31 + 1 month → Feb 28/29). */
export const addCalendarMonths = (key: CalendarDateKey, amount: number): CalendarDateKey => {
  const date = calendarKeyToDate(key)
  if (!date) return key
  const targetMonth = date.getMonth() + amount
  const lastDay = new Date(date.getFullYear(), targetMonth + 1, 0).getDate()
  return calendarDateKeyFromDate(new Date(date.getFullYear(), targetMonth, Math.min(date.getDate(), lastDay)))
}

export const todayCalendarKey = (now: Date = new Date()): CalendarDateKey => calendarDateKeyFromDate(now)

/** 42 keys (6 weeks) covering the month containing `key`, starting on `weekStartsOn` (0 = Sunday). */
export const calendarMonthGrid = (key: CalendarDateKey, weekStartsOn = 0): CalendarDateKey[] => {
  const date = calendarKeyToDate(key) ?? new Date()
  const first = new Date(date.getFullYear(), date.getMonth(), 1)
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset)
  return Array.from({ length: 42 }, (_, index) =>
    calendarDateKeyFromDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)),
  )
}

export const isSameCalendarMonth = (a: CalendarDateKey, b: CalendarDateKey) => a.slice(0, 7) === b.slice(0, 7)

const MAX_RANGE_DAYS = 366

/**
 * Index events by every date they cover. Ranges are expanded inclusively and
 * capped so a malformed range cannot stall rendering.
 */
export const buildCalendarDayIndex = (
  events: readonly CalendarEventProjection[],
): Map<CalendarDateKey, CalendarEventProjection[]> => {
  const index = new Map<CalendarDateKey, CalendarEventProjection[]>()
  const push = (key: CalendarDateKey, event: CalendarEventProjection) => {
    const bucket = index.get(key)
    if (bucket) bucket.push(event)
    else index.set(key, [event])
  }
  for (const event of events) {
    const end = event.endDate && event.endDate > event.startDate ? event.endDate : event.startDate
    let cursor = event.startDate
    for (let step = 0; step < MAX_RANGE_DAYS; step += 1) {
      push(cursor, event)
      if (cursor >= end) break
      cursor = addCalendarDays(cursor, 1)
    }
  }
  return index
}
