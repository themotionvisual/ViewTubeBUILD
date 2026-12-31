/**
 * Canonical Gemini model metadata and routing policy.
 *
 * Model availability is credential/region/API dependent; registry membership is not
 * proof that a model is available to a particular key. Pricing entries below preserve
 * the application's existing estimates and are explicitly marked unverified until
 * reconciled with current provider pricing.
 */
export type GeminiCapability =
  | "text" | "image" | "video" | "thinking" | "analysis"
  | "fast-text" | "audio" | "tts" | "live" | "embedding"

export type GeminiModelPricing = {
  inputUsdPer1k: number
  outputUsdPer1k: number
  source: "legacy-app-estimate"
  verified: false
}

export type GeminiModelFamily = "3.0" | "3.1" | "3.5" | "3.6" | "3.8" | "4.0" | "media"

/** Canonical Brain/text default. Google's replacement for gemini-3.1-flash-lite. */
export const DEFAULT_GEMINI_TEXT_MODEL = "gemini-3.5-flash-lite"
export const DEFAULT_GEMINI_TTS_MODEL = "gemini-3.8-flash-tts"
export type GeminiModelTier = "flash" | "pro" | "lite" | "image" | "video" | "audio" | "embedding"

/**
 * A model is `selectable` only when the platform has decided it may serve
 * production traffic. Candidate records exist so the catalogue can be
 * reconciled against provider documentation without presenting an
 * unverified model as available.
 *
 * Registry membership is never proof of availability to a key, project,
 * region or API version. `availability` records what has actually been
 * proven for the current platform credentials.
 */
export type GeminiModelAvailability = "unverified" | "certified" | "unavailable"

export interface GeminiModelMetadata {
  id: string
  displayName: string
  family: GeminiModelFamily
  tier: GeminiModelTier
  capabilities: readonly GeminiCapability[]
  lifecycle: "preview" | "stable" | "legacy" | "candidate"
  costMultiplier: number
  pricing?: GeminiModelPricing
  /** False for candidate records that are catalogued but must not be served. */
  selectable: boolean
  availability: GeminiModelAvailability
}

const legacyPricing = (inputUsdPer1k: number, outputUsdPer1k: number): GeminiModelPricing => ({
  inputUsdPer1k,
  outputUsdPer1k,
  source: "legacy-app-estimate",
  verified: false,
})

