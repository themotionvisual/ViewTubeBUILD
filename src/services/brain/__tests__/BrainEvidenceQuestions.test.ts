import { describe, expect, it, vi } from "vitest"
import { AI_BRAIN_INTAKE_QUESTIONS } from "../../aiBrainContext"
import {
 captureBrainEvidenceAnswer,
 MAX_CREATOR_ANSWER_QUESTIONS,
 OWNER_NEXT_STEP_TEXT,
 planBrainEvidenceQuestions,
} from "../BrainEvidenceQuestions"
import type { EvidenceOwner } from "../EvidenceRecord"

const ALL_OWNERS: EvidenceOwner[] = [
 "analytics-canon", "youtube-read", "comments", "transcript", "vault", "project",
 "publishing", "outcomes", "experiment", "research", "creator-confirmed",
]

const readiness = (over: { status: string; missing?: EvidenceOwner[]; degraded?: EvidenceOwner[] }) => ({
 status: over.status,
 missing: over.missing ?? [],
 degraded: over.degraded ?? [],
})

describe("brain evidence questions", () => {
 it("asks one source question for a blocked analytics gap", () => {
  const plan = planBrainEvidenceQuestions({
   channelId: "channel-1",
   readiness: readiness({ status: "blocked", missing: ["analytics-canon"] }),
  })
  expect(plan.questions).toHaveLength(1)
  expect(plan.questions[0].kind).toBe("connect_source")
  expect(plan.questions[0].owner).toBe("analytics-canon")
  expect(plan.questions[0].nextStep).toContain("sync channel analytics")
  expect(plan.questions[0].priority).toBe(1)
 })

 it("does not tell creators to reconnect an already-connected YouTube account or imply comments are loaded by a toggle", () => {
  expect(OWNER_NEXT_STEP_TEXT["youtube-read"]).toContain("refresh the imported channel")
  expect(OWNER_NEXT_STEP_TEXT.comments).toContain("access toggle alone does not load comments")
  expect(OWNER_NEXT_STEP_TEXT.transcript).toContain("acquisition and storage are not yet connected")
  expect(OWNER_NEXT_STEP_TEXT.experiment).toContain("not yet implemented")
 })

 it("expands creator-confirmed into at most three intake questions in declared order", () => {
  const plan = planBrainEvidenceQuestions({
   channelId: "channel-1",
   readiness: readiness({ status: "blocked", missing: ["creator-confirmed"] }),
  })
  expect(plan.questions).toHaveLength(MAX_CREATOR_ANSWER_QUESTIONS)
  expect(plan.questions.map((question) => question.kind)).toEqual(
   Array(MAX_CREATOR_ANSWER_QUESTIONS).fill("creator_answer"),
  )
  expect(plan.questions.map((question) => question.intakeField)).toEqual(
   AI_BRAIN_INTAKE_QUESTIONS.slice(0, MAX_CREATOR_ANSWER_QUESTIONS).map((entry) => entry.id),
  )
 })

 it("skips intake fields the creator already answered", () => {
  const answered = AI_BRAIN_INTAKE_QUESTIONS.slice(0, 2).map((entry) => entry.id)
  const plan = planBrainEvidenceQuestions({
   channelId: "channel-1",
   readiness: readiness({ status: "blocked", missing: ["creator-confirmed"] }),
   answeredIntakeFields: answered,
  })
  expect(plan.questions.map((question) => question.intakeField)).toEqual(
   AI_BRAIN_INTAKE_QUESTIONS.slice(2, 5).map((entry) => entry.id),
  )
 })

 it("ranks blocked owners above degraded owners", () => {
  const plan = planBrainEvidenceQuestions({
   channelId: "channel-1",
   readiness: readiness({
    status: "blocked",
    missing: ["publishing"],
    degraded: ["analytics-canon"],
   }),
  })
  expect(plan.questions.map((question) => question.owner)).toEqual(["publishing", "analytics-canon"])
  expect(plan.questions[0].priority).toBeGreaterThan(plan.questions[1].priority)
 })

 it("invents no question when the packet is ready", () => {
  const plan = planBrainEvidenceQuestions({
   channelId: "channel-1",
   readiness: readiness({ status: "ready", degraded: ["vault"] }),
  })
  expect(plan.questions).toEqual([])
  expect(plan.degradedOwners).toEqual(["vault"])
 })

 it("keeps its next-step table in step with the readiness gap description", async () => {
  const { describeEvidenceGap, registerPromptEvidenceRequirement, resetPromptEvidenceRequirementsForTests } =
   await import("../PromptEvidenceReadiness")
  for (const owner of ALL_OWNERS) {
   resetPromptEvidenceRequirementsForTests()
   registerPromptEvidenceRequirement({ promptId: `probe-${owner}`, requiredOwners: [owner] })
   const gap = describeEvidenceGap({
    promptId: `probe-${owner}`,
    status: "blocked",
    missing: [owner],
    degraded: [],
   })
   expect(gap).toContain(OWNER_NEXT_STEP_TEXT[owner])
  }
 })

 it("rejects an empty answer without writing", () => {
  const result = captureBrainEvidenceAnswer({
   channelId: "channel-1",
   question: {
    id: "q1",
    owner: "creator-confirmed",
    kind: "creator_answer",
    question: "Describe your channel.",
    rationale: "Channel Description",
    nextStep: "complete the channel context questions",
    intakeField: "channelDescription",
    priority: 1,
   },
   answer: "   ",
  })
  expect(result).toEqual({ saved: false, reason: "empty_answer" })
 })

 it("rejects a non creator-answer question", () => {
  const result = captureBrainEvidenceAnswer({
   channelId: "channel-1",
   question: {
    id: "q1",
    owner: "analytics-canon",
    kind: "connect_source",
    question: "Connect the source.",
    rationale: "Missing analytics.",
    nextStep: "sync channel analytics",
    priority: 1,
   },
   answer: "done",
  })
  expect(result).toEqual({ saved: false, reason: "not_a_creator_answer" })
 })

 it("saves a creator answer through the shared context writer", async () => {
  // The context writer persists through localStorage and this suite runs without a DOM, so
  // a minimal in-memory store stands in for it. The assertion is on what the writer
  // receives, which is the contract this module owns.
  const store = new Map<string, string>()
  const fakeStorage = {
   getItem: (key: string) => store.get(key) ?? null,
   setItem: (key: string, value: string) => { store.set(key, String(value)) },
   removeItem: (key: string) => { store.delete(key) },
   clear: () => { store.clear() },
   key: (index: number) => Array.from(store.keys())[index] ?? null,
   get length() { return store.size },
  }
  vi.stubGlobal("localStorage", fakeStorage)
  const writer = await import("../../aiBrainContext")
  const spy = vi.spyOn(writer, "saveAiBrainContext")
  const result = captureBrainEvidenceAnswer({
   channelId: "channel-1",
   question: {
    id: "q1",
    owner: "creator-confirmed",
    kind: "creator_answer",
    question: "Describe your channel.",
    rationale: "Channel Description",
    nextStep: "complete the channel context questions",
    intakeField: "channelDescription",
    priority: 1,
   },
   answer: "  Cinematic history explainers.  ",
  })
  expect(result).toEqual({ saved: true })
  expect(spy).toHaveBeenCalledTimes(1)
  expect(spy.mock.calls[0][0]).toMatchObject({ channelDescription: "Cinematic history explainers." })
  expect(spy.mock.calls[0][1]).toBe("channel-1")
  spy.mockRestore()
  vi.unstubAllGlobals()
 })
})
