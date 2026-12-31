// Task 10 — server-authoritative AI credit pricing.
//
// Before this module the client decided what an AI call cost. The browser picked
// a number, posted it to /api/account/ai-credits/consume, and the server debited
// exactly what it was told. Any client bug, replay or hostile tab could spend a
// balance for free.
//
// The rule now: the server prices the call, signs the price, and later accepts
// only its own signature. Two consequences matter:
//
//   * a quote is stateless (HMAC over the priced fields plus an expiry), so the
//     ledger does not need a quotes table and a quote cannot be edited without
//     invalidating it;
//   * anything unpriced fails closed. An unknown model, a missing rate, a
//     negative usage figure or an unparseable number is a refusal, never a
//     default of zero or a guess.

import crypto from "node:crypto";

/**
 * Credits per 1,000 tokens. `inputCredits` and `outputCredits` are derived from
 * the `costMultiplier` already published in the canonical registry
 * (src/services/geminiModelGovernance.ts): input is the multiplier, output is
 * three times it, matching the 3:1 input/output ratio the legacy estimates in
 * that registry already encode. These are platform schedule values, not
 * provider invoices — the registry marks its own pricing `verified: false`, so
 * this card inherits that status rather than claiming more than the repo knows.
 *
 * `ai-credit-pricing.test.mjs` cross-checks every multiplier in this table
 * against the registry, so the two cannot drift silently.
 */
const RATE_SOURCE = "src/services/geminiModelGovernance.ts#GEMINI_MODEL_REGISTRY";

/**
 * One rate row. `source` names where the number came from, `currency` and `unit`
 * say what it is denominated in, and the effective/retirement window says when
 * it may be applied. A retired rate is a refusal, not a fallback.
 */
const rateEntry = (modelId, costMultiplier, overrides = {}) =>
  Object.freeze({
    modelId,
    costMultiplier,
    currency: "credits",
    unit: "1k_tokens",
    source: RATE_SOURCE,
    effectiveDate: "2026-12-01T00:00:00.000Z",
    retirementDate: null,
    verified: false,
    ...overrides,
  });

export const CREDIT_RATE_CARD = Object.freeze({
  version: "2026-12-01",
  currency: "credits",
  unit: "1k_tokens",
  // Provider invoice verification is still outstanding (task 14 acceptance
  // requires an invoice-backed figure, not the registry schedule). Every entry
  // therefore carries `verified: false` and the card names the source it came
  // from, so an unverified rate is visible rather than assumed.
  providerRateVerified: false,
  effectiveFrom: "2026-12-01T00:00:00.000Z",
  entries: Object.freeze([
    rateEntry("gemini-3.1-pro-preview", 15),
    rateEntry("gemini-3.5-flash-lite", 1),
    rateEntry("gemini-3.6-flash", 2),
    rateEntry("gemini-3.8-flash", 2),
    rateEntry("gemini-3.8-flash-tts", 2),
    rateEntry("gemini-3.8-flash-lite-tts", 1),
    rateEntry("gemini-3.1-flash-lite", 1),
    rateEntry("gemini-3.1-flash-image-preview", 5),
    rateEntry("gemini-3-flash-preview", 2),
    rateEntry("gemini-3.1-pro", 15),
    rateEntry("gemini-3.1-flash", 1.5),
    rateEntry("gemini-3.0-pro", 10),
    rateEntry("gemini-3.0-flash", 1),
  ]),
});


const OUTPUT_MULTIPLIER = 3;

