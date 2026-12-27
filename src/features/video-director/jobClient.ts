import { z } from "zod"
import {
  VideoDirectorGenerationRequestSchema,
  type VideoDirectorGenerationRequest,
} from "./generationContracts"

export const VideoDirectorRemoteJobSchema = z.object({
  id: z.string().min(1),
  viewtubeUserId: z.string().min(1),
  projectId: z.string().min(1),
  shotId: z.string().nullable(),
  variantId: z.string().nullable(),
  idempotencyKey: z.string().min(1),
  status: z.enum([
    "queued",
    "running",
    "post-processing",
    "completed",
    "failed",
    "dead-letter",
    "cancelled",
  ]),
  stage: z.string(),
  progress: z.number().min(0).max(1),
  progressMessage: z.string().nullable(),
  previewAssetUri: z.string().nullable(),
  eventLog: z.array(z.record(z.string(), z.unknown())),
  priority: z.number(),
  request: z.record(z.string(), z.unknown()),
  providerPlan: z.record(z.string(), z.unknown()),
  providerId: z.string().nullable(),
  modelId: z.string().nullable(),
  providerJobId: z.string().nullable(),
  outputAssetIds: z.array(z.string()),
  estimatedCredits: z.union([z.number(), z.string()]).nullable(),
  actualCredits: z.union([z.number(), z.string()]).nullable(),
  attemptCount: z.number(),
  maxAttempts: z.number(),
  cancelRequested: z.boolean(),
  lockedBy: z.string().nullable(),
  lockedAt: z.string().nullable(),
  heartbeatAt: z.string().nullable(),
  availableAt: z.string(),
  lastError: z.string().nullable(),
  failureMetadata: z.record(z.string(), z.unknown()),
  createdAt: z.string(),
  updatedAt: z.string(),
}).strict()

export type VideoDirectorRemoteJob = z.infer<typeof VideoDirectorRemoteJobSchema>

const VideoDirectorApiErrorSchema = z.object({
  error: z.object({
    code: z.string().optional(),
    message: z.string().optional(),
    issues: z.array(z.object({
      path: z.string(),
      message: z.string(),
      code: z.string(),
    })).optional(),
  }),
}).passthrough()

export class VideoDirectorApiError extends Error {
  status: number
  code: string
  issues?: Array<{ path: string; message: string; code: string }>

  constructor({
    status,
    code,
    message,
    issues,
  }: {
    status: number
    code: string
    message: string
    issues?: Array<{ path: string; message: string; code: string }>
  }) {
    super(message)
    this.name = "VideoDirectorApiError"
    this.status = status
    this.code = code
    this.issues = issues
  }
}

const readJson = async (response: Response) => {
  try {
    return await response.json()
  } catch {
    return null
  }
}

const requestJson = async <T>(
  path: string,
  init: RequestInit,
  parse: (value: unknown) => T,
): Promise<T> => {
  const response = await fetch(path, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  })
  const payload = await readJson(response)

  if (!response.ok) {
    const parsed = VideoDirectorApiErrorSchema.safeParse(payload)
    throw new VideoDirectorApiError({
      status: response.status,
      code: parsed.success ? parsed.data.error.code || "VIDEO_DIRECTOR_API_ERROR" : "VIDEO_DIRECTOR_API_ERROR",
      message: parsed.success ? parsed.data.error.message || "Video Director request failed." : "Video Director request failed.",
      issues: parsed.success ? parsed.data.error.issues : undefined,
    })
  }

  return parse(payload)
}

const RemoteJobEnvelopeSchema = z.object({
  job: VideoDirectorRemoteJobSchema,
}).strict()

const RemoteJobsEnvelopeSchema = z.object({
  jobs: z.array(VideoDirectorRemoteJobSchema),
}).strict()

export interface SubmitVideoDirectorJobInput {
  projectId: string
  shotId?: string
  variantId?: string
  idempotencyKey: string
  priority?: number
  maxAttempts?: number
  estimatedCredits?: number | null
  providerId?: string
  modelId?: string
  providerPlan?: Record<string, unknown>
  request: VideoDirectorGenerationRequest
}

export const submitVideoDirectorJob = async (
  input: SubmitVideoDirectorJobInput,
  signal?: AbortSignal,
): Promise<VideoDirectorRemoteJob> => {
  const request = VideoDirectorGenerationRequestSchema.parse(input.request)
  const payload = {
    projectId: input.projectId,
    shotId: input.shotId,
    variantId: input.variantId,
    idempotencyKey: input.idempotencyKey,
    priority: input.priority ?? 0,
    maxAttempts: input.maxAttempts ?? 3,
    estimatedCredits: input.estimatedCredits ?? null,
    providerId: input.providerId,
    modelId: input.modelId,
    providerPlan: input.providerPlan ?? {},
    request,
  }

  return requestJson(
    "/api/video-director/jobs",
    {
      method: "POST",
      body: JSON.stringify(payload),
      signal,
    },
    (value) => RemoteJobEnvelopeSchema.parse(value).job,
  )
}

