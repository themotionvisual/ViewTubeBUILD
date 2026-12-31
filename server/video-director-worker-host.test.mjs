import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import test from "node:test";

const tempRoot = await mkdtemp(path.join(os.tmpdir(), "viewtube-video-director-worker-host-"));
process.env.NODE_ENV = "test";
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
process.env.VIDEO_DIRECTOR_JOB_STORE_FILE = path.join(tempRoot, "jobs.json");

const store = await import(`./video-director-job-store.mjs?worker-host-store=${Date.now()}`);
const host = await import(`./video-director-worker-host.mjs?worker-host=${Date.now()}`);
const runtime = await import("./video-director-worker-runtime.mjs");

test.after(async () => {
  await store.closeVideoDirectorJobStore();
  await rm(tempRoot, { recursive: true, force: true });
});

test("worker host refuses to start inside Vercel serverless", async () => {
  process.env.VERCEL = "1";
  const started = await host.startVideoDirectorWorkerLoop({
    logger: { warn() {}, error() {}, info() {} },
  });
  assert.equal(started.started, false);
  assert.equal(started.reason, "VIDEO_DIRECTOR_WORKER_SERVERLESS_FORBIDDEN");
  delete process.env.VERCEL;
});

test("drainVideoDirectorJobs runs the next queued job through the worker runtime", async () => {
  await store.resetVideoDirectorJobStoreForTests();
  await store.enqueueVideoDirectorJob({
    viewtubeUserId: "user-1",
    projectId: "project-1",
    idempotencyKey: "host-complete",
    request: { prompt: "test" },
    providerId: "primary",
    modelId: "model-a",
    maxAttempts: 1,
  });

  const registry = new runtime.VideoDirectorServerProviderRegistry().register({
    id: "primary",
    supportsModel: (modelId) => modelId === "model-a",
    submit: async () => ({
      providerJobId: "provider-1",
      status: "completed",
      outputAssetIds: ["asset-1"],
      actualCredits: 3,
    }),
    getJob: async () => {
      throw new Error("should not poll");
    },
  });

  const drained = await host.drainVideoDirectorJobs({
    workerId: "host-worker",
    registry,
    maxJobs: 2,
    sleep: async () => {},
  });

  assert.equal(drained.processed, 1);
  assert.equal(drained.results[0].status, "completed");
  assert.equal(drained.capability.mode, "local-file");
});

test("drain leaves queued jobs untouched when no provider adapters are registered", async () => {
  await store.resetVideoDirectorJobStoreForTests();
  const queued = await store.enqueueVideoDirectorJob({
    viewtubeUserId: "user-1",
    projectId: "project-1",
    idempotencyKey: "host-empty-registry",
    request: { prompt: "test" },
    providerId: "primary",
    modelId: "model-a",
    maxAttempts: 1,
  });

  const drained = await host.drainVideoDirectorJobs({
    workerId: "host-worker",
    registry: host.createDefaultVideoDirectorWorkerRegistry(),
    maxJobs: 2,
  });

  const current = await store.getVideoDirectorJob(queued.id);
  assert.equal(drained.processed, 0);
  assert.equal(drained.skipped, "NO_PROVIDER_ADAPTERS");
  assert.equal(current.status, "queued");
});