export const GEMINI_MODEL_REGISTRY: Readonly<Record<string, GeminiModelMetadata>> = Object.freeze({
  "gemini-3.1-pro-preview": {
    id: "gemini-3.1-pro-preview", displayName: "Gemini 3.1 Pro Preview", family: "3.1",
    tier: "pro", capabilities: ["text", "thinking", "analysis"], lifecycle: "preview",
    selectable: true, availability: "unverified",
    costMultiplier: 15,
    pricing: legacyPricing(0.0035, 0.0105),
  },
  "gemini-3.5-flash-lite": {
    id: "gemini-3.5-flash-lite", displayName: "Gemini 3.5 Flash Lite", family: "3.5",
    tier: "lite", capabilities: ["text", "fast-text"], lifecycle: "stable",
    selectable: true, availability: "unverified",
    costMultiplier: 1,
    pricing: legacyPricing(0.0001, 0.0003),
  },
  "gemini-3.6-flash": {
    id: "gemini-3.6-flash", displayName: "Gemini 3.6 Flash", family: "3.6",
    tier: "flash", capabilities: ["text", "fast-text", "analysis"], lifecycle: "stable",
    selectable: true, availability: "unverified",
    costMultiplier: 2,
    pricing: legacyPricing(0.0004, 0.0012),
  },
  "gemini-3.8-flash": {
    id: "gemini-3.8-flash", displayName: "Gemini 3.8 Flash", family: "3.8",
    tier: "flash", capabilities: ["text", "fast-text", "analysis"], lifecycle: "stable",
    selectable: true, availability: "unverified",
    costMultiplier: 2,
    pricing: legacyPricing(0.0004, 0.0012),
  },
  "gemini-3.8-flash-tts": {
    id: "gemini-3.8-flash-tts", displayName: "Gemini 3.8 Flash TTS", family: "3.8",
    tier: "audio", capabilities: ["tts"], lifecycle: "stable",
    selectable: true, availability: "unverified",
    costMultiplier: 2,
  },
  "gemini-3.8-flash-lite-tts": {
    id: "gemini-3.8-flash-lite-tts", displayName: "Gemini 3.8 Flash Lite TTS", family: "3.8",
    tier: "audio", capabilities: ["tts"], lifecycle: "stable",
    selectable: true, availability: "unverified",
    costMultiplier: 1,
  },
  "gemini-3.1-flash-lite": {
    id: "gemini-3.1-flash-lite", displayName: "Gemini 3.1 Flash Lite (deprecated)", family: "3.1",
    tier: "lite", capabilities: ["text", "fast-text"], lifecycle: "legacy",
    selectable: true, availability: "unverified",
    costMultiplier: 1,
    pricing: legacyPricing(0.0001, 0.0003),
  },
  "gemini-3.1-flash-image-preview": {
    id: "gemini-3.1-flash-image-preview", displayName: "Gemini 3.1 Flash Image Preview", family: "3.1",
    tier: "image", capabilities: ["image", "text"], lifecycle: "preview",
    selectable: true, availability: "unverified",
    costMultiplier: 5,
    pricing: legacyPricing(0.001, 0.005),
  },
  "gemini-3-flash-preview": {
    id: "gemini-3-flash-preview", displayName: "Gemini 3 Flash Preview", family: "3.0",
    tier: "flash", capabilities: ["text", "video", "audio"], lifecycle: "preview",
    selectable: true, availability: "unverified",
    costMultiplier: 2,
    pricing: legacyPricing(0.0004, 0.0012),
  },
  "gemini-3.1-pro": {
    id: "gemini-3.1-pro", displayName: "Gemini 3.1 Pro", family: "3.1",
    tier: "pro", capabilities: ["text", "thinking", "analysis"], lifecycle: "stable",
    selectable: true, availability: "unverified",
    costMultiplier: 15,
    pricing: legacyPricing(0.0035, 0.0105),
  },
  "gemini-3.1-flash": {
    id: "gemini-3.1-flash", displayName: "Gemini 3.1 Flash", family: "3.1",
    tier: "flash", capabilities: ["text", "fast-text"], lifecycle: "stable",
    selectable: true, availability: "unverified",
    costMultiplier: 1.5,
    pricing: legacyPricing(0.00035, 0.00105),
  },
  "gemini-3.0-pro": {
    id: "gemini-3.0-pro", displayName: "Gemini 3.0 Pro (legacy)", family: "3.0",
    tier: "pro", capabilities: ["text", "thinking", "analysis"], lifecycle: "legacy",
    selectable: true, availability: "unverified",
    costMultiplier: 10,
    pricing: legacyPricing(0.003, 0.009),
  },
  "gemini-3.0-flash": {
    id: "gemini-3.0-flash", displayName: "Gemini 3.0 Flash (legacy)", family: "3.0",
    tier: "flash", capabilities: ["text", "fast-text"], lifecycle: "legacy",
    selectable: true, availability: "unverified",
    costMultiplier: 1,
    pricing: legacyPricing(0.0003, 0.0009),
  },
})

/**
 * Candidate models catalogued from the 2026-12-09 provider modernization
 * inventory. None of these are selectable. They carry no pricing because no
 * rate has been verified against the actual provider account, and the AI
 * Platform & Monetization domain forbids fabricating prices for unverified
 * models. Promotion requires: exact API surface check, live availability for
 * the platform key, quality/latency evaluation, and an effective-dated rate.
 */
const candidate = (
  id: string,
  displayName: string,
  family: GeminiModelFamily,
  tier: GeminiModelTier,
  capabilities: readonly GeminiCapability[],
): GeminiModelMetadata => ({
  id, displayName, family, tier, capabilities,
  lifecycle: "candidate", costMultiplier: 0, selectable: false, availability: "unverified",
})

