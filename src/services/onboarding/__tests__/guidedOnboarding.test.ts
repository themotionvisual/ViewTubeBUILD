import { describe, it, expect } from "vitest"
import { createGuidedState, advanceGuided, resumeGuided, recordAnswer, questionsComplete, setGuidedQuestions, deserializeGuidedState } from "../guidedOnboarding"
import { selectGuidedQuestions } from "../../../context/guidedQuestions"
import { validateProfile } from "../../brain/CreatorOnboardingProfile"

describe("guided onboarding", () => {
  it("blocks profile until sync has data", () => {
    let s = createGuidedState("connected"); s = { ...s, step: "questions" }
    expect(advanceGuided(s).step).toBe("questions")
    expect(advanceGuided({ ...s, syncStatus: "partial" }).step).toBe("profile")
  })
  it("never moves backwards on resume", () => {
    const a = { ...createGuidedState("connected"), step: "report" as const }
    expect(resumeGuided(createGuidedState("connected"), a)?.step).toBe("report")
  })
  it("asks 2-6 questions", () => {
    const q = selectGuidedQuestions([])
    expect(q.length).toBeGreaterThanOrEqual(2); expect(q.length).toBeLessThanOrEqual(6)
  })
  it("does not mistake analytics confidence for creator-stated intent", () => {
    const q = selectGuidedQuestions([
      { questionId: "primary_goal", confidence: "high", source: "analytics" },
      { questionId: "ideal_viewer", confidence: "high", source: "model" },
    ])
    expect(q.some(x => x.id === "primary_goal")).toBe(true)
    expect(q.some(x => x.id === "ideal_viewer")).toBe(true)
  })
  it("skips intent questions already confirmed by the creator", () => {
    const q = selectGuidedQuestions([
      { questionId: "primary_goal", confidence: "high", source: "creator" },
      { questionId: "ideal_viewer", confidence: "high", source: "creator" },
      { questionId: "primary_niche", confidence: "high", source: "analytics" },
    ])
    expect(q.some(x => x.id === "primary_goal")).toBe(false)
    expect(q.some(x => x.id === "ideal_viewer")).toBe(false)
    expect(q.some(x => x.id === "primary_niche")).toBe(false)
    expect(q.length).toBeGreaterThanOrEqual(2)
  })
  it("clamps the requested question count to the 2–6 range", () => {
    expect(selectGuidedQuestions([], 1).length).toBe(2)
    expect(selectGuidedQuestions([], 20).length).toBe(6)
  })
  it("skips questions evidence already answers", () => {
    const q = selectGuidedQuestions([{ questionId: "primary_niche", confidence: "high" }])
    expect(q.find(x => x.id === "primary_niche")).toBeUndefined()
  })
  it("restores only selected, well-formed questions and strips invalid report artifacts", () => {
    const restored = deserializeGuidedState({
      ...setGuidedQuestions(createGuidedState("connected", "2026-12-30T10:00:00Z", "UC123"), ["primary_goal", "ideal_viewer"]),
      step: "questions",
      questions: [
        { questionId: "primary_goal", text: "What matters most?", chips: ["Growth"], evidenceIds: [] },
        { questionId: "unknown", text: "Injected question", chips: [], evidenceIds: [] },
      ],
      artifacts: { profile: { injected: true }, gamePlan: { steps: [] } },
    })
    expect(restored?.questions).toHaveLength(1)
    expect(restored?.questions?.[0].questionId).toBe("primary_goal")
    expect(restored?.artifacts).toBeUndefined()
    expect(restored?.channelId).toBe("UC123")
  })

  it("tracks completion", () => {
    let s = setGuidedQuestions(createGuidedState("sample"), ["a", "b"])
    expect(questionsComplete(s)).toBe(false)
    s = recordAnswer(s, { questionId: "a", value: "x", answeredAt: "2026-12-30T10:00:00Z" })
    expect(questionsComplete(s)).toBe(false)
    s = recordAnswer(s, { questionId: "b", value: "y", answeredAt: "2026-12-30T10:01:00Z" })
    expect(questionsComplete(s)).toBe(true)
  })
  it("merges answers and sync coverage when resuming across devices", () => {
    const server = { ...createGuidedState("connected"), step: "questions" as const, questionIds: ["a", "b"], answers: [{ questionId: "a", value: "server answer", answeredAt: "2026-12-30T09:00:00Z" }], syncedCategories: ["channel_metadata"] }
    const local = { ...createGuidedState("connected"), step: "questions" as const, questionIds: ["a", "b"], answers: [{ questionId: "b", value: "local answer", answeredAt: "2026-12-30T09:01:00Z" }], syncedCategories: ["video_metadata"], updatedAt: "2026-12-30T09:01:00Z" }
    const resumed = resumeGuided(server, local)!
    expect(resumed.answers.map(answer => answer.questionId).sort()).toEqual(["a", "b"])
    expect(resumed.syncedCategories.sort()).toEqual(["channel_metadata", "video_metadata"])
  })
  it("rejects answers for questions outside the selected set", () => {
    const state = setGuidedQuestions(createGuidedState("sample"), ["a", "b"])
    expect(() => recordAnswer(state, { questionId: "other", value: "x", answeredAt: "2026-12-30T10:00:00Z" })).toThrow()
  })
  it("rejects claims without evidence", () => {
    const c = { text: "x", evidenceIds: [], confidence: "low" as const, isHypothesis: false }
    const p: any = { creatorType: c, channel: c, contentStyle: c, audience: c, goals: c, recentActivity: [], inferredReasons: [], trajectory: { label: "flat", claim: c } }
    expect(validateProfile(p, new Set()).ok).toBe(false)
  })
})