const normalizeModelId = (value) => String(value ?? "").trim().replace(/^models\//, "").toLowerCase();

const rateFor = (modelId, now = Date.now()) => {
  const entry = CREDIT_RATE_CARD.entries.find((item) => item.modelId === normalizeModelId(modelId)) ?? null;
  if (!entry) return null;
  const effective = Date.parse(entry.effectiveDate);
  const retired = entry.retirementDate ? Date.parse(entry.retirementDate) : null;
  if (Number.isFinite(effective) && now < effective) return { ...entry, notYetEffective: true };
  if (retired !== null && Number.isFinite(retired) && now >= retired) return { ...entry, retired: true };
  return entry;
};

const refuse = (reason, detail = {}) => ({ ok: false, reason, credits: null, ...detail });

/**
 * Prices a call. Never returns a credit count it could not fully justify.
 *
 * @param {{ modelId: string, inputTokens?: number, outputTokens?: number, capability?: string }} input
 */
export const quoteAiCredits = (input = {}) => {
  const modelId = normalizeModelId(input.modelId);
  if (!modelId) return refuse("missing_model");

  const entry = rateFor(modelId);
  if (!entry) return refuse("unknown_model", { modelId });
  if (entry.retired) return refuse("retired_model", { modelId });
  if (entry.notYetEffective) return refuse("rate_not_yet_effective", { modelId });

  const capability = String(input.capability ?? "text").trim().toLowerCase();

  const inputTokens = Number(input.inputTokens ?? 0);
  const outputTokens = Number(input.outputTokens ?? 0);
  if (!Number.isFinite(inputTokens) || !Number.isFinite(outputTokens)) return refuse("invalid_usage", { modelId });
  if (inputTokens < 0 || outputTokens < 0) return refuse("invalid_usage", { modelId });
  if (inputTokens + outputTokens <= 0) return refuse("empty_usage", { modelId });

  const inputCredits = (inputTokens / 1000) * (entry.costMultiplier * 1);
  const outputCredits = (outputTokens / 1000) * (entry.costMultiplier * OUTPUT_MULTIPLIER);
  // Ceiling, not rounding: a fractional credit must never be granted for free.
  const credits = Math.max(1, Math.ceil(inputCredits + outputCredits));
  if (!Number.isSafeInteger(credits)) return refuse("usage_out_of_range", { modelId });

  return {
    ok: true,
    reason: "priced",
    quoteId: `qte_${crypto.randomUUID().replace(/-/g, "")}`,
    modelId,
    capability,
    inputTokens,
    outputTokens,
    credits,
    rateCardVersion: CREDIT_RATE_CARD.version,
    rate: {
      currency: entry.currency,
      unit: entry.unit,
      source: entry.source,
      effectiveDate: entry.effectiveDate,
      retirementDate: entry.retirementDate,
      verified: entry.verified,
    },
    breakdown: {
      inputCredits: Number(inputCredits.toFixed(6)),
      outputCredits: Number(outputCredits.toFixed(6)),
      costMultiplier: entry.costMultiplier,
    },
    expiresAt: null,
  };
};

// --- Signed quotes -------------------------------------------------------------

export const QUOTE_TTL_MS = 10 * 60 * 1000;

export class QuoteSecretMissingError extends Error {
  constructor() {
    super("AI credit quoting requires VT_CREDIT_QUOTE_SECRET.");
    this.name = "QuoteSecretMissingError";
  }
}

const resolveSecret = (secret) => {
  const value = String(secret ?? process.env.VT_CREDIT_QUOTE_SECRET ?? "").trim();
  if (value.length < 16) throw new QuoteSecretMissingError();
  return value;
};

const canonicalQuotePayload = (quote) =>
  [
    quote.quoteId,
    quote.modelId,
    quote.capability,
    quote.inputTokens,
    quote.outputTokens,
    quote.credits,
    quote.rateCardVersion,
    quote.expiresAt,
  ].join("|");

const hmac = (secret, payload) => crypto.createHmac("sha256", secret).update(payload).digest("hex");

/**
 * Adds an expiry and a signature. The signature covers every priced field, so
 * editing `credits` after the fact invalidates the quote instead of silently
 * changing what the user is charged.
 */
export const signQuote = (quote, options = {}) => {
  if (!quote?.ok) throw new Error("Only a priced quote can be signed.");
  const secret = resolveSecret(options.secret);
  const now = Number(options.now ?? Date.now());
  const signed = { ...quote, expiresAt: new Date(now + QUOTE_TTL_MS).toISOString() };
  const signature = hmac(secret, canonicalQuotePayload(signed));
  return { ...signed, signature };
};

export const verifyQuote = (quote, options = {}) => {
  const secret = resolveSecret(options.secret);
  const now = Number(options.now ?? Date.now());
  if (!quote || typeof quote !== "object") return { ok: false, reason: "malformed_quote" };

  const required = ["quoteId", "modelId", "capability", "credits", "rateCardVersion", "expiresAt", "signature"];
  for (const field of required) {
    if (quote[field] === undefined || quote[field] === null || quote[field] === "") {
      return { ok: false, reason: "malformed_quote", field };
    }
  }
  if (!Number.isSafeInteger(quote.credits) || quote.credits <= 0) return { ok: false, reason: "malformed_quote", field: "credits" };

  const expected = hmac(secret, canonicalQuotePayload(quote));
  const provided = String(quote.signature);
  if (provided.length !== expected.length) return { ok: false, reason: "bad_signature" };
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided))) return { ok: false, reason: "bad_signature" };

  const expiresAt = Date.parse(quote.expiresAt);
  if (!Number.isFinite(expiresAt)) return { ok: false, reason: "malformed_quote", field: "expiresAt" };
  if (expiresAt <= now) return { ok: false, reason: "expired_quote", expiresAt: quote.expiresAt };

  // A quote priced under a retired rate card is not honoured at the new rate:
  // it is rejected, so a rate change cannot retroactively change a charge.
  if (quote.rateCardVersion !== CREDIT_RATE_CARD.version) {
    return { ok: false, reason: "stale_rate_card", expected: CREDIT_RATE_CARD.version };
  }

  return { ok: true, reason: "verified", credits: quote.credits, quote };
};

// --- Charge authorization ------------------------------------------------------
//
// One question, asked in one place: may this request debit the ledger, and for
// how much? The answer must never come from the request body.

/**
 * @param {{ payload: object, secret?: string, now?: number }} input
 * @returns {{ ok: true, credits: number, quote: object } | { ok: false, reason: string, status: number }}
 */
export const authorizeCharge = ({ payload, secret, now } = {}) => {
  const body = payload && typeof payload === "object" ? payload : {};

  if (body.quote && typeof body.quote === "object") {
    const verified = verifyQuote(body.quote, { secret, now });
    if (!verified.ok) return { ok: false, reason: verified.reason, status: 400 };
    return { ok: true, credits: verified.credits, quote: verified.quote };
  }

  // A client-supplied amount is not a degraded mode, it is the defect this
  // module exists to remove. Say so explicitly instead of ignoring it.
  if (body.credits !== undefined) return { ok: false, reason: "client_supplied_amount", status: 400 };
  return { ok: false, reason: "quote_required", status: 400 };
};
