import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import { createAccountSession, deleteAccountRecord, getSessionUserId, resolveGoogleAccount } from "./account-store.mjs";
import {
  expectedSimpleAuthMethod,
  resolveSimpleAuthOperation,
  routeSimpleAuth,
} from "./simple-auth-route.mjs";

const parsed = (value) => new URL(value, "https://viewtube.live");

test("flat and compatibility auth paths resolve to one router", () => {
  const cases = [
    ["/api/auth-start", "start"],
    ["/api/auth/google/start", "start"],
    ["/api/auth-callback", "callback"],
    ["/api/auth/google/callback", "callback"],
    ["/api/auth-session", "session"],
    ["/api/auth/session", "session"],
    ["/api/auth-logout", "logout"],
    ["/api/auth/logout", "logout"],
  ];

  for (const [pathname, operation] of cases) {
    assert.equal(resolveSimpleAuthOperation({ pathname, parsedUrl: parsed(pathname) }), operation);
  }
});
test("Vercel rewrite operation preserves the public flat URL contract", () => {
  const parsedUrl = parsed("/api/auth?__vt_auth_operation=callback&state=state-1&code=code-1");
  assert.equal(resolveSimpleAuthOperation({ pathname: "/api/auth", parsedUrl }), "callback");
  assert.equal(parsedUrl.searchParams.get("state"), "state-1");
  assert.equal(parsedUrl.searchParams.get("code"), "code-1");
});

test("auth operations enforce their public methods", async () => {
  assert.equal(expectedSimpleAuthMethod("start"), "GET");
  assert.equal(expectedSimpleAuthMethod("callback"), "GET");
  assert.equal(expectedSimpleAuthMethod("session"), "GET");
  assert.equal(expectedSimpleAuthMethod("logout"), "POST");

  let status = 0;
  let headers = {};
  let body = "";
  const res = {
    writeHead(nextStatus, nextHeaders) {
      status = nextStatus;
      headers = nextHeaders;
    },
    end(nextBody = "") {
      body = String(nextBody);
    },
  };
  const parsedUrl = parsed("/api/auth-logout");
  const handled = await routeSimpleAuth({
    req: { headers: {} },
    res,
    method: "GET",
    pathname: "/api/auth-logout",
    parsedUrl,
  });

  assert.equal(handled, true);
  assert.equal(status, 405);
  assert.equal(headers.Allow, "POST");
  assert.match(body, /not allowed/i);
});

test("unrelated API paths are not claimed by the auth router", async () => {
  const handled = await routeSimpleAuth({
    req: { headers: {} },
    res: {},
    method: "GET",
    pathname: "/api/release",
    parsedUrl: parsed("/api/release"),
  });
  assert.equal(handled, false);
});


test("Simple Auth logout rejects cross-site POSTs before clearing the session cookie", async () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalPublicOrigin = process.env.ACCOUNT_PUBLIC_ORIGIN;
  const originalViewtubeOrigin = process.env.VIEWTUBE_PUBLIC_ORIGIN;
  process.env.NODE_ENV = "production";
  delete process.env.ACCOUNT_PUBLIC_ORIGIN;
  process.env.VIEWTUBE_PUBLIC_ORIGIN = "https://viewtube.live";

  const unique = crypto.randomUUID();
  const userId = await resolveGoogleAccount({
    googleSubject: `simple-auth-csrf-${unique}`,
    email: `simple-auth-csrf-${unique}@example.test`,
    displayName: "Logout CSRF Test",
    intent: "sign_up",
  });
  const session = await createAccountSession(userId);
  let status = 0;
  let headers = {};
  const res = {
    writeHead(nextStatus, nextHeaders) {
      status = nextStatus;
      headers = nextHeaders;
    },
    end() {},
  };

  try {
    const handled = await routeSimpleAuth({
      req: { headers: { origin: "https://attacker.example", cookie: `vt_session=${encodeURIComponent(session.token)}` } },
      res,
      method: "POST",
      pathname: "/api/auth/logout",
      parsedUrl: parsed("/api/auth/logout"),
    });

    assert.equal(handled, true);
    assert.equal(status, 403);
    assert.equal(headers["Set-Cookie"], undefined);
    assert.equal(await getSessionUserId(session.token), userId, "rejected cross-site logout must leave the valid session active");
  } finally {
    await deleteAccountRecord(userId);
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
    if (originalPublicOrigin === undefined) delete process.env.ACCOUNT_PUBLIC_ORIGIN;
    else process.env.ACCOUNT_PUBLIC_ORIGIN = originalPublicOrigin;
    if (originalViewtubeOrigin === undefined) delete process.env.VIEWTUBE_PUBLIC_ORIGIN;
    else process.env.VIEWTUBE_PUBLIC_ORIGIN = originalViewtubeOrigin;
  }
});

test("Simple Auth logout accepts the configured same-origin POST", async () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalPublicOrigin = process.env.ACCOUNT_PUBLIC_ORIGIN;
  const originalViewtubeOrigin = process.env.VIEWTUBE_PUBLIC_ORIGIN;
  process.env.NODE_ENV = "production";
  delete process.env.ACCOUNT_PUBLIC_ORIGIN;
  process.env.VIEWTUBE_PUBLIC_ORIGIN = "https://viewtube.live";

  let status = 0;
  let headers = {};
  const res = {
    writeHead(nextStatus, nextHeaders) {
      status = nextStatus;
      headers = nextHeaders;
    },
    end() {},
  };

  try {
    const handled = await routeSimpleAuth({
      req: { headers: { origin: "https://viewtube.live" } },
      res,
      method: "POST",
      pathname: "/api/auth/logout",
      parsedUrl: parsed("/api/auth/logout"),
    });

    assert.equal(handled, true);
    assert.equal(status, 200);
    assert.match(headers["Set-Cookie"], /vt_session=;.*Max-Age=0/);
  } finally {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
    if (originalPublicOrigin === undefined) delete process.env.ACCOUNT_PUBLIC_ORIGIN;
    else process.env.ACCOUNT_PUBLIC_ORIGIN = originalPublicOrigin;
    if (originalViewtubeOrigin === undefined) delete process.env.VIEWTUBE_PUBLIC_ORIGIN;
    else process.env.VIEWTUBE_PUBLIC_ORIGIN = originalViewtubeOrigin;
  }
});
