import assert from "node:assert/strict";
import test from "node:test";
import {
  CREDIT_PACKS, assertNoInternalCostFields, buildCreditEstimate, capCharge, chargeMilliCredits, creditsFromMilli,
  packMarginMultiple, priceTokenUsage, priceUnitUsage, redactInternalCostFields, resolveMarkup, resolvePackGrant, settleGroup,
} from "./ai-credit-charge.mjs";

const JAN = Date.parse("2027-01-02T00:00:00Z");
const usage = { inputTokens: 4000, outputTokens: 1000 };
const price = (modelId, extra = {}) => priceTokenUsage({ modelId, usage, at: JAN, markup: 4, allowUnverified: true, ...extra });

test("markup defaults to 4 and never goes below 3", () => {
  assert.equal(resolveMarkup(""), 4);
  assert.equal(resolveMarkup("3.5"), 3.5);
  assert.throws(() => resolveMarkup("2.9"), /at least 3/);
  assert.throws(() => resolveMarkup("abc"), /at least 3/);
});

test("rounding is upward with a one credit minimum", () => {
  assert.equal(creditsFromMilli(1), 1);
  assert.equal(creditsFromMilli(1000), 1);
  assert.equal(creditsFromMilli(1001), 2);
  assert.equal(creditsFromMilli(0), 0);
  assert.equal(chargeMilliCredits(0.0025, 4), 1000);
  assert.equal(chargeMilliCredits(0.0001, 4), 40);
});

test("reference call prices match the grid at markup 4.0", () => {
  const expected = [
    ["gemini-3.5-flash-lite", 2], ["gemini-4-hydrogen", 6], ["gemini-4-neon", 11], ["gemini-4-carbon", 15],
  ];
  for (const [modelId, credits] of expected) {
    const result = price(modelId);
    assert.equal(result.ok, true, modelId);
    assert.equal(result.charge.credits, credits, modelId);
  }
  assert.ok(Math.abs(price("gemini-4-hydrogen").internal.providerCostUsd - 0.0135) < 1e-9);
});

test("post-January price is twice the introductory price", () => {
  const intro = priceTokenUsage({ modelId: "gemini-3.8-flash", usage, at: Date.parse("2026-12-20T00:00:00Z"), markup: 4, allowUnverified: true });
  const after = price("gemini-3.8-flash");
  assert.equal(after.charge.milliCredits, intro.charge.milliCredits * 2);
});

test("unverified, unknown, retired and invalid usage are refused", () => {
  assert.equal(priceTokenUsage({ modelId: "gemini-4-neon", usage, at: JAN, markup: 4, allowUnverified: false }).reason, "unverified_rate");
  assert.equal(price("gemini-9-imaginary").reason, "unpriced_model");
  assert.equal(price("gemini-4-argon").reason, "retired_model");
  assert.equal(price("gemini-4-neon", { usage: { inputTokens: -1, outputTokens: 5 } }).reason, "invalid_usage");
  assert.equal(price("gemini-4-neon", { usage: { inputTokens: 0, outputTokens: 0 } }).reason, "empty_usage");
});

test("thinking tokens bill at the output rate and cached input at the cached rate", () => {
  const plain = price("gemini-4-hydrogen", { usage: { inputTokens: 0, outputTokens: 1000 } });
  const thinking = price("gemini-4-hydrogen", { usage: { inputTokens: 0, outputTokens: 400, thinkingTokens: 600 } });
  assert.equal(thinking.charge.milliCredits, plain.charge.milliCredits);
  const cached = price("gemini-4-hydrogen", { usage: { inputTokens: 0, cachedInputTokens: 1_000_000 } });
  assert.ok(Math.abs(cached.internal.providerCostUsd - 0.075) < 1e-9);
});

test("long-context rows switch rate above the threshold", () => {
  const small = price("gemini-3.1-pro-preview", { usage: { inputTokens: 200_000 } });
  const large = price("gemini-3.1-pro-preview", { usage: { inputTokens: 250_000 } });
  assert.ok(Math.abs(small.internal.providerCostUsd - 0.4) < 1e-9);
  assert.ok(Math.abs(large.internal.providerCostUsd - 1) < 1e-9);
});

