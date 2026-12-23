import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";

const { Pool } = pg;
const DATABASE_URL = String(process.env.DATABASE_URL || "").trim();
const enabled = Boolean(DATABASE_URL);
const STORE_MODULE_URL = new URL("./brain-intelligence-store.mjs", import.meta.url).href;
const API_MODULE_URL = new URL("../api/brain-intelligence.mjs", import.meta.url).href;
const ACCOUNT_MODULE_URL = new URL("./account-store.mjs", import.meta.url).href;
const createdUserIds = new Set();
let pool;

const runChild = (source, envValues = {}) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ["--input-type=module", "-e", source], {
    env: {
      ...process.env,
      DATABASE_URL,
      DATABASE_SSL: "false",
      BRAIN_STORE_MODULE_URL: STORE_MODULE_URL,
      BRAIN_API_MODULE_URL: API_MODULE_URL,
      BRAIN_ACCOUNT_MODULE_URL: ACCOUNT_MODULE_URL,
      ...envValues,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stdout = "";
  let stderr = "";
  child.stdout.setEncoding("utf8").on("data", (chunk) => { stdout += chunk; });
  child.stderr.setEncoding("utf8").on("data", (chunk) => { stderr += chunk; });
  child.on("error", reject);
  child.on("close", (code) => {
    if (code !== 0) return reject(new Error(`Brain API subprocess exited ${code}: ${stderr}`));
    try { resolve(JSON.parse(stdout)); }
    catch { reject(new Error(`Brain API subprocess returned invalid JSON: ${stdout} ${stderr}`)); }
  });
});

const ensureDatabase = async () => {
  if (!enabled || pool) return;
  pool = new Pool({ connectionString: DATABASE_URL, ssl: false });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS viewtube_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      display_name TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
};

const seedConnectedAccount = async (channelId) => {
  const seeded = await runChild(`
    const account = await import(process.env.BRAIN_ACCOUNT_MODULE_URL);
    const suffix = process.env.BRAIN_TEST_SUFFIX;
    const googleSubject = "brain-api-it-" + suffix;
    const userId = await account.resolveGoogleAccount({
      googleSubject,
      email: googleSubject + "@example.test",
      displayName: "Brain API Integration Test",
      intent: "sign_up",
    });
    await account.saveGoogleConnection(userId, googleSubject, {
      channelId: process.env.BRAIN_TEST_CHANNEL_ID,
      connectionStatus: "connected",
      scopes: ["https://www.googleapis.com/auth/youtube.readonly"],
    });
    const session = await account.createAccountSession(userId);
    process.stdout.write(JSON.stringify({ userId, token: session.token }));
  `, { BRAIN_TEST_CHANNEL_ID: channelId, BRAIN_TEST_SUFFIX: randomUUID().replace(/-/g, "") });
  createdUserIds.add(seeded.userId);
  return seeded;
};

const invokeApi = (input) => runChild(`
  const { default: handler } = await import(process.env.BRAIN_API_MODULE_URL);
  const body = process.env.BRAIN_API_BODY ? JSON.parse(process.env.BRAIN_API_BODY) : null;
  const req = {
    method: process.env.BRAIN_API_METHOD,
    url: "/api/brain-intelligence?channelId=" + encodeURIComponent(process.env.BRAIN_API_CHANNEL_ID),
    headers: {
      host: "localhost",
      cookie: process.env.BRAIN_API_TOKEN ? "vt_session=" + process.env.BRAIN_API_TOKEN : "",
    },
    async *[Symbol.asyncIterator]() {
      if (body) yield Buffer.from(JSON.stringify(body));
    },
  };
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.payload = value; return this; },
  };
  await handler(req, res);
  process.stdout.write(JSON.stringify({ status: res.statusCode, headers: res.headers, payload: res.payload }));
`, {
  BRAIN_API_METHOD: input.method,
  BRAIN_API_CHANNEL_ID: input.channelId,
  BRAIN_API_TOKEN: input.token || "",
  BRAIN_API_BODY: input.body ? JSON.stringify(input.body) : "",
});

const profile = (name) => ({
  identity: { name, niche: "history" },
  goals: {},
  audience: {},
  content: {},
  brand: {},
  intelligence: {},
});

after(async () => {
  if (!pool) return;
  if (createdUserIds.size) {
    await pool.query("DELETE FROM viewtube_users WHERE id = ANY($1::text[])", [[...createdUserIds]]);
  }
  await pool.end();
});

test("authenticated Brain profile API enforces session/channel scope and durable revision acknowledgements", { skip: !enabled }, async () => {
  await ensureDatabase();
  const suffix = randomUUID().replace(/-/g, "");
  const channelId = "UC_API_" + suffix;
  const otherChannelId = "UC_OTHER_" + suffix;
  const account = await seedConnectedAccount(channelId);

  const unauthenticated = await invokeApi({ method: "GET", channelId });
  assert.equal(unauthenticated.status, 401);

  const wrongChannel = await invokeApi({
    method: "GET",
    channelId: otherChannelId,
    token: account.token,
  });
  assert.equal(wrongChannel.status, 403);

  const initial = await invokeApi({
    method: "GET",
    channelId,
    token: account.token,
  });
  assert.equal(initial.status, 200);
  assert.equal(initial.payload.creatorProfile.durable, true);
  assert.equal(initial.payload.creatorProfile.revision, 0);

  const write = await invokeApi({
    method: "PUT",
    channelId,
    token: account.token,
    body: {
      schemaVersion: 1,
      channelId,
      profileVersion: 1,
      expectedRevision: 0,
      clientMutationId: "brain-api-mutation-" + suffix,
      profile: profile("API durable profile"),
    },
  });
  assert.equal(write.status, 200);
  assert.equal(write.payload.creatorProfile.durable, true);
  assert.equal(write.payload.creatorProfile.revision, 1);
  assert.equal(write.payload.clientMutationId, "brain-api-mutation-" + suffix);

  const conflict = await invokeApi({
    method: "PUT",
    channelId,
    token: account.token,
    body: {
      schemaVersion: 1,
      channelId,
      profileVersion: 1,
      expectedRevision: 0,
      clientMutationId: "brain-api-stale-" + suffix,
      profile: profile("Stale profile must not overwrite"),
    },
  });
  assert.equal(conflict.status, 409);
  assert.equal(conflict.payload.code, "PROFILE_REVISION_CONFLICT");
  assert.equal(conflict.payload.actualRevision, 1);
  assert.equal(conflict.payload.creatorProfile.revision, 1);
  assert.equal(conflict.payload.creatorProfile.profile.identity.name, "API durable profile");

  const finalRead = await invokeApi({ method: "GET", channelId, token: account.token });
  assert.equal(finalRead.status, 200);
  assert.equal(finalRead.payload.creatorProfile.revision, 1);
  assert.equal(finalRead.payload.creatorProfile.profile.identity.name, "API durable profile");
});
