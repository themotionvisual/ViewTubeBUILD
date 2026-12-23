import test from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import {
  buildTranscriptionAudioArgs,
  getVaultServerCapabilities,
  handleVaultSuggestTagsRoute,
  handleVaultTranscribeRoute,
  normalizeSuggestedTags,
  resolveVaultAiProvider,
} from "./vault-intelligence.mjs";

const BOUNDARY = "----vaultTestBoundary";
const multipart = (filename, mimeType, data) => Buffer.concat([
  Buffer.from(`--${BOUNDARY}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${mimeType}\r\n\r\n`),
  Buffer.from(data),
  Buffer.from(`\r\n--${BOUNDARY}--\r\n`),
]);

const invoke = async (handler, { body, contentType = `multipart/form-data; boundary=${BOUNDARY}`, options }) => {
  const req = Readable.from(body ? [body] : []);
  req.headers = { "content-type": contentType };
  const res = {
    statusCode: 0,
    body: "",
    writeHead(status) { this.statusCode = status; },
    end(value = "") { this.body = String(value); },
  };
  await handler(req, res, options);
  return { status: res.statusCode, json: res.body ? JSON.parse(res.body) : null };
};

const geminiReply = (payload, captured = {}) => async (url, init) => {
  captured.url = url;
  captured.init = init;
  return {
    ok: true,
    status: 200,
    json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }] }),
    text: async () => "",
  };
};

test("provider resolution is server-only and reports a truthful reason when unconfigured", () => {
  const none = resolveVaultAiProvider({ VITE_GEMINI_API_KEY: "client-key" });
  assert.equal(none.configured, false);
  assert.match(none.reason, /VAULT_AI_GEMINI_API_KEY/);
  const configured = resolveVaultAiProvider({ VAULT_AI_GEMINI_API_KEY: "k", VAULT_AI_MODEL: "gemini-x" });
  assert.equal(configured.configured, true);
  assert.equal(configured.model, "gemini-x");
});

test("capabilities report ffmpeg and provider availability without leaking the key", async () => {
  const unavailable = await getVaultServerCapabilities({ env: {}, ffmpegAvailable: false });
  assert.equal(unavailable.videoProcessor.available, false);
  assert.match(unavailable.videoProcessor.reason, /FFmpeg/);
  assert.equal(unavailable.transcription.available, false);
  assert.equal(unavailable.visionTags.available, false);
  const available = await getVaultServerCapabilities({ env: { GEMINI_API_KEY: "secret-key" }, ffmpegAvailable: true });
  assert.equal(available.videoProcessor.available, true);
  assert.equal(available.transcription.available, true);
  assert.equal(available.visionTags.available, true);
  assert.equal(JSON.stringify(available).includes("secret-key"), false);
});

test("transcribe and suggest-tags return 503 with a truthful message when no provider is configured", async () => {
  const stt = await invoke(handleVaultTranscribeRoute, { body: multipart("a.mp3", "audio/mpeg", "x"), options: { env: {} } });
  assert.equal(stt.status, 503);
  assert.equal(stt.json.error, "TRANSCRIPTION_UNAVAILABLE");
  const tags = await invoke(handleVaultSuggestTagsRoute, { body: multipart("a.png", "image/png", "x"), options: { env: {} } });
  assert.equal(tags.status, 503);
  assert.equal(tags.json.error, "VISION_UNAVAILABLE");
});

test("transcribe rejects unsupported media and non-multipart bodies", async () => {
  const env = { VAULT_AI_GEMINI_API_KEY: "k" };
  const wrongType = await invoke(handleVaultTranscribeRoute, { body: multipart("a.png", "image/png", "x"), options: { env } });
  assert.equal(wrongType.status, 415);
  const notMultipart = await invoke(handleVaultTranscribeRoute, { body: Buffer.from("{}"), contentType: "application/json", options: { env } });
  assert.equal(notMultipart.status, 400);
});

test("small audio is sent to the provider with the key in a header and the transcript is returned", async () => {
  const captured = {};
  const result = await invoke(handleVaultTranscribeRoute, {
    body: multipart("voice.mp3", "audio/mpeg", "fake-audio"),
    options: { env: { VAULT_AI_GEMINI_API_KEY: "k" }, fetchImpl: geminiReply({ transcript: " hello vault ", languageCode: "en" }, captured) },
  });
  assert.equal(result.status, 200);
  assert.equal(result.json.text, "hello vault");
  assert.equal(result.json.languageCode, "en");
  assert.equal(result.json.source, "vault-local-file-stt");
  assert.equal(captured.init.headers["x-goog-api-key"], "k");
  assert.equal(captured.url.includes("key="), false);
  const sent = JSON.parse(captured.init.body);
  assert.equal(sent.contents[0].parts[1].inline_data.mime_type, "audio/mpeg");
});

test("suggest-tags normalizes provider tags and returns a proposal only", async () => {
  const result = await invoke(handleVaultSuggestTagsRoute, {
    body: multipart("thumb.png", "image/png", "fake-image"),
    options: {
      env: { GEMINI_API_KEY: "k" },
      fetchImpl: geminiReply({ tags: ["Sunset", "sunset", "B-Roll", "<script>", "  city   skyline "], description: "A city at dusk." }),
    },
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.json.tags, ["sunset", "b-roll", "city skyline"]);
  assert.equal(result.json.description, "A city at dusk.");
});

test("provider failures are reported without leaking provider detail", async () => {
  const result = await invoke(handleVaultSuggestTagsRoute, {
    body: multipart("thumb.png", "image/png", "x"),
    options: {
      env: { GEMINI_API_KEY: "k" },
      fetchImpl: async () => ({ ok: false, status: 500, text: async () => "internal provider stack", json: async () => ({}) }),
    },
  });
  assert.equal(result.status, 502);
  assert.equal(result.json.error, "PROCESSING_FAILED");
  assert.equal(JSON.stringify(result.json).includes("internal provider stack"), false);
});

test("ffmpeg audio extraction uses fixed, duration-capped arguments", () => {
  const args = buildTranscriptionAudioArgs("/tmp/in", "/tmp/out.mp3", 120);
  assert.deepEqual(args.slice(args.indexOf("-t"), args.indexOf("-t") + 2), ["-t", "120"]);
  assert.ok(args.includes("-vn"));
  assert.equal(args.at(-1), "/tmp/out.mp3");
});

test("normalizeSuggestedTags caps count and rejects unsafe values", () => {
  assert.deepEqual(normalizeSuggestedTags(Array.from({ length: 20 }, (_, i) => `tag ${i}`)).length, 8);
  assert.deepEqual(normalizeSuggestedTags(["ok", 5, null, "x".repeat(40)]), ["ok", "5"]);
});