export const GEMINI_CANDIDATE_MODELS: Readonly<Record<string, GeminiModelMetadata>> = Object.freeze({
  "gemini-4-hydrogen": candidate("gemini-4-hydrogen", "Gemini 4 Hydrogen", "4.0", "flash", ["text", "fast-text", "analysis"]),
  "gemini-4-neon": candidate("gemini-4-neon", "Gemini 4 Neon", "4.0", "flash", ["text", "thinking", "analysis"]),
  "gemini-4-carbon": candidate("gemini-4-carbon", "Gemini 4 Carbon", "4.0", "pro", ["text", "thinking", "analysis"]),
  "gemini-4-argon": candidate("gemini-4-argon", "Gemini 4 Argon", "4.0", "pro", ["text", "thinking", "analysis"]),
  "gemini-nano-banana-3": candidate("gemini-nano-banana-3", "Nano Banana 3", "media", "image", ["image", "text"]),
  "gemini-nano-banana-2.1": candidate("gemini-nano-banana-2.1", "Nano Banana 2.1", "media", "image", ["image", "text"]),
  "gemini-3-pro-image": candidate("gemini-3-pro-image", "Gemini 3 Pro Image", "media", "image", ["image", "text"]),
  "gemini-omni-1.2-flash": candidate("gemini-omni-1.2-flash", "Gemini Omni 1.2 Flash", "media", "video", ["video", "text"]),
  "gemini-3.8-live": candidate("gemini-3.8-live", "Gemini 3.8 Live", "3.8", "audio", ["live", "audio"]),
  "gemini-3.5-transcribe": candidate("gemini-3.5-transcribe", "Gemini 3.5 Transcribe", "3.5", "audio", ["audio"]),
  "gemini-embedding-2": candidate("gemini-embedding-2", "Gemini Embedding 2", "media", "embedding", ["embedding"]),
})

/** Selectable models only: the closest thing this repository has to a safe list. */
export const listSelectableGeminiModels = (): GeminiModelMetadata[] =>
  Object.values(GEMINI_MODEL_REGISTRY).filter((model) => model.selectable)

export const isGeminiModelSelectable = (modelId: string): boolean => {
  const metadata = getGeminiModel(modelId)
  return Boolean(metadata?.selectable)
}

export const getGeminiCandidateModel = (modelId: string): GeminiModelMetadata | undefined =>
  GEMINI_CANDIDATE_MODELS[normalizeGeminiModelId(modelId)]

// --- Provider SDK compatibility ------------------------------------------------
//
// The Gemini SDK version, the Google API version, the provider model ID and the
// model lifecycle are four distinct version concepts. This gate only answers
// "can this installed SDK speak the API surface we intend to use", so a
// dependency bump cannot silently enable callers against an unsupported API.

const SDK_REQUIREMENTS = Object.freeze({
  package: "@google/genai",
  /** Minimum for the GenerateContent surface currently used by production callers. */
  minimumForGenerateContent: "1.46.0",
  /** Minimum stated by Google's Interactions API migration guide. */
  minimumForInteractionsApi: "3.8.0",
})

export type GeminiSdkCompatibility =
  | { status: "ok"; installed: string; supportedApis: readonly string[] }
  | { status: "interactions_api_blocked"; installed: string; required: string; supportedApis: readonly string[] }
  | { status: "unsupported"; installed: string; required: string; supportedApis: readonly string[] }

export const parseSemver = (value: string): [number, number, number] | null => {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(String(value ?? "").trim().replace(/^[^\d]*/, ""))
  if (!match) return null
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

export const compareSemver = (left: string, right: string): number => {
  const a = parseSemver(left)
  const b = parseSemver(right)
  if (!a || !b) return Number.NaN
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] < b[index] ? -1 : 1
  }
  return 0
}

/**
 * Fails closed: an unparseable version is never treated as compatible.
 */
export const assessGeminiSdkCompatibility = (installedVersion: string): GeminiSdkCompatibility => {
  const installed = String(installedVersion ?? "").trim()
  const compare = compareSemver(installed, SDK_REQUIREMENTS.minimumForInteractionsApi)
  if (Number.isNaN(compare)) {
    return { status: "unsupported", installed, required: SDK_REQUIREMENTS.minimumForGenerateContent, supportedApis: [] }
  }
  if (compare < 0) {
    return {
      status: "interactions_api_blocked",
      installed,
      required: SDK_REQUIREMENTS.minimumForInteractionsApi,
      supportedApis: ["generateContent"],
    }
  }
  return { status: "ok", installed, supportedApis: ["generateContent", "interactions"] }
}

export const GEMINI_SDK_REQUIREMENTS = SDK_REQUIREMENTS

const MODEL_ALIASES: Readonly<Record<string, string>> = Object.freeze({
  "gemini-3.1-flash-latest": "gemini-3.1-flash",
  "gemini-3.1-pro-latest": "gemini-3.1-pro",
  // Explicit legacy provider IDs used by the bounded compatibility map.
  "gemini-2.5-pro": "gemini-3.8-flash",
  "gemini-1.5-pro-latest": "gemini-3.1-pro-preview",
  "gemini-2.5-flash": "gemini-3.5-flash-lite",
  "gemini-1.5-flash-latest": "gemini-3.5-flash-lite",
  "gemini-2.0-flash": "gemini-3.6-flash",
  "gemini-2.0-flash-001": "gemini-3.6-flash",
  "gemini-2.0-flash-lite": "gemini-3.5-flash-lite",
  "gemini-3.5-flash": "gemini-3.6-flash",
  "gemini-3.7-flash": "gemini-3.8-flash",
  "gemini-3.1-flash-lite-preview": "gemini-3.5-flash-lite",
  "gemini-3.1-flash-tts-preview": "gemini-3.8-flash-tts",
  "gemini-2.5-flash-preview-tts": "gemini-3.8-flash-tts",
  "gemini-2.5-pro-preview-tts": "gemini-3.8-flash-tts",
})

