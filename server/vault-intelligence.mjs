/**
 * Vault intelligence backend (RH-C049 Vision tag suggestions, RH-C050 local-file
 * transcription) plus a truthful capability probe used by the Adaptive
 * Workbench (RH-CAP204).
 *
 * Security posture:
 * - The provider key is read from server-only environment variables
 *   (VAULT_AI_GEMINI_API_KEY, falling back to GEMINI_API_KEY). It is never
 *   returned to the browser and never read from a VITE_* variable.
 * - Routes are mounted behind getAuthenticatedViewtubeUserId in
 *   billing-server.mjs; this module assumes the caller is authenticated.
 * - Uploads are size-limited and MIME-allowlisted. FFmpeg is invoked with a
 *   fixed argument list (no client-supplied options).
 * - Results are proposals. Nothing here mutates a Vault asset; the client must
 *   pass suggestions through acceptVaultMetadataSuggestions(), which refuses
 *   protected assets.
 */
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { parseBoundary, parseMultipart, readBody } from "./vault-media-processing.mjs";

const MAX_TRANSCRIBE_BYTES = Math.max(1024, Number(process.env.VAULT_TRANSCRIBE_MAX_BYTES) || 25 * 1024 * 1024);
const MAX_TRANSCRIBE_SECONDS = Math.max(10, Number(process.env.VAULT_TRANSCRIBE_MAX_SECONDS) || 600);
const MAX_VISION_BYTES = Math.max(1024, Number(process.env.VAULT_VISION_MAX_BYTES) || 8 * 1024 * 1024);
const PROVIDER_TIMEOUT_MS = Math.max(5000, Number(process.env.VAULT_AI_TIMEOUT_MS) || 90_000);
const FFMPEG_TIMEOUT_MS = Math.max(5000, Number(process.env.VAULT_MEDIA_MAX_PROCESSING_MS) || 120_000);

const AUDIO_MIME = new Set(["audio/mpeg", "audio/mp3", "audio/mp4", "audio/m4a", "audio/x-m4a", "audio/wav", "audio/x-wav", "audio/wave", "audio/webm", "audio/ogg", "audio/flac", "audio/aac"]);
const VIDEO_MIME = new Set(["video/mp4", "video/quicktime", "video/webm", "video/x-matroska", "video/ogg", "video/mpeg"]);
const IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif"]);

const json = (res, status, payload) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(payload));
};

export const resolveVaultAiProvider = (env = process.env) => {
  const apiKey = String(env.VAULT_AI_GEMINI_API_KEY || env.GEMINI_API_KEY || "").trim();
  const model = String(env.VAULT_AI_MODEL || "gemini-3.5-flash-lite").trim();
  if (!apiKey) {
    return { configured: false, model, reason: "No server-side AI provider key is configured (set VAULT_AI_GEMINI_API_KEY on the API server)." };
  }
  return { configured: true, model, apiKey };
};

let ffmpegProbe = null;
export const probeFfmpeg = (spawnImpl = spawn) => {
  if (ffmpegProbe) return ffmpegProbe;
  ffmpegProbe = new Promise((resolve) => {
    let settled = false;
    const finish = (value) => { if (!settled) { settled = true; resolve(value); } };
    try {
      const child = spawnImpl("ffmpeg", ["-version"], { stdio: ["ignore", "ignore", "ignore"] });
      const timer = setTimeout(() => { try { child.kill("SIGKILL"); } catch {} finish(false); }, 5000);
      child.on("error", () => { clearTimeout(timer); finish(false); });
      child.on("close", (code) => { clearTimeout(timer); finish(code === 0); });
    } catch {
      finish(false);
    }
  });
  return ffmpegProbe;
};
export const resetFfmpegProbeForTests = () => { ffmpegProbe = null; };

/** Truthful availability for each server-backed Vault capability. */
export const getVaultServerCapabilities = async ({ env = process.env, ffmpegAvailable } = {}) => {
  const hasFfmpeg = typeof ffmpegAvailable === "boolean" ? ffmpegAvailable : await probeFfmpeg();
  const provider = resolveVaultAiProvider(env);
  return {
    videoProcessor: hasFfmpeg
      ? { available: true }
      : { available: false, reason: "FFmpeg is not installed on the API server, so video derivatives (trim, proxy, transcode, frame, audio) cannot run." },
    transcription: provider.configured
      ? { available: true, model: provider.model, maxBytes: MAX_TRANSCRIBE_BYTES, maxSeconds: MAX_TRANSCRIBE_SECONDS, videoInput: hasFfmpeg }
      : { available: false, reason: provider.reason },
    visionTags: provider.configured
      ? { available: true, model: provider.model, maxBytes: MAX_VISION_BYTES }
      : { available: false, reason: provider.reason },
  };
};

