import { describe, expect, it } from "vitest"
import {
  CHANNEL_PERMISSION_EXPLANATIONS,
  FIRST_RUN_STEPS,
  advanceFirstRun,
  chooseSampleMode,
  completeChannelConnection,
  createFirstRunState,
  deserializeFirstRunState,
  firstRunProgress,
  hasFirstRunChannelConnection,
  isFirstRunComplete,
  resumeFirstRunState,
  serverOnboardingPayload,
} from "../firstRunState"
import { createGuidedState, setGuidedQuestions } from "../guidedOnboarding"

describe("first-run state machine", () => {
  it("starts at welcome with nothing completed", () => {
    const state = createFirstRunState("2026-12-09T00:00:00.000Z")
    expect(state.step).toBe("welcome")
    expect(state.completed).toEqual([])
    expect(state.mode).toBeNull()
    expect(isFirstRunComplete(state)).toBe(false)
  })

  it("advances one step at a time and records what was finished", () => {
    let state = createFirstRunState()
    state = advanceFirstRun(state)
    expect(state.step).toBe("sign_in")
    expect(state.completed).toEqual(["welcome"])
    state = advanceFirstRun(state)
    expect(state.step).toBe("permissions")
    expect(state.completed).toEqual(["welcome", "sign_in"])
  })

  it("reaches complete and stops advancing there", () => {
    let state = createFirstRunState()
    for (let i = 0; i < FIRST_RUN_STEPS.length; i += 1) state = advanceFirstRun(state)
    expect(state.step).toBe("complete")
    expect(isFirstRunComplete(state)).toBe(true)
    expect(advanceFirstRun(state)).toBe(state)
  })

  it("records sample mode explicitly, with the time it was chosen", () => {
    const state = chooseSampleMode(createFirstRunState(), "2026-12-09T10:00:00.000Z")
    expect(state.mode).toBe("sample")
    expect(state.sampleModeChosenAt).toBe("2026-12-09T10:00:00.000Z")
    expect(state.step).toBe("complete")
    expect(state.completed).toContain("channel")
  })

  it("records a real connection as connected and clears any earlier sample choice", () => {
    const sampled = chooseSampleMode(createFirstRunState())
    const connected = completeChannelConnection({ ...sampled, step: "channel" })
    expect(connected.mode).toBe("connected")
    expect(connected.sampleModeChosenAt).toBeNull()
    expect(connected.step).toBe("creator_conversation")
    expect(isFirstRunComplete(connected)).toBe(false)
  })

  it("requires a real channel ID before treating YouTube as connected", () => {
    expect(hasFirstRunChannelConnection(null)).toBe(false)
    expect(hasFirstRunChannelConnection("")).toBe(false)
    expect(hasFirstRunChannelConnection("   ")).toBe(false)
    expect(hasFirstRunChannelConnection("UC123")).toBe(true)
  })

  it("reports progress for the step indicator", () => {
    expect(firstRunProgress(createFirstRunState())).toEqual({ current: 1, total: 6, label: "Welcome" })
    expect(firstRunProgress({ ...createFirstRunState(), step: "creator_conversation" }).label).toBe("Creator conversation")
    expect(firstRunProgress({ ...createFirstRunState(), step: "channel" }).label).toBe("Your channel")
    expect(firstRunProgress({ ...createFirstRunState(), step: "complete" }).label).toBe("Done")
  })
})

