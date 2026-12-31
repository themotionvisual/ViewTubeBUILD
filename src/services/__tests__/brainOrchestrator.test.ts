import "fake-indexeddb/auto"
import { describe, expect, it, vi } from "vitest"
import { fallbackContext } from "../../context/GlobalDataContextTypes"
import { getVtSyncSnapshot } from "../../features/vt-sync-local"
import { buildAIBrainContextSnapshot } from "../aiBrainCommandInterface"
import { buildCreatorGrowthContext, resumeAIBrainThread } from "../aiBrainConversationStore"
import { listAIBrainLearningEntries } from "../aiBrainSelfImprovement"
import { resetBrainTraceSink, setBrainTraceSink, type BrainTrace } from "../brain/BrainTrace"
import type { StructuredBrainModelOutput } from "../gemini"
import {
 BRAIN_MODEL_TIMEOUT_MS,
 BRAIN_REPAIR_TIMEOUT_MS,
 fromStructuredOutput,
 runBrainTurn,
 validateBrainResponse,
} from "../brain/BrainOrchestrator"

const makeSnapshot = () => buildAIBrainContextSnapshot({
 brain: fallbackContext.brain,
 authState: { ...fallbackContext.authState, channelName: "History Workshop" },
 channelConnection: { ...fallbackContext.channelConnection, isConnected: true },
 brainMemory: fallbackContext.getBrainMemory(),
 vtSyncSnapshot: getVtSyncSnapshot({
  source: "vt-sync",
  snapshotId: "orchestrator-snapshot",
  channelName: "History Workshop",
  videos: [
   { id: "best", title: "Alder's Cavalry Explained", tags: ["alder", "military", "history"], metrics: { views: 120000 } },
   { id: "recent", title: "How Alderian Artillery Worked", tags: ["alderian", "history"], metrics: { views: 42000 } },
  ],
 }),
 now: new Date("2026-07-22T12:00:00.000Z"),
})

const nicheProfile = {
 id: "niche-test",
 channelId: "orchestrator-channel",
 canonicalNiche: "Alderian military history",
 evidenceFingerprint: "orchestrator-snapshot",
 createdAt: "2026-07-22T12:00:00.000Z",
 updatedAt: "2026-07-22T12:00:00.000Z",
 evergreenExpiresAt: "2026-08-22T12:00:00.000Z",
 summary: "Alderian military history covers campaigns, tactics, armies, and political consequences.",
 terminology: ["Alderian Wars"],
 majorSubtopics: ["Cavalry", "Artillery"],
 adjacentTopics: [],
 audienceQuestions: [],
 sources: [],
 status: "ready" as const,
}

