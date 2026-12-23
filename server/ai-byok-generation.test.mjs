import assert from "node:assert/strict";
import test from "node:test";

import { createPermissionedByokGeneration } from "./ai-byok-generation.mjs";

const grant = { allowed: true, permission: "byok", source: "owner_allowlist" };

const fixture = (overrides = {}) => {
  const calls = [];
  const service = createPermissionedByokGeneration({
    authorizePermission: async (input) => { calls.push(["permission", input]); return grant; },
    authorizeModel: async ({ model }) => ({ ok: true, modelId: model }),
    executeProvider: async (input) => {
      calls.push(["provider", input]);
      return { text: "BYOK result", usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 8, totalTokenCount: 20 } };
    },
    normalizeUsage: (response) => ({ inputTokens: 12, outputTokens: 8, totalTokens: 20, usageSource: "provider_reported" }),
    recordUsage: async (input) => { calls.push(["usage", input]); return { recorded: true }; },
    ...overrides,
  });
  return { service, calls };
};

test("checks permission before provider use and records no-charge BYOK usage", async () => {
  const { service, calls } = fixture();
  const result = await service.generate({
    userId: "user-1",
    operationId: "byok-op-1",
    verifiedGoogleEmail: "creator@example.com",
    emailVerified: true,
    apiKey: "AIzaSyA-valid-test-key-123456789",
    model: "gemini-3.5-flash-lite",
    contents: "hello",
  });
  assert.deepEqual(calls.map(([name]) => name), ["permission", "provider", "usage"]);
  assert.equal(calls[2][1].billingMode, "byok");
  assert.equal(calls[2][1].creditsCharged, 0);
  assert.equal(calls[2][1].permissionSource, "owner_allowlist");
  assert.equal(result.response.text, "BYOK result");
  assert.equal(result.receipt.usageSource, "provider_reported");
});

test("does not invoke provider or record usage when permission is denied", async () => {
  const { service, calls } = fixture({
    authorizePermission: async () => { throw Object.assign(new Error("denied"), { code: "byok_permission_required" }); },
  });
  await assert.rejects(
    service.generate({
      userId: "user-1",
      operationId: "byok-op-2",
      verifiedGoogleEmail: "creator@example.com",
      emailVerified: true,
      apiKey: "AIzaSyA-valid-test-key-123456789",
      model: "gemini-3.5-flash-lite",
      contents: "hello",
    }),
    (error) => error.code === "byok_permission_required",
  );
  assert.deepEqual(calls, []);
});

test("does not record usage if provider metadata is invalid", async () => {
  const { service, calls } = fixture({
    normalizeUsage: () => { throw new Error("missing usage"); },
  });
  await assert.rejects(service.generate({
    userId: "user-1",
    operationId: "byok-op-1",
    verifiedGoogleEmail: "creator@example.com",
    emailVerified: true,
    apiKey: "AIzaSyA-valid-test-key-123456789",
    model: "gemini-3.5-flash-lite",
    contents: "hello",
  }), /missing usage/);
  assert.equal(calls.some(([name]) => name === "usage"), false);
});

test("never records the raw key or prompt in usage telemetry", async () => {
  const { service, calls } = fixture();
  await service.generate({
    userId: "user-1",
    operationId: "byok-op-1",
    verifiedGoogleEmail: "creator@example.com",
    emailVerified: true,
    apiKey: "AIzaSyA-valid-test-key-123456789",
    model: "gemini-3.5-flash-lite",
    contents: "private prompt text",
  });
  const telemetry = calls.find(([name]) => name === "usage")[1];
  assert.equal(JSON.stringify(telemetry).includes("AIzaSyA-valid-test-key"), false);
  assert.equal(JSON.stringify(telemetry).includes("private prompt text"), false);
});
