import "fake-indexeddb/auto"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../BrainUserControls", async (importOriginal) => {
 const original = await importOriginal<typeof import("../BrainUserControls")>()
 return {
  ...original,
  readBrainUserControls: vi.fn((channelId?: string | null) => ({
   ...original.DEFAULT_BRAIN_USER_CONTROLS,
   allowAnalytics: channelId !== "restricted-channel",
   learnFromInteractions: false,
  })),
 }
})

import { selectBrainCapabilities } from "../BrainCapabilityRegistry"
import * as broker from "../BrainContextBroker"
import * as creatorContextResolver from "../CreatorContextResolver"
import { DEFAULT_BRAIN_USER_CONTROLS } from "../BrainUserControls"
import { runBrainTurn } from "../BrainOrchestrator"
import { buildGoldenChannelFixture, restorationRichSpec } from "../fixtures"
import { buildCreatorGrowthContext } from "../../aiBrainConversationStore"

const snapshot = () => buildGoldenChannelFixture(restorationRichSpec).snapshot

describe("Brain request channel scope", () => {
 beforeEach(() => vi.restoreAllMocks())

 it("uses the requested channel policy even when the ambient policy allows analytics", () => {
  const input = { userText: "Analyze my channel analytics", snapshot: snapshot() }
  const restricted = selectBrainCapabilities({ ...input, channelId: "restricted-channel" }).map(item => item.id)
  const allowed = selectBrainCapabilities({ ...input, channelId: "allowed-channel" }).map(item => item.id)
  expect(allowed).toContain("statistics-intelligence")
  expect(restricted).not.toContain("statistics-intelligence")
  expect(restricted).not.toContain("algorithm-intelligence")
  expect(restricted).not.toContain("signal-anomaly-intelligence")
 })

 it("preserves channel policy when rebuilding context after niche resolution", async () => {
  const build = vi.spyOn(broker, "buildBrainContextPack")
  const value = snapshot()
  await runBrainTurn({
   channelId: "restricted-channel",
   userText: "Analyze my channel analytics",
   snapshot: value,
   systemPrompt: "Help the creator.",
   growthContext: buildCreatorGrowthContext(value, [], []),
   allowModel: false,
   nicheResolver: vi.fn(async () => ({ sources: [] })) as any,
  })
  expect(build).toHaveBeenCalledTimes(2)
  for (const [input] of build.mock.calls) expect(input.channelId).toBe("restricted-channel")
  for (const result of build.mock.results) {
   expect(result.value.systemInstruction).toContain("Analytics evidence access is disabled")
   expect(result.value.systemInstruction).not.toContain("DETERMINISTIC STATISTICS INTELLIGENCE")
  }
 })
 
 it("passes one channel-scoped project producer snapshot to both context builds", async () => {
  const project = {
   channelId: "restricted-channel",
   projectId: "project-1",
   contentBuildId: "build-1",
   title: "Napoleonic campaign analysis",
   topic: "Austerlitz",
   format: "documentary",
  }
  vi.spyOn(creatorContextResolver, "resolveCreatorContext").mockResolvedValue({
   version: "vt-creator-context-v1",
   channelId: "restricted-channel",
   controls: { ...DEFAULT_BRAIN_USER_CONTROLS, allowProjects: true },
   profile: null,
   creatorAnswers: null,
   channelKnowledge: null,
   styleProfile: null,
   project,
   surface: null,
   selection: null,
   evidenceRefs: [],
   provenance: { profileLoadedAt: null, selectionUpdatedAt: null, projectSource: "canonical_project" },
  } as any)
  const build = vi.spyOn(broker, "buildBrainContextPack")
  const value = snapshot()
  await runBrainTurn({
   channelId: "restricted-channel",
   userText: "Analyze my channel analytics",
   snapshot: value,
   systemPrompt: "Help the creator.",
   growthContext: buildCreatorGrowthContext(value, [], []),
   allowModel: false,
   nicheResolver: vi.fn(async () => ({ sources: [] })) as any,
  })
  expect(build).toHaveBeenCalledTimes(2)
  const firstProducerInputs = build.mock.calls[0][0].producerEvidence
  const secondProducerInputs = build.mock.calls[1][0].producerEvidence
  expect(firstProducerInputs).toBe(secondProducerInputs)
  // The intake supplies every producible source for one turn, including a read that
 // legitimately returned no records: an empty read is evidence, not an absent source.
 expect(firstProducerInputs).toEqual({
  project,
  outcomes: [],
  vault: { assets: [], vaultAccessAllowed: DEFAULT_BRAIN_USER_CONTROLS.allowVault },
 })
  for (const result of build.mock.results) {
   expect(result.value.systemInstruction).toContain("project-fact:restricted-channel:project-1:title")
   expect(result.value.producerEvidenceRecords.map((record: { id: string }) => record.id))
    .toContain("project-fact:restricted-channel:project-1:title")
  }
 })

})
