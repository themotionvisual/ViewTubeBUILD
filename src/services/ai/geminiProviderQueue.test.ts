import { describe, expect, it } from "vitest"
import { RequestQueue } from "../../utils/RequestQueue"
import { runGeminiProviderRequest } from "./geminiProviderQueue"

describe("central Gemini provider request queue", () => {
  it("serializes provider calls through the shared queue", async () => {
    const queue = new RequestQueue({ concurrency: 1, delayMs: 0, maxRetries: 0 })
    let active = 0
    let maximumActive = 0

    const run = () => runGeminiProviderRequest(async () => {
      active += 1
      maximumActive = Math.max(maximumActive, active)
      await Promise.resolve()
      active -= 1
      return "ok"
    }, queue)

    await expect(Promise.all([run(), run(), run()])).resolves.toEqual(["ok", "ok", "ok"])
    expect(maximumActive).toBe(1)
  })

  it("propagates provider failures without silently converting them to success", async () => {
    const queue = new RequestQueue({ concurrency: 1, delayMs: 0, maxRetries: 0 })
    const failure = new Error("provider rejected request")

    await expect(runGeminiProviderRequest(async () => {
      throw failure
    }, queue)).rejects.toBe(failure)
  })
})
