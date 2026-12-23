// Dated provider rate catalog in USD. INTERNAL ONLY.
//
// Never import this module from client code and never return its fields from an
// account API. Users see credits, tokens and tier names; provider cost, markup
// and margin stay on the server (see ai-credit-charge.mjs redaction helpers).
//
// Every row is marked `verified: false`: figures come from the 2026-12-09
// research reports and a web check, not from a Google invoice. The charge
// module refuses unverified rows unless the caller opts in explicitly, so an
// unverified rate cannot silently bill hosted credits.
//
// Windows are half-open: a row applies when effectiveFrom <= at < effectiveTo.
// Rows exist for the post-2027-01-01 prices the beta will deploy against and,
// where a model has an introductory price, the introductory row ends on
// 2026-12-31 so it can never price a post-launch call.

export const RATE_CATALOG_VERSION = "2026-12-09";

const FROM = "2026-12-01T00:00:00.000Z";
const NEW_YEAR = "2027-01-01T00:00:00.000Z";

const row = (modelId, fields) =>
  Object.freeze({
    modelId,
    currency: "usd",
    unit: "1m_tokens",
    inputUsd: null,
    outputUsd: null,
    cachedInputUsd: null,
    longContext: null,
    effectiveFrom: FROM,
    effectiveTo: null,
    lifecycle: "active",
    replacement: null,
    verified: false,
    source: "research-2026-12-09",
    ...fields,
  });

export const TOKEN_RATES = Object.freeze([
  row("gemini-3.5-flash-lite", { inputUsd: 0.3, outputUsd: 2.5 }),
  row("gemini-3.5-flash", { inputUsd: 1.5, outputUsd: 9, source: "third-party tracker" }),
  row("gemini-3.1-flash-lite", {
    inputUsd: 0.25, outputUsd: 1.5, lifecycle: "retiring",
    effectiveTo: "2027-05-07T00:00:00.000Z", replacement: "gemini-3.5-flash-lite",
  }),
  row("gemini-3.6-flash", { inputUsd: 0.75, outputUsd: 3.75, effectiveTo: NEW_YEAR, source: "introductory price" }),
  row("gemini-3.6-flash", { inputUsd: 1.5, outputUsd: 7.5, effectiveFrom: NEW_YEAR }),
  row("gemini-3.7-flash", { inputUsd: 0.75, outputUsd: 3.75, effectiveTo: NEW_YEAR, source: "introductory price" }),
  row("gemini-3.7-flash", { inputUsd: 1.5, outputUsd: 7.5, effectiveFrom: NEW_YEAR }),
  row("gemini-3.8-flash", { inputUsd: 0.75, outputUsd: 3.75, effectiveTo: NEW_YEAR, source: "introductory price" }),
  row("gemini-3.8-flash", { inputUsd: 1.5, outputUsd: 7.5, effectiveFrom: NEW_YEAR }),
  row("gemini-4-hydrogen", { inputUsd: 1.5, outputUsd: 7.5, cachedInputUsd: 0.075 }),
  row("gemini-4-neon", { inputUsd: 3, outputUsd: 15, cachedInputUsd: 0.15 }),
  row("gemini-4-carbon", { inputUsd: 4, outputUsd: 20, cachedInputUsd: 0.2 }),
  row("gemini-4-argon", {
    inputUsd: 4, outputUsd: 20, lifecycle: "deprecated",
    effectiveTo: "2026-12-15T00:00:00.000Z", replacement: "gemini-4-carbon",
  }),
  row("gemini-3.1-pro-preview", {
    inputUsd: 2, outputUsd: 12, lifecycle: "preview",
    longContext: Object.freeze({ thresholdTokens: 200000, inputUsd: 4, outputUsd: 18 }),
    source: "Vertex price; Developer API unverified",
  }),
]);

/** Per-unit rows for specialist models. `estimated` marks derived figures. */
export const UNIT_RATES = Object.freeze([
  Object.freeze({ kind: "image", modelId: "gemini-3.1-flash-lite-image", variants: Object.freeze({ "1k": 0.034 }), unit: "image", effectiveFrom: FROM, effectiveTo: null, verified: false, estimated: false }),
  Object.freeze({ kind: "image", modelId: "gemini-3.1-flash-image", variants: Object.freeze({ "0.5k": 0.045, "1k": 0.067, "2k": 0.101, "4k": 0.151 }), unit: "image", effectiveFrom: FROM, effectiveTo: null, verified: false, estimated: false }),
  Object.freeze({ kind: "image", modelId: "gemini-3-pro-image", variants: Object.freeze({ "1k": 0.134, "2k": 0.134, "4k": 0.24 }), unit: "image", effectiveFrom: FROM, effectiveTo: null, verified: false, estimated: false }),
  Object.freeze({ kind: "transcription", modelId: "gemini-3.5-transcribe", variants: Object.freeze({ default: 0.005 }), unit: "minute", effectiveFrom: FROM, effectiveTo: null, verified: false, estimated: false }),
  Object.freeze({ kind: "tts", modelId: "gemini-3.8-flash-lite-tts", variants: Object.freeze({ default: 0.018 }), unit: "minute", effectiveFrom: NEW_YEAR, effectiveTo: null, verified: false, estimated: true }),
  Object.freeze({ kind: "search", modelId: "google-search-grounding", variants: Object.freeze({ default: 0.014 }), unit: "query", effectiveFrom: FROM, effectiveTo: null, verified: false, estimated: false }),
]);

const normalizeId = (value) => String(value ?? "").trim().replace(/^models\//i, "").toLowerCase();
const ms = (iso) => (iso === null ? null : Date.parse(iso));

const windowState = (entry, at) => {
  const from = ms(entry.effectiveFrom);
  const to = ms(entry.effectiveTo);
  if (at < from) return "not_yet_effective";
  if (to !== null && at >= to) return "ended";
  return "active";
};

const resolveWindow = (candidates, at) => {
  const active = candidates.find((entry) => windowState(entry, at) === "active");
  if (active) return { ok: true, rate: active };
  if (candidates.every((entry) => windowState(entry, at) === "ended")) return { ok: false, reason: "retired_model" };
  return { ok: false, reason: "rate_not_yet_effective" };
};

export const getTokenRate = (modelId, at = Date.now()) => {
  const id = normalizeId(modelId);
  if (!id) return { ok: false, reason: "missing_model" };
  const candidates = TOKEN_RATES.filter((entry) => entry.modelId === id);
  if (candidates.length === 0) return { ok: false, reason: "unpriced_model", modelId: id };
  return { ...resolveWindow(candidates, at), modelId: id };
};

export const getUnitRate = ({ kind, modelId, variant = "default", at = Date.now() } = {}) => {
  const id = normalizeId(modelId);
  const candidates = UNIT_RATES.filter((entry) => entry.kind === kind && entry.modelId === id);
  if (candidates.length === 0) return { ok: false, reason: "unpriced_model", modelId: id };
  const resolved = resolveWindow(candidates, at);
  if (!resolved.ok) return { ...resolved, modelId: id };
  const unitUsd = resolved.rate.variants[variant];
  if (!Number.isFinite(unitUsd)) return { ok: false, reason: "unpriced_variant", modelId: id, variant };
  return { ok: true, modelId: id, rate: resolved.rate, unitUsd, variant };
};
