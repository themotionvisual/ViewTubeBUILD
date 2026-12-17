// Basic / Expert / Genius tier policy. Server side only.
//
// Users choose a tier name. Raw model IDs, thinking levels and prices are never
// part of a user-facing choice. Gemini 4 Carbon is deliberately in no tier: it is
// reserved for internal escalation and batch evaluation.
//
// Model IDs below are the post-2027-01-01 targets from the 2026-12-09 research
// and stay unverified until an availability probe and evaluation certify them.
// `thinkingLevel` uses lowercase names here; the provider adapter maps them to
// the SDK enum and must check which levels each model supports.

export const TIERS = Object.freeze(["basic", "expert", "genius"]);

export const TIER_LABELS = Object.freeze({ basic: "Basic", expert: "Expert", genius: "Genius" });

export const TIER_MODELS = Object.freeze({
  basic: Object.freeze({ modelId: "gemini-3.5-flash-lite", thinkingLevel: "low" }),
  expert: Object.freeze({ modelId: "gemini-4-hydrogen", thinkingLevel: "medium" }),
  genius: Object.freeze({ modelId: "gemini-4-neon", thinkingLevel: "high" }),
});

const tiered = (defaultTier, allowedTiers) => Object.freeze({ kind: "tiered", defaultTier, allowedTiers: Object.freeze(allowedTiers) });
const fixed = (modelId) => Object.freeze({ kind: "fixed", modelId });

export const TASK_FAMILIES = Object.freeze({
  tags: tiered("basic", ["basic", "expert"]),
  titles: tiered("basic", ["basic", "expert"]),
  descriptions: tiered("basic", ["basic", "expert"]),
  comments: tiered("basic", ["basic", "expert"]),
  daily_brief: tiered("basic", ["basic", "expert"]),
  end_screens: tiered("basic", ["basic"]),
  brain_chat: tiered("expert", ["basic", "expert", "genius"]),
  hooks: tiered("expert", ["basic", "expert", "genius"]),
  scripts: tiered("expert", ["expert", "genius"]),
  strategy: tiered("expert", ["expert", "genius"]),
  retention: tiered("expert", ["expert", "genius"]),
  diagnosis: tiered("expert", ["expert", "genius"]),
  deep_audit: tiered("genius", ["genius"]),
  transcription: fixed("gemini-3.5-transcribe"),
  tts: fixed("gemini-3.8-flash-lite-tts"),
  image: fixed("gemini-3.1-flash-image"),
  video: fixed("gemini-omni-1.2-flash"),
});

const FALLBACK_TIER = Object.freeze({ genius: "expert", expert: "basic", basic: null });

export const normalizeTier = (value) => {
  const key = String(value ?? "").trim().toLowerCase();
  return TIERS.includes(key) ? key : null;
};

/**
 * Resolves a task family and an optional requested tier to a model plan.
 * A tier the family does not allow is refused, never silently upgraded.
 */
export const resolveTier = ({ family, tier } = {}) => {
  const policy = TASK_FAMILIES[String(family ?? "")];
  if (!policy) return { ok: false, reason: "unknown_family" };
  if (policy.kind === "fixed") return { ok: true, family, tier: null, modelId: policy.modelId, thinkingLevel: null, fallbackTier: null };
  const requested = tier === undefined || tier === null || tier === "" ? policy.defaultTier : normalizeTier(tier);
  if (!requested) return { ok: false, reason: "unknown_tier" };
  if (!policy.allowedTiers.includes(requested)) return { ok: false, reason: "tier_not_allowed", allowedTiers: [...policy.allowedTiers] };
  const model = TIER_MODELS[requested];
  const fallback = FALLBACK_TIER[requested];
  return {
    ok: true,
    family,
    tier: requested,
    modelId: model.modelId,
    thinkingLevel: model.thinkingLevel,
    fallbackTier: fallback && policy.allowedTiers.includes(fallback) ? fallback : null,
  };
};

/** The only tier shape that may reach a client: names, no model IDs. */
export const toUserTierView = (family) => {
  const policy = TASK_FAMILIES[String(family ?? "")];
  if (!policy) return null;
  if (policy.kind === "fixed") return { family, locked: true, tiers: [], defaultTier: null };
  return {
    family,
    locked: false,
    defaultTier: policy.defaultTier,
    tiers: policy.allowedTiers.map((id) => ({ id, label: TIER_LABELS[id] })),
  };
};
