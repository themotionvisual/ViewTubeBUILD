import {
  assertVaultRequestBodyFitsOnServerlessHost,
  VaultMediaRequestError,
  vaultMediaRequestErrorFromResponse,
  formatVaultMediaRequestError,
} from "./vaultMediaRequestErrors"

export interface AnalysisCompressionResult {
  file: Blob
  originalBytes: number
  compressedBytes: number
  reductionRatio: number
  mimeType: string
  durationSec?: number
  compressionProfile: "ultra_small_v1"
}

export { VaultMediaRequestError }
export const formatAnalysisCompressionError = (error: unknown): string =>
  formatVaultMediaRequestError(error, "Failed to compress media for analysis. Try a shorter or lower-resolution file.")

const resolveMediaApiBases = (): string[] => {
  const out: string[] = []
  const envBase = (import.meta.env?.VITE_MEDIA_API_BASE as string | undefined)?.trim()
  const billingBase = (import.meta.env?.VITE_BILLING_API_BASE as string | undefined)?.trim()
  const originBase =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : ""

  for (const base of [envBase, billingBase, originBase]) {
    if (!base) continue
    const normalized = base.replace(/\/$/, "")
    if (!out.includes(normalized)) out.push(normalized)
  }
  return out
}

export const compressMediaForAnalysis = async (file: File): Promise<AnalysisCompressionResult> => {
  assertVaultRequestBodyFitsOnServerlessHost(file.size)

  const apiBases = resolveMediaApiBases()
  if (apiBases.length === 0) {
    throw new VaultMediaRequestError({
      code: "CAPABILITY_UNAVAILABLE",
      message: "Media API base is not configured. Set VITE_MEDIA_API_BASE.",
      action: "Set VITE_MEDIA_API_BASE or open the app from the ViewTube origin that proxies /api.",
    })
  }

  const form = new FormData()
  form.append("mode", "analysis")
  form.append("file", file)
  let lastError: VaultMediaRequestError | Error | null = null

  for (const apiBase of apiBases) {
    let response: Response
    try {
      response = await fetch(`${apiBase}/api/media/compress-analysis`, {
        method: "POST",
        body: form,
        credentials: "include",
      })
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Network failure")
      continue
    }

    if (!response.ok) {
      const typed = await vaultMediaRequestErrorFromResponse(response, "Compression failed")
      lastError = typed
      // 404 on one base may still succeed on another base (for example window origin vs API origin).
      if (response.status === 404) continue
      throw typed
    }

    const blob = await response.blob()
    const originalBytes = Number(response.headers.get("X-VT-Original-Bytes") || file.size)
    const compressedBytes = Number(response.headers.get("X-VT-Compressed-Bytes") || blob.size)
    const reductionRatio = Number(response.headers.get("X-VT-Reduction-Ratio") || "0")
    const mimeType = response.headers.get("X-VT-Mime-Type") || blob.type || "video/mp4"

    return {
      file: blob,
      originalBytes,
      compressedBytes,
      reductionRatio,
      mimeType,
      compressionProfile: "ultra_small_v1",
    }
  }

  throw new VaultMediaRequestError({
    code: "CAPABILITY_UNAVAILABLE",
    message: `Analysis compressor is offline. Start the API server (for example: npm run billing:dev) or set VITE_MEDIA_API_BASE. Last error: ${lastError instanceof Error ? lastError.message : "Unavailable"}`,
    action: "Start the local API server or retry after the production media route is reachable.",
  })
}