const runFfmpeg = (args) => new Promise((resolve, reject) => {
  const child = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
  let stderr = "";
  const timer = setTimeout(() => { child.kill("SIGKILL"); reject(new Error("Audio extraction exceeded its time limit.")); }, FFMPEG_TIMEOUT_MS);
  child.stderr.on("data", (chunk) => { stderr = (stderr + String(chunk || "")).slice(-4000); });
  child.on("error", (error) => { clearTimeout(timer); reject(error); });
  child.on("close", (code) => { clearTimeout(timer); code === 0 ? resolve() : reject(new Error(stderr || `ffmpeg exited with code ${code}`)); });
});

/** Fixed FFmpeg arguments: mono 16 kHz MP3, duration-capped. No client options. */
export const buildTranscriptionAudioArgs = (inputPath, outputPath, maxSeconds = MAX_TRANSCRIBE_SECONDS) => [
  "-hide_banner", "-loglevel", "error", "-y",
  "-i", inputPath,
  "-vn", "-ac", "1", "-ar", "16000", "-b:a", "48k",
  "-t", String(maxSeconds),
  "-f", "mp3", outputPath,
];

const stripCodeFence = (text) => String(text || "").replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();

const callGemini = async ({ provider, parts, schema, fetchImpl = fetch }) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    const response = await fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(provider.model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": provider.apiKey },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: schema },
        }),
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      const error = new Error(`AI provider returned ${response.status}.`);
      error.statusCode = response.status === 429 ? 429 : 502;
      error.detail = detail.slice(0, 500);
      throw error;
    }
    const payload = await response.json();
    const text = payload?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";
    return JSON.parse(stripCodeFence(text));
  } finally {
    clearTimeout(timer);
  }
};

const TAG_PATTERN = /^[a-z0-9][a-z0-9 \-]{0,31}$/;
export const normalizeSuggestedTags = (tags, limit = 8) => {
  const seen = new Set();
  const out = [];
  for (const raw of Array.isArray(tags) ? tags : []) {
    const tag = String(raw || "").toLowerCase().trim().replace(/\s+/g, " ");
    if (!TAG_PATTERN.test(tag) || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
    if (out.length >= limit) break;
  }
  return out;
};

const readUpload = async (req, maxBytes) => {
  const contentType = String(req.headers["content-type"] || "");
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    const error = new Error("Use multipart/form-data with a file field."); error.statusCode = 400; throw error;
  }
  const boundary = parseBoundary(contentType);
  if (!boundary) { const error = new Error("Multipart boundary missing."); error.statusCode = 400; throw error; }
  const body = await readBody(req, maxBytes + 64 * 1024);
  const { file } = parseMultipart(body, boundary);
  if (!file?.data?.length) { const error = new Error("A source file is required."); error.statusCode = 400; throw error; }
  if (file.data.length > maxBytes) { const error = new Error("Upload exceeds the configured limit."); error.statusCode = 413; throw error; }
  return file;
};

const failure = (res, error, fallback) => {
  const status = Number(error?.statusCode) || 500;
  if (status >= 500) console.error("[vault-intelligence]", fallback, error?.detail || error);
  return json(res, status, {
    error: status === 413 ? "LIMIT_EXCEEDED" : status === 429 ? "PROVIDER_RATE_LIMITED" : status >= 500 ? "PROCESSING_FAILED" : "INVALID_REQUEST",
    message: status >= 500 ? fallback : String(error?.message || fallback),
  });
};

export const handleVaultCapabilitiesRoute = async (_req, res, options = {}) =>
  json(res, 200, await getVaultServerCapabilities(options));

