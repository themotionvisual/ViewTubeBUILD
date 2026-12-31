import { beforeEach, describe, expect, it, vi } from "vitest"

const providerGenerateContent = vi.hoisted(() => vi.fn())
const providerGenerateContentStream = vi.hoisted(() => vi.fn())
const unifiedServerEnabled = vi.hoisted(() => vi.fn())
const unifiedAccountSnapshot = vi.hoisted(() => vi.fn())

vi.mock("@google/genai", () => ({
 GoogleGenAI: class {
  models = {
   generateContent: providerGenerateContent,
   generateContentStream: providerGenerateContentStream,
  }
 },
 Type: new Proxy({}, { get: (_target, key) => String(key) }),
 ThinkingLevel: {},
 GenerateContentResponse: class {},
}))

vi.mock("../account/accountCoordinator", () => ({
 consumeUnifiedAiCredits: vi.fn(),
 fetchUnifiedAccountSnapshot: unifiedAccountSnapshot,
 isUnifiedAccountServerEnabled: unifiedServerEnabled,
}))

import { generateSpeech, getAiClient } from "../gemini"
import { clearGenerationReceipts, recentGenerationReceipts } from "../brain/generationBoundary"

const createStorage = () => {
 const values = new Map<string, string>()
 return {
  getItem: vi.fn((key: string) => values.get(key) || null),
  setItem: vi.fn((key: string, value: string) => values.set(key, value)),
  removeItem: vi.fn((key: string) => values.delete(key)),
  clear: vi.fn(() => values.clear()),
 }
}

