import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  CREDIT_RATE_CARD,
  authorizeCharge,
  QUOTE_TTL_MS,
  QuoteSecretMissingError,
  quoteAiCredits,
  signQuote,
  verifyQuote,
} from "./ai-credit-pricing.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SECRET = "test-secret-that-is-long-enough";

const registryMultipliers = () => {
  const source = fs.readFileSync(path.join(HERE, "..", "src", "services", "geminiModelGovernance.ts"), "utf8");
  const block = source.slice(source.indexOf("GEMINI_MODEL_REGISTRY"), source.indexOf("GEMINI_CANDIDATE_MODELS"));
  const out = new Map();
  for (const match of block.matchAll(/"([\w.-]+)":\s*\{([\s\S]*?)\n {2}\},/g)) {
    const multiplier = /costMultiplier:\s*([\d.]+)/.exec(match[2]);
    if (multiplier) out.set(match[1], Number(multiplier[1]));
  }
  return out;
};

test("every rate is the multiplier the canonical registry publishes", () => {
  const registry = registryMultipliers();
  assert.ok(registry.size > 0, "registry should expose multipliers");
  for (const entry of CREDIT_RATE_CARD.entries) {
    assert.equal(registry.get(entry.modelId), entry.costMultiplier, `${entry.modelId} drifted from the registry`);
  }
  assert.equal(CREDIT_RATE_CARD.entries.length, registry.size, "the rate card must cover the selectable registry exactly");
});

test("prices a call and never grants a fractional credit for free", () => {
  const quote = quoteAiCredits({ modelId: "models/Gemini-3.1-Flash", inputTokens: 1000, outputTokens: 500 });
  assert.equal(quote.ok, true);
  assert.equal(quote.modelId, "gemini-3.1-flash", "provider resource prefixes are normalized");
  assert.equal(quote.credits, 4, "1.5 input + 2.25 output ceils to 4");
  assert.equal(quote.rateCardVersion, CREDIT_RATE_CARD.version);

  const tiny = quoteAiCredits({ modelId: "gemini-3.1-flash-lite", inputTokens: 1, outputTokens: 0 });
  assert.equal(tiny.credits, 1, "a sub-credit call still costs one credit");
});

test("fails closed on anything it cannot price", () => {
  assert.equal(quoteAiCredits({}).reason, "missing_model");
  assert.equal(quoteAiCredits({ modelId: "gemini-9-imaginary", inputTokens: 10 }).reason, "unknown_model");
  assert.equal(quoteAiCredits({ modelId: "gemini-3.1-flash", inputTokens: 10, outputTokens: -1 }).reason, "invalid_usage");
  assert.equal(quoteAiCredits({ modelId: "gemini-3.1-flash", inputTokens: "abc" }).reason, "invalid_usage");
  assert.equal(quoteAiCredits({ modelId: "gemini-3.1-flash" }).reason, "empty_usage");
  assert.equal(quoteAiCredits({ modelId: "gemini-3.1-flash", inputTokens: "abc" }).credits, null);
});

test("a signed quote round-trips and rejects tampering", () => {
  const quote = quoteAiCredits({ modelId: "gemini-3.1-pro", inputTokens: 2000, outputTokens: 1000 });
  const signed = signQuote(quote, { secret: SECRET });
  assert.equal(verifyQuote(signed, { secret: SECRET }).ok, true);

  assert.equal(verifyQuote({ ...signed, credits: 1 }, { secret: SECRET }).reason, "bad_signature");
  assert.equal(verifyQuote({ ...signed, modelId: "gemini-3.1-flash-lite" }, { secret: SECRET }).reason, "bad_signature");
  assert.equal(verifyQuote({ ...signed, signature: "0".repeat(signed.signature.length) }, { secret: SECRET }).reason, "bad_signature");
});

test("an unsigned or field-stripped quote is refused, not defaulted", () => {
  const quote = quoteAiCredits({ modelId: "gemini-3.1-pro", inputTokens: 1000, outputTokens: 0 });
  const signed = signQuote(quote, { secret: SECRET });
  assert.equal(verifyQuote(null, { secret: SECRET }).reason, "malformed_quote");
  const { signature, ...unsigned } = signed;
  assert.equal(verifyQuote(unsigned, { secret: SECRET }).reason, "malformed_quote");
  assert.equal(verifyQuote({ ...signed, credits: 0 }, { secret: SECRET }).reason, "malformed_quote");
});

test("quotes expire and stale rate cards are not honoured", () => {
  const quote = quoteAiCredits({ modelId: "gemini-3.1-pro", inputTokens: 1000, outputTokens: 0 });
  const signed = signQuote(quote, { secret: SECRET, now: 1_000_000 });

  assert.equal(verifyQuote(signed, { secret: SECRET, now: 1_000_000 + QUOTE_TTL_MS - 1 }).ok, true);
  assert.equal(verifyQuote(signed, { secret: SECRET, now: 1_000_000 + QUOTE_TTL_MS }).reason, "expired_quote");

  const stale = signQuote({ ...quote, rateCardVersion: "2019-01-01" }, { secret: SECRET });
  assert.equal(verifyQuote(stale, { secret: SECRET }).reason, "stale_rate_card");
});

test("a missing or trivial secret is an error, not an unsigned quote", () => {
  const quote = quoteAiCredits({ modelId: "gemini-3.1-pro", inputTokens: 1000, outputTokens: 0 });
  const previous = process.env.VT_CREDIT_QUOTE_SECRET;
  delete process.env.VT_CREDIT_QUOTE_SECRET;
  try {
    assert.throws(() => signQuote(quote), QuoteSecretMissingError);
    assert.throws(() => verifyQuote(quote, { secret: "short" }), QuoteSecretMissingError);
  } finally {
    if (previous !== undefined) process.env.VT_CREDIT_QUOTE_SECRET = previous;
  }
});

test("the ledger amount only ever comes from a verified quote", () => {
  const signed = signQuote(quoteAiCredits({ modelId: "gemini-3.1-flash", inputTokens: 1000 }), { secret: SECRET });

  const authorized = authorizeCharge({ payload: { quote: signed }, secret: SECRET });
  assert.equal(authorized.ok, true);
  assert.equal(authorized.credits, signed.credits);

  assert.deepEqual(authorizeCharge({ payload: { credits: 50_000 }, secret: SECRET }), {
    ok: false, reason: "client_supplied_amount", status: 400,
  });
  assert.deepEqual(authorizeCharge({ payload: {}, secret: SECRET }), {
    ok: false, reason: "quote_required", status: 400,
  });
  assert.equal(authorizeCharge({ payload: { quote: { ...signed, credits: 1 } }, secret: SECRET }).reason, "bad_signature");
});