/**
 * Persisted creator preferences that should move forward automatically.
 * gemini-3.1-flash-lite remains callable until Google's May 2027 shutdown, but
 * stored defaults migrate to the official replacement so users are not stuck.
 */
export const DEPRECATED_GEMINI_MODEL_MIGRATIONS: Readonly<Record<string, string>> = Object.freeze({
  "gemini-3.1-flash-lite": DEFAULT_GEMINI_TEXT_MODEL,
  "gemini-3.1-flash-lite-preview": DEFAULT_GEMINI_TEXT_MODEL,
  "gemini-2.5-flash": DEFAULT_GEMINI_TEXT_MODEL,
  "gemini-2.5-flash-lite": DEFAULT_GEMINI_TEXT_MODEL,
  "gemini-2.0-flash": "gemini-3.6-flash",
  "gemini-2.0-flash-001": "gemini-3.6-flash",
  "gemini-2.0-flash-lite": DEFAULT_GEMINI_TEXT_MODEL,
  "gemini-1.5-flash-latest": DEFAULT_GEMINI_TEXT_MODEL,
  "gemini-3.5-flash": "gemini-3.6-flash",
  "gemini-3.7-flash": "gemini-3.8-flash",
  "gemini-2.5-pro": "gemini-3.8-flash",
  "gemini-3.1-flash-tts-preview": DEFAULT_GEMINI_TTS_MODEL,
  "gemini-2.5-flash-preview-tts": DEFAULT_GEMINI_TTS_MODEL,
  "gemini-2.5-pro-preview-tts": DEFAULT_GEMINI_TTS_MODEL,
})

export const migratePersistedGeminiModelId = (modelId: string | null | undefined): string => {
  const normalized = normalizeGeminiModelId(String(modelId ?? "").trim() || DEFAULT_GEMINI_TEXT_MODEL)
  return DEPRECATED_GEMINI_MODEL_MIGRATIONS[normalized] ?? normalized
}

