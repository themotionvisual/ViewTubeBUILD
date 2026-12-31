/**
 * Creator-facing Gemini provider failure copy.
 *
 * Classification stays separate from generation: 401/400 invalid keys, 403
 * permission/billing/referrer denials, and 429 quota exhaustion need different
 * remedies. Raw provider payloads are never returned to the UI.
 */

export type GeminiProviderFailureKind =
  | "authentication"
  | "permission"
  | "quota"
  | "unsupported_model"
  | "transient"
  | "unknown"

export interface GeminiProviderFailureExplanation {
  kind: GeminiProviderFailureKind
  headline: string
  detail: string
  action: string
}

const asRecord = (error: unknown): Record<string, unknown> =>
  error && typeof error === "object" ? error as Record<string, unknown> : {}

export const readGeminiProviderError = (error: unknown): { status: number; message: string } => {
  const value = asRecord(error)
  const nested = asRecord(value.error)
  const status = Number(value.status ?? value.code ?? nested.status ?? nested.code)
  const message = String(value.message ?? nested.message ?? error ?? "")
  return { status: Number.isFinite(status) ? status : 0, message }
}

export const classifyGeminiProviderFailure = (error: unknown): GeminiProviderFailureKind => {
  const { status, message } = readGeminiProviderError(error)
  const text = message.toLowerCase()

  if (
    status === 401 ||
    /api[_ -]?key[_ -]?invalid|invalid api key|unauthenticated|unauthorized|authentication failed|invalid credential/.test(text)
  ) {
    return "authentication"
  }

  if (
    status === 403 ||
    /permission denied|forbidden|access not configured|billing|referer|referrer|api[_ -]?key[_ -]?service[_ -]?blocked/.test(text)
  ) {
    return "permission"
  }

  if (status === 429 || /quota|rate.?limit|resource exhausted|too many requests/.test(text)) {
    return "quota"
  }

  if (status === 404 || /model.+(not found|not supported)|unsupported model/.test(text)) {
    return "unsupported_model"
  }

  if (status >= 500 || /timeout|temporar|unavailable|network|failed to fetch/.test(text)) {
    return "transient"
  }

  return "unknown"
}

export const explainGeminiProviderFailure = (error: unknown): GeminiProviderFailureExplanation => {
  const kind = classifyGeminiProviderFailure(error)
  if (kind === "authentication") {
    return {
      kind,
      headline: "Google rejected this Gemini API key",
      detail: "Live Brain generation failed because Google did not accept the saved key. The answer below is local guidance only.",
      action: "Paste a fresh key from Google AI Studio, then try again.",
    }
  }
  if (kind === "permission") {
    return {
      kind,
      headline: "Google blocked this Gemini request (HTTP 403)",
      detail: "Live Brain generation failed because Google denied the key or project. This is usually billing suspended or disabled, the Gemini API not enabled, or an HTTP referrer / API restriction. The answer below is local guidance only.",
      action: "In Google AI Studio, check billing status, enable the Gemini API, and review key restrictions for viewtube.live.",
    }
  }
  if (kind === "quota") {
    return {
      kind,
      headline: "Gemini quota is exhausted",
      detail: "Google accepted the key but refused generation because the quota or rate limit is spent. The answer below is local guidance only.",
      action: "Wait for the quota window to reset, raise the limit in Google AI Studio, or use a different key.",
    }
  }
  if (kind === "unsupported_model") {
    return {
      kind,
      headline: "The selected Gemini model is unavailable",
      detail: "Google could not serve the requested model for this key. The answer below is local guidance only.",
      action: "Choose another model in Settings, then try again.",
    }
  }
  if (kind === "transient") {
    return {
      kind,
      headline: "Gemini is temporarily unavailable",
      detail: "Live Brain generation failed because the provider or network did not complete the request. The answer below is local guidance only.",
      action: "Retry in a moment. If it keeps failing, test the API key in Settings.",
    }
  }
  return {
    kind,
    headline: "Live Brain generation failed",
    detail: "ViewTube could not complete a Gemini request, so this answer is local guidance only.",
    action: "Check the Gemini API key, Google AI Studio billing, and key restrictions, then try again.",
  }
}

export const formatGeminiProviderFailureNotice = (error: unknown): string => {
  const explanation = explainGeminiProviderFailure(error)
  return `${explanation.headline}. ${explanation.detail} ${explanation.action}`
}

export const prependGeminiProviderFailureNotice = (text: string, error: unknown): string => {
  const notice = formatGeminiProviderFailureNotice(error)
  const body = String(text || "").trim()
  return body ? `${notice}\n\n${body}` : notice
}

const GEMINI_GATEWAY_FAILURE = Symbol.for("viewtube.geminiGatewayFailure")

/** Tag an error that came from the Gemini model gateway so later catches can distinguish it. */
export const markGeminiGatewayFailure = (error: unknown): unknown => {
  if (error && typeof error === "object") {
    try {
      Object.defineProperty(error, GEMINI_GATEWAY_FAILURE, { value: true, configurable: true })
      return error
    } catch {
      // Fall through and wrap untaggable values.
    }
  }
  const wrapped = new Error(error instanceof Error ? error.message : String(error ?? "Gemini gateway failure"))
  Object.defineProperty(wrapped, GEMINI_GATEWAY_FAILURE, { value: true })
  ;(wrapped as Error & { cause?: unknown }).cause = error
  return wrapped
}

export const isGeminiGatewayFailure = (error: unknown): boolean =>
  Boolean(error && typeof error === "object" && (error as Record<PropertyKey, unknown>)[GEMINI_GATEWAY_FAILURE])

/** Attach a creator-facing Gemini notice only when the failure is known to be a gateway/model error. */
export const geminiProviderFailureNoticeFor = (error: unknown): string | undefined =>
  isGeminiGatewayFailure(error) ? formatGeminiProviderFailureNotice(error) : undefined
