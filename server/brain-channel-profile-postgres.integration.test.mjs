import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";

const { Pool } = pg;
const DATABASE_URL = String(process.env.DATABASE_URL || "").trim();
const enabled = Boolean(DATABASE_URL);
const STORE_MODULE_URL = new URL("./brain-intelligence-store.mjs", import.meta.url).href;
let pool;
let setupPromise;

const ensureDatabase = async () => {
  if (!enabled) return;
  if (!setupPromise) {
    setupPromise = (async () => {
      pool = new Pool({
        connectionString: DATABASE_URL,
        ssl: process.env.DATABASE_SSL === "false" ? false : undefined,
      });
      await pool.query(`
        CREATE TABLE IF NOT EXISTS viewtube_users (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          display_name TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
    })();
  }
  await setupPromise;
};

const makeIdentity = async () => {
  await ensureDatabase();
  const suffix = randomUUID().replace(/-/g, "");
  const userId = `brain-profile-it-${suffix}`;
  await pool.query(
    "INSERT INTO viewtube_users(id, email) VALUES($1, $2)",
    [userId, `${userId}@example.test`],
  );
  return { userId, channelId: `UC_${suffix}` };
};

const runStore = (input) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ["--input-type=module", "-e", `
    try {
      const store = await import(process.env.BRAIN_STORE_MODULE_URL);
      const input = JSON.parse(process.env.BRAIN_PROFILE_INPUT);
      const value = input.action === "save"
        ? await store.savePersistedBrainChannelProfile(input.payload)
        : await store.getPersistedBrainChannelProfile(input.payload);
      process.stdout.write(JSON.stringify({ ok: true, value }));
    } catch (error) {
      process.stdout.write(JSON.stringify({
        ok: false,
        error: {
          message: error instanceof Error ? error.message : String(error),
          code: error?.code,
          statusCode: error?.statusCode,
          actualRevision: error?.actualRevision,
        },
      }));
    } finally {
      process.exit(0);
    }
  `], {
    env: {
      ...process.env,
      DATABASE_URL,
      DATABASE_SSL: "false",
      BRAIN_STORE_MODULE_URL: STORE_MODULE_URL,
      BRAIN_PROFILE_INPUT: JSON.stringify(input),
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stdout = "";
  let stderr = "";
  child.stdout.setEncoding("utf8").on("data", (chunk) => { stdout += chunk; });
  child.stderr.setEncoding("utf8").on("data", (chunk) => { stderr += chunk; });
  child.on("error", reject);
  child.on("close", (code) => {
    if (code !== 0) return reject(new Error(`Brain store subprocess exited ${code}: ${stderr}`));
    try {
      resolve(JSON.parse(stdout));
    } catch {
      reject(new Error(`Brain store subprocess returned invalid JSON: ${stdout} ${stderr}`));
    }
  });
});

const profile = (name) => ({
  identity: { name, niche: "history" },
  goals: {},
  audience: {},
  content: {},
  brand: {},
  intelligence: {},
});

const save = (userId, channelId, name, expectedRevision = 0) => runStore({
  action: "save",
  payload: { userId, channelId, profile: profile(name), profileVersion: 1, expectedRevision },
});

const read = (userId, channelId) => runStore({
  action: "read",
  payload: { userId, channelId },
});

after(async () => {
  if (!pool) return;
  await pool.query("DELETE FROM viewtube_users WHERE id LIKE 'brain-profile-it-%'");
  await pool.end();
});

test("PostgreSQL profile survives a fresh process and increments its revision", { skip: !enabled }, async () => {
  const { userId, channelId } = await makeIdentity();

  const firstWrite = await save(userId, channelId, "First process");
  assert.equal(firstWrite.ok, true, JSON.stringify(firstWrite.error));
  assert.equal(firstWrite.value.durable, true);
  assert.equal(firstWrite.value.revision, 1);

  // Each operation runs in a new Node process with a new pool. This is the
  // restart/read-after-reinitialization proof, not an in-process cache check.
  const afterRestart = await read(userId, channelId);
  assert.equal(afterRestart.ok, true, JSON.stringify(afterRestart.error));
  assert.equal(afterRestart.value.durable, true);
  assert.equal(afterRestart.value.profile.identity.name, "First process");

  const secondWrite = await save(userId, channelId, "Second process", 1);
  assert.equal(secondWrite.ok, true, JSON.stringify(secondWrite.error));
  assert.equal(secondWrite.value.revision, 2);

  const finalRead = await read(userId, channelId);
  assert.equal(finalRead.value.profile.identity.name, "Second process");
  assert.equal(finalRead.value.revision, 2);
});

test("PostgreSQL profiles are isolated by authenticated user and channel", { skip: !enabled }, async () => {
  const first = await makeIdentity();
  const secondUser = await makeIdentity();

  const a = await save(first.userId, first.channelId, "User A channel A");
  const b = await save(secondUser.userId, first.channelId, "User B channel A");
  const c = await save(first.userId, `${first.channelId}_OTHER`, "User A channel B");
  assert.equal(a.ok && b.ok && c.ok, true);

  const [readA, readB, readC] = await Promise.all([
    read(first.userId, first.channelId),
    read(secondUser.userId, first.channelId),
    read(first.userId, `${first.channelId}_OTHER`),
  ]);
  assert.equal(readA.value.profile.identity.name, "User A channel A");
  assert.equal(readB.value.profile.identity.name, "User B channel A");
  assert.equal(readC.value.profile.identity.name, "User A channel B");
});

test("PostgreSQL rejects stale revisions without overwriting the durable profile", { skip: !enabled }, async () => {
  const { userId, channelId } = await makeIdentity();
  const first = await save(userId, channelId, "Durable original");
  assert.equal(first.ok, true);

  const stale = await save(userId, channelId, "Stale overwrite", 0);
  assert.equal(stale.ok, false);
  assert.equal(stale.error.code, "PROFILE_REVISION_CONFLICT");
  assert.equal(stale.error.statusCode, 409);

  const current = await read(userId, channelId);
  assert.equal(current.value.revision, 1);
  assert.equal(current.value.profile.identity.name, "Durable original");
});

test("concurrent PostgreSQL first writes serialize instead of silently overwriting", { skip: !enabled }, async () => {
  const { userId, channelId } = await makeIdentity();
  const results = await Promise.all([
    save(userId, channelId, "Concurrent writer one"),
    save(userId, channelId, "Concurrent writer two"),
  ]);

  assert.equal(results.filter((result) => result.ok).length, 1, JSON.stringify(results));
  const rejected = results.find((result) => !result.ok);
  assert.equal(rejected.error.code, "PROFILE_REVISION_CONFLICT");

  const current = await read(userId, channelId);
  assert.equal(current.value.revision, 1);
  assert.ok(["Concurrent writer one", "Concurrent writer two"].includes(current.value.profile.identity.name));
});
