import assert from "node:assert/strict";
import test from "node:test";
import { getTokenRate, getUnitRate, TOKEN_RATES, UNIT_RATES } from "./ai-provider-rates.mjs";

const at = (iso) => Date.parse(iso);

test("introductory and post-January prices never overlap", () => {
  const intro = getTokenRate("gemini-3.8-flash", at("2026-12-20T00:00:00Z"));
  const after = getTokenRate("gemini-3.8-flash", at("2027-01-02T00:00:00Z"));
  assert.equal(intro.rate.inputUsd, 0.75);
  assert.equal(after.rate.inputUsd, 1.5);
  assert.equal(after.rate.outputUsd, 7.5);
  const boundary = getTokenRate("gemini-3.8-flash", at("2027-01-01T00:00:00Z"));
  assert.equal(boundary.rate.inputUsd, 1.5);
});

test("a deprecated model has no rate after its end date", () => {
  assert.equal(getTokenRate("gemini-4-argon", at("2026-12-14T23:59:59Z")).ok, true);
  const gone = getTokenRate("gemini-4-argon", at("2026-12-15T00:00:00Z"));
  assert.equal(gone.ok, false);
  assert.equal(gone.reason, "retired_model");
});

test("unknown models and variants fail closed", () => {
  assert.equal(getTokenRate("gemini-9-imaginary").reason, "unpriced_model");
  assert.equal(getTokenRate("").reason, "missing_model");
  assert.equal(getUnitRate({ kind: "image", modelId: "gemini-3.1-flash-image", variant: "8k" }).reason, "unpriced_variant");
  assert.equal(getUnitRate({ kind: "video", modelId: "gemini-omni-1.2-flash" }).reason, "unpriced_model");
});

test("a rate that starts later is not applied early", () => {
  const early = getUnitRate({ kind: "tts", modelId: "gemini-3.8-flash-lite-tts", at: at("2026-12-20T00:00:00Z") });
  assert.equal(early.reason, "rate_not_yet_effective");
});

test("every catalogued row is unverified until reconciled with an invoice", () => {
  assert.ok(TOKEN_RATES.every((entry) => entry.verified === false));
  assert.ok(UNIT_RATES.every((entry) => entry.verified === false));
});

test("model IDs are normalized", () => {
  assert.equal(getTokenRate("models/Gemini-4-Neon", at("2027-01-05T00:00:00Z")).rate.inputUsd, 3);
});
