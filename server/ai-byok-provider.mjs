// Transient BYOK Gemini provider adapter.
//
// The caller must authenticate the ViewTube session before invoking this
// adapter. The credential is accepted only for this call; this module has no
// persistence, cache, telemetry, or logging path for provider credentials.

const fail = (code, message, status = 400) => Object.assign(new Error(message), { code, status });

export const validateTransientGeminiCredential = (value) => {
  if (typeof value !== "string") throw fail("gemini_key_required", "A Gemini API key is required.");
  const key = value.trim();
  if (key.length < 20 || key.length > 512 || /[\\r\\n\\0]/.test(key)) {
    throw fail("gemini_key_invalid_format", "The Gemini API key format is invalid.");
  }
  return key;
};

export const createTransientGeminiExecutor = ({ createClient } = {}) => {
  if (typeof createClient !== "function") throw new TypeError("A Gemini client factory is required.");
  return Object.freeze({
    async generate({ apiKey, model, contents, config } = {}) {
      const credential = validateTransientGeminiCredential(apiKey);
      const modelId = String(model || "").trim();
      if (!modelId || modelId.length > 128) throw fail("model_required", "A valid Gemini model is required.");
      if (contents === undefined || contents === null || contents === "") {
        throw fail("contents_required", "Generation contents are required.");
      }
      const serialized = typeof contents === "string" ? contents : JSON.stringify(contents);
      if (!serialized || serialized.length > 100_000) throw fail("contents_too_large", "Generation contents exceed the request limit.", 413);

      let client;
      try {
        client = createClient({ apiKey: credential });
        const response = await client.models.generateContent({ model: modelId, contents, ...(config ? { config } : {}) });
        if (!response || typeof response !== "object") throw new Error("Invalid provider response.");
        return response;
      } catch {
        // Do not propagate SDK errors: provider errors may include request
        // details. The API boundary returns a stable, non-sensitive message.
        throw fail("gemini_provider_unavailable", "Gemini generation failed. Check the key, model access and provider availability.", 502);
      }
    },
  });
};
