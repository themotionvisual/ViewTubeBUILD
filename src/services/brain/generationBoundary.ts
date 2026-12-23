/**
 * Task 12 — one generation boundary.
 *
 * The repository already funnels provider SDK access through
 * `src/services/gemini.ts`; a static scan finds exactly two files that touch the
 * Google SDK directly (the generation module itself and the key-validation
 * probe). What it did not have was a shared envelope: every caller invented its
 * own request shape, and nothing recorded which model actually served a call.
 *
 * This module is the shape, not another runtime. It defines:
 *
 *   - the request envelope a caller must build before generation,
 *   - the receipt a caller gets back, including the served model and the
 *     provider-reported usage,
 *   - the registry of governed operations, which names the single owner module
 *     for each modality.
 *
 * Enforcement lives in `__tests__/generationBoundaryGuard.test.ts`: a new file
 * that constructs a provider client or calls the SDK directly fails CI.
 */

export type GenerationApiSurface = "generate_content" | "interactions" | "modality_adapter"

export type GovernedModality =
  | "text"
  | "structured"
  | "image"
  | "video"
  | "tts"
  | "transcription"
  | "live"
  | "embedding"

export interface GenerationEnvelope {
  /** Stable per user action; shared by every provider attempt in the fallback chain. */
  operationId: string
  modality: GovernedModality
  /** What was asked for, which may not be what served the call. */
  requestedModel: string
  capability: string
  promptId: string | null
  promptVersion: string | null
  /** Callers pass their own correlation ids through unchanged. */
  metadata: Record<string, unknown>
}

export interface ProviderUsage {
  inputTokens: number
  outputTokens: number
  /** Units for priced-by-unit modalities (images, seconds of audio/video). */
  mediaUnits?: number
  /** True when the numbers are a caller estimate rather than provider-reported. */
  estimated: boolean
}

export interface GenerationReceipt {
  operationId: string
  modality: GovernedModality
  requestedModel: string
  servedModel: string
  apiSurface: GenerationApiSurface
  usage: ProviderUsage
  /** Where the served identity came from: provider metadata, fallback, or the request. */
  servedModelSource: "provider" | "fallback" | "requested"
  promptId: string | null
  promptVersion: string | null
  completedAtIso: string
}

const asTokenCount = (value: unknown): number => {
  const numeric = Number(value)
  return Number.isFinite(numeric) && numeric > 0 ? Math.round(numeric) : 0
}

export const newOperationId = (): string =>
  `op_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`

export const buildGenerationEnvelope = (input: {
  modality: GovernedModality
  requestedModel: string
  capability: string
  promptId?: string | null
  promptVersion?: string | null
  operationId?: string
  metadata?: Record<string, unknown>
}): GenerationEnvelope => ({
  operationId: input.operationId && input.operationId.trim() ? input.operationId.trim() : newOperationId(),
  modality: input.modality,
  requestedModel: input.requestedModel,
  capability: input.capability,
  promptId: input.promptId ?? null,
  promptVersion: input.promptVersion ?? null,
  metadata: input.metadata ?? {},
})

/**
 * Reads provider usage without pretending to know more than the provider said.
 * A response with no `usageMetadata` yields `estimated: true` so the ledger can
 * label the charge honestly (see `localCreditEstimate` in services/gemini.ts).
 */
export const readProviderUsage = (usageMetadata: Record<string, unknown> | null | undefined): ProviderUsage => {
  const usage = usageMetadata ?? {}
  const inputTokens = asTokenCount(usage.promptTokenCount ?? usage.inputTokenCount)
  const outputTokens = asTokenCount(usage.candidatesTokenCount ?? usage.outputTokenCount ?? usage.totalTokenCount)
  const mediaUnits = asTokenCount(usage.mediaUnits ?? usage.imageCount ?? usage.audioSeconds)
  return {
    inputTokens,
    outputTokens,
    ...(mediaUnits > 0 ? { mediaUnits } : {}),
    estimated: inputTokens === 0 && outputTokens === 0 && mediaUnits === 0,
  }
}