describe("BrainOrchestrator", () => {
 it("links validated producer evidence to numeric answer claims", () => {
  const snapshot = makeSnapshot()
  const producerRecord = {
   id: "producer:metadata-change:video-1",
   value: { views: 42 },
  } as any
  const response = fromStructuredOutput({
   headline: "A measured result",
   keyInsight: "The sample reached 42 views.",
   body: "The sample reached 42 views.",
   mode: "analytics_diagnosis",
   modules: [],
   actions: [],
   claimEvidence: [{
    claim: "The sample reached 42 views.",
    evidenceIds: [producerRecord.id],
   }],
  } as StructuredBrainModelOutput, snapshot, [producerRecord])

  expect(response.claimEvidence).toEqual([{
   claim: "The sample reached 42 views.",
   evidenceIds: [producerRecord.id],
   verification: "direct_value_match",
  }])
  expect(response.evidenceIds).toContain(producerRecord.id)
 })

 it("persists one structured, channel-specific turn through the governed pipeline", async () => {
  const snapshot = makeSnapshot()
  const growthContext = buildCreatorGrowthContext(snapshot, [], [])
  const result = await runBrainTurn({
   channelId: "orchestrator-channel",
   userText: "What should my next video be?",
   snapshot,
   growthContext,
   systemPrompt: "Help the creator make a stronger next video.",
   allowModel: true,
   nicheResolver: vi.fn(async () => nicheProfile),
   modelGenerator: vi.fn(async () => ({
    headline: "Build the artillery follow-up",
    keyInsight: "Alder's Cavalry Explained proves that specific military systems are your strongest viewer promise.",
    body: "Create an artillery follow-up that keeps the same explanatory structure and makes the contrast visible in the title and thumbnail.",
    mode: "video_idea_sprint",
    modules: [
     { title: "Repeat this pattern", body: "Use Alder's Cavalry Explained as the structural control and change the military system to artillery.", tone: "green", kind: "recommendation_stack" },
     { title: "Packaging test", body: "Test a cavalry versus artillery contrast against a single-system explainer.", tone: "yellow", kind: "packaging_board" },
    ],
    actions: ["Outline the artillery follow-up.", "Draft two title promises."],
   } as StructuredBrainModelOutput)),
  })
  const restored = await resumeAIBrainThread("orchestrator-channel")

  expect(result.turn.status).toBe("complete")
  expect(result.generationPath).toBe("model")
  expect(result.repairOutcome).toEqual({ attempted: false, succeeded: false, reasons: [] })
  expect(result.modules).toHaveLength(2)
  expect(result.capabilities.length).toBeLessThanOrEqual(8)
  expect(result.contextBudget.maximumCharacters).toBe(24000)
  expect(result.turn.metadata).toMatchObject({
   generationPath: "model",
   promptVersion: "brain-orchestrator-v2",
   taskProfileId: "content_analysis",
  })
  expect(restored.turns.at(-1)?.id).toBe(result.turn.id)
 })



 it("records the exact prompt evidence and explicit model-identity limits in a question trace", async () => {
  const traces: BrainTrace[] = []
  setBrainTraceSink({ write: (trace) => traces.push(trace), list: () => traces })
  try {
   const snapshot = makeSnapshot()
   const growthContext = buildCreatorGrowthContext(snapshot, [], [])
   const result = await runBrainTurn({
    channelId: "trace-channel",
    userText: "What should I make next?",
    snapshot,
    growthContext,
    systemPrompt: "Use the supplied channel evidence.",
    allowModel: false,
   })
   const trace = traces.at(-1)
   expect(trace).toMatchObject({
    kind: "question",
    channelId: "trace-channel",
    status: "fallback",
    outputRef: result.response.id,
    modelServed: null,
    modelIdentityStatus: "model_disabled",
   })
   expect(trace?.evidence.returned).toEqual(result.response.evidenceIds)
   expect(trace?.evidence.records).toBeDefined()
   expect(trace?.promptVersions).toMatchObject({
    orchestrator: "brain-orchestrator-v2",
    contextResolver: expect.any(String),
    outputSchema: "structured-brain-output-v1",
   })
  } finally {
   resetBrainTraceSink()
  }
 })


 it("records the provider-reported served model when the gateway exposes it", async () => {
  const snapshot = makeSnapshot()
  const growthContext = buildCreatorGrowthContext(snapshot, [], [])
  const result = await runBrainTurn({
   channelId: "served-model-channel",
   userText: "What should my next video be?",
   snapshot,
   growthContext,
   systemPrompt: "Use the supplied channel evidence.",
   allowModel: true,
   nicheResolver: vi.fn(async () => nicheProfile),
   modelGenerator: vi.fn(async () => ({
    headline: "Build the artillery follow-up",
    keyInsight: "Alder's Cavalry Explained proves that specific military systems are your strongest viewer promise.",
    body: "Create an artillery follow-up that keeps the same explanatory structure and makes the contrast visible in the title and thumbnail.",
    mode: "video_idea_sprint",
    modules: [],
    actions: [],
    modelIdentity: {
     provider: "google-genai",
     requestedModel: "gemini-requested",
     servedModel: "gemini-served-version",
    },
   } as StructuredBrainModelOutput)),
  })
  expect(result.turn.metadata).toMatchObject({
   requestedModel: "gemini-requested",
   servedModel: "gemini-served-version",
   modelIdentityStatus: "served_known",
  })
 })

 it("preserves the exact prompt in the captured learning event", async () => {
  const snapshot = makeSnapshot()
  const growthContext = buildCreatorGrowthContext(snapshot, [], [])
  const rawUserMessage = "The API failed with an error — keep these exact words."
  const result = await runBrainTurn({
   channelId: "raw-learning-channel",
   userText: rawUserMessage,
   snapshot,
   growthContext,
   systemPrompt: "Use the supplied channel evidence.",
   allowModel: false,
  })
  const entries = await listAIBrainLearningEntries({ channelId: "raw-learning-channel" })
  const captured = entries.find((entry) => entry.metadata?.rawUserMessage === rawUserMessage)

  expect(result.turn.rawUserMessage).toBe(rawUserMessage)
  expect(captured).toBeTruthy()
  expect(captured?.metadata?.rawUserMessage).toBe(rawUserMessage)
  expect(result.turn.metadata?.evidenceRequestSpec).toEqual(snapshot.evidencePack.requestSpec)
  expect(result.turn.metadata?.evidencePackSnapshot).toEqual(snapshot.evidencePack)
 })


 it("repairs a repeated generic model answer with an evidence-backed fallback", async () => {
  const snapshot = makeSnapshot()
  const growthContext = buildCreatorGrowthContext(snapshot, [], [])
  const repeatedTurn = {
   id: "prior-turn",
   threadId: "prior-thread",
   channelId: "repeat-channel",
   createdAt: "2026-07-22T11:00:00.000Z",
   status: "complete" as const,
   userText: "Help",
   assistantText: "Try making a better video. Focus on quality and consistency.",
   answerModules: [],
   questionAnswers: [],
   learningEntryIds: [],
  }
  const modelGenerator = vi.fn(async () => ({
   headline: "General advice",
   keyInsight: "Try making a better video.",
   body: "Try making a better video. Focus on quality and consistency.",
   mode: "strategy_brief" as const,
   modules: [
    { title: "Next step", body: "Try making a better video.", tone: "white" as const, kind: "recommendation_stack" as const },
    { title: "Plan", body: "Focus on quality and consistency.", tone: "white" as const, kind: "recommendation_stack" as const },
   ],
   actions: [],
  }))
  const result = await runBrainTurn({
   channelId: "repeat-channel",
   userText: "Give me a strategy",
   snapshot,
   growthContext,
   systemPrompt: "Use channel evidence.",
   recentTurns: [repeatedTurn],
   allowModel: true,
   nicheResolver: vi.fn(async () => nicheProfile),
   modelGenerator,
  })

  expect(result.repaired).toBe(true)
  expect(result.repairOutcome.attempted).toBe(true)
  expect(modelGenerator).toHaveBeenCalledTimes(2)
  expect(result.response.keyInsight).not.toMatch(/Try making a better video/i)
  expect(result.turn.status).toBe("fallback")
  expect(result.generationPath).toBe("basic_guidance")
  expect(result.fallbackReason).toBe("validation_failed")
 })

 it("accepts one materially improved repair response", async () => {
  const snapshot = makeSnapshot()
  const growthContext = buildCreatorGrowthContext(snapshot, [], [])
  const modelGenerator = vi.fn()
   .mockResolvedValueOnce({
    headline: "Cavalry strategy",
    keyInsight: "Alder's Cavalry Explained is your strongest signal.",
    body: "Use Alder's Cavalry Explained to create an artillery follow-up.",
    mode: "strategy_brief",
    modules: [{ title: "Next move", body: "Create the artillery follow-up.", tone: "green", kind: "recommendation_stack" }],
    actions: ["Create the artillery outline."],
   })
   .mockResolvedValueOnce({
    headline: "Cavalry follow-up",
    keyInsight: "Alder's Cavalry Explained is the clearest evidence for another military-systems breakdown.",
    body: "Create an artillery follow-up using the same explanatory promise, then test a cavalry-versus-artillery title.",
    mode: "video_idea_sprint",
    modules: [
     { title: "Draft the follow-up", body: "Outline the artillery story using Alder's Cavalry Explained as the control.", tone: "green", kind: "recommendation_stack" },
     { title: "Test the package", body: "Compare a direct artillery title with a cavalry-versus-artillery contrast.", tone: "yellow", kind: "packaging_board" },
    ],
    actions: ["Create the artillery outline."],
   })

  const result = await runBrainTurn({
   channelId: "repair-success-channel",
   userText: "What should my next video be?",
   snapshot,
   growthContext,
   systemPrompt: "Use channel evidence.",
   allowModel: true,
   nicheResolver: vi.fn(async () => nicheProfile),
   modelGenerator,
  })

  expect(modelGenerator).toHaveBeenCalledTimes(2)
  expect(modelGenerator.mock.calls[1]?.[0].systemInstruction).toContain("REPAIR THE PREVIOUS DRAFT")
  expect(result.generationPath).toBe("repaired_model")
  expect(result.repairOutcome.succeeded).toBe(true)
  expect(result.turn.status).toBe("complete")
 })

 it("records provider and model-disabled fallback reasons without extra model calls", async () => {
  const snapshot = makeSnapshot()
  const growthContext = buildCreatorGrowthContext(snapshot, [], [])
  const provider = vi.fn(async () => { throw new Error("provider unavailable") })
  const failed = await runBrainTurn({
   channelId: "provider-error-channel",
   userText: "Give me a strategy",
   snapshot,
   growthContext,
   systemPrompt: "Use evidence.",
   allowModel: true,
   nicheResolver: vi.fn(async () => nicheProfile),
   modelGenerator: provider,
  })
  const disabled = await runBrainTurn({
   channelId: "model-disabled-channel",
   userText: "Give me a strategy",
   snapshot,
   growthContext,
   systemPrompt: "Use evidence.",
   allowModel: false,
   nicheResolver: vi.fn(async () => nicheProfile),
   modelGenerator: provider,
  })

  expect(provider).toHaveBeenCalledTimes(1)
  expect(failed.fallbackReason).toBe("provider_error")
  expect(failed.repaired).toBe(false)
  expect(disabled.fallbackReason).toBe("model_disabled")
 })

 it("uses local guidance when the single repair call errors", async () => {
  const snapshot = makeSnapshot()
  const growthContext = buildCreatorGrowthContext(snapshot, [], [])
  const modelGenerator = vi.fn()
   .mockResolvedValueOnce({ headline: "Generic", keyInsight: "Be consistent.", body: "Expect 999999 views.", mode: "strategy_brief", modules: [], actions: [] })
   .mockRejectedValueOnce(new Error("repair unavailable"))

  const result = await runBrainTurn({
   channelId: "repair-error-channel",
   userText: "What should my next video be?",
   snapshot,
   growthContext,
   systemPrompt: "Use evidence.",
   allowModel: true,
   nicheResolver: vi.fn(async () => nicheProfile),
   modelGenerator,
  })

  expect(modelGenerator).toHaveBeenCalledTimes(2)
  expect(result.generationPath).toBe("basic_guidance")
  expect(result.fallbackReason).toBe("repair_failed")
  expect(result.repairOutcome).toMatchObject({ attempted: true, succeeded: false })
 })

 it("keeps the first and repair timeouts bounded", () => {
  expect(BRAIN_MODEL_TIMEOUT_MS).toBe(30_000)
  expect(BRAIN_REPAIR_TIMEOUT_MS).toBe(20_000)
 })

 it("accepts producer-only numeric claims when those records were rendered", () => {
  const snapshot = makeSnapshot()
  const producerRecord = {
   id: "producer:metadata-change:video-1",
   value: { views: 424242 },
  } as any
  const response = {
   id: "producer-response",
   mode: "analytics_diagnosis" as const,
   body: "The recorded sample reached 424242 views.",
   evidenceIds: [producerRecord.id],
   headline: "Producer-backed read",
   keyInsight: "The recorded sample reached 424242 views.",
   evidenceChips: [],
   modules: [],
   actions: ["Review the recorded sample."],
   learningSummary: "",
   questions: [],
   confidence: "high" as const,
  }

  const withoutRendered = validateBrainResponse({ response, snapshot })
  expect(withoutRendered.unsupportedNumbers).toEqual(expect.arrayContaining(["424242"]))

  const withRendered = validateBrainResponse({
   response,
   snapshot,
   renderedEvidenceRecords: [producerRecord],
  })
  expect(withRendered.unsupportedNumbers).not.toContain("424242")
 })

 it("rejects unsupported numbers and high similarity", () => {
  const snapshot = makeSnapshot()
  const response = {
   id: "response",
   mode: "analytics_diagnosis" as const,
   body: "Your CTR is 83% and revenue is 999999 dollars.",
   evidenceIds: [],
   headline: "Analytics read",
   keyInsight: "Your CTR is 83% and revenue is 999999 dollars.",
   evidenceChips: [],
   modules: [],
   actions: [],
   learningSummary: "",
   questions: [],
   confidence: "high" as const,
  }
  const evaluation = validateBrainResponse({ response, snapshot })

  expect(evaluation.passed).toBe(false)
  expect(evaluation.unsupportedNumbers).toEqual(expect.arrayContaining(["83%", "999999"]))
 })

 it("rejects channel-specific advice that does not answer an audience-language task", () => {
  const snapshot = makeSnapshot()
  const response = {
   id: "audience-response",
   mode: "audience_insight" as const,
   body: "Use Alder's Cavalry Explained as the control sample and make another video.",
   evidenceIds: snapshot.evidencePack.evidenceIds,
   headline: "Audience Language Read",
   keyInsight: "Alder's Cavalry Explained is your strongest topic.",
   evidenceChips: [],
   modules: [],
   actions: ["Make another Alder video."],
   learningSummary: "",
   questions: [],
   confidence: "high" as const,
  }

  const evaluation = validateBrainResponse({
   response,
   snapshot,
   expectedMode: "audience_insight",
  })

  expect(evaluation.passed).toBe(false)
  expect(evaluation.repairReasons).toContain("Answer the audience-language task with an audience finding, concrete language guidance, and an evidence boundary.")
 })
})