export const normalizeGeminiModelId = (modelId: string): string => {
  const normalized = String(modelId ?? "").trim().replace(/^models\//i, "")
  return MODEL_ALIASES[normalized] ?? normalized
}

export const getGeminiModel = (modelId: string): GeminiModelMetadata | undefined =>
  GEMINI_MODEL_REGISTRY[normalizeGeminiModelId(modelId)]

/** Canonicalizes only registered IDs and explicit aliases; unknown IDs remain unknown. */
export const canonicalizeGeminiModelId = (modelId: string): string =>
  normalizeGeminiModelId(modelId)

export type GeminiSubstitutionReason =
  | "honoured" | "capability_requires_model" | "capability_policy_override"

export interface GeminiModelResolution {
  capability: GeminiCapability
  requested: string
  served: string
  substituted: boolean
  reason: GeminiSubstitutionReason
}

const MODALITY_REQUIRED: Partial<Record<GeminiCapability, string>> = {
  image: "gemini-3.1-flash-image-preview",
  video: "gemini-3-flash-preview",
  audio: "gemini-3-flash-preview",
}
const CAPABILITY_POLICY: Partial<Record<GeminiCapability, string>> = {
  thinking: "gemini-3.1-pro-preview",
  analysis: "gemini-3.1-pro-preview",
  text: DEFAULT_GEMINI_TEXT_MODEL,
  "fast-text": DEFAULT_GEMINI_TEXT_MODEL,
  tts: DEFAULT_GEMINI_TTS_MODEL,
}

export const resolveGeminiModel = (input: {
  preference: string
  capability: GeminiCapability
}): GeminiModelResolution => {
  const requested = normalizeGeminiModelId(input.preference)
  const metadata = getGeminiModel(requested)
  // A catalogued candidate is known but not approved to serve traffic. It is
  // deliberately treated differently from an unknown ID: unknown IDs stay
  // unknown (bounded compatibility), candidates are diverted to policy.
  const unselectable = metadata ? !metadata.selectable : Boolean(GEMINI_CANDIDATE_MODELS[requested])
  const required = MODALITY_REQUIRED[input.capability]
  const policy = CAPABILITY_POLICY[input.capability]
  // Modality constraints always win. Otherwise honor a known compatible user
  // choice; only apply the capability default when metadata proves
  // incompatibility or the requested model is not selectable.
  const served = required
    ?? (unselectable
      ? policy ?? requested
      : !metadata || metadata.capabilities.includes(input.capability)
        ? requested
        : policy ?? requested)
  const reason: GeminiSubstitutionReason = required
    ? "capability_requires_model"
    : served !== requested
      ? "capability_policy_override"
      : "honoured"
  return {
    capability: input.capability,
    requested,
    served,
    substituted: served !== requested,
    reason,
  }
}

export const isGeminiSubstitutionSurprising = (resolution: GeminiModelResolution): boolean =>
  resolution.substituted && resolution.reason === "capability_policy_override"

export interface GeminiGenerationSettings {
  temperature?: number
  topP?: number
  topK?: number
  maxOutputTokens?: number
  responseMimeType?: "text/plain" | "application/json"
  thinkingLevel?: "LOW" | "MEDIUM" | "HIGH"
}

export interface GeminiGenerationProfileResolution {
  capability: GeminiCapability
  modelId?: string
  settings: GeminiGenerationSettings
  sources: Partial<Record<keyof GeminiGenerationSettings, "platform" | "capability" | "user" | "task">>
}

/** Platform baseline is intentionally conservative; feature callers may supply capability, user, and task layers. */
const PLATFORM_GENERATION_DEFAULTS: GeminiGenerationSettings = {
  temperature: 0.7,
  topP: 0.95,
  maxOutputTokens: 2048,
}

const CAPABILITY_GENERATION_DEFAULTS: Partial<Record<GeminiCapability, GeminiGenerationSettings>> = {
  "fast-text": { temperature: 0.25, maxOutputTokens: 1024 },
  analysis: { temperature: 0.2, maxOutputTokens: 4096 },
  thinking: { temperature: 0.4, maxOutputTokens: 4096, thinkingLevel: "HIGH" },
  image: { temperature: 0.7 },
  video: { temperature: 0.3 },
  audio: { temperature: 0.3 },
  tts: { temperature: 0.5 },
  live: { temperature: 0.5 },
}

const validateGenerationSettings = (
  capability: GeminiCapability,
  modelId: string | undefined,
  settings: GeminiGenerationSettings,
): void => {
  if (settings.temperature !== undefined && (!Number.isFinite(settings.temperature) || settings.temperature < 0 || settings.temperature > 2)) {
    throw new Error("Gemini temperature must be between 0 and 2.")
  }
  if (settings.topP !== undefined && (!Number.isFinite(settings.topP) || settings.topP < 0 || settings.topP > 1)) {
    throw new Error("Gemini topP must be between 0 and 1.")
  }
  if (settings.topK !== undefined && (!Number.isInteger(settings.topK) || settings.topK < 1)) {
    throw new Error("Gemini topK must be a positive integer.")
  }
  if (settings.maxOutputTokens !== undefined && (!Number.isInteger(settings.maxOutputTokens) || settings.maxOutputTokens < 1)) {
    throw new Error("Gemini maxOutputTokens must be a positive integer.")
  }
  if (settings.thinkingLevel && capability !== "thinking" && capability !== "analysis") {
    throw new Error("Thinking level can only be set for thinking or analysis capabilities.")
  }
  if (modelId) {
    const metadata = getGeminiModel(modelId)
    if (metadata && !metadata.capabilities.includes(capability)) {
      throw new Error(`Gemini model "${modelId}" does not declare the "${capability}" capability.`)
    }
  }
}

/**
 * Resolves generation settings in the documented order:
 * platform defaults → capability profile → user preference → task override.
 * Task overrides are last by design, but all merged values are validated before use.
 */
export const resolveGeminiGenerationProfile = (input: {
  capability: GeminiCapability
  modelId?: string
  userSettings?: GeminiGenerationSettings
  taskOverride?: GeminiGenerationSettings
}): GeminiGenerationProfileResolution => {
  const settings: GeminiGenerationSettings = { ...PLATFORM_GENERATION_DEFAULTS }
  const sources: GeminiGenerationProfileResolution["sources"] = {}

  for (const key of Object.keys(PLATFORM_GENERATION_DEFAULTS) as (keyof GeminiGenerationSettings)[]) {
    sources[key] = "platform"
  }
  const layers: Array<[ "capability" | "user" | "task", GeminiGenerationSettings | undefined ]> = [
    ["capability", CAPABILITY_GENERATION_DEFAULTS[input.capability]],
    ["user", input.userSettings],
    ["task", input.taskOverride],
  ]
  for (const [source, layer] of layers) {
    if (!layer) continue
    for (const key of Object.keys(layer) as (keyof GeminiGenerationSettings)[]) {
      const value = layer[key]
      if (value !== undefined) {
        Object.assign(settings, { [key]: value })
        sources[key] = source
      }
    }
  }

  validateGenerationSettings(input.capability, input.modelId, settings)
  return { capability: input.capability, modelId: input.modelId, settings, sources }
}

export interface GeminiExecutionAttempt<T> {
  response: T
  servedModel: string
  attempts: number
}

export interface GeminiExecutionFallbackInput<T> {
  modelCandidates: readonly string[]
  execute: (modelId: string) => Promise<T>
  classify?: (error: unknown) => GeminiFailureClassification
  onFallback?: (event: { sourceModel: string; fallbackModel: string; reason: GeminiFailureClassification["kind"]; attempt: number }) => void
}

/**
 * Execute a bounded, ordered provider candidate list. Authentication, permission,
 * quota, and unknown failures are terminal. Transient failures get one retry;
 * unsupported-model failures may advance through the supplied capability-safe list.
 */
export const executeGeminiWithFallback = async <T>(
  input: GeminiExecutionFallbackInput<T>,
): Promise<GeminiExecutionAttempt<T>> => {
  if (input.modelCandidates.length === 0) throw new Error("No Gemini model candidates were supplied.")
  let transientRetries = 0
  let lastError: unknown
  for (let index = 0; index < input.modelCandidates.length; index += 1) {
    const modelId = input.modelCandidates[index]
    try {
      const response = await input.execute(modelId)
      return { response, servedModel: modelId, attempts: index + 1 }
    } catch (error) {
      lastError = error
      const failure = (input.classify ?? ((value) => classifyGeminiFailure(
        value && typeof value === "object"
          ? value as { status?: unknown; code?: unknown; message?: unknown }
          : { message: String(value) },
      )))(error)
      const nextModel = input.modelCandidates[index + 1]
      if (!failure.fallbackAllowed || !nextModel) throw error
      if (failure.kind === "transient") {
        if (transientRetries >= 1) throw error
        transientRetries += 1
      }
      input.onFallback?.({
        sourceModel: modelId,
        fallbackModel: nextModel,
        reason: failure.kind,
        attempt: index + 1,
      })
    }
  }
  throw lastError
}

export const pickGeminiGenerationOverrides = (
  config: Record<string, unknown> | undefined,
): GeminiGenerationSettings => {
  const keys: Array<keyof GeminiGenerationSettings> = [
    "temperature", "topP", "topK", "maxOutputTokens", "responseMimeType",
  ]
  const overrides: GeminiGenerationSettings = {}
  for (const key of keys) {
    const value = config?.[key]
    if (value !== undefined) Object.assign(overrides, { [key]: value })
  }
  return overrides
}

export type GeminiFailureClassification = {
  kind: "authentication" | "permission" | "quota" | "unsupported_model" | "transient" | "unknown"
  fallbackAllowed: boolean
}

export const classifyGeminiFailure = (error: { status?: unknown; code?: unknown; message?: unknown }): GeminiFailureClassification => {
  const status = Number(error?.status ?? error?.code)
  const message = String(error?.message ?? "")
  if (status === 401 || /invalid api key|unauthenticated/i.test(message)) {
    return { kind: "authentication", fallbackAllowed: false }
  }
  if (status === 403 || /permission denied|forbidden/i.test(message)) {
    return { kind: "permission", fallbackAllowed: false }
  }
  if (status === 429 || /quota|rate.?limit|resource exhausted/i.test(message)) {
    return { kind: "quota", fallbackAllowed: false }
  }
  if (status === 404 || /model.+(not found|not supported)|unsupported model/i.test(message)) {
    return { kind: "unsupported_model", fallbackAllowed: true }
  }
  if (status >= 500 || /timeout|temporar|unavailable|network/i.test(message)) {
    return { kind: "transient", fallbackAllowed: true }
  }
  return { kind: "unknown", fallbackAllowed: false }
}