export const buildGenerationReceipt = (input: {
  envelope: GenerationEnvelope
  servedModel: string
  requestedModelResolved?: string
  apiSurface: GenerationApiSurface
  usage: ProviderUsage
  metadata?: Record<string, unknown>
}): GenerationReceipt => {
  const requested = input.requestedModelResolved ?? input.envelope.requestedModel
  const served = input.servedModel || requested
  const servedModelSource: GenerationReceipt["servedModelSource"] = !input.servedModel
    ? "requested"
    : served === requested
      ? "requested"
      : "fallback"
  return {
    operationId: input.envelope.operationId,
    modality: input.envelope.modality,
    requestedModel: requested,
    servedModel: served,
    apiSurface: input.apiSurface,
    usage: input.usage,
    servedModelSource,
    promptId: input.envelope.promptId,
    promptVersion: input.envelope.promptVersion,
    completedAtIso: new Date().toISOString(),
  }
}

/**
 * The governed operation table. Each modality has exactly one owner module; a
 * second module serving the same modality is the drift this task exists to stop.
 */
export const GOVERNED_OPERATIONS: Readonly<
  Record<
    string,
    { modality: GovernedModality; apiSurface: GenerationApiSurface; ownerModule: string; description: string }
  >
> = Object.freeze({
  "text.generate": {
    modality: "text",
    apiSurface: "generate_content",
    ownerModule: "src/services/gemini.ts",
    description: "Canonical text and JSON generation through the Brain gateway.",
  },
  "structured.generate": {
    modality: "structured",
    apiSurface: "generate_content",
    ownerModule: "src/services/brain/runtime/BrainModelGateway.ts",
    description: "Structured Brain responses; the only provider-neutral read path.",
  },
  "image.generate": {
    modality: "image",
    apiSurface: "modality_adapter",
    ownerModule: "src/services/gemini.ts",
    description: "Thumbnail and image assets. Candidate image models stay unselectable.",
  },
  "video.generate": {
    modality: "video",
    apiSurface: "interactions",
    ownerModule: "src/services/gemini.ts",
    description: "Video generation; requires an SDK with Interactions support.",
  },
  "tts.synthesize": {
    modality: "tts",
    apiSurface: "modality_adapter",
    ownerModule: "src/services/gemini.ts",
    description: "Speech synthesis for narration and previews.",
  },
  "audio.transcribe": {
    modality: "transcription",
    apiSurface: "modality_adapter",
    ownerModule: "src/services/gemini.ts",
    description: "Transcription of uploaded or captured audio.",
  },
})

/**
 * Files allowed to construct a provider client or call the SDK directly. Adding
 * a file here is a reviewed decision, not a formality: it is the list of places
 * where metering and provenance can be bypassed.
 */
export const DIRECT_PROVIDER_FILES: Readonly<Record<string, string>> = Object.freeze({
  "src/services/gemini.ts": "The single generation module: one client, one metering path, one receipt shape.",
  "src/context/GeminiKeyContext.tsx": "Key validation probe; issues a minimal call to prove a key works before it is stored.",
})

// --- Receipt store -------------------------------------------------------------
//
// A small in-memory ring so the Brain surface can show "answered by <model>" and
// support can see which model actually served a request. It is deliberately not
// persisted: receipts are diagnostics, and durable provenance belongs with the
// operation record, not localStorage.

const RECEIPT_LIMIT = 50
const receipts: GenerationReceipt[] = []

export const recordGenerationReceipt = (receipt: GenerationReceipt): GenerationReceipt => {
  receipts.push(receipt)
  if (receipts.length > RECEIPT_LIMIT) receipts.splice(0, receipts.length - RECEIPT_LIMIT)
  return receipt
}

export const recentGenerationReceipts = (limit = RECEIPT_LIMIT): GenerationReceipt[] =>
  receipts.slice(-Math.max(1, Math.min(limit, RECEIPT_LIMIT)))

export const findGenerationReceipt = (operationId: string): GenerationReceipt | null =>
  receipts.find((receipt) => receipt.operationId === operationId) ?? null

export const clearGenerationReceipts = (): void => {
  receipts.length = 0
}
