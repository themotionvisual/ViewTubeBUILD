import assert from "node:assert/strict";
import test from "node:test";

import { extractGeminiUsage, priceGeminiUsage } from "./ai-provider-usage.mjs";

test("extracts provider-reported uncached, cached, output and thinking token usage", () => {
  const usage = extractGeminiUsage({
    usageMetadata: {
      promptTokenCount: 1000,
      candidatesTokenCount: 100,
      cachedContentTokenCount: 250,
      thoughtsTokenCount: 40,
      toolUsePromptTokenCount: 20,
      totalTokenCount: 1140,
    },
  });

  assert.deepEqual(usage, {
    provider: "google",
    usageSource: "provider_reported",
    usageVersion: "gemini-usage-metadata-v1",
    inputTokens: 750,
    cachedInputTokens: 250,
    outputTokens: 100,
    thinkingTokens: 40,
    toolUsePromptTokens: 20,
    totalTokens: 1140,
  });
});

test("refuses responses without provider usage metadata", () => {
  assert.throws(() => extractGeminiUsage({ text: "generated" }), {
    message: "Gemini response did not include provider-reported usage metadata.",
  });
});

test("rejects invalid token counts instead of coercing them", () => {
  for (const value of [-1, 1.5, "100", Number.NaN, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => extractGeminiUsage({
      usageMetadata: { promptTokenCount: value, candidatesTokenCount: 0 },
    }), /non-negative safe integer/);
  }
});

test("rejects cached usage greater than total prompt usage", () => {
  assert.throws(() => extractGeminiUsage({
    usageMetadata: {
      promptTokenCount: 10,
      candidatesTokenCount: 1,
      cachedContentTokenCount: 11,
    },
  }), /cached token count cannot exceed prompt token count/);
});

test("does not price hosted usage from an unverified provider rate, even when the global override is set", () => {
  const previousOverride = process.env.VT_ALLOW_UNVERIFIED_RATES;
  process.env.VT_ALLOW_UNVERIFIED_RATES = "1";
  try {
    const result = priceGeminiUsage({
      modelId: "gemini-3.5-flash-lite",
      response: {
        usageMetadata: {
          promptTokenCount: 1000,
          candidatesTokenCount: 100,
          totalTokenCount: 1100,
        },
      },
    });

    assert.equal(result.ok, false);
    assert.equal(result.reason, "unverified_rate");
  } finally {
    if (previousOverride === undefined) delete process.env.VT_ALLOW_UNVERIFIED_RATES;
    else process.env.VT_ALLOW_UNVERIFIED_RATES = previousOverride;
  }
});
