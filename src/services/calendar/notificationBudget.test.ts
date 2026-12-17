import { describe, expect, it } from "vitest"
import { evaluateNotificationBudget } from "./notificationBudget"

describe("YouTube publish notification budget", () => {
 it("marks up to the configured limit as eligible", () => {
  const result = evaluateNotificationBudget([
   { id: "a", scheduledAt: "2026-12-14T09:00:00Z", notificationPreference: "enabled" },
   { id: "b", scheduledAt: "2026-12-14T12:00:00Z", notificationPreference: "enabled" },
   { id: "c", scheduledAt: "2026-12-14T15:00:00Z", notificationPreference: "enabled" },
  ])
  expect(result.map((entry) => entry.status)).toEqual(["eligible", "eligible", "eligible"])
 })

 it("flags later publishes over budget without changing their notification preference", () => {
  const result = evaluateNotificationBudget([
   { id: "a", scheduledAt: "2026-12-14T09:00:00Z", notificationPreference: "enabled" },
   { id: "b", scheduledAt: "2026-12-14T10:00:00Z", notificationPreference: "enabled" },
   { id: "c", scheduledAt: "2026-12-14T11:00:00Z", notificationPreference: "enabled" },
   { id: "d", scheduledAt: "2026-12-14T12:00:00Z", notificationPreference: "enabled" },
  ])
  expect(result[3]).toMatchObject({ id: "d", status: "over-budget", notificationPreference: "enabled" })
 })

 it("uses a rolling window across midnight", () => {
  const result = evaluateNotificationBudget([
   { id: "a", scheduledAt: "2026-12-14T23:00:00Z", notificationPreference: "enabled" },
   { id: "b", scheduledAt: "2026-12-15T01:00:00Z", notificationPreference: "enabled" },
   { id: "c", scheduledAt: "2026-12-15T03:00:00Z", notificationPreference: "enabled" },
   { id: "d", scheduledAt: "2026-12-15T04:00:00Z", notificationPreference: "enabled" },
  ])
  expect(result.map((entry) => entry.status)).toEqual(["eligible", "eligible", "eligible", "over-budget"])
 })

 it("expires an earlier publish at the exact 24-hour boundary", () => {
  const result = evaluateNotificationBudget([
   { id: "a", scheduledAt: "2026-12-14T09:00:00Z", notificationPreference: "enabled" },
   { id: "b", scheduledAt: "2026-12-15T09:00:00Z", notificationPreference: "enabled" },
   { id: "c", scheduledAt: "2026-12-15T10:00:00Z", notificationPreference: "enabled" },
   { id: "d", scheduledAt: "2026-12-15T11:00:00Z", notificationPreference: "enabled" },
  ])
  expect(result.map((entry) => entry.status)).toEqual(["eligible", "eligible", "eligible", "eligible"])
 })

 it("does not count intentionally silent or unknown preferences as notification sends", () => {
  const result = evaluateNotificationBudget([
   { id: "a", scheduledAt: "2026-12-14T09:00:00Z", notificationPreference: "enabled" },
   { id: "b", scheduledAt: "2026-12-14T10:00:00Z", notificationPreference: "disabled" },
   { id: "c", scheduledAt: "2026-12-14T11:00:00Z" },
   { id: "d", scheduledAt: "2026-12-14T12:00:00Z", notificationPreference: "enabled" },
  ])
  expect(result.map((entry) => entry.status)).toEqual(["eligible", "intentionally-silent", "unknown", "eligible"])
 })

 it("returns unknown for invalid timestamps and preserves input order", () => {
  const result = evaluateNotificationBudget([
   { id: "invalid", scheduledAt: "not-a-date", notificationPreference: "enabled" },
   { id: "later", scheduledAt: "2026-12-14T12:00:00Z", notificationPreference: "enabled" },
   { id: "earlier", scheduledAt: "2026-12-14T09:00:00Z", notificationPreference: "enabled" },
  ])
  expect(result.map((entry) => entry.id)).toEqual(["invalid", "later", "earlier"])
  expect(result[0].status).toBe("unknown")
  expect(result[1].status).toBe("eligible")
  expect(result[2].status).toBe("eligible")
 })
})
