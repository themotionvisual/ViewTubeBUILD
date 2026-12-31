// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createLocalVaultAsset, listVaultAssets } from "../../services/vaultAdapter"
import { UNCHECKED_VAULT_SERVER_CAPABILITIES, type VaultServerCapabilities } from "../../services/vaultServerCapabilities"
import { VERCEL_SERVERLESS_REQUEST_BODY_LIMIT_BYTES } from "../../services/vaultMediaRequestErrors"
import {
  resolveVaultAiMediaActionStates,
  VaultAiMediaActionBar,
} from "./VaultAiMediaActionBar"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const flush = async () => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

const availableCapabilities = (): VaultServerCapabilities => ({
  checked: true,
  videoProcessor: { available: true },
  transcription: { available: true, model: "gemini-test", maxBytes: 25 * 1024 * 1024, videoInput: true },
  visionTags: { available: true, model: "gemini-test", maxBytes: 8 * 1024 * 1024 },
})

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

const renderBar = async (ui: React.ReactElement) => {
  const container = document.createElement("div")
  document.body.appendChild(container)
  const root: Root = createRoot(container)
  await act(async () => { root.render(ui) })
  return {
    container,
    async rerender(next: React.ReactElement) {
      await act(async () => { root.render(next) })
    },
    unmount() {
      act(() => { root.unmount() })
      container.remove()
    },
  }
}

describe("resolveVaultAiMediaActionStates", () => {
  it("keeps actions disabled until the live capability probe finishes", () => {
    const asset = { kind: "video" as const, mimeType: "video/mp4" }
    const states = resolveVaultAiMediaActionStates({ asset, capabilities: UNCHECKED_VAULT_SERVER_CAPABILITIES, sourceBytes: 1024 })
    expect(states.transcribe.enabled).toBe(false)
    expect(states.compress.enabled).toBe(false)
    expect(states.transcribe.reason).toMatch(/Checking the Vault API server/)
  })

  it("surfaces sign-in, missing provider, and FFmpeg reasons from the capability payload", () => {
    const video = { kind: "video" as const, mimeType: "video/mp4" }
    const image = { kind: "image" as const, mimeType: "image/png" }
    const signedOut = resolveVaultAiMediaActionStates({
      asset: video,
      capabilities: {
        checked: true,
        videoProcessor: { available: false, reason: "Sign in to use server-backed Vault processing." },
        transcription: { available: false, reason: "Sign in to use server-backed Vault processing." },
        visionTags: { available: false, reason: "Sign in to use server-backed Vault processing." },
      },
      sourceBytes: 2048,
    })
    expect(signedOut.transcribe.reason).toMatch(/Sign in/)
    expect(signedOut.compress.enabled).toBe(false)

    const noProvider = resolveVaultAiMediaActionStates({
      asset: image,
      capabilities: {
        ...availableCapabilities(),
        transcription: { available: false, reason: "No server-side AI provider key is configured (set VAULT_AI_GEMINI_API_KEY on the API server)." },
        visionTags: { available: false, reason: "No server-side AI provider key is configured (set VAULT_AI_GEMINI_API_KEY on the API server)." },
      },
      sourceBytes: 2048,
    })
    expect(noProvider["suggest-tags"].enabled).toBe(false)
    expect(noProvider["suggest-tags"].reason).toMatch(/VAULT_AI_GEMINI_API_KEY/)

    const noFfmpeg = resolveVaultAiMediaActionStates({
      asset: video,
      capabilities: {
        ...availableCapabilities(),
        videoProcessor: { available: false, reason: "FFmpeg is not installed on the API server, so video derivatives (trim, proxy, transcode, frame, audio) cannot run." },
        transcription: { available: true, videoInput: false, maxBytes: 25 * 1024 * 1024 },
      },
      sourceBytes: 2048,
    })
    expect(noFfmpeg.compress.enabled).toBe(false)
    expect(noFfmpeg.compress.reason).toMatch(/FFmpeg/)
    expect(noFfmpeg.transcribe.enabled).toBe(false)
    expect(noFfmpeg.transcribe.reason).toMatch(/FFmpeg/)
  })

  it("disables unsupported MIME types instead of sending a request the server will reject", () => {
    const svg = resolveVaultAiMediaActionStates({
      asset: { kind: "image", mimeType: "image/svg+xml" },
      capabilities: availableCapabilities(),
      sourceBytes: 1200,
    })
    expect(svg["suggest-tags"].enabled).toBe(false)
    expect(svg["suggest-tags"].reason).toMatch(/image\/svg\+xml/)
  })

  it("blocks oversized sources with the Vercel 4.5 MB request-limit message", () => {
    const asset = { kind: "audio" as const, mimeType: "audio/wav" }
    const states = resolveVaultAiMediaActionStates({
      asset,
      capabilities: availableCapabilities(),
      sourceBytes: VERCEL_SERVERLESS_REQUEST_BODY_LIMIT_BYTES + 1,
    })
    expect(states.transcribe.enabled).toBe(false)
    expect(states.compress.enabled).toBe(false)
    expect(states.compress.reason).toMatch(/REQUEST_BODY_TOO_LARGE/)
    expect(states.compress.reason).toMatch(/4\.50 MB/)
  })
})