export const listVideoDirectorJobs = async ({
  projectId,
  limit = 100,
  signal,
}: {
  projectId?: string
  limit?: number
  signal?: AbortSignal
} = {}): Promise<VideoDirectorRemoteJob[]> => {
  const params = new URLSearchParams()
  if (projectId) params.set("projectId", projectId)
  params.set("limit", String(Math.max(1, Math.min(500, Math.trunc(limit)))))
  const suffix = params.toString() ? `?${params.toString()}` : ""

  return requestJson(
    `/api/video-director/jobs${suffix}`,
    { method: "GET", signal },
    (value) => RemoteJobsEnvelopeSchema.parse(value).jobs,
  )
}

export const getVideoDirectorJob = async (
  jobId: string,
  signal?: AbortSignal,
): Promise<VideoDirectorRemoteJob> =>
  requestJson(
    `/api/video-director/jobs/${encodeURIComponent(jobId)}`,
    { method: "GET", signal },
    (value) => RemoteJobEnvelopeSchema.parse(value).job,
  )

export const cancelVideoDirectorJob = async (
  jobId: string,
  signal?: AbortSignal,
): Promise<VideoDirectorRemoteJob> =>
  requestJson(
    `/api/video-director/jobs/${encodeURIComponent(jobId)}/cancel`,
    { method: "POST", signal },
    (value) => RemoteJobEnvelopeSchema.parse(value).job,
  )

export const isTerminalVideoDirectorJobStatus = (
  status: VideoDirectorRemoteJob["status"],
) => status === "completed" || status === "failed" || status === "dead-letter" || status === "cancelled"

export const isActiveVideoDirectorJobStatus = (
  status: VideoDirectorRemoteJob["status"],
) => status === "queued" || status === "running" || status === "post-processing"

export type VideoDirectorDrawerJobState = "queued" | "running" | "succeeded" | "failed" | "canceled"

export const toVideoDirectorDrawerJobState = (
  status: VideoDirectorRemoteJob["status"],
): VideoDirectorDrawerJobState => {
  if (status === "queued") return "queued"
  if (status === "running" || status === "post-processing") return "running"
  if (status === "completed") return "succeeded"
  if (status === "cancelled") return "canceled"
  return "failed"
}

export const VideoDirectorJobStoreCapabilitySchema = z.object({
  mode: z.enum(["postgres", "local-file", "unavailable"]),
  durable: z.boolean(),
  available: z.boolean(),
  reason: z.string().nullable(),
  code: z.string().nullable(),
}).strict()

export const VideoDirectorCapabilitiesSchema = z.object({
  persistence: VideoDirectorJobStoreCapabilitySchema,
  worker: z.object({
    runsInServerless: z.boolean(),
    host: z.string(),
    available: z.boolean(),
    reason: z.string().nullable(),
  }).strict(),
  jobs: z.object({
    list: z.boolean(),
    poll: z.boolean(),
    cancel: z.boolean(),
  }).strict(),
}).strict()

export type VideoDirectorCapabilities = z.infer<typeof VideoDirectorCapabilitiesSchema>

export const getVideoDirectorCapabilities = async (
  signal?: AbortSignal,
): Promise<VideoDirectorCapabilities> =>
  requestJson(
    "/api/video-director/capabilities",
    { method: "GET", signal },
    (value) => VideoDirectorCapabilitiesSchema.parse(value),
  )


export interface WatchVideoDirectorJobOptions {
  intervalMs?: number
  signal?: AbortSignal
  onUpdate?: (job: VideoDirectorRemoteJob) => void
}

export const watchVideoDirectorJob = async (
  jobId: string,
  {
    intervalMs = 1_500,
    signal,
    onUpdate,
  }: WatchVideoDirectorJobOptions = {},
): Promise<VideoDirectorRemoteJob> => {
  const wait = (ms: number) => new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms)
    if (!signal) return
    const onAbort = () => {
      window.clearTimeout(timer)
      reject(new DOMException("Video Director job watch aborted.", "AbortError"))
    }
    if (signal.aborted) {
      onAbort()
      return
    }
    signal.addEventListener("abort", onAbort, { once: true })
  })

  while (true) {
    if (signal?.aborted) {
      throw new DOMException("Video Director job watch aborted.", "AbortError")
    }
    const job = await getVideoDirectorJob(jobId, signal)
    onUpdate?.(job)
    if (isTerminalVideoDirectorJobStatus(job.status)) return job
    await wait(Math.max(250, intervalMs))
  }
}
