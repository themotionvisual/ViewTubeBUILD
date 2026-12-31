/**
 * Typed client errors for Vault AI / media routes exposed through the account
 * function (P2-4). Production Vercel serverless requests are capped near 4.5 MB,
 * so callers must fail locally with a clear message before the platform rejects
 * the body.
 */

/** Matches `VERCEL_REQUEST_BODY_LIMIT_BYTES` in `server/vault-route-dispatch.mjs`. */
export const VERCEL_SERVERLESS_REQUEST_BODY_LIMIT_BYTES = Math.floor(4.5 * 1024 * 1024)
/** Conservative allowance for multipart boundaries, headers, filenames, and form fields. */
export const VERCEL_MULTIPART_OVERHEAD_BYTES = 64 * 1024
export const VERCEL_CLIENT_UPLOAD_LIMIT_BYTES = VERCEL_SERVERLESS_REQUEST_BODY_LIMIT_BYTES - VERCEL_MULTIPART_OVERHEAD_BYTES

export type VaultMediaRequestErrorCode =
  | "UNAUTHENTICATED"
  | "AI_PROVIDER_MISSING"
  | "FFMPEG_UNAVAILABLE"
  | "REQUEST_BODY_TOO_LARGE"
  | "COMPRESSED_FILE_TOO_LARGE"
  | "OUTPUT_TOO_LARGE"
  | "CAPABILITY_UNAVAILABLE"
  | "COMPRESSION_FAILED"
  | "PROCESSING_FAILED"

export const shouldEnforceVercelServerlessBodyLimit = (): boolean => {
  if (typeof window === "undefined") return true
  const host = String(window.location?.hostname || "")
  return host !== "localhost" && host !== "127.0.0.1"
}

export class VaultMediaRequestError extends Error {
  readonly code: VaultMediaRequestErrorCode
  readonly status?: number
  readonly maxBytes?: number
  readonly action: string

  constructor(input: {
    code: VaultMediaRequestErrorCode
    message: string
    action?: string
    status?: number
    maxBytes?: number
  }) {
    super(input.message)
    this.name = "VaultMediaRequestError"
    this.code = input.code
    this.status = input.status
    this.maxBytes = input.maxBytes
    this.action = input.action || ""
  }
}

