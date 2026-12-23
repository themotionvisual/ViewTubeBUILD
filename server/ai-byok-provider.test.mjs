import assert from "node:assert/strict";
import test from "node:test";

import {
  createTransientGeminiExecutor,
  validateTransientGeminiCredential,
} from "./ai-byok-provider.mjs";

const validKey = "AIzaSyA-valid-test-key-123456789";

test("validates and trims a transient Gemini credential", () => {
  assert.equal(validateTransientGeminiCredential(` ${validKey} `), validKey);
  for (const value of ["", "short", "bad\nkey", null, 42]) {
    assert.throws(() => validateTransientGeminiCredential(value));
  }
});

test("passes the browser-held key to the provider for this call only", async () => {
  const calls = [];
  const response = { text: "hello", usageMetadata: { promptTokenCount: 2, candidatesTokenCount: 1, totalTokenCount: 3 } };
  const executor = createTransientGeminiExecutor({
    createClient: (config) => {
      calls.push({ type: "client", config });
      return { models: { generateContent: async (request) => {
        calls.push({ type: "request", request });
        return response;
      } } };
    },
  });
  const result = await executor.generate({
    apiKey: validKey,
    model: "gemini-3.1-flash",
    contents: "hello",
  });
  assert.equal(result, response);
  assert.deepEqual(calls[0], { type: "client", config: { apiKey: validKey } });
  assert.equal(calls[1].request.model, "gemini-3.1-flash");
  assert.equal(calls[1].request.contents, "hello");
});

test("does not create a provider client when credential or request is invalid", async () => {
  let created = false;
  const executor = createTransientGeminiExecutor({
    createClient: () => { created = true; throw new Error("must not run"); },
  });
  await assert.rejects(executor.generate({ apiKey: "short", model: "gemini-3.1-flash", contents: "hello" }));
  await assert.rejects(executor.generate({ apiKey: validKey, model: "", contents: "hello" }));
  assert.equal(created, false);
});

test("does not leak provider SDK error details", async () => {
  const secretDetail = "AIzaSySECRET provider request dump";
  const executor = createTransientGeminiExecutor({
    createClient: () => ({ models: { generateContent: async () => { throw new Error(secretDetail); } } }),
  });
  await assert.rejects(
    executor.generate({ apiKey: validKey, model: "gemini-3.1-flash", contents: "hello" }),
    (error) => error.code === "gemini_provider_unavailable" && !error.message.includes("SECRET"),
  );
});