describe("Gemini custom-key access", () => {
 beforeEach(() => {
  const storage = createStorage()
  storage.setItem("yt_api_key", "creator-owned-test-key")
  storage.setItem("vt_auth_state", JSON.stringify({ isAuthenticated: true }))
  vi.stubGlobal("localStorage", storage)
  providerGenerateContent.mockReset()
  providerGenerateContentStream.mockReset()
  clearGenerationReceipts()
  unifiedServerEnabled.mockReturnValue(true)
  unifiedAccountSnapshot.mockResolvedValue({
   authentication: { status: "authenticated" },
   billing: { planId: "beta" },
   ai: { availableCredits: 0 },
  })
  providerGenerateContent.mockResolvedValue({
   text: "creator-specific answer",
   modelVersion: "gemini-2.5-flash",
   usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 10 },
  })
 })

 it("lets an authenticated creator use their own key without ViewTube credits", async () => {
  const client = getAiClient()

  await expect(client.models.generateContent({
   model: "gemini-3.1-flash",
   contents: "What language does my audience use?",
  })).resolves.toMatchObject({ text: "creator-specific answer" })

  expect(providerGenerateContent).toHaveBeenCalledTimes(1)
 })

 it("records a generation receipt for successful browser-local BYOK calls", async () => {
  const client = getAiClient()

  await client.models.generateContent({
   model: "gemini-3.1-flash",
   contents: "Summarize my channel analytics",
  })

  expect(recentGenerationReceipts()).toHaveLength(1)
  expect(recentGenerationReceipts()[0]).toMatchObject({
   modality: "text",
   requestedModel: "gemini-3.1-flash",
   servedModel: "gemini-3.5-flash-lite",
  })
 })

 it("records the actual image modality for BYOK image generation receipts", async () => {
  providerGenerateContent.mockResolvedValueOnce({
   text: "image generated",
   modelVersion: "gemini-3.1-flash-image-preview",
   usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 10 },
  })
  const client = getAiClient()

  await client.models.generateContent({
   model: "gemini-3.1-pro",
   contents: "Create a thumbnail image",
   config: { imageConfig: { aspectRatio: "16:9" } },
  })

  expect(recentGenerationReceipts()).toHaveLength(1)
  expect(recentGenerationReceipts()[0]).toMatchObject({
   modality: "image",
   servedModel: "gemini-3.1-flash-image-preview",
  })
 })

 it("routes imageConfig-only generation requests through the image capability", async () => {
  const client = getAiClient()

  await client.models.generateContent({
   model: "gemini-3.1-pro",
   contents: "Create a thumbnail image",
   config: { imageConfig: { aspectRatio: "16:9" } },
  })

  expect(providerGenerateContent.mock.calls[0][0].model).toBe("gemini-3.1-flash-image-preview")
 })

 it("routes AUDIO response modality requests through the TTS capability", async () => {
  providerGenerateContent.mockResolvedValueOnce({
   text: "spoken",
   modelVersion: "gemini-3.8-flash-tts",
   usageMetadata: { promptTokenCount: 8, candidatesTokenCount: 4 },
  })
  const client = getAiClient()

  await client.models.generateContent({
   model: "gemini-3.1-flash",
   contents: "Speak this sentence",
   config: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: {} } },
  })

  expect(providerGenerateContent.mock.calls[0][0].model).toBe("gemini-3.8-flash-tts")
  expect(recentGenerationReceipts()[0]).toMatchObject({
   modality: "tts",
   servedModel: "gemini-3.8-flash-tts",
  })
 })

 it("dispatches generateSpeech through gemini-3.8-flash-tts", async () => {
  providerGenerateContent.mockResolvedValueOnce({
   candidates: [{ content: { parts: [{ inlineData: { data: "UklGRg==" } }] } }],
   modelVersion: "gemini-3.8-flash-tts",
   usageMetadata: { promptTokenCount: 8, candidatesTokenCount: 4 },
  })

  await expect(generateSpeech("Read this aloud")).resolves.toBe("data:audio/wav;base64,UklGRg==")
  expect(providerGenerateContent.mock.calls[0][0].model).toBe("gemini-3.8-flash-tts")
  expect(providerGenerateContent.mock.calls[0][0].config.responseModalities).toEqual(["AUDIO"])
 })

 it("keeps transcription requests on the audio capability", async () => {
  const client = getAiClient()

  await client.models.generateContent({
   model: "gemini-3.1-flash",
   contents: [{ parts: [{ inlineData: { data: "AAAA", mimeType: "audio/pcm;rate=16000" } }, { text: "Transcribe this audio." }] }],
  })

  expect(providerGenerateContent.mock.calls[0][0].model).toBe("gemini-3-flash-preview")
  expect(recentGenerationReceipts()[0]).toMatchObject({ modality: "transcription" })
 })

 it("still blocks a signed-out creator from using a custom key", async () => {
  unifiedAccountSnapshot.mockResolvedValue({
   authentication: { status: "signed_out" },
   billing: { planId: "beta" },
   ai: { availableCredits: 0 },
  })
  const client = getAiClient()

  await expect(client.models.generateContent({
   model: "gemini-3.1-flash",
   contents: "Help with my channel",
  })).rejects.toThrow("requires a signed-in ViewTube account")

  expect(providerGenerateContent).not.toHaveBeenCalled()
 })

 it("allows an authenticated creator to stream with their own key without ViewTube credits", async () => {
  providerGenerateContentStream.mockImplementation(async function* () {
   yield { text: "creator-specific streamed answer" }
  })
  const client = getAiClient()

  const stream = await client.models.generateContentStream({
   model: "gemini-3.1-flash",
   contents: "Stream advice for my channel",
  })
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)

  expect(chunks).toEqual([{ text: "creator-specific streamed answer" }])
  expect(providerGenerateContentStream).toHaveBeenCalledTimes(1)
  expect(recentGenerationReceipts()).toHaveLength(1)
  expect(recentGenerationReceipts()[0]).toMatchObject({
   modality: "text",
   servedModel: "gemini-3.1-flash",
  })
 })

 it("does not record a completion receipt for a failed BYOK stream", async () => {
  providerGenerateContentStream.mockImplementation(async function* () {
   yield { text: "partial answer" }
   throw new Error("stream interrupted")
  })
  const client = getAiClient()
  const stream = await client.models.generateContentStream({
   model: "gemini-3.1-flash",
   contents: "Stream advice for my channel",
  })
  const consume = async () => {
   for await (const _chunk of stream) { /* consume until provider failure */ }
  }

  await expect(consume()).rejects.toThrow("stream interrupted")
  expect(recentGenerationReceipts()).toHaveLength(0)
 })

 it("blocks a signed-out creator from streaming with a custom key", async () => {
  unifiedAccountSnapshot.mockResolvedValue({
   authentication: { status: "signed_out" },
   billing: { planId: "beta" },
   ai: { availableCredits: 0 },
  })
  const client = getAiClient()

  await expect(client.models.generateContentStream({
   model: "gemini-3.1-flash",
   contents: "Help with my channel",
  })).rejects.toThrow("requires a signed-in ViewTube account")

  expect(providerGenerateContentStream).not.toHaveBeenCalled()
 })
})
