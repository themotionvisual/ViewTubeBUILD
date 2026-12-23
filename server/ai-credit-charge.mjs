// Server-side credit charge math. $1 = 100 credits.
//
// Pure functions only: no ledger, no network, no clock except an injectable `at`.
// The ledger (account-store.mjs) and signed quotes (ai-credit-pricing.mjs) stay
// the single authority for balances and quote integrity. This module answers one
// question: given provider usage, how many credits does it cost?
//
// Rules from the 2026-12-09 decisions:
//   * every call rounds UP to a whole credit, minimum 1 credit ($0.01);
//   * 5 to 10 same-type generations in one action are summed in milli-credits
//     and rounded once;
//   * the markup is server config and never below 3;
//   * provider cost, markup and margin are internal and must be redacted.

import { getTokenRate, getUnitRate } from "./ai-provider-rates.mjs";

export const CREDIT_USD = 0.01;
export const MILLI_PER_CREDIT = 1000;
export const DEFAULT_MARKUP = 4;
export const MIN_MARKUP = 3;
export const MAX_GROUP_SIZE = 10;

export const resolveMarkup = (value = process.env.VT_AI_MARKUP) => {
  if (value === undefined || value === null || value === "") return DEFAULT_MARKUP;
  const markup = Number(value);
  if (!Number.isFinite(markup) || markup < MIN_MARKUP) {
    throw new Error(`AI markup must be a number of at least ${MIN_MARKUP}.`);
  }
  return markup;
};

const refuse = (reason, detail = {}) => ({ ok: false, reason, ...detail });

/** Provider cost in USD -> whole milli-credits, rounded up. toFixed absorbs float noise. */
export const chargeMilliCredits = (costUsd, markup = DEFAULT_MARKUP) => {
  if (!Number.isFinite(costUsd) || costUsd <= 0) return 0;
  return Math.ceil(Number((costUsd * markup * (MILLI_PER_CREDIT / CREDIT_USD)).toFixed(3)));
};

/** Milli-credits -> whole credits, rounded up, minimum 1 for any positive amount. */
export const creditsFromMilli = (milliCredits) => {
  if (!Number.isFinite(milliCredits) || milliCredits <= 0) return 0;
  return Math.max(1, Math.ceil(milliCredits / MILLI_PER_CREDIT));
};

const isCount = (value) => Number.isSafeInteger(value) && value >= 0;

/**
 * `inputTokens` is uncached input; `cachedInputTokens` is billed separately.
 * Thinking tokens bill at the output rate.
 */
export const tokenCostUsd = ({ rate, inputTokens = 0, cachedInputTokens = 0, outputTokens = 0, thinkingTokens = 0 }) => {
  const counts = [inputTokens, cachedInputTokens, outputTokens, thinkingTokens];
  if (!counts.every(isCount)) return refuse("invalid_usage");
  if (counts.every((value) => value === 0)) return refuse("empty_usage");
  const long = rate.longContext && inputTokens + cachedInputTokens > rate.longContext.thresholdTokens ? rate.longContext : null;
  const inputUsd = long ? long.inputUsd : rate.inputUsd;
  const outputUsd = long ? long.outputUsd : rate.outputUsd;
  const cachedUsd = rate.cachedInputUsd ?? inputUsd;
  const costUsd =
    (inputTokens * inputUsd + cachedInputTokens * cachedUsd + (outputTokens + thinkingTokens) * outputUsd) / 1_000_000;
  return { ok: true, costUsd };
};

const allowUnverifiedDefault = () => process.env.VT_ALLOW_UNVERIFIED_RATES === "1";

const finish = ({ costUsd, markup, rate, extra = {} }) => {
  const milliCredits = chargeMilliCredits(costUsd, markup);
  if (milliCredits <= 0) return refuse("empty_usage");
  return {
    ok: true,
    charge: { milliCredits, credits: creditsFromMilli(milliCredits) },
    internal: { providerCostUsd: costUsd, markup, rateVerified: rate.verified, rateSource: rate.source, ...extra },
  };
};

/**
 * Prices token usage for one call. `charge` is user-safe; `internal` must be
 * dropped before anything leaves the server (see redactInternalCostFields).
 */
export const priceTokenUsage = ({ modelId, usage = {}, at = Date.now(), markup = resolveMarkup(), allowUnverified = allowUnverifiedDefault() } = {}) => {
  const found = getTokenRate(modelId, at);
  if (!found.ok) return refuse(found.reason, { modelId: found.modelId });
  if (!found.rate.verified && !allowUnverified) return refuse("unverified_rate", { modelId: found.modelId });
  const cost = tokenCostUsd({ rate: found.rate, ...usage });
  if (!cost.ok) return refuse(cost.reason, { modelId: found.modelId });
  return finish({ costUsd: cost.costUsd, markup, rate: found.rate });
};

/** Prices per-unit specialist usage: images, transcription minutes, search queries. */
export const priceUnitUsage = ({ kind, modelId, variant, quantity, at = Date.now(), markup = resolveMarkup(), allowUnverified = allowUnverifiedDefault() } = {}) => {
  if (!(Number.isFinite(quantity) && quantity > 0)) return refuse("invalid_usage");
  const found = getUnitRate({ kind, modelId, variant, at });
  if (!found.ok) return refuse(found.reason, { modelId: found.modelId });
  if (!found.rate.verified && !allowUnverified) return refuse("unverified_rate", { modelId: found.modelId });
  return finish({ costUsd: quantity * found.unitUsd, markup, rate: found.rate, extra: { estimatedRate: found.rate.estimated } });
};

