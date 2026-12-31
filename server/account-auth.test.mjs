import assert from "node:assert/strict";
import test from "node:test";
import { withVerifiedPostgresSslMode } from "./account-store.mjs";
import {
  PUBLIC_PLANS,
  GOOGLE_SCOPES,
  GOOGLE_PROXY_ERROR_CODES,
  classifyGoogleProxyResponse,
  decryptToken,
  encryptToken,
  isAllowedGoogleApiUrl,
  isAllowedYouTubeUploadUrl,
  isTrustedAccountOrigin,
  resolveGoogleNextIntent,
  sanitizeReturnTo,
  sendGoogleJson,
  handleAccountRoute,
} from "./account-auth.mjs";

test("PostgreSQL connections explicitly verify the server identity", () => {
  const secured = new URL(withVerifiedPostgresSslMode("postgres://user:pass@db.example/viewtube?sslmode=require"));
  assert.equal(secured.searchParams.get("sslmode"), "verify-full");
});

test("account return destinations remain internal", () => {
  assert.equal(sanitizeReturnTo("/local-analytics?tab=sync#run"), "/local-analytics?tab=sync#run");
  assert.equal(sanitizeReturnTo("https://evil.example"), "/account");
  assert.equal(sanitizeReturnTo("//evil.example"), "/account");
  assert.equal(sanitizeReturnTo("/admin/unknown"), "/account");
});

test("OAuth approval scope lane includes only implemented ViewTube capabilities", () => {
  assert.deepEqual(GOOGLE_SCOPES, [
    "openid",
    "profile",
    "email",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
    "https://www.googleapis.com/auth/yt-analytics-monetary.readonly",
  ]);
});

test("existing core-connected users receive an incremental monetary reconnect action", () => {
  assert.equal(resolveGoogleNextIntent({
    googleStatus: "connected",
    monetaryScopeGranted: false,
  }), "reconnect_channel");
  assert.equal(resolveGoogleNextIntent({
    googleStatus: "connected",
    monetaryScopeGranted: true,
  }), "manage_account");
  assert.equal(resolveGoogleNextIntent({
    googleStatus: "disconnected",
    monetaryScopeGranted: false,
  }), "connect_channel");
});

test("server plan catalog owns every public plan id", () => {
  assert.deepEqual(PUBLIC_PLANS.map((plan) => plan.id), [
    "basic", "beta", "creator", "creator_plus", "creator_pro", "executive",
  ]);
});

test("OAuth tokens are encrypted at rest", () => {
  const ciphertext = encryptToken("secret-token");
  assert.notEqual(ciphertext, "secret-token");
  assert.equal(decryptToken(ciphertext), "secret-token");
});

test("Google proxy accepts only read-only YouTube API hosts and paths", () => {
  assert.equal(isAllowedGoogleApiUrl("https://www.googleapis.com/youtube/v3/videos?part=snippet&id=x"), true);
  assert.equal(isAllowedGoogleApiUrl("https://youtubeanalytics.googleapis.com/v2/reports?ids=channel%3D%3DMINE"), true);
  assert.equal(isAllowedGoogleApiUrl("https://www.googleapis.com/drive/v3/files"), false);
  assert.equal(isAllowedGoogleApiUrl("http://localhost:3000/internal"), false);
});

test("Google proxy failures use stable reconnect, scope, quota, rate, and upstream classifications", () => {
  const reconnect = classifyGoogleProxyResponse(401, { error: { message: "Invalid Credentials" } });
  assert.equal(reconnect.code, GOOGLE_PROXY_ERROR_CODES.GOOGLE_RECONNECT_REQUIRED);
  assert.equal(reconnect.status, 409);
  assert.equal(reconnect.reconnectRequired, true);
  assert.equal(reconnect.retryable, false);

  const scope = classifyGoogleProxyResponse(403, { error: { errors: [{ reason: "insufficientPermissions" }] } });
  assert.equal(scope.code, GOOGLE_PROXY_ERROR_CODES.GOOGLE_SCOPE_REQUIRED);
  assert.equal(scope.retryable, false);

  const quota = classifyGoogleProxyResponse(403, { error: { errors: [{ reason: "quotaExceeded" }] } });
  assert.equal(quota.code, GOOGLE_PROXY_ERROR_CODES.GOOGLE_QUOTA_EXHAUSTED);
  assert.equal(quota.retryable, false);

  const rate = classifyGoogleProxyResponse(403, { error: { errors: [{ reason: "userRateLimitExceeded" }] } });
  assert.equal(rate.code, GOOGLE_PROXY_ERROR_CODES.GOOGLE_RATE_LIMITED);
  assert.equal(rate.status, 429);
  assert.equal(rate.retryable, true);

  const upstream = classifyGoogleProxyResponse(500, { error: { message: "Backend error" } });
  assert.equal(upstream.code, GOOGLE_PROXY_ERROR_CODES.GOOGLE_UPSTREAM_UNAVAILABLE);
  assert.equal(upstream.status, 503);
  assert.equal(upstream.retryable, true);
});

