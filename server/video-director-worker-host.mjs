import {
  getVideoDirectorJobStoreCapability,
  isVideoDirectorServerlessRuntime,
  recoverStaleVideoDirectorJobs,
} from "./video-director-job-store.mjs";
import {
  runNextVideoDirectorJob,
  VideoDirectorServerProviderRegistry,
} from "./video-director-worker-runtime.mjs";

export const createDefaultVideoDirectorWorkerRegistry = () =>
  new VideoDirectorServerProviderRegistry();

export const assertVideoDirectorWorkerRuntime = () => {
  if (isVideoDirectorServerlessRuntime()) {
    const error = new Error(
      "Video Director worker runtime cannot start inside Vercel serverless functions.",
    );
    error.code = "VIDEO_DIRECTOR_WORKER_SERVERLESS_FORBIDDEN";
    throw error;
  }

  const capability = getVideoDirectorJobStoreCapability();
  if (!capability.available) {
    const error = new Error(capability.reason);
    error.code = capability.code || "VIDEO_DIRECTOR_DURABLE_STORE_UNAVAILABLE";
    error.statusCode = 503;
    throw error;
  }

  return capability;
};

export const drainVideoDirectorJobs = async ({
  workerId,
  registry = createDefaultVideoDirectorWorkerRegistry(),
  maxJobs = 8,
  pollIntervalMs,
  pollTimeoutMs,
  retryDelayMs,
  sleep,
} = {}) => {
  const capability = assertVideoDirectorWorkerRuntime();
  const resolvedWorkerId = String(workerId || `video-director-worker-${process.pid}`).trim();
  if (!registry.listIds().length) {
    return {
      capability,
      recovered: 0,
      results: [],
      processed: 0,
      skipped: "NO_PROVIDER_ADAPTERS",
    };
  }
  const recovered = await recoverStaleVideoDirectorJobs();
  const results = [];
  const limit = Math.max(1, Math.min(100, Math.trunc(Number(maxJobs) || 8)));

  for (let index = 0; index < limit; index += 1) {
    const result = await runNextVideoDirectorJob({
      workerId: resolvedWorkerId,
      registry,
      pollIntervalMs,
      pollTimeoutMs,
      retryDelayMs,
      sleep,
    });
    results.push(result);
    if (result.status === "idle") break;
  }

  return {
    capability,
    recovered: recovered.length,
    results,
    processed: results.filter((result) => result.status !== "idle").length,
  };
};

export const startVideoDirectorWorkerLoop = async ({
  workerId,
  registry = createDefaultVideoDirectorWorkerRegistry(),
  intervalMs = 2_000,
  maxJobsPerTick = 4,
  keepAlive = false,
  logger = console,
} = {}) => {
  if (isVideoDirectorServerlessRuntime()) {
    logger.warn?.("[video-director-worker] skipped: Vercel serverless functions cannot host the worker runtime.");
    return {
      started: false,
      reason: "VIDEO_DIRECTOR_WORKER_SERVERLESS_FORBIDDEN",
      stop() {},
    };
  }

  const capability = getVideoDirectorJobStoreCapability();
  if (!capability.available) {
    logger.error?.(`[video-director-worker] not started: ${capability.reason}`);
    return {
      started: false,
      reason: capability.code || "VIDEO_DIRECTOR_DURABLE_STORE_UNAVAILABLE",
      capability,
      stop() {},
    };
  }

  if (!capability.durable) {
    logger.warn?.(`[video-director-worker] ${capability.reason}`);
  }

  if (!registry.listIds().length) {
    process.env.VIDEO_DIRECTOR_WORKER_ACTIVE = "0";
    logger.warn?.(
      "[video-director-worker] provider adapters are not registered; queued jobs will stay queued.",
    );
  } else {
    process.env.VIDEO_DIRECTOR_WORKER_ACTIVE = "1";
  }

  const resolvedWorkerId = String(workerId || `video-director-worker-${process.pid}`).trim();
  let stopped = false;
  let timer = null;
  let ticking = false;

  const tick = async () => {
    if (stopped || ticking) return;
    ticking = true;
    try {
      const drained = await drainVideoDirectorJobs({
        workerId: resolvedWorkerId,
        registry,
        maxJobs: maxJobsPerTick,
      });
      if (drained.processed > 0) {
        logger.info?.(
          `[video-director-worker] processed ${drained.processed} job${drained.processed === 1 ? "" : "s"}`,
        );
      }
    } catch (error) {
      logger.error?.(
        "[video-director-worker] drain failed",
        error instanceof Error ? error.stack || error.message : error,
      );
    } finally {
      ticking = false;
    }
  };

  await tick();
  timer = setInterval(() => {
    void tick();
  }, Math.max(500, Number(intervalMs) || 2_000));
  if (!keepAlive) timer.unref?.();

  logger.info?.(
    `[video-director-worker] draining jobs as ${resolvedWorkerId} (${capability.mode}${capability.durable ? ", durable" : ", non-durable"})`,
  );

  return {
    started: true,
    workerId: resolvedWorkerId,
    capability,
    stop() {
      stopped = true;
      process.env.VIDEO_DIRECTOR_WORKER_ACTIVE = "0";
      if (timer) clearInterval(timer);
      timer = null;
    },
  };
};