describe("resume", () => {
  it("keeps local progress when the server has nothing further", () => {
    const local = { ...createFirstRunState(), step: "permissions" as const }
    expect(resumeFirstRunState(local, { nextStep: "sign_in", status: "in_progress" }).step).toBe("permissions")
  })

  it("takes the server step when it is further along, so a new device resumes", () => {
    const local = createFirstRunState()
    expect(resumeFirstRunState(local, { nextStep: "channel", status: "in_progress" }).step).toBe("channel")
  })

  it("never moves backwards on a stale server row", () => {
    const local = { ...createFirstRunState(), step: "channel" as const }
    expect(resumeFirstRunState(local, { nextStep: "sign_in", status: "in_progress" }).step).toBe("channel")
  })

  it("a completed account does not re-run onboarding on another device", () => {
    const resumed = resumeFirstRunState(null, { status: "complete", nextStep: null })
    expect(resumed.step).toBe("complete")
    expect(isFirstRunComplete(resumed)).toBe(true)
  })

  it("treats a skipped (sample) account as complete too", () => {
    expect(resumeFirstRunState(null, { status: "skipped" }).step).toBe("complete")
  })

  it("persists and resumes the guided creator conversation inside first-run account context", () => {
    const guided = setGuidedQuestions(createGuidedState("connected", "2026-12-30T10:00:00.000Z", "UC123"), ["primary_goal", "ideal_viewer"])
    const local = { ...createFirstRunState(), step: "creator_conversation" as const, mode: "connected" as const, guidedState: guided }
    const payload = serverOnboardingPayload(local)
    expect(payload.status).toBe("in_progress")
    expect(payload.context.guidedState).toMatchObject({ channelId: "UC123", questionIds: ["primary_goal", "ideal_viewer"] })
    const resumed = resumeFirstRunState(null, { status: "in_progress", nextStep: "creator_conversation", context: payload.context })
    expect(resumed.step).toBe("creator_conversation")
    expect(resumed.guidedState?.channelId).toBe("UC123")
    expect(resumed.guidedState?.questionIds).toEqual(["primary_goal", "ideal_viewer"])
  })

  it("preserves explicit audience comment consent through local and server resume", () => {
    const local = { ...createFirstRunState(), commentReadConsent: true }
    expect(deserializeFirstRunState(local)?.commentReadConsent).toBe(true)
    expect(resumeFirstRunState(local, { status: "in_progress", context: { commentReadConsent: false } }).commentReadConsent).toBe(true)
    expect(resumeFirstRunState(null, { status: "in_progress", context: { commentReadConsent: true } }).commentReadConsent).toBe(true)
    expect(serverOnboardingPayload(local).context.commentReadConsent).toBe(true)
  })

  it("ignores junk from storage", () => {
    expect(deserializeFirstRunState(null)).toBeNull()
    expect(deserializeFirstRunState("nope")).toBeNull()
    expect(deserializeFirstRunState({ step: "not_a_step" })).toBeNull()
    expect(deserializeFirstRunState({ step: "permissions", completed: ["welcome", 7], mode: "weird" })).toEqual({
      version: 1,
      step: "permissions",
      completed: ["welcome"],
      mode: null,
      sampleModeChosenAt: null,
      commentReadConsent: false,
      updatedAt: expect.any(String),
    })
  })
})

describe("server payload", () => {
  it("sends in-progress with the next step", () => {
    expect(serverOnboardingPayload({ ...createFirstRunState(), step: "permissions" })).toMatchObject({
      status: "in_progress",
      nextStep: "permissions",
      context: { mode: null },
    })
  })

  it("sends complete for a connected channel", () => {
    const state = completeChannelConnection({ ...createFirstRunState(), step: "channel" })
    expect(serverOnboardingPayload(state)).toMatchObject({ status: "in_progress", nextStep: "creator_conversation" })
    expect(serverOnboardingPayload(advanceFirstRun(state))).toMatchObject({ status: "complete", nextStep: null })
  })

  it("sends skipped for a sample-data creator, so nobody calls it complete", () => {
    const state = chooseSampleMode(createFirstRunState())
    expect(serverOnboardingPayload(state).status).toBe("skipped")
    expect(serverOnboardingPayload(state).context.mode).toBe("sample")
  })
})

describe("permission explanations", () => {
  it("every permission explains what it grants, what it is used for, and the cost of declining", () => {
    expect(CHANNEL_PERMISSION_EXPLANATIONS.length).toBeGreaterThanOrEqual(4)
    for (const permission of CHANNEL_PERMISSION_EXPLANATIONS) {
      expect(permission.grants.length).toBeGreaterThan(10)
      expect(permission.usedFor.length).toBeGreaterThan(10)
      expect(permission.ifDeclined.length).toBeGreaterThan(10)
    }
  })

  it("only channel read is required; revenue and upload are optional", () => {
    const required = CHANNEL_PERMISSION_EXPLANATIONS.filter((permission) => permission.required).map((p) => p.scope)
    expect(required).toEqual(["youtube_read"])
  })
})
