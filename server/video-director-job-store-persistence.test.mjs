import assert from "node:assert/strict";
import test from "node:test";

test("production without DATABASE_URL reports durable storage as unavailable", async () => {
  const previous = {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    VERCEL: process.env.VERCEL,
  };
  process.env.NODE_ENV = "production";
  delete process.env.DATABASE_URL;
  delete process.env.VERCEL;

  const store = await import(`./video-director-job-store.mjs?prod-missing-db=${Date.now()}`);
  const capability = store.getVideoDirectorJobStoreCapability();

  assert.equal(capability.available, false);
  assert.equal(capability.durable, false);
  assert.equal(capability.mode, "unavailable");
  assert.equal(capability.code, "VIDEO_DIRECTOR_DURABLE_STORE_UNAVAILABLE");
  await assert.rejects(() => store.initVideoDirectorJobStore(), {
    code: "VIDEO_DIRECTOR_DURABLE_STORE_UNAVAILABLE",
  });

  process.env.NODE_ENV = previous.NODE_ENV;
  if (previous.DATABASE_URL == null) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = previous.DATABASE_URL;
  if (previous.VERCEL == null) delete process.env.VERCEL;
  else process.env.VERCEL = previous.VERCEL;
});

test("Vercel without DATABASE_URL does not fall back to ephemeral JSON files", async () => {
  process.env.NODE_ENV = "test";
  process.env.VERCEL = "1";
  delete process.env.DATABASE_URL;

  const store = await import(`./video-director-job-store.mjs?vercel-missing-db=${Date.now()}`);
  const capability = store.getVideoDirectorJobStoreCapability();

  assert.equal(capability.mode, "unavailable");
  assert.match(capability.reason, /Local JSON files are not durable/);
  await assert.rejects(() => store.listVideoDirectorJobs({ viewtubeUserId: "user-1" }), {
    code: "VIDEO_DIRECTOR_DURABLE_STORE_UNAVAILABLE",
  });

  delete process.env.VERCEL;
});

test("local development without DATABASE_URL stays available and non-durable", async () => {
  process.env.NODE_ENV = "test";
  delete process.env.DATABASE_URL;
  delete process.env.VERCEL;

  const store = await import(`./video-director-job-store.mjs?local-file=${Date.now()}`);
  const capability = store.getVideoDirectorJobStoreCapability();

  assert.equal(capability.mode, "local-file");
  assert.equal(capability.available, true);
  assert.equal(capability.durable, false);
});