/** Sums milli-credits for a group of 5 to 10 same-type parts, then rounds once. Failed parts are excluded by the caller. */
export const settleGroup = (items) => {
  if (!Array.isArray(items)) return refuse("invalid_group");
  if (items.length > MAX_GROUP_SIZE) return refuse("group_too_large", { max: MAX_GROUP_SIZE });
  if (!items.every((item) => Number.isSafeInteger(item?.milliCredits) && item.milliCredits >= 0)) return refuse("invalid_group");
  const milliCredits = items.reduce((total, item) => total + item.milliCredits, 0);
  return { ok: true, milliCredits, credits: creditsFromMilli(milliCredits), parts: items.length };
};

/** Never bills above the quoted cap; the platform absorbs any overrun. */
export const capCharge = ({ actualCredits, capCredits }) => {
  if (!isCount(actualCredits) || !isCount(capCredits)) return refuse("invalid_charge");
  const credits = Math.min(actualCredits, capCredits);
  return { ok: true, credits, absorbedCredits: actualCredits - credits };
};

/** Pre-call tooltip figures: about X and up to Y credits. */
export const buildCreditEstimate = ({ estimateMilliCredits, capMilliCredits }) => {
  if (!(Number.isFinite(estimateMilliCredits) && estimateMilliCredits > 0)) return refuse("invalid_estimate");
  const aboutCredits = creditsFromMilli(estimateMilliCredits);
  const upToCredits = Math.max(aboutCredits, creditsFromMilli(capMilliCredits ?? estimateMilliCredits));
  return { ok: true, aboutCredits, upToCredits };
};

// --- Credit packs --------------------------------------------------------------
//
// SKUs are namespaced `pack_*` on purpose. The live webhook still uses the older
// `topup_*` table in stripe-webhook.mjs; reusing those names with different
// credit counts could grant the wrong bundle. These packs are not wired to any
// checkout or webhook until that migration is approved.

export const CREDIT_PACKS = Object.freeze({
  pack_10: Object.freeze({ priceUsd: 10, baseCredits: 1000, bonusRate: 0 }),
  pack_25: Object.freeze({ priceUsd: 25, baseCredits: 2500, bonusRate: 0.1 }),
  pack_50: Object.freeze({ priceUsd: 50, baseCredits: 5000, bonusRate: 0.1 }),
  pack_100: Object.freeze({ priceUsd: 100, baseCredits: 10000, bonusRate: 0.25 }),
});

export const resolvePackGrant = (sku) => {
  const key = String(sku ?? "").trim();
  if (!key) return refuse("missing_sku", { sku: "" });
  const pack = CREDIT_PACKS[key];
  if (!pack) return refuse("unknown_sku", { sku: key });
  const bonusCredits = Math.round(pack.baseCredits * pack.bonusRate);
  return { ok: true, sku: key, priceUsd: pack.priceUsd, baseCredits: pack.baseCredits, bonusCredits, totalCredits: pack.baseCredits + bonusCredits };
};

/** INTERNAL. After-fee margin multiple of a pack at a markup (card fee 2.9% + $0.30). */
export const packMarginMultiple = (sku, markup = DEFAULT_MARKUP) => {
  const grant = resolvePackGrant(sku);
  if (!grant.ok) return Number.NaN;
  const feeUsd = grant.priceUsd * 0.029 + 0.3;
  const providerCostIfFullySpentUsd = (grant.totalCredits * CREDIT_USD) / markup;
  return (grant.priceUsd - feeUsd) / providerCostIfFullySpentUsd;
};

// --- Redaction -----------------------------------------------------------------

export const INTERNAL_COST_FIELDS = Object.freeze([
  "providerCostUsd", "costUsd", "rawCostUsd", "markup", "margin", "marginMultiple",
  "realizedMultiplier", "rate", "rates", "inputUsd", "outputUsd", "cachedInputUsd",
  "unitUsd", "feeUsd", "internal", "rateVerified", "rateSource",
]);

const internalSet = new Set(INTERNAL_COST_FIELDS);

export const redactInternalCostFields = (value) => {
  if (Array.isArray(value)) return value.map(redactInternalCostFields);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).filter(([key]) => !internalSet.has(key)).map(([key, inner]) => [key, redactInternalCostFields(inner)]),
    );
  }
  return value;
};

export const findInternalCostFields = (value, path = "") => {
  const found = [];
  if (Array.isArray(value)) {
    value.forEach((item, index) => found.push(...findInternalCostFields(item, `${path}[${index}]`)));
  } else if (value && typeof value === "object") {
    for (const [key, inner] of Object.entries(value)) {
      const next = path ? `${path}.${key}` : key;
      if (internalSet.has(key)) found.push(next);
      found.push(...findInternalCostFields(inner, next));
    }
  }
  return found;
};

export const assertNoInternalCostFields = (value) => {
  const found = findInternalCostFields(value);
  if (found.length > 0) throw new Error(`Internal cost fields must not leave the server: ${found.join(", ")}`);
  return value;
};
