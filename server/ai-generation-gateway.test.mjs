import assert from "node:assert/strict";
import test from "node:test";

import { createTrustedGeminiGenerationGateway } from "./ai-generation-gateway.mjs";

const fixture = (overrides = {}) => {
  const calls = [];
  const gateway = createTrustedGeminiGenerationGateway({
    authorizeModel: async ({ modelId }) => ({ ok: true, modelId }),
    estimateCredits: async () => ({ ok: true, credits: 80 }),
    reserveCredits: async (input) => {
      calls.push(["reserve", input]);
      return { allowed: true, duplicate: false, status: "reserved", reservationId: "reservation-1" };
    },
    executeProvider: async (input) => {
      calls.push(["provider", input]);
      return {
        modelVersion: "gemini-3.5-flash-lite",
        text: "generated",
        usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 50, totalTokenCount: 150 },
      };
    },
    normalizeUsage: (response) => ({
      inputTokens: response.usageMetadata.promptTokenCount,
      cachedInputTokens: 0,
      outputTokens: response.usageMetadata.candidatesTokenCount,
      thinkingTokens: 0,
      totalTokens: response.usageMetadata.totalTokenCount,
    }),
    priceUsage: async () => ({ ok: true, charge: { credits: 12 } }),
    settleCredits: async (input) => {
      calls.push(["settle", input]);
      return { settled: true };
    },
    releaseCredits: async (input) => {
      calls.push(["release", input]);
      return { released: true };
    },
    ...overrides,
  });
  return { gateway, calls };
};

test("reserves before provider execution and settles provider-reported usage", async () => {
  const { gateway, calls } = fixture();
  const result = await gateway.generate({
    userId: "user-1",
    operationId: "op-1",
    modelId: "gemini-3.5-flash-lite",
    contents: [{ role: "user", parts: [{ text: "hello" }] }],
    maxOutputTokens: 300,
  });

  assert.equal(calls[0][0], "reserve");
  assert.equal(calls[1][0], "provider");
  assert.equal(calls[2][0], "settle");
  assert.equal(calls[2][1].actualCredits, 12);
  assert.equal(result.response.text, "generated");
  assert.equal(result.receipt.usageSource, "provider_reported");
});

test("rejects unbounded output token limits before reserving credits", async () => {
  const { gateway, calls } = fixture();
  await assert.rejects(
    gateway.generate({
      userId: "user-1",
      operationId: "op-token-limit",
      modelId: "gemini-3.5-flash-lite",
      contents: "hello",
      maxOutputTokens: 100_000,
    }),
    (error) => error.code === "invalid_output_limit",
  );
  assert.deepEqual(calls, []);
});

test("does not call provider when the provider rate is unverified", async () => {
  const { gateway, calls } = fixture({
    authorizeModel: async () => ({ ok: false, reason: "unverified_rate" }),
  });
  await assert.rejects(
    gateway.generate({ userId: "user-1", operationId: "op-2", modelId: "gemini-3.5-flash-lite", contents: "hello" }),
    (error) => error.code === "unverified_rate",
  );
  assert.deepEqual(calls, []);
});

test("does not re-execute a duplicate or already-settled operation", async () => {
  const calls = [];
  const { gateway } = fixture({
    reserveCredits: async () => ({
      allowed: true,
      duplicate: true,
      status: "settled",
      reservationId: "reservation-existing",
    }),
    executeProvider: async () => {
      calls.push("provider");
      return { usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1 } };
    },
  });
  await assert.rejects(
    gateway.generate({
      userId: "user-1",
      operationId: "op-duplicate",
      modelId: "gemini-3.5-flash-lite",
      contents: "hello",
    }),
    (error) => error.code === "operation_already_started",
  );
  assert.deepEqual(calls, []);
});

test("releases a reservation when provider execution fails", async () => {
  const { gateway, calls } = fixture({
    executeProvider: async () => { throw new Error("provider unavailable"); },
  });
  await assert.rejects(
    gateway.generate({ userId: "user-1", operationId: "op-3", modelId: "gemini-3.5-flash-lite", contents: "hello" }),
    /provider unavailable/,
  );
  assert.equal(calls.at(-1)[0], "release");
});

test("releases reservation and refuses settlement when provider usage is missing", async () => {
  const { gateway, calls } = fixture({
    normalizeUsage: () => { throw new Error("provider usage missing"); },
  });
  await assert.rejects(
    gateway.generate({ userId: "user-1", operationId: "op-4", modelId: "gemini-3.5-flash-lite", contents: "hello" }),
    /provider usage missing/,
  );
  assert.equal(calls.at(-1)[0], "release");
  assert.equal(calls.some(([name]) => name === "settle"), false);
});

test("caps actual charge at the pre-authorized reservation", async () => {
  const { gateway, calls } = fixture({
    priceUsage: async () => ({ ok: true, charge: { credits: 100 } }),
  });
  await gateway.generate({
    userId: "user-1",
    operationId: "op-5",
    modelId: "gemini-3.5-flash-lite",
    contents: "hello",
  });
  const settlement = calls.find(([name]) => name === "settle")[1];
  assert.equal(settlement.actualCredits, 80);
  assert.equal(settlement.metadata.absorbedCredits, 20);
});

test("rejects browser-supplied usage estimates and malformed identity", async () => {
  const { gateway, calls } = fixture();
  await assert.rejects(
    gateway.generate({
      userId: "user-1",
      operationId: "op-6",
      modelId: "gemini-3.5-flash-lite",
      contents: "hello",
      inputTokens: 1,
      outputTokens: 1,
    }),
    (error) => error.code === "client_usage_forbidden",
  );
  await assert.rejects(
    gateway.generate({ userId: "", operationId: "op-7", modelId: "gemini-3.5-flash-lite", contents: "hello" }),
    (error) => error.code === "invalid_identity",
  );
  assert.deepEqual(calls, []);
});
