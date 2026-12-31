import { describe, expect, it, vi, beforeEach, afterEach } from "vitest"
import { compressMediaForAnalysis } from "../analysisCompression"

describe("compressMediaForAnalysis", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_MEDIA_API_BASE", "http://localhost:3000")
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it("returns compression metadata and blob on success", async () => {
    const blob = new Blob(["tiny"], { type: "video/mp4" })
    ;(fetch as any).mockResolvedValueOnce(
      new Response(blob, {
        status: 200,
        headers: {
          "X-VT-Original-Bytes": "1000",
          "X-VT-Compressed-Bytes": "200",
          "X-VT-Reduction-Ratio": "0.8",
          "X-VT-Mime-Type": "video/mp4",
        },
      }),
    )

    const file = new File(["big-file"], "clip.mp4", { type: "video/mp4" })
    const result = await compressMediaForAnalysis(file)

    expect(result.originalBytes).toBe(1000)
    expect(result.compressedBytes).toBe(200)
    expect(result.reductionRatio).toBe(0.8)
    expect(result.mimeType).toBe("video/mp4")
    expect(result.compressionProfile).toBe("ultra_small_v1")
  })

  it("throws actionable error on server failure", async () => {
    ;(fetch as any).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "COMPRESSED_FILE_TOO_LARGE" }), {
        status: 413,
        headers: { "Content-Type": "application/json" },
      }),
    )

    const file = new File(["big-file"], "clip.mp4", { type: "video/mp4" })
    await expect(compressMediaForAnalysis(file)).rejects.toThrow("COMPRESSED_FILE_TOO_LARGE")
  })

  it("rejects oversized files locally before the platform 413", async () => {
    const file = new File([new Uint8Array(Math.floor(4.5 * 1024 * 1024) + 16)], "huge.mp4", { type: "video/mp4" })
    await expect(compressMediaForAnalysis(file)).rejects.toMatchObject({
      code: "REQUEST_BODY_TOO_LARGE",
      message: expect.stringContaining("REQUEST_BODY_TOO_LARGE"),
    })
    expect(fetch).not.toHaveBeenCalled()
  })

  it("maps 401 and FFmpeg failures to typed actionable errors", async () => {
    const file = new File(["clip"], "clip.mp4", { type: "video/mp4" })
    ;(fetch as any).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Authentication required for Vault media processing." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    )
    await expect(compressMediaForAnalysis(file)).rejects.toMatchObject({
      code: "UNAUTHENTICATED",
      message: expect.stringMatching(/Authentication required|Sign in/),
    })

    ;(fetch as any).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "COMPRESSION_FAILED", message: "Compression failed. Ensure ffmpeg is installed and retry." }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }),
    )
    await expect(compressMediaForAnalysis(file)).rejects.toMatchObject({
      code: "FFMPEG_UNAVAILABLE",
      message: expect.stringMatching(/ffmpeg/i),
    })
  })
})
