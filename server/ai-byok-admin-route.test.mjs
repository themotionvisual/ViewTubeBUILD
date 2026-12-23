import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import test from "node:test";

const root = await mkdtemp(path.join(os.tmpdir(), "viewtube-byok-admin-route-"));
process.env.ACCOUNT_STORE_DIR = root;
delete process.env.DATABASE_URL;
process.env.ACCOUNT_PUBLIC_ORIGIN = "https://viewtube.live";
process.env.ACCOUNT_TRUSTED_ORIGINS = "https://viewtube.live";
process.env.BYOK_OWNER_EMAILS = "owner@example.com";

const store = await import(`./account-store.mjs?byok-admin-route=${Date.now()}`);
const { handleAccountRoute } = await import(`./account-auth.mjs?byok-admin-route=${Date.now()}`);

test.after(async () => { await rm(root, { recursive: true, force: true }); });

const makeResponse = () => ({
  status: 200,
  headers: {},
  writeHead(status, headers = {}) { this.status = status; this.headers = headers; },
  end(body) { this.body = body ? JSON.parse(String(body)) : null; },
});
const invoke = async ({ token, method = "GET", pathname, payload = {} }) => {
  const req = {
    method,
    headers: {
      cookie: token ? `vt_session=${encodeURIComponent(token)}` : "",
      origin: "https://viewtube.live",
      host: "viewtube.live",
    },
  };
  const res = makeResponse();
  const handled = await handleAccountRoute({
    req, res, method, pathname,
    parsedUrl: new URL(`https://viewtube.live${pathname}`),
    json(response, status, body) {
      response.writeHead(status, { "Content-Type": "application/json" });
      response.end(JSON.stringify(body));
    },
    readBody: async () => Buffer.from(JSON.stringify(payload)),
  });
  return { handled, ...res };
};

test("owner can grant and revoke BYOK and the account permission endpoint reflects it", async () => {
  const ownerId = await store.resolveGoogleAccount({
    googleSubject: "owner-google-subject", email: "owner@example.com", displayName: "Owner", intent: "sign_up",
  });
  const targetId = await store.resolveGoogleAccount({
    googleSubject: "target-google-subject", email: "creator@example.com", displayName: "Creator", intent: "sign_up",
  });
  const ownerSession = await store.createAccountSession(ownerId);
  const targetSession = await store.createAccountSession(targetId);

  const granted = await invoke({
    token: ownerSession.token,
    method: "POST",
    pathname: "/api/account/admin/byok-grants",
    payload: { action: "grant", userId: targetId, email: "creator@example.com" },
  });
  assert.equal(granted.status, 200);
  assert.equal(granted.body.grant.email, "creator@example.com");

  const enabled = await invoke({ token: targetSession.token, pathname: "/api/account/ai-permissions" });
  assert.equal(enabled.status, 200);
  assert.equal(enabled.body.permissions.byok, true);

  const revoked = await invoke({
    token: ownerSession.token,
    method: "POST",
    pathname: "/api/account/admin/byok-grants",
    payload: { action: "revoke", userId: targetId, reason: "review" },
  });
  assert.equal(revoked.status, 200);
  assert.equal(revoked.body.revoked, true);

  const disabled = await invoke({ token: targetSession.token, pathname: "/api/account/ai-permissions" });
  assert.equal(disabled.status, 200);
  assert.equal(disabled.body.permissions.byok, false);
});

test("non-owner cannot administer BYOK grants", async () => {
  const userId = await store.resolveGoogleAccount({
    googleSubject: "non-owner-google-subject", email: "creator@example.com", displayName: "Creator", intent: "sign_up",
  });
  const session = await store.createAccountSession(userId);
  const result = await invoke({
    token: session.token,
    method: "POST",
    pathname: "/api/account/admin/byok-grants",
    payload: { action: "grant", userId, email: "creator@example.com" },
  });
  assert.equal(result.status, 403);
});