export const formatVaultMediaBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes < 0) return "unknown size"
  if (bytes < 1024) return `${Math.round(bytes)} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export const formatVaultMediaRequestError = (error: unknown, fallback: string): string => {
  if (error instanceof VaultMediaRequestError) {
    return error.action ? `${error.message} ${error.action}` : error.message
  }
  if (error instanceof Error && error.message.trim()) return error.message
  return fallback
}

export const vaultRequestBodyTooLargeError = (
  byteSize: number,
  maxBytes: number = VERCEL_CLIENT_UPLOAD_LIMIT_BYTES,
): VaultMediaRequestError => new VaultMediaRequestError({
  code: "REQUEST_BODY_TOO_LARGE",
  status: 413,
  maxBytes,
  message: `REQUEST_BODY_TOO_LARGE: This file is ${formatVaultMediaBytes(byteSize)} and exceeds the Vercel serverless ${formatVaultMediaBytes(maxBytes)} request limit.`,
  action: "Use a shorter or smaller source file, or compress it locally before retrying.",
})

export const assertVaultRequestBodyFits = (
  byteSize: number,
  maxBytes: number = VERCEL_CLIENT_UPLOAD_LIMIT_BYTES,
): void => {
  if (Number.isFinite(byteSize) && byteSize > maxBytes) {
    throw vaultRequestBodyTooLargeError(byteSize, maxBytes)
  }
}

export const assertVaultRequestBodyFitsOnServerlessHost = (byteSize: number): void => {
  if (shouldEnforceVercelServerlessBodyLimit()) assertVaultRequestBodyFits(byteSize)
}

const payloadText = (payload: Record<string, unknown> | null, fallback: string): string => {
  if (!payload) return fallback
  if (typeof payload.message === "string" && payload.message.trim()) return payload.message
  if (typeof payload.error === "string" && payload.error.trim()) return payload.error
  return fallback
}

const looksLikeFfmpegFailure = (text: string): boolean =>
  /ffmpeg|video processor|audio extraction/i.test(text)

const looksLikeProviderMissing = (text: string): boolean =>
  /provider key|AI provider|VISION_UNAVAILABLE|TRANSCRIPTION_UNAVAILABLE|not configured/i.test(text)

export const vaultMediaRequestErrorFromResponse = async (
  response: Response,
  fallback: string,
): Promise<VaultMediaRequestError> => {
  const payload = await response.json().catch(() => null) as Record<string, unknown> | null
  const detail = payloadText(payload, `${fallback} (HTTP ${response.status}).`)
  const errorCode = typeof payload?.error === "string" ? payload.error : ""
  const maxBytes = typeof payload?.maxBytes === "number"
    ? payload.maxBytes
    : typeof payload?.maxOutputBytes === "number"
      ? payload.maxOutputBytes
      : undefined

  if (response.status === 401) {
    return new VaultMediaRequestError({
      code: "UNAUTHENTICATED",
      status: 401,
      message: detail.includes("Authentication") || detail.includes("Sign in")
        ? detail
        : "Sign in to use server-backed Vault processing.",
      action: "Sign in and retry this action.",
    })
  }

  if (errorCode === "OUTPUT_TOO_LARGE") {
    const maxOutMb = maxBytes && maxBytes > 0 ? Math.round(maxBytes / 1024 / 1024) : null
    return new VaultMediaRequestError({
      code: "OUTPUT_TOO_LARGE",
      status: response.status,
      maxBytes,
      message: maxOutMb
        ? `OUTPUT_TOO_LARGE: The generated derivative exceeds the ${maxOutMb}MB processing limit.`
        : "OUTPUT_TOO_LARGE: The generated derivative exceeds the processing size limit.",
      action: "Use a shorter clip, a smaller quality setting, or a lower-resolution source and retry.",
    })
  }

  if (response.status === 413 || errorCode === "REQUEST_BODY_TOO_LARGE" || errorCode === "LIMIT_EXCEEDED" || errorCode === "MEDIA_LIMIT_EXCEEDED") {
    if (errorCode === "COMPRESSED_FILE_TOO_LARGE") {
      const maxOutMb = maxBytes && maxBytes > 0 ? Math.round(maxBytes / 1024 / 1024) : null
      return new VaultMediaRequestError({
        code: "COMPRESSED_FILE_TOO_LARGE",
        status: 413,
        maxBytes,
        message: maxOutMb
          ? `COMPRESSED_FILE_TOO_LARGE: Compressed file exceeds the ${maxOutMb}MB analysis limit.`
          : "COMPRESSED_FILE_TOO_LARGE: Compressed file is still too large for analysis.",
        action: "Use a shorter source clip and retry.",
      })
    }
    return new VaultMediaRequestError({
      code: "REQUEST_BODY_TOO_LARGE",
      status: 413,
      maxBytes: maxBytes || VERCEL_SERVERLESS_REQUEST_BODY_LIMIT_BYTES,
      message: errorCode === "REQUEST_BODY_TOO_LARGE" || /4\.5 MB/i.test(detail)
        ? (detail.startsWith("REQUEST_BODY_TOO_LARGE") ? detail : `REQUEST_BODY_TOO_LARGE: ${detail}`)
        : `REQUEST_BODY_TOO_LARGE: ${detail}`,
      action: "Use a shorter or smaller source file, or compress it locally before retrying.",
    })
  }

  if (response.status === 503 || looksLikeFfmpegFailure(detail) || errorCode === "AUDIO_EXTRACTION_UNAVAILABLE") {
    if (looksLikeProviderMissing(detail) || errorCode === "VISION_UNAVAILABLE" || errorCode === "TRANSCRIPTION_UNAVAILABLE") {
      return new VaultMediaRequestError({
        code: "AI_PROVIDER_MISSING",
        status: response.status,
        message: detail,
        action: "Configure VAULT_AI_GEMINI_API_KEY on the API server, then retry.",
      })
    }
    return new VaultMediaRequestError({
      code: "FFMPEG_UNAVAILABLE",
      status: response.status,
      message: looksLikeFfmpegFailure(detail)
        ? detail
        : "FFmpeg is unavailable on this runtime, so server media processing cannot run.",
      action: "Retry on a host with FFmpeg installed. Serverless production currently cannot run FFmpeg.",
    })
  }

  if (looksLikeProviderMissing(detail)) {
    return new VaultMediaRequestError({
      code: "AI_PROVIDER_MISSING",
      status: response.status,
      message: detail,
      action: "Configure VAULT_AI_GEMINI_API_KEY on the API server, then retry.",
    })
  }

  if (looksLikeFfmpegFailure(detail) || errorCode === "COMPRESSION_FAILED" || errorCode === "MEDIA_PROCESSING_FAILED") {
    return new VaultMediaRequestError({
      code: looksLikeFfmpegFailure(detail) ? "FFMPEG_UNAVAILABLE" : "COMPRESSION_FAILED",
      status: response.status,
      message: detail,
      action: looksLikeFfmpegFailure(detail)
        ? "Retry on a host with FFmpeg installed. Serverless production currently cannot run FFmpeg."
        : "Confirm the source media is valid and retry.",
    })
  }

  return new VaultMediaRequestError({
    code: "PROCESSING_FAILED",
    status: response.status,
    message: detail,
    action: "Retry after checking the Vault API server status.",
  })
}