describe("VaultAiMediaActionBar", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubEnv("VITE_MEDIA_API_BASE", "http://localhost:3000")
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    document.body.innerHTML = ""
  })

  it("loads capabilities from GET /api/vault/capabilities and disables actions when signed out", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(401, { error: "Authentication required for Vault intelligence." }))
    const asset = createLocalVaultAsset({ name: "Clip.mp4", kind: "video", mimeType: "video/mp4", url: "https://example.test/clip.mp4", metadata: { byteSize: 1200 } })
    const view = await renderBar(
      <VaultAiMediaActionBar
        asset={asset}
        fetchImpl={fetchImpl as unknown as typeof fetch}
        loadSource={async () => new Blob(["tiny"], { type: "video/mp4" })}
      />,
    )
    await flush()
    expect(fetchImpl).toHaveBeenCalledWith("/api/vault/capabilities", expect.objectContaining({ credentials: "include" }))
    expect(view.container.textContent).toMatch(/Sign in/)
    const transcribe = Array.from(view.container.querySelectorAll("button")).find((button) => button.textContent?.includes("Transcribe"))
    expect(transcribe?.disabled).toBe(true)
    view.unmount()
  })

  it("keeps tag suggestions as proposals until Accept Suggestions writes metadata", async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes("/api/vault/capabilities")) {
        return jsonResponse(200, {
          videoProcessor: { available: true },
          transcription: { available: true, videoInput: true },
          visionTags: { available: true, model: "gemini-test" },
        })
      }
      if (url.includes("/api/vault/suggest-tags")) {
        return jsonResponse(200, { tags: ["sunset", "hero"], description: "A warm still.", source: "vault-vision-suggestions" })
      }
      if (url.includes("still.png")) {
        return new Response("png-bytes", { status: 200, headers: { "Content-Type": "image/png" } })
      }
      return jsonResponse(404, { error: "NOT_FOUND" })
    })
    const asset = createLocalVaultAsset({
      name: "Still.png",
      kind: "image",
      mimeType: "image/png",
      tags: ["raw"],
      url: "https://example.test/still.png",
      metadata: { byteSize: 800 },
    })
    const onAssetChanged = vi.fn()
    const view = await renderBar(
      <VaultAiMediaActionBar
        asset={asset}
        fetchImpl={fetchImpl as unknown as typeof fetch}
        loadSource={async () => new Blob(["png-bytes"], { type: "image/png" })}
        onAssetChanged={onAssetChanged}
      />,
    )
    await flush()
    const suggest = Array.from(view.container.querySelectorAll("button")).find((button) => button.textContent?.includes("Suggest Tags"))
    expect(suggest?.disabled).toBe(false)
    await act(async () => { suggest?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    await flush()
    expect(view.container.textContent).toMatch(/Nothing is applied until you accept it/)
    expect(listVaultAssets().find((item) => item.id === asset.id)?.tags).toEqual(["raw"])
    const accept = Array.from(view.container.querySelectorAll("button")).find((button) => button.textContent?.includes("Accept Suggestions"))
    await act(async () => { accept?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    expect(listVaultAssets().find((item) => item.id === asset.id)?.tags).toEqual(expect.arrayContaining(["raw", "sunset", "hero"]))
    expect(onAssetChanged).toHaveBeenCalled()
    view.unmount()
  })

  it("lets a description-only proposal be accepted or dismissed", async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes("/api/vault/capabilities")) {
        return jsonResponse(200, { videoProcessor: { available: true }, transcription: { available: true, videoInput: true }, visionTags: { available: true } })
      }
      if (url.includes("/api/vault/suggest-tags")) {
        return jsonResponse(200, { tags: ["raw"], description: "Already tagged still.", source: "vault-vision-suggestions" })
      }
      if (url.includes("still.png")) return new Response("png-bytes", { status: 200, headers: { "Content-Type": "image/png" } })
      return jsonResponse(404, { error: "NOT_FOUND" })
    })
    const asset = createLocalVaultAsset({ name: "Still.png", kind: "image", mimeType: "image/png", tags: ["raw"], url: "https://example.test/still.png", metadata: { byteSize: 800 } })
    const view = await renderBar(
      <VaultAiMediaActionBar asset={asset} fetchImpl={fetchImpl as unknown as typeof fetch} loadSource={async () => new Blob(["png-bytes"], { type: "image/png" })} />,
    )
    await flush()
    const suggest = Array.from(view.container.querySelectorAll("button")).find((button) => button.textContent?.includes("Suggest Tags"))
    await act(async () => { suggest?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    await flush()
    expect(view.container.textContent).toMatch(/Already tagged still/)
    expect(Array.from(view.container.querySelectorAll("button")).some((button) => button.textContent?.includes("Accept Suggestions"))).toBe(true)
    view.unmount()
  })

  it("clears the loading proposal when tag suggestion fails", async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes("/api/vault/capabilities")) {
        return jsonResponse(200, { videoProcessor: { available: true }, transcription: { available: true, videoInput: true }, visionTags: { available: true } })
      }
      if (url.includes("still.png")) return new Response("png-bytes", { status: 200, headers: { "Content-Type": "image/png" } })
      if (url.includes("/api/vault/suggest-tags")) return jsonResponse(401, { error: "Authentication required for Vault intelligence." })
      return jsonResponse(404, { error: "NOT_FOUND" })
    })
    const asset = createLocalVaultAsset({ name: "Still.png", kind: "image", mimeType: "image/png", tags: ["raw"], url: "https://example.test/still.png", metadata: { byteSize: 800 } })
    const view = await renderBar(
      <VaultAiMediaActionBar asset={asset} fetchImpl={fetchImpl as unknown as typeof fetch} loadSource={async () => new Blob(["png-bytes"], { type: "image/png" })} />,
    )
    await flush()
    const suggest = Array.from(view.container.querySelectorAll("button")).find((button) => button.textContent?.includes("Suggest Tags"))
    await act(async () => { suggest?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    await flush()
    expect(view.container.textContent).not.toMatch(/Requesting tag suggestions/)
    expect(view.container.textContent).toMatch(/Sign in|Authentication required/)
    view.unmount()
  })

  it("shows a typed oversize error before posting an oversized compress request", async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).includes("/api/vault/capabilities")) {
        return jsonResponse(200, {
          videoProcessor: { available: true },
          transcription: { available: true, videoInput: true },
          visionTags: { available: true },
        })
      }
      throw new Error(`unexpected fetch ${String(input)}`)
    })
    const oversized = new Blob([new Uint8Array(VERCEL_SERVERLESS_REQUEST_BODY_LIMIT_BYTES + 8)], { type: "video/mp4" })
    const asset = createLocalVaultAsset({ name: "Huge.mp4", kind: "video", mimeType: "video/mp4", url: "https://example.test/huge.mp4" })
    const view = await renderBar(
      <VaultAiMediaActionBar
        asset={asset}
        fetchImpl={fetchImpl as unknown as typeof fetch}
        loadSource={async () => oversized}
      />,
    )
    await flush()
    expect(view.container.textContent).toMatch(/REQUEST_BODY_TOO_LARGE/)
    const compress = Array.from(view.container.querySelectorAll("button")).find((button) => button.textContent?.includes("Compress"))
    expect(compress?.disabled).toBe(true)
    expect(fetchImpl.mock.calls.every((call) => String(call[0]).includes("/api/vault/capabilities") || String(call[0]).includes("example.test"))).toBe(true)
    view.unmount()
  })
})
