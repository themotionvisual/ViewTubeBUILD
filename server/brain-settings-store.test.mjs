import assert from "node:assert/strict";
import test from "node:test";

delete process.env.DATABASE_URL;
const store = await import("./brain-settings-store.mjs");

let counter = 0;
const scope = (overrides = {}) => ({ userId: `user-${++counter}`, channelId: "channel-1", kind: "brain-controls", ...overrides });

test("an unset record reads as revision 0 and is marked non-durable in memory mode", async () => {
  const empty = await store.getPersistedBrainSettingsRecord(scope());
  assert.equal(empty.payload, null);
  assert.equal(empty.revision, 0);
  assert.equal(empty.durable, false);
});

test("saves with an expected revision and increments it", async () => {
  const target = scope();
  const first = await store.savePersistedBrainSettingsRecord({ ...target, payload: { personalization: true }, expectedRevision: 0 });
  assert.equal(first.revision, 1);
  assert.deepEqual(first.payload, { personalization: true });
  const second = await store.savePersistedBrainSettingsRecord({ ...target, payload: { personalization: false }, expectedRevision: 1 });
  assert.equal(second.revision, 2);
  assert.deepEqual((await store.getPersistedBrainSettingsRecord(target)).payload, { personalization: false });
});

test("rejects a stale write with a typed conflict", async () => {
  const target = scope();
  await store.savePersistedBrainSettingsRecord({ ...target, payload: { a: 1 }, expectedRevision: 0 });
  await assert.rejects(
    store.savePersistedBrainSettingsRecord({ ...target, payload: { a: 2 }, expectedRevision: 0 }),
    (error) => error.code === "SETTINGS_REVISION_CONFLICT" && error.statusCode === 409 && error.actualRevision === 1 && error.expectedRevision === 0,
  );
});

test("isolates records by user, channel and kind", async () => {
  const target = scope();
  await store.savePersistedBrainSettingsRecord({ ...target, payload: { secret: "mine" }, expectedRevision: 0 });
  assert.equal((await store.getPersistedBrainSettingsRecord({ ...target, userId: "someone-else" })).payload, null);
  assert.equal((await store.getPersistedBrainSettingsRecord({ ...target, channelId: "channel-2" })).payload, null);
  assert.equal((await store.getPersistedBrainSettingsRecord({ ...target, kind: "style-profile" })).payload, null);
});

test("rejects unknown kinds, missing scope, bad payloads and oversized payloads", async () => {
  const target = scope();
  const bad = (overrides) => store.savePersistedBrainSettingsRecord({ ...target, payload: { ok: true }, expectedRevision: 0, ...overrides });
  await assert.rejects(bad({ kind: "anything" }), (error) => error.code === "INVALID_BRAIN_SETTINGS_RECORD");
  await assert.rejects(bad({ channelId: " " }), (error) => error.statusCode === 400);
  await assert.rejects(bad({ payload: [1] }), (error) => error.statusCode === 400);
  await assert.rejects(bad({ payload: null }), (error) => error.statusCode === 400);
  await assert.rejects(bad({ payload: { text: "x".repeat(300_000) } }), (error) => error.statusCode === 400);
  await assert.rejects(bad({ expectedRevision: -1 }), (error) => error.statusCode === 400);
  await assert.rejects(bad({ expectedRevision: 1.5 }), (error) => error.statusCode === 400);
});

test("delete keeps a tombstone so revisions stay monotonic and stale writers conflict", async () => {
  const target = scope({ kind: "style-profile" });
  await store.savePersistedBrainSettingsRecord({ ...target, payload: { descriptor: "dry humor" }, expectedRevision: 0 });
  const removed = await store.deletePersistedBrainSettingsRecord({ ...target, expectedRevision: 1 });
  assert.equal(removed.deleted, true);
  assert.equal(removed.payload, null);
  assert.equal(removed.revision, 2);
  await assert.rejects(
    store.savePersistedBrainSettingsRecord({ ...target, payload: { descriptor: "stale" }, expectedRevision: 1 }),
    (error) => error.code === "SETTINGS_REVISION_CONFLICT",
  );
  const restored = await store.savePersistedBrainSettingsRecord({ ...target, payload: { descriptor: "new" }, expectedRevision: 2 });
  assert.equal(restored.revision, 3);
  assert.equal(restored.deleted, false);
});

test("does not share state with the caller's payload object", async () => {
  const target = scope();
  const payload = { nested: { value: 1 } };
  await store.savePersistedBrainSettingsRecord({ ...target, payload, expectedRevision: 0 });
  payload.nested.value = 99;
  assert.equal((await store.getPersistedBrainSettingsRecord(target)).payload.nested.value, 1);
});
