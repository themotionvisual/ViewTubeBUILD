import { describe, it, expect } from "vitest"
import { buildCreatorOnboardingProfile, computeDeterministicFacts } from "../CreatorOnboardingProfileBuilder"
import { validateProfile } from "../CreatorOnboardingProfile"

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
  it("keeps ten best-performing and ten most recent videos in deterministic facts", () => {
    const videos = Array.from({ length: 24 }, (_, i) => ({ ...mk(i, i, (i + 1) * 100), videoId: "v" + i }))
    const facts = computeDeterministicFacts({ ...base, videos } as any, Date.parse(now))
    expect(facts.topVideos).toHaveLength(10)
    expect(facts.topVideos[0].videoId).toBe("v23")
    expect(facts.recentVideos).toHaveLength(10)
    expect(facts.recentVideos[0].videoId).toBe("v0")
  })
  it("rejects empty evidence claims and high-confidence hypotheses", () => {
    const c = { text: "Observed channel fact", evidenceIds: ["channel:UC1"], confidence: "high" as const, isHypothesis: false }
    const profile: any = { id: "p", channelId: "UC1", createdAt: now, creatorType: c, channel: c, contentStyle: c, audience: c, goals: c, recentActivity: [], inferredReasons: [{ ...c, isHypothesis: true }], trajectory: { label: "flat", claim: c }, userCorrections: [] }
    expect(validateProfile(profile, new Set(["channel:UC1"])).problems).toContain("inferred reason cannot have high confidence")
    profile.audience = { ...c, evidenceIds: [] }
    expect(validateProfile(profile, new Set(["channel:UC1"])).problems.some((problem: string) => problem.startsWith("no evidence"))).toBe(true)
  })
  it("falls back when the model throws", async () => {
    const gateway: any = { generateJsonObject: async () => { throw new Error("no key") } }
    const r = await buildCreatorOnboardingProfile({ ...base, gateway } as any)
    expect(r.source).toBe("fallback")
    expect(r.profile.goals.evidenceIds).toContain("answer:primary_goal")
  })
})
