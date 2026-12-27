import { startVideoDirectorWorkerLoop } from "../server/video-director-worker-host.mjs";

const worker = await startVideoDirectorWorkerLoop({
  workerId: process.env.VIDEO_DIRECTOR_WORKER_ID || `video-director-worker-${process.pid}`,
  intervalMs: Number(process.env.VIDEO_DIRECTOR_WORKER_INTERVAL_MS || 2_000),
  keepAlive: true,
});

if (!worker.started) {
  process.stderr.write(
    `[video-director-worker] failed to start: ${worker.reason || "unknown"}\n`,
  );
  process.exitCode = 1;
} else {
  const shutdown = () => {
    worker.stop();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
