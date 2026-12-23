// Route-level checks for the canonical analytics endpoints (task 18). Ingest and
// read are covered exhaustively in analytics-canonical.test.mjs; these assert the
// account scoping the route adds on top.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "vt-analytics-routes-"));
process.env.ACCOUNT_STORE_DIR = storeDir;
delete process.env.DATABASE_URL;

const { handleAccountRoute } = await import("./account-auth.mjs");
const { createAccountSession } = await import("./account-store.mjs");

test.after(() => fs.rmSync(storeDir, { recursive: true, force: true }));

const session = await createAccountSession("vt-analytics-route-user");

const call = async (method, requestTarget, body) => {
  const pathname = requestTarget.split("?")[0];
  const res = {};
  const req = {
    method,
    url: requestTarget,
    headers: { cookie: `vt_session=${session.token}`, origin: "http://localhost:5173" },
  };
  const handled = await handleAccountRoute({
    req,
    res,
    method,
    pathname,
    parsedUrl: new URL(requestTarget, "http://localhost:3000"),
    json: (_res, status, payload) => {
      _res.status = status;
      _res.body = payload;
    },
    readBody: async () => Buffer.from(JSON.stringify(body ?? {})),
  });
  assert.equal(handled, true, `${pathname} should be handled by the account route`);
  return res;
};

test("ingesting without a connected channel is refused", async () => {
  const res = await call("POST", "/api/account/analytics/ingest", {
    channelId: "UC_x",
    window: "last_28_days",
    source: "csv_import",
    fetchedAt: "2026-12-09T06:00:00.000Z",
    rows: [{ date: "2026-12-01", views: 10 }],
  });
  assert.equal(res.status, 409);
  assert.match(res.body.error, /Connect a channel/);
});

test("reading canonical analytics without a connected channel is refused", async () => {
  const res = await call("GET", "/api/account/analytics/canonical?window=last_28_days");
  assert.equal(res.status, 409);
  assert.match(res.body.error, /Connect a channel/);
});

test("a signed-out caller is refused before anything else", async () => {
  const res = {};
  const handled = await handleAccountRoute({
    req: { method: "GET", url: "/api/account/analytics/canonical", headers: {} },
    res,
    method: "GET",
    pathname: "/api/account/analytics/canonical",
    parsedUrl: new URL("/api/account/analytics/canonical", "http://localhost:3000"),
    json: (_res, status, payload) => {
      _res.status = status;
      _res.body = payload;
    },
    readBody: async () => Buffer.from("{}"),
  });
  assert.equal(handled, true);
  assert.equal(res.status, 401);
});
