import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { routeAccountRequest } from "../api/account/_route.mjs";
import {
  VERCEL_REQUEST_BODY_LIMIT_BYTES,
  dispatchVaultRoute,
  pathnameFromVaultDispatchPath,
  readVaultDispatchPath,
} from "./vault-route-dispatch.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const createResponse = () => ({
  statusCode: 0,
  headers: {},
  body: "",
  writableEnded: false,
  writeHead(status, headers) {
    this.statusCode = status;
    this.headers = headers || {};
  },
  end(value = "") {
    this.body = value == null ? "" : Buffer.isBuffer(value) ? value.toString("utf8") : String(value);
    this.writableEnded = true;
  },
});

const createRequest = ({ method = "GET", url, headers = {}, body } = {}) => {
  const chunks = body == null ? [] : [Buffer.isBuffer(body) ? body : Buffer.from(body)];
  const req = Readable.from(chunks);
  req.method = method;
  req.url = url;
  req.headers = { host: "localhost", ...headers };
  return req;
};

const parseJson = (res) => {
  try {
    return JSON.parse(res.body || "{}");
  } catch {
    return { raw: res.body };
  }
};

const invokeDispatch = async ({
  method = "GET",
  vaultPath,
  query = "",
  userId = "user-a",
  body,
  headers = {},
  maxBodyBytes,
} = {}) => {
  const search = new URLSearchParams({ __vt_vault_path: vaultPath });
  if (query) {
    for (const [key, value] of new URLSearchParams(query)) search.set(key, value);
  }
  const req = createRequest({
    method,
    url: `/api/account?${search.toString()}`,
    headers,
    body,
  });
  const res = createResponse();
  const parsedUrl = new URL(req.url, "http://localhost");
  await dispatchVaultRoute({
    req,
    res,
    method,
    parsedUrl,
    vaultDispatchPath: readVaultDispatchPath(parsedUrl),
    getUserId: async () => userId,
    maxBodyBytes,
  });
  return { status: res.statusCode, json: parseJson(res), headers: res.headers, req };
};

const invokeAccount = async ({ method = "GET", url, body, headers = {} } = {}) => {
  const req = createRequest({ method, url, headers, body });
  const res = createResponse();
  await routeAccountRequest(req, res);
  return { status: res.statusCode, json: parseJson(res), headers: res.headers };
};

test("rewrite query reconstructs Vault and media pathnames", () => {
  assert.equal(pathnameFromVaultDispatchPath("vault/capabilities"), "/api/vault/capabilities");
  assert.equal(pathnameFromVaultDispatchPath("media/compress-analysis"), "/api/media/compress-analysis");
  assert.equal(
    readVaultDispatchPath(new URL("http://localhost/api/account?__vt_vault_path=vault/operations/abc")),
    "vault/operations/abc",
  );
});

test("vercel.json rewrites Vault and media paths onto the existing account function", async () => {
  const vercelConfig = JSON.parse(await readFile(path.join(projectRoot, "vercel.json"), "utf8"));
  const rewrites = Object.fromEntries(vercelConfig.rewrites.map(({ source, destination }) => [source, destination]));
  assert.equal(rewrites["/api/vault/:path*"], "/api/account?__vt_vault_path=vault/:path*");
  assert.equal(rewrites["/api/media/:path*"], "/api/account?__vt_vault_path=media/:path*");
});

test("signed-out Vault and media requests return 401 through the account function", async () => {
  const capabilities = await invokeAccount({
    method: "GET",
    url: "/api/account?__vt_vault_path=vault/capabilities",
  });
  assert.equal(capabilities.status, 401);
  assert.match(String(capabilities.json.error), /Authentication required/);

  const compress = await invokeAccount({
    method: "POST",
    url: "/api/account?__vt_vault_path=media/compress-analysis&vaultOperation=1",
    body: "{}",
    headers: { "content-type": "application/json", "content-length": "2" },
  });
  assert.equal(compress.status, 401);
});

test("wrong HTTP methods return 405", async () => {
  const capabilities = await invokeDispatch({ method: "POST", vaultPath: "vault/capabilities" });
  assert.equal(capabilities.status, 405);
  assert.equal(capabilities.json.error, "METHOD_NOT_ALLOWED");

  const transcribe = await invokeDispatch({ method: "GET", vaultPath: "vault/transcribe" });
  assert.equal(transcribe.status, 405);

  const compress = await invokeDispatch({ method: "GET", vaultPath: "media/compress-analysis" });
  assert.equal(compress.status, 405);

  const operations = await invokeDispatch({ method: "DELETE", vaultPath: "vault/operations" });
  assert.equal(operations.status, 405);
});