export const handleVaultTranscribeRoute = async (req, res, { env = process.env, fetchImpl = fetch } = {}) => {
  const provider = resolveVaultAiProvider(env);
  if (!provider.configured) return json(res, 503, { error: "TRANSCRIPTION_UNAVAILABLE", message: provider.reason });
  let tempRoot = null;
  try {
    const file = await readUpload(req, MAX_TRANSCRIBE_BYTES);
    const mimeType = file.mimeType.toLowerCase();
    const isAudio = AUDIO_MIME.has(mimeType);
    const isVideo = VIDEO_MIME.has(mimeType);
    if (!isAudio && !isVideo) return json(res, 415, { error: "UNSUPPORTED_MEDIA_TYPE", message: "Transcription accepts audio or video files.", mimeType });
    let audio = file.data;
    let audioMime = mimeType === "audio/mp3" ? "audio/mpeg" : mimeType;
    if (isVideo || audio.length > 8 * 1024 * 1024) {
      if (!(await probeFfmpeg())) {
        return json(res, 503, { error: "AUDIO_EXTRACTION_UNAVAILABLE", message: "FFmpeg is required on the API server to transcribe video files or large audio files." });
      }
      tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), "vt-vault-stt-"));
      const inputPath = path.join(tempRoot, `in-${crypto.randomUUID()}`);
      const outputPath = path.join(tempRoot, `out-${crypto.randomUUID()}.mp3`);
      await fs.writeFile(inputPath, file.data);
      await runFfmpeg(buildTranscriptionAudioArgs(inputPath, outputPath));
      audio = await fs.readFile(outputPath);
      audioMime = "audio/mpeg";
    }
    const result = await callGemini({
      provider,
      fetchImpl,
      parts: [
        { text: "Transcribe the spoken words in this recording verbatim. Do not summarize, translate, or add commentary. If there is no intelligible speech, return an empty transcript. Report the BCP-47 language code of the speech." },
        { inline_data: { mime_type: audioMime, data: audio.toString("base64") } },
      ],
      schema: {
        type: "OBJECT",
        properties: { transcript: { type: "STRING" }, languageCode: { type: "STRING" } },
        required: ["transcript"],
      },
    });
    const text = String(result?.transcript || "").trim();
    return json(res, 200, {
      status: text ? "available" : "empty",
      text,
      languageCode: typeof result?.languageCode === "string" ? result.languageCode.slice(0, 16) : null,
      source: "vault-local-file-stt",
      model: provider.model,
      truncatedToSeconds: isVideo || file.data.length > 8 * 1024 * 1024 ? MAX_TRANSCRIBE_SECONDS : null,
    });
  } catch (error) {
    return failure(res, error, "Transcription failed. Check the API server logs and provider configuration.");
  } finally {
    if (tempRoot) await fs.rm(tempRoot, { recursive: true, force: true }).catch(() => {});
  }
};

export const handleVaultSuggestTagsRoute = async (req, res, { env = process.env, fetchImpl = fetch } = {}) => {
  const provider = resolveVaultAiProvider(env);
  if (!provider.configured) return json(res, 503, { error: "VISION_UNAVAILABLE", message: provider.reason });
  try {
    const file = await readUpload(req, MAX_VISION_BYTES);
    const mimeType = file.mimeType.toLowerCase();
    if (!IMAGE_MIME.has(mimeType)) return json(res, 415, { error: "UNSUPPORTED_MEDIA_TYPE", message: "Tag suggestions accept JPEG, PNG, WebP, GIF or HEIC images.", mimeType });
    const result = await callGemini({
      provider,
      fetchImpl,
      parts: [
        { text: "Suggest up to 8 short, lowercase organizational tags for this creator asset (subjects, setting, style, use such as thumbnail or b-roll). Also write one factual sentence describing what is visible. Do not guess identities of people." },
        { inline_data: { mime_type: mimeType, data: file.data.toString("base64") } },
      ],
      schema: {
        type: "OBJECT",
        properties: { tags: { type: "ARRAY", items: { type: "STRING" } }, description: { type: "STRING" } },
        required: ["tags"],
      },
    });
    return json(res, 200, {
      tags: normalizeSuggestedTags(result?.tags),
      description: typeof result?.description === "string" ? result.description.trim().slice(0, 400) : "",
      source: "vault-vision-suggestions",
      model: provider.model,
    });
  } catch (error) {
    return failure(res, error, "Tag suggestion failed. Check the API server logs and provider configuration.");
  }
};
