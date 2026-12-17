import { describe, expect, it } from "vitest"
import { lockWorkingContext, resolveWorkingContext, unlockWorkingContext, type WorkingContext } from "../BrainWorkingContext"

const ctx = (overrides: Partial<WorkingContext> = {}): WorkingContext => ({
 channelId: "channel-1",
 projectId: "project-1",
 videoId: null,
 dateRange: "28d",
 ...overrides,
})

describe("resolveWorkingContext", () => {
 it("follows the live surface when unlocked", () => {
  const result = resolveWorkingContext(ctx({ projectId: "project-2" }), null)
  expect(result.effective.projectId).toBe("project-2")
  expect(result.locked).toBe(false)
  expect(result.drift).toEqual([])
 })

 it("keeps the locked scope and reports drift when the page changes", () => {
  const lock = lockWorkingContext(ctx())
  const result = resolveWorkingContext(ctx({ projectId: "project-2", dateRange: "90d" }), lock)
  expect(result.locked).toBe(true)
  expect(result.effective.projectId).toBe("project-1")
  expect(result.effective.dateRange).toBe("28d")
  expect(result.drift).toEqual(["projectId", "dateRange"])
 })

 it("does not treat an empty live field as drift", () => {
  const lock = lockWorkingContext(ctx())
  expect(resolveWorkingContext(ctx({ projectId: null }), lock).drift).toEqual([])
 })

 it("cannot lock without a channel", () => {
  expect(lockWorkingContext(ctx({ channelId: null })).locked).toBe(false)
 })

 it("follows the page again after unlocking", () => {
  const lock = unlockWorkingContext(lockWorkingContext(ctx()))
  expect(resolveWorkingContext(ctx({ projectId: "project-2" }), lock).effective.projectId).toBe("project-2")
 })
})
