// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createLocalVaultAsset, listVaultAssets } from "../vaultAdapter"
import { listVaultTasks } from "../vaultTaskCenter"
import { isVaultLocalTranscriptEligible, runVaultLocalTranscriptTask } from "../vaultTranscriptTask"
import { fetchVaultServerCapabilities, UNCHECKED_VAULT_SERVER_CAPABILITIES } from "../vaultServerCapabilities"
import { runVaultProxyDerivativeTask } from "../vaultVideoDerivative"
import { acceptVaultMetadataSuggestions, proposeVaultMetadataSuggestions } from "../vaultReviewGovernance"

const jsonResponse = (status: number, body: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response

describe("Vault server capability probe (RH-CAP204)", () => {
 it("defaults to unavailable until the server is checked", () => {
  expect(UNCHECKED_VAULT_SERVER_CAPABILITIES.checked).toBe(false)
  expect(UNCHECKED_VAULT_SERVER_CAPABILITIES.videoProcessor.available).toBe(false)
 })
 it("maps server-reported availability and reasons", async () => {
  const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(200, {
   videoProcessor: { available: true },
   transcription: { available: false, reason: "No key" },
   visionTags: { available: true, model: "gemini-2.5-flash" },
  }))
  const capabilities = await fetchVaultServerCapabilities(fetchImpl as unknown as typeof fetch)
  expect(capabilities.checked).toBe(true)
  expect(capabilities.videoProcessor.available).toBe(true)
  expect(capabilities.transcription).toMatchObject({ available: false, reason: "No key" })
  expect(capabilities.visionTags).toMatchObject({ available: true, model: "gemini-2.5-flash" })
  expect(fetchImpl).toHaveBeenCalledWith("/api/vault/capabilities", expect.objectContaining({ credentials: "include" }))
 })
 it("reports everything unavailable with a reason when signed out or unreachable", async () => {
  const signedOut = await fetchVaultServerCapabilities(vi.fn().mockResolvedValue(jsonResponse(401, {})) as unknown as typeof fetch)
  expect(signedOut.videoProcessor).toMatchObject({ available: false, reason: expect.stringContaining("Sign in") })
  const offline = await fetchVaultServerCapabilities(vi.fn().mockRejectedValue(new Error("offline")) as unknown as typeof fetch)
  expect(offline.transcription).toMatchObject({ available: false, reason: expect.stringContaining("unreachable") })
 })
})

describe("runVaultLocalTranscriptTask (RH-C050)", () => {
 beforeEach(() => localStorage.clear())
 it("saves a lineage-linked transcript asset from a local file", async () => {
  const source = createLocalVaultAsset({ name: "Interview", kind: "audio", tags: ["raw"] })
  const transcribe = vi.fn().mockResolvedValue({ status: "available", text: "Hello vault.", languageCode: "en", source: "vault-local-file-stt", model: "m" })
  const result = await runVaultLocalTranscriptTask({ asset: source, transcribe })
  expect(transcribe).toHaveBeenCalledWith(source)
  expect(result.task).toMatchObject({ type: "transcript", status: "completed", targetAssetId: source.id })
  expect(result.asset?.metadata).toMatchObject({ parentAssetIds: [source.id], transcriptText: "Hello vault.", transcriptSource: "vault-local-file-stt" })
  expect(result.asset?.tags).toEqual(expect.arrayContaining(["raw", "transcript"]))
  expect(listVaultAssets().map((asset) => asset.id)).toContain(result.asset?.id)
 })
 it("fails truthfully for non-media assets, empty speech and server errors", async () => {
  const doc = createLocalVaultAsset({ name: "Notes", kind: "document", tags: [] })
  expect(isVaultLocalTranscriptEligible(doc)).toBe(false)
  expect((await runVaultLocalTranscriptTask({ asset: doc, transcribe: vi.fn() })).task.status).toBe("failed")
  const video = createLocalVaultAsset({ name: "Silent", kind: "video", tags: [] })
  const empty = await runVaultLocalTranscriptTask({ asset: video, transcribe: vi.fn().mockResolvedValue({ status: "empty", text: "", languageCode: null, source: "x" }) })
  expect(empty.task).toMatchObject({ status: "failed", error: expect.stringContaining("No intelligible speech") })
  const broken = await runVaultLocalTranscriptTask({ asset: video, transcribe: vi.fn().mockRejectedValue(new Error("No server-side AI provider key is configured")) })
  expect(broken.task.error).toContain("No server-side AI provider key")
  expect(listVaultTasks().every((task) => task.status === "failed")).toBe(true)
 })
})

describe("runVaultProxyDerivativeTask (RH-C051)", () => {
 beforeEach(() => localStorage.clear())
 it("processes a proxy and records a completed Task Center job with the derivative", async () => {
  const source = createLocalVaultAsset({ name: "Clip.mp4", kind: "video", tags: [] })
  const derivative = createLocalVaultAsset({ name: "Clip-proxy.mp4", kind: "video", tags: ["proxy"] })
  const process = vi.fn().mockResolvedValue({ blob: new Blob(["p"], { type: "video/mp4" }), mimeType: "video/mp4", byteSize: 1, operation: "proxy", sourceBytes: 4 })
  const save = vi.fn().mockResolvedValue({ asset: derivative, serverBinaryId: null, operationId: "op" })
  const result = await runVaultProxyDerivativeTask({
   asset: source,
   loadSource: async () => new Blob(["vide"], { type: "video/mp4" }),
   process,
   save,
  })
  expect(process.mock.calls[0][1]).toMatchObject({ operation: "proxy", quality: "small" })
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ asset: source, operation: "proxy" }))
  expect(result.task).toMatchObject({ type: "proxy", status: "completed", resultAssetId: derivative.id, targetAssetId: source.id })
  expect(result.task.detail).toContain("browser storage only")
 })
 it("fails for non-video assets and processor errors without creating derivatives", async () => {
  const image = createLocalVaultAsset({ name: "Still", kind: "image", tags: [] })
  const save = vi.fn()
  expect((await runVaultProxyDerivativeTask({ asset: image, save })).task.status).toBe("failed")
  const video = createLocalVaultAsset({ name: "Clip", kind: "video", tags: [] })
  const failed = await runVaultProxyDerivativeTask({
   asset: video,
   loadSource: async () => new Blob(["v"], { type: "video/mp4" }),
   process: vi.fn().mockRejectedValue(new Error("Video processing is unavailable.")),
   save,
  })
  expect(failed.task).toMatchObject({ status: "failed", error: "Video processing is unavailable." })
  expect(save).not.toHaveBeenCalled()
 })
})

describe("Suggested tags governance (RH-C049)", () => {
 it("never applies suggestions to protected assets", () => {
  const golden = createLocalVaultAsset({ name: "Hero", kind: "image", tags: ["a"], metadata: { lifecycle: "GOLDEN" } })
  const proposal = proposeVaultMetadataSuggestions(golden, { tags: ["sunset"], metadata: { aiDescription: "x" } })
  const result = acceptVaultMetadataSuggestions(golden, proposal)
  expect(result.accepted).toBe(false)
  expect(result.asset.tags).toEqual(["a"])
 })
 it("merges accepted tags for unprotected assets", () => {
  const asset = createLocalVaultAsset({ name: "Shot", kind: "image", tags: ["a"] })
  const result = acceptVaultMetadataSuggestions(asset, proposeVaultMetadataSuggestions(asset, { tags: ["sunset", "a"] }))
  expect(result.accepted).toBe(true)
  expect(result.asset.tags).toEqual(["a", "sunset"])
 })
})
