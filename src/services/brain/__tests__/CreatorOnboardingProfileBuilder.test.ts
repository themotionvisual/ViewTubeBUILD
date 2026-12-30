import { describe, it, expect } from "vitest"
import { buildCreatorOnboardingProfile, computeDeterministicFacts } from "../CreatorOnboardingProfileBuilder"

const now = "2026-12-30T12:00:00Z"
const day = 86_400_000
const mk = (i: number, ago: number, views: number, format = "long") => ({
  videoId: `v${i}`, title: `T${i}`, publishedAt: new Date(Date.parse(now) - ago * day).toISOString(), views, format,
})
const base = {
  channelId: "UC1", channelTitle: "Test", findings: [], answers: [{ questionId: "primary_goal", value: "grow subs", answeredAt: now }],
  videos: [mk(1, 3, 1000), mk(2, 10, 200), mk(3, 40, 150), mk(4, 70, 9000, "short")], now: () => now,
}

describe("profile builder", () => {
  it("computes cadence and outliers deterministically", () => {
    const f = computeDeterministicFacts(base as any, Date.parse(now))
    expect(f.uploadsLast30d).toBe(2)
    expect(f.daysSinceLastUpload).toBe(3)
    expect(f.outliers[0].videoId).toBe("v4")
    expect(f.trajectory).toBe("insufficient_data")
  })
  it("falls back when the model throws", async () => {
    const gateway: any = { generateJsonObject: async () => { throw new Error("no key") } }
    const r = await buildCreatorOnboardingProfile({ ...base, gateway } as any)
    expect(r.source).toBe("fallback")
    expect(r.profile.goals.evidenceIds).toContain("answer:primary_goal")
  })
})
