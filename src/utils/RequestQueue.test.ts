import { afterEach, describe, expect, it, vi } from "vitest"
import { RequestQueue } from "./RequestQueue"

describe("RequestQueue provider throttling", () => {
 afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
 })

 it("does not automatically retry HTTP 429 quota or rate-limit responses", async () => {
  const queue = new RequestQueue({ concurrency: 1, delayMs: 0, maxRetries: 4 })
  const rateLimited = Object.assign(new Error("RESOURCE_EXHAUSTED: quota exceeded"), { status: 429 })
  const task = vi.fn().mockRejectedValue(rateLimited)

  await expect(queue.add(task)).rejects.toBe(rateLimited)

  expect(task).toHaveBeenCalledTimes(1)
 })

 it("does not retry rate-limit errors when the provider omits an HTTP status", async () => {
  const queue = new RequestQueue({ concurrency: 1, delayMs: 0, maxRetries: 4 })
  const rateLimited = new Error("Rate limit exceeded; retry later")
  const task = vi.fn().mockRejectedValue(rateLimited)

  await expect(queue.add(task)).rejects.toBe(rateLimited)

  expect(task).toHaveBeenCalledTimes(1)
 })

 it("treats provider RESOURCE_EXHAUSTED codes as terminal even without a numeric status", async () => {
  const queue = new RequestQueue({ concurrency: 1, delayMs: 0, maxRetries: 4 })
  const exhausted = Object.assign(new Error("RESOURCE_EXHAUSTED"), { code: "RESOURCE_EXHAUSTED" })
  const task = vi.fn().mockRejectedValue(exhausted)

  await expect(queue.add(task)).rejects.toBe(exhausted)

  expect(task).toHaveBeenCalledTimes(1)
 })


 it("honors explicit zero retries instead of replacing them with defaults", async () => {
  vi.useFakeTimers()
  const queue = new RequestQueue({ concurrency: 1, delayMs: 0, maxRetries: 0 })
  const transient = Object.assign(new Error("Service unavailable"), { status: 503 })
  const task = vi.fn().mockRejectedValue(transient)
  const result = queue.add(task)

  await vi.runAllTimersAsync()
  await expect(result).rejects.toBe(transient)
  expect(task).toHaveBeenCalledTimes(1)
 })

 it("continues to retry transient server failures within the configured bound", async () => {
  vi.useFakeTimers()
  const queue = new RequestQueue({ concurrency: 1, delayMs: 10, maxRetries: 1 })
  const transient = Object.assign(new Error("Service unavailable"), { status: 503 })
  const task = vi.fn()
   .mockRejectedValueOnce(transient)
   .mockResolvedValueOnce("recovered")

  const result = queue.add(task)
  await vi.runAllTimersAsync()

  await expect(result).resolves.toBe("recovered")
  expect(task).toHaveBeenCalledTimes(2)
 })
})
