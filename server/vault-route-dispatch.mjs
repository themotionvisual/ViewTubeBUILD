/**
 * Vercel Vault / media route dispatcher.
 *
 * Production exposes these paths through the existing `api/account` function
 * via vercel.json rewrites (`__vt_vault_path`). Handlers stay in their current
 * modules; this file only authenticates, enforces method/body limits, and
 * forwards. Vault media-binaries remain local-filesystem storage and are not
 * served from Vercel.
 */
import { Readable } from "node:stream";
import { getAuthenticatedViewtubeUserId } from "./account-auth.mjs";
import { handleCompressAnalysisRoute } from "./media-compression.mjs";
import {
  handleVaultCapabilitiesRoute,
  handleVaultSuggestTagsRoute,
  handleVaultTranscribeRoute,
} from "./vault-intelligence.mjs";
import { handleVaultOperationStore } from "./vault-operation-store.mjs";

/** Vercel serverless request body limit is approximately 4.5 MB. */
export const VERCEL_REQUEST_BODY_LIMIT_BYTES = Math.floor(4.5 * 1024 * 1024);

const json = (res, status, payload) => {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
};

export const readVaultDispatchPath = (parsedUrl) => {
  const raw = String(parsedUrl?.searchParams?.get("__vt_vault_path") || "").trim();
  if (!raw) return "";
  try {
    return decodeURIComponent(raw).replace(/^\/+|\/+$/g, "");
  } catch {
    return raw.replace(/^\/+|\/+$/g, "");
  }
};

export const pathnameFromVaultDispatchPath = (vaultDispatchPath) => {
  const routed = String(vaultDispatchPath || "").replace(/^\/+|\/+$/g, "");
  return routed ? `/api/${routed}` : "";
};

const remainingSearch = (parsedUrl) => {
  const remaining = new URLSearchParams(parsedUrl.searchParams);
  remaining.delete("__vt_vault_path");
  const query = remaining.toString();
  return query ? `?${query}` : "";
};

const payloadTooLarge = (maxBytes) => {
  const error = new Error("Request body exceeds the Vercel serverless 4.5 MB limit.");
  error.statusCode = 413;
  error.code = "REQUEST_BODY_TOO_LARGE";
  error.maxBytes = maxBytes;
  return error;
};

const readBodyWithLimit = async (req, maxBytes) => {
  const contentLength = Number(req.headers?.["content-length"] || 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) throw payloadTooLarge(maxBytes);

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maxBytes) throw payloadTooLarge(maxBytes);
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
};

const replayRequest = (req, body) => {
  const replay = Readable.from(body.length ? [body] : []);
  replay.headers = req.headers || {};
  replay.method = req.method;
  replay.url = req.url;
  return replay;
};

const methodNotAllowed = (res) =>
  json(res, 405, { error: "METHOD_NOT_ALLOWED", message: "Method not allowed." });

const isVaultMediaBinariesPath = (pathname) =>
  pathname === "/api/vault/media-binaries" || pathname.startsWith("/api/vault/media-binaries/");

const isVaultOperationsPath = (pathname) =>
  pathname === "/api/vault/operations" || pathname.startsWith("/api/vault/operations/");

const requestMayHaveBody = (method) => method === "POST" || method === "PUT" || method === "PATCH";

/**
 * Authenticate and forward a rewritten Vault/media request to the existing handler.
 * Always writes a response.
 */
export const dispatchVaultRoute = async ({
  req,
  res,
  method = String(req?.method || "GET").toUpperCase(),
  parsedUrl,
  vaultDispatchPath,
  getUserId = getAuthenticatedViewtubeUserId,
  maxBodyBytes = VERCEL_REQUEST_BODY_LIMIT_BYTES,
} = {}) => {
  const resolvedParsedUrl = parsedUrl || new URL(req.url || "/", `http://${req.headers?.host || "localhost"}`);
  const routedPath = vaultDispatchPath || readVaultDispatchPath(resolvedParsedUrl);
  const pathname = pathnameFromVaultDispatchPath(routedPath).replace(/\/$/, "") || "";
  const httpMethod = String(method || "GET").toUpperCase();

  if (httpMethod === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
    });
    res.end();
    return;
  }

  if (!pathname.startsWith("/api/vault/") && pathname !== "/api/vault" && !pathname.startsWith("/api/media/") && pathname !== "/api/media") {
    return json(res, 404, { error: "NOT_FOUND", message: `Not found: ${httpMethod} ${pathname || "/"}` });
  }

  req.url = `${pathname}${remainingSearch(resolvedParsedUrl)}`;

  let handlerReq = req;
  try {
    if (requestMayHaveBody(httpMethod)) {
      const body = await readBodyWithLimit(req, maxBodyBytes);
      handlerReq = replayRequest(req, body);
    }
  } catch (error) {
    if (Number(error?.statusCode) === 413) {
      return json(res, 413, {
        error: "REQUEST_BODY_TOO_LARGE",
        message: error.message,
        maxBytes: Number(error.maxBytes) || maxBodyBytes,
      });
    }
    throw error;
  }

  const userId = await getUserId(handlerReq);
  if (!userId) {
    if (pathname === "/api/media/compress-analysis") {
      return json(res, 401, { error: "Authentication required for Vault media processing." });
    }
    if (isVaultOperationsPath(pathname)) {
      return json(res, 401, { error: "Authentication required for Vault operations." });
    }
    if (isVaultMediaBinariesPath(pathname)) {
      return json(res, 401, { error: "Authentication required for Vault media storage." });
    }
    return json(res, 401, { error: "Authentication required for Vault intelligence." });
  }

  if (isVaultMediaBinariesPath(pathname)) {
    return json(res, 404, {
      error: "VAULT_MEDIA_BINARIES_LOCAL_FILESYSTEM_ONLY",
      message: "Vault media binary storage is only available on the local filesystem API server.",
    });
  }

  if (pathname === "/api/vault/capabilities") {
    if (httpMethod !== "GET") return methodNotAllowed(res);
    return handleVaultCapabilitiesRoute(handlerReq, res);
  }

  if (pathname === "/api/vault/transcribe") {
    if (httpMethod !== "POST") return methodNotAllowed(res);
    return handleVaultTranscribeRoute(handlerReq, res);
  }

  if (pathname === "/api/vault/suggest-tags") {
    if (httpMethod !== "POST") return methodNotAllowed(res);
    return handleVaultSuggestTagsRoute(handlerReq, res);
  }

  if (pathname === "/api/media/compress-analysis") {
    if (httpMethod !== "POST") return methodNotAllowed(res);
    return handleCompressAnalysisRoute(handlerReq, res);
  }

  if (isVaultOperationsPath(pathname)) {
    if (!["GET", "POST", "PATCH"].includes(httpMethod)) return methodNotAllowed(res);
    return handleVaultOperationStore({
      req: handlerReq,
      res,
      method: httpMethod,
      pathname,
      parsedUrl: new URL(handlerReq.url || pathname, "http://localhost"),
      userId,
    });
  }

  return json(res, 404, { error: "NOT_FOUND", message: `Not found: ${httpMethod} ${pathname}` });
};