test("unit usage prices images, transcription and search", () => {
  const image = priceUnitUsage({ kind: "image", modelId: "gemini-3.1-flash-image", variant: "1k", quantity: 1, at: JAN, markup: 4, allowUnverified: true });
  assert.equal(image.charge.credits, 27);
  const minutes = priceUnitUsage({ kind: "transcription", modelId: "gemini-3.5-transcribe", quantity: 10, at: JAN, markup: 4, allowUnverified: true });
  assert.equal(minutes.charge.credits, 20);
  assert.equal(priceUnitUsage({ kind: "image", modelId: "gemini-3.1-flash-image", variant: "1k", quantity: 0, at: JAN, allowUnverified: true }).reason, "invalid_usage");
});

test("a group of parts is summed before rounding once", () => {
  const parts = Array.from({ length: 5 }, () => ({ milliCredits: 400 }));
  const grouped = settleGroup(parts);
  assert.equal(grouped.credits, 2);
  assert.equal(parts.map((part) => creditsFromMilli(part.milliCredits)).reduce((a, b) => a + b, 0), 5);
  assert.equal(settleGroup(Array.from({ length: 11 }, () => ({ milliCredits: 1 }))).reason, "group_too_large");
  assert.equal(settleGroup([{ milliCredits: -1 }]).reason, "invalid_group");
  assert.equal(settleGroup([]).credits, 0);
});

test("a charge never exceeds the quoted cap", () => {
  assert.deepEqual(capCharge({ actualCredits: 20, capCredits: 15 }), { ok: true, credits: 15, absorbedCredits: 5 });
  assert.deepEqual(capCharge({ actualCredits: 9, capCredits: 15 }), { ok: true, credits: 9, absorbedCredits: 0 });
  assert.equal(capCharge({ actualCredits: -1, capCredits: 5 }).reason, "invalid_charge");
});

test("estimates give about and up-to credits", () => {
  assert.deepEqual(buildCreditEstimate({ estimateMilliCredits: 7200, capMilliCredits: 9000 }), { ok: true, aboutCredits: 8, upToCredits: 9 });
  assert.deepEqual(buildCreditEstimate({ estimateMilliCredits: 100, capMilliCredits: 50 }), { ok: true, aboutCredits: 1, upToCredits: 1 });
  assert.equal(buildCreditEstimate({ estimateMilliCredits: 0 }).reason, "invalid_estimate");
});

test("pack grants include the agreed bonus and unknown SKUs grant nothing", () => {
  assert.equal(resolvePackGrant("pack_10").totalCredits, 1000);
  assert.deepEqual(resolvePackGrant("pack_25"), { ok: true, sku: "pack_25", priceUsd: 25, baseCredits: 2500, bonusCredits: 250, totalCredits: 2750 });
  assert.equal(resolvePackGrant("pack_100").totalCredits, 12500);
  assert.equal(resolvePackGrant("pack_999").reason, "unknown_sku");
  assert.equal(resolvePackGrant("topup_25").reason, "unknown_sku");
  assert.equal(resolvePackGrant("").reason, "missing_sku");
});

test("every pack keeps at least 3x after fees at markup 4.0 and the 25 percent pack fails at 3.5", () => {
  for (const sku of Object.keys(CREDIT_PACKS)) assert.ok(packMarginMultiple(sku, 4) >= 3, sku);
  assert.ok(packMarginMultiple("pack_100", 3.5) < 3);
});

test("internal cost fields are redacted and detected", () => {
  const result = price("gemini-4-hydrogen");
  assert.ok(result.internal.providerCostUsd > 0);
  assert.throws(() => assertNoInternalCostFields(result), /providerCostUsd/);
  const safe = redactInternalCostFields({ charge: result.charge, history: [{ credits: 6, markup: 4, nested: { rate: { inputUsd: 1 }, tier: "expert" } }] });
  assert.deepEqual(safe, { charge: result.charge, history: [{ credits: 6, nested: { tier: "expert" } }] });
  assert.doesNotThrow(() => assertNoInternalCostFields(safe));
});
