import { describe, it, expect } from "vitest"
import { createGuidedState, advanceGuided, resumeGuided, recordAnswer, questionsComplete } from "../guidedOnboarding"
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
  it("skips questions evidence already answers",
    const q = selectGuidedQuestions([{ questionId: "primary_niche", confidence: "high" }])
    expect(q.find(x => x.id === "primary_niche")).toBeUndefined()
  })
  it("tracks completion", () => {
    let s = { ...createGuidedState("sample"), questionIds: ["a"] }
    expect(questionsComplete(s)).toBe(false)
    s = recordAnswer(s, { questionId: "a", value: "x", answeredAt: "t" })
    expect(questionsComplete(s)).toBe(true)
  })
  it("rejects claims without evidence", () => {
    const c = { text: "x", evidenceIds: [], confidence: "low" as const, isHypothesis: false }
    const p: any = { creatorType: c, channel: c, contentStyle: c, audience: c, goals: c, recentActivity: [], inferredReasons: [], trajectory: { label: "flat", claim: c } }
    expect(validateProfile(p, new Set()).ok).toBe(false)
  })
})