test("resumable upload session URLs stay pinned to YouTube uploads", () => {
  assert.equal(isAllowedYouTubeUploadUrl("https://www.googleapis.com/upload/youtube/v3/videos?upload_id=abc"), true);
  assert.equal(isAllowedYouTubeUploadUrl("https://www.googleapis.com/youtube/v3/videos"), false);
  assert.equal(isAllowedYouTubeUploadUrl("https://evil.example/upload/youtube/v3/videos"), false);
});

test("Google write-route responses use the injected JSON responder", async () => {
  let result;
  const response = new Response(JSON.stringify({ id: "reply-id" }), { status: 200 });
  await sendGoogleJson((res, status, payload) => { result = { res, status, payload }; }, "response", response, "Reply failed.");
  assert.deepEqual(result, { res: "response", status: 200, payload: { id: "reply-id" } });
});

test("trusted account origins accept the www and apex production hostnames", () => {
  const previousOrigin = process.env.ACCOUNT_PUBLIC_ORIGIN;
  process.env.ACCOUNT_PUBLIC_ORIGIN = "https://viewtube.live";
  assert.equal(isTrustedAccountOrigin("https://viewtube.live"), true);
  assert.equal(isTrustedAccountOrigin("https://www.viewtube.live"), true);
  assert.equal(isTrustedAccountOrigin("https://evil.viewtube.live"), false);
  process.env.ACCOUNT_PUBLIC_ORIGIN = previousOrigin;
});

test("trusted account origins accept only explicitly configured preview hosts", () => {
  const previousOrigin = process.env.ACCOUNT_PUBLIC_ORIGIN;
  const previousTrusted = process.env.ACCOUNT_TRUSTED_ORIGINS;
  process.env.ACCOUNT_PUBLIC_ORIGIN = "https://viewtube.live";
  process.env.ACCOUNT_TRUSTED_ORIGINS = "https://viewtube-git-preview.vercel.app,http://localhost:5173";
  assert.equal(isTrustedAccountOrigin("https://viewtube-git-preview.vercel.app"), true);
  assert.equal(isTrustedAccountOrigin("http://localhost:5173"), true);
  assert.equal(isTrustedAccountOrigin("https://unlisted-preview.vercel.app"), false);
  process.env.ACCOUNT_PUBLIC_ORIGIN = previousOrigin;
  process.env.ACCOUNT_TRUSTED_ORIGINS = previousTrusted;
});


test("Simple Auth compatibility aliases are not claimed by Account Auth", async () => {
  const originalClientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const originalClientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  delete process.env.GOOGLE_OAUTH_CLIENT_ID;
  delete process.env.GOOGLE_OAUTH_CLIENT_SECRET;

  const json = () => {};
  const readBody = async () => Buffer.from("{}");
  const makeResponse = () => ({
    writeHead() {},
    end() {},
  });

  try {
    const sessionHandled = await handleAccountRoute({
      req: { headers: { cookie: "" } },
      res: makeResponse(),
      method: "GET",
      pathname: "/api/auth/session",
      parsedUrl: new URL("https://viewtube.live/api/auth/session"),
      json,
      readBody,
    });
    assert.equal(sessionHandled, false, "session compatibility route belongs to Simple Auth");

    const startHandled = await handleAccountRoute({
      req: { headers: {} },
      res: makeResponse(),
      method: "POST",
      pathname: "/api/auth/google/start",
      parsedUrl: new URL("https://viewtube.live/api/auth/google/start"),
      json,
      readBody,
    });
    assert.equal(startHandled, false, "Google start compatibility route belongs to Simple Auth");

    const logoutHandled = await handleAccountRoute({
      req: { headers: { cookie: "" } },
      res: makeResponse(),
      method: "POST",
      pathname: "/api/auth/logout",
      parsedUrl: new URL("https://viewtube.live/api/auth/logout"),
      json,
      readBody,
    });
    assert.equal(logoutHandled, false, "logout compatibility route belongs to Simple Auth");

    const accountIntentHandled = await handleAccountRoute({
      req: { headers: {} },
      res: makeResponse(),
      method: "POST",
      pathname: "/api/account/auth/start",
      parsedUrl: new URL("https://viewtube.live/api/account/auth/start"),
      json,
      readBody,
    });
    assert.equal(accountIntentHandled, true, "account-intent OAuth remains owned by Account Auth");
  } finally {
    if (originalClientId === undefined) delete process.env.GOOGLE_OAUTH_CLIENT_ID;
    else process.env.GOOGLE_OAUTH_CLIENT_ID = originalClientId;
    if (originalClientSecret === undefined) delete process.env.GOOGLE_OAUTH_CLIENT_SECRET;
    else process.env.GOOGLE_OAUTH_CLIENT_SECRET = originalClientSecret;
  }
});
