import pg from "pg";
import { withVerifiedPostgresSslMode } from "./account-store.mjs";

const { Pool } = pg;
const DATABASE_URL = String(process.env.DATABASE_URL || "").trim();
const MAX_PAYLOAD_BYTES = 256_000;

/**
 * Per-channel Brain settings that are browser-local today (Brain controls, style profile,
 * working context). One row per authenticated user, channel and kind, written with an
 * expected revision so a stale device cannot overwrite a newer one. A delete keeps the row
 * as a tombstone so revisions stay monotonic and a stale client cannot resurrect old data.
 * Not yet routed; see tasks/ai-brain-evidence-completion/phase-c-plan.md.
 */
export const BRAIN_SETTINGS_KINDS = Object.freeze(["brain-controls", "style-profile", "working-context"]);

let pool = null;
let initialized = false;
const memoryRecords = new Map();

const schemaSql = `
CREATE TABLE IF NOT EXISTS viewtube_brain_settings_records (
  viewtube_user_id TEXT NOT NULL REFERENCES viewtube_users(id) ON DELETE CASCADE,
  channel_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  schema_version INTEGER NOT NULL CHECK (schema_version > 0),
  revision BIGINT NOT NULL CHECK (revision > 0),
  payload JSONB NOT NULL,
  deleted BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(viewtube_user_id,channel_id,kind)
);`;

const fail = (code, message, statusCode, extra = {}) => Object.assign(new Error(message), { code, statusCode, ...extra });

const invalid = (message) => fail("INVALID_BRAIN_SETTINGS_RECORD", message, 400);

const scopeKey = ({ userId, channelId, kind }) => JSON.stringify([userId, channelId, kind]);

const validateScope = ({ userId, channelId, kind }) => {
  if (typeof userId !== "string" || !userId.trim() || typeof channelId !== "string" || !channelId.trim()) {
    throw invalid("An authenticated user and channel are required.");
  }
  if (!BRAIN_SETTINGS_KINDS.includes(kind)) throw invalid("Unknown Brain settings kind.");
};

const validatePayload = (payload) => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw invalid("A settings payload must be a JSON object.");
  let serialized;
  try { serialized = JSON.stringify(payload); } catch { throw invalid("A settings payload must be serializable JSON."); }
  if (!serialized || Buffer.byteLength(serialized, "utf8") > MAX_PAYLOAD_BYTES) throw invalid("A settings payload must stay under 256 KB.");
  return JSON.parse(serialized);
};

const conflict = (expectedRevision, actualRevision) => fail(
  "SETTINGS_REVISION_CONFLICT",
  "This Brain setting changed elsewhere. Reload the latest value before saving.",
  409,
  { expectedRevision, actualRevision },
);

const envelope = ({ channelId, kind, row, durable }) => ({
  channelId,
  kind,
  payload: row && !row.deleted ? row.payload : null,
  schemaVersion: Number(row?.schemaVersion || row?.schema_version || 1),
  revision: Number(row?.revision || 0),
  deleted: Boolean(row?.deleted),
  updatedAt: row?.updatedAt || row?.updated_at || null,
  durable,
});

export const initBrainSettingsStore = async () => {
  if (initialized) return;
  if (!DATABASE_URL) {
    initialized = true;
    return;
  }
  const candidate = new Pool({
    connectionString: withVerifiedPostgresSslMode(DATABASE_URL),
    ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== "false" },
    max: Math.max(2, Number(process.env.DATABASE_POOL_SIZE || 8)),
  });
  await candidate.query(schemaSql);
  pool = candidate;
  initialized = true;
};

export const getPersistedBrainSettingsRecord = async (scope) => {
  validateScope(scope);
  await initBrainSettingsStore();
  const { userId, channelId, kind } = scope;
  if (!pool) return envelope({ channelId, kind, row: memoryRecords.get(scopeKey(scope)), durable: false });
  const result = await pool.query(
    `SELECT payload, schema_version, revision, deleted, updated_at
     FROM viewtube_brain_settings_records
     WHERE viewtube_user_id=$1 AND channel_id=$2 AND kind=$3`,
    [userId, channelId, kind],
  );
  return envelope({ channelId, kind, row: result.rows[0], durable: true });
};

const writeWithRevision = async ({ scope, expectedRevision, schemaVersion, payload, deleted }) => {
  validateScope(scope);
  if (!Number.isInteger(expectedRevision) || expectedRevision < 0) throw invalid("A non-negative expected revision is required.");
  if (!Number.isInteger(schemaVersion) || schemaVersion < 1) throw invalid("A positive schema version is required.");
  await initBrainSettingsStore();
  const { userId, channelId, kind } = scope;

  if (!pool) {
    const key = scopeKey(scope);
    const previous = memoryRecords.get(key);
    const actualRevision = Number(previous?.revision || 0);
    if (actualRevision !== expectedRevision) throw conflict(expectedRevision, actualRevision);
    const row = { payload, schemaVersion, revision: actualRevision + 1, deleted, updatedAt: new Date().toISOString() };
    memoryRecords.set(key, row);
    return envelope({ channelId, kind, row, durable: false });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`brain-settings:${scopeKey(scope)}`]);
    const existing = await client.query(
      `SELECT revision FROM viewtube_brain_settings_records
       WHERE viewtube_user_id=$1 AND channel_id=$2 AND kind=$3 FOR UPDATE`,
      [userId, channelId, kind],
    );
    const actualRevision = Number(existing.rows[0]?.revision || 0);
    if (actualRevision !== expectedRevision) throw conflict(expectedRevision, actualRevision);
    const saved = await client.query(
      `INSERT INTO viewtube_brain_settings_records
       (viewtube_user_id,channel_id,kind,schema_version,revision,payload,deleted)
       VALUES($1,$2,$3,$4,$5,$6::jsonb,$7)
       ON CONFLICT(viewtube_user_id,channel_id,kind)
       DO UPDATE SET schema_version=EXCLUDED.schema_version, revision=EXCLUDED.revision,
         payload=EXCLUDED.payload, deleted=EXCLUDED.deleted, updated_at=NOW()
       RETURNING payload, schema_version, revision, deleted, updated_at`,
      [userId, channelId, kind, schemaVersion, actualRevision + 1, JSON.stringify(payload), deleted],
    );
    await client.query("COMMIT");
    return envelope({ channelId, kind, row: saved.rows[0], durable: true });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const savePersistedBrainSettingsRecord = async ({ userId, channelId, kind, payload, schemaVersion = 1, expectedRevision }) =>
  writeWithRevision({
    scope: { userId, channelId, kind },
    expectedRevision,
    schemaVersion,
    payload: validatePayload(payload),
    deleted: false,
  });

export const deletePersistedBrainSettingsRecord = async ({ userId, channelId, kind, expectedRevision }) =>
  writeWithRevision({
    scope: { userId, channelId, kind },
    expectedRevision,
    schemaVersion: 1,
    payload: {},
    deleted: true,
  });