test("oversized request bodies return a typed 413", async () => {
  const oversized = await invokeDispatch({
    method: "POST",
    vaultPath: "vault/transcribe",
    body: Buffer.alloc(32, 1),
    headers: { "content-length": String(VERCEL_REQUEST_BODY_LIMIT_BYTES + 1) },
  });
  assert.equal(oversized.status, 413);
  assert.equal(oversized.json.error, "REQUEST_BODY_TOO_LARGE");
  assert.equal(oversized.json.maxBytes, VERCEL_REQUEST_BODY_LIMIT_BYTES);

  const streamed = await invokeDispatch({
    method: "POST",
    vaultPath: "vault/suggest-tags",
    body: Buffer.alloc(64, 2),
    maxBodyBytes: 16,
  });
  assert.equal(streamed.status, 413);
  assert.equal(streamed.json.error, "REQUEST_BODY_TOO_LARGE");
});

test("authenticated capabilities request reaches the Vault intelligence handler", async () => {
  const response = await invokeDispatch({ method: "GET", vaultPath: "vault/capabilities" });
  assert.equal(response.status, 200);
  assert.equal(typeof response.json.transcription?.available, "boolean");
  assert.equal(typeof response.json.visionTags?.available, "boolean");
});

test("authenticated transcribe and suggest-tags reach Vault intelligence handlers", async () => {
  const previousVaultKey = process.env.VAULT_AI_GEMINI_API_KEY;
  const previousGeminiKey = process.env.GEMINI_API_KEY;
  delete process.env.VAULT_AI_GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const transcribe = await invokeDispatch({
      method: "POST",
      vaultPath: "vault/transcribe",
      body: "{}",
      headers: { "content-type": "application/json" },
    });
    assert.equal(transcribe.status, 503);
    assert.equal(transcribe.json.error, "TRANSCRIPTION_UNAVAILABLE");

    const tags = await invokeDispatch({
      method: "POST",
      vaultPath: "vault/suggest-tags",
      body: "{}",
      headers: { "content-type": "application/json" },
    });
    assert.equal(tags.status, 503);
    assert.equal(tags.json.error, "VISION_UNAVAILABLE");
  } finally {
    if (previousVaultKey === undefined) delete process.env.VAULT_AI_GEMINI_API_KEY;
    else process.env.VAULT_AI_GEMINI_API_KEY = previousVaultKey;
    if (previousGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousGeminiKey;
  }
});

test("compress-analysis preserves vaultOperation=1 and reaches the media handler", async () => {
  const response = await invokeDispatch({
    method: "POST",
    vaultPath: "media/compress-analysis",
    query: "vaultOperation=1",
    body: "not-multipart",
    headers: { "content-type": "text/plain" },
  });
  assert.equal(response.status, 400);
  assert.equal(response.json.error, "INVALID_CONTENT_TYPE");
  assert.match(String(response.req.url), /vaultOperation=1/);
});

test("Vault operations routes reach the operation store", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "vault-route-ops-"));
  const previous = process.env.VAULT_OPERATION_STORAGE_DIR;
  process.env.VAULT_OPERATION_STORAGE_DIR = root;
  try {
    const created = await invokeDispatch({
      method: "POST",
      vaultPath: "vault/operations",
      body: JSON.stringify({
        sourceAssetId: "asset-1",
        operation: "image-transform",
        idempotencyKey: "route-key-1",
      }),
      headers: { "content-type": "application/json" },
    });
    assert.equal(created.status, 201);
    const operationId = created.json.operation.id;

    const listed = await invokeDispatch({ method: "GET", vaultPath: "vault/operations" });
    assert.equal(listed.status, 200);
    assert.equal(listed.json.operations.length, 1);

    const fetched = await invokeDispatch({ method: "GET", vaultPath: `vault/operations/${operationId}` });
    assert.equal(fetched.status, 200);
    assert.equal(fetched.json.operation.id, operationId);

    const cancelled = await invokeDispatch({
      method: "PATCH",
      vaultPath: `vault/operations/${operationId}`,
      body: JSON.stringify({ action: "cancel" }),
      headers: { "content-type": "application/json" },
    });
    assert.equal(cancelled.status, 200);
    assert.equal(cancelled.json.operation.status, "cancelled");
  } finally {
    if (previous === undefined) delete process.env.VAULT_OPERATION_STORAGE_DIR;
    else process.env.VAULT_OPERATION_STORAGE_DIR = previous;
    await rm(root, { recursive: true, force: true });
  }
});

test("media-binaries returns a structured 404 because storage is local filesystem only", async () => {
  const upload = await invokeDispatch({ method: "POST", vaultPath: "vault/media-binaries" });
  assert.equal(upload.status, 404);
  assert.equal(upload.json.error, "VAULT_MEDIA_BINARIES_LOCAL_FILESYSTEM_ONLY");

  const download = await invokeDispatch({ method: "GET", vaultPath: "vault/media-binaries/binary-1" });
  assert.equal(download.status, 404);
  assert.equal(download.json.error, "VAULT_MEDIA_BINARIES_LOCAL_FILESYSTEM_ONLY");
});

test("account function still serves ordinary account routes when the Vault rewrite is absent", async () => {
  const response = await invokeAccount({ method: "GET", url: "/api/account/snapshot" });
  assert.equal(response.status, 200);
  assert.equal(typeof response.json, "object");
});
