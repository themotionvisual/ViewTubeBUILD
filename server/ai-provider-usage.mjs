// Server-only Gemini usage normalization and pricing boundary.
//
// Only provider response metadata is accepted. Request-side token estimates are
// deliberately not part of this contract. The result remains internal: pricing
// contains provider cost and must never be serialized to a creator-facing API.

import { priceTokenUsage } from "./ai-credit-charge.mjs";

const readCount = (value, field, { optional = false } = {}) => {
  if (optional && value === undefined) return 0;
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`Gemini provider usage field ${field} must be non-negative safe integers.`);
  }
  return value;
};

export const extractGeminiUsage = (response) => {
  const metadata = response?.usageMetadata;
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    throw new Error("Gemini response did not include provider-reported usage metadata.");
  }

  const promptTokenCount = readCount(metadata.promptTokenCount, "promptTokenCount");
  const outputTokens = readCount(metadata.candidatesTokenCount, "candidatesTokenCount");
  const cachedInputTokens = readCount(metadata.cachedContentTokenCount, "cachedContentTokenCount", { optional: true });
  const thinkingTokens = readCount(metadata.thoughtsTokenCount, "thoughtsTokenCount", { optional: true });
  const toolUsePromptTokens = readCount(metadata.toolUsePromptTokenCount, "toolUsePromptTokenCount", { optional: true });
  const reportedTotal = metadata.totalTokenCount === undefined
    ? promptTokenCount + outputTokens + thinkingTokens
    : readCount(metadata.totalTokenCount, "totalTokenCount");
  if (!Number.isSafeInteger(reportedTotal)) {
    throw new Error("Gemini total token count must be a non-negative safe integer.");
  }

  if (cachedInputTokens > promptTokenCount) {
    throw new Error("Gemini cached token count cannot exceed prompt token count.");
  }
  if (reportedTotal < promptTokenCount + outputTokens + thinkingTokens) {
    throw new Error("Gemini total token count is lower than its reported usage components.");
  }

  return Object.freeze({
    provider: "google",
    usageSource: "provider_reported",
    usageVersion: "gemini-usage-metadata-v1",
    inputTokens: promptTokenCount - cachedInputTokens,
    cachedInputTokens,
    outputTokens,
    thinkingTokens,
    toolUsePromptTokens,
    totalTokens: reportedTotal,
  });
};

/**
 * Price a provider response using the dated server-side rate catalog.
 * Unverified rates are refused by priceTokenUsage's default policy.
 */
export const priceGeminiUsage = ({ modelId, response, at, markup } = {}) => {
  const usage = extractGeminiUsage(response);
  const pricing = priceTokenUsage({
    modelId,
    usage: {
      inputTokens: usage.inputTokens,
      cachedInputTokens: usage.cachedInputTokens,
      outputTokens: usage.outputTokens,
      thinkingTokens: usage.thinkingTokens,
    },
    ...(at === undefined ? {} : { at }),
    ...(markup === undefined ? {} : { markup }),
    allowUnverified: false,
  });

  if (!pricing.ok) return { ok: false, reason: pricing.reason, modelId: pricing.modelId, usage };
  return { ok: true, modelId: pricing.modelId, usage, pricing };
};
