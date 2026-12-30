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
  it("skips questions evidence already answers", () => {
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
