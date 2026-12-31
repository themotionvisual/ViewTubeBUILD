import {
  createSimpleReportingJob,
  deleteSimpleReportingJob,
  fetchSimpleReportingJobs,
  fetchSimpleReportingReports,
  fetchSimpleReportingTypes,
  simpleReportingDownloadUrl,
} from "../simpleYouTubeApi"

export type ReportingJobsErrorCode =
  | "RECONNECT_REQUIRED"
  | "SCOPE_REQUIRED"
  | "CONTENT_OWNER_REQUIRED"
  | "VALIDATION"
  | "REQUEST_FAILED"

export type ReportingReportsState = "empty" | "pending" | "ready"

export interface ReportingReportType {
  id: string
  name: string
  systemManaged: boolean
}

export interface ReportingJob {
  id: string
  reportTypeId: string
  name: string
  createTime: string
  expireTime: string
  systemManaged: boolean
}

export interface ReportingReport {
  id: string
  jobId: string
  startTime: string
  endTime: string
  createTime: string
  jobExpireTime: string
  downloadUrl: string
  downloadable: boolean
}

export interface ReportingReportTypesResult {
  reportTypes: ReportingReportType[]
  nextPageToken: string
}

export interface ReportingJobsResult {
  jobs: ReportingJob[]
  nextPageToken: string
}

export interface ReportingReportsResult {
  jobId: string
  reports: ReportingReport[]
  state: ReportingReportsState
  nextPageToken: string
}

export interface ReportingJobDeleteResult {
  jobId: string
  deleted: true
}

export interface ReportingReportsQuery {
  createdAfter?: string
  startTimeAtOrAfter?: string
  startTimeBefore?: string
}

type SimpleApiError = Error & { code?: string; status?: number }

const SCOPE_CODES = new Set([
  "MISSING_GOOGLE_SCOPE",
  "GOOGLE_SCOPE_REQUIRED",
  "GOOGLE_SCOPE_POLICY_REQUIRED",
  "GOOGLE_SCOPE_POLICY_UNMAPPED",
])

const CONTENT_OWNER_PATTERN = /content[ -]?owner|onBehalfOfContentOwner|youtubepartner|youtube partner/i

export class ReportingJobsClientError extends Error {
  readonly code: ReportingJobsErrorCode
  readonly status: number
  readonly reconnectRequired: boolean
  readonly retryable: boolean

  constructor(
    message: string,
    options: {
      code: ReportingJobsErrorCode
      status: number
      reconnectRequired?: boolean
      retryable?: boolean
    },
  ) {
    super(message)
    this.name = "ReportingJobsClientError"
    this.code = options.code
    this.status = options.status
    this.reconnectRequired = options.reconnectRequired === true
    this.retryable = options.retryable === true
  }
}

export const isReportingJobsClientError = (error: unknown): error is ReportingJobsClientError =>
  error instanceof ReportingJobsClientError

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? value as Record<string, unknown> : {}

const asString = (value: unknown): string => String(value ?? "").trim()

const asBoolean = (value: unknown): boolean => value === true

const readSimpleApiError = (error: unknown): SimpleApiError => {
  if (error instanceof Error) return error as SimpleApiError
  return new Error("YouTube Reporting request failed.") as SimpleApiError
}

const classifyForbidden = (code: string, message: string): ReportingJobsErrorCode => {
  if (CONTENT_OWNER_PATTERN.test(`${code} ${message}`)) return "CONTENT_OWNER_REQUIRED"
  if (SCOPE_CODES.has(code) || /scope|permission|insufficient/i.test(message)) return "SCOPE_REQUIRED"
  return "SCOPE_REQUIRED"
}

export const mapReportingJobsError = (error: unknown): ReportingJobsClientError => {
  if (error instanceof ReportingJobsClientError) return error

  const source = readSimpleApiError(error)
  const status = Number(source.status || 0)
  const upstreamCode = asString(source.code)
  const message = source.message || "YouTube Reporting request failed."

  if (status === 401 || upstreamCode === "RECONNECT_REQUIRED" || upstreamCode === "SIGNED_OUT") {
    return new ReportingJobsClientError(message || "Reconnect Google to continue YouTube Reporting.", {
      code: "RECONNECT_REQUIRED",
      status: status || 401,
      reconnectRequired: true,
    })
  }

  if (status === 403) {
    const code = classifyForbidden(upstreamCode, message)
    return new ReportingJobsClientError(message, {
      code,
      status: 403,
      reconnectRequired: false,
    })
  }

  if (status === 400 || status === 404 || status === 422) {
    return new ReportingJobsClientError(message, {
      code: "VALIDATION",
      status,
    })
  }

  return new ReportingJobsClientError(message, {
    code: "REQUEST_FAILED",
    status: status || 500,
    retryable: status === 429 || status === 502 || status === 503 || status === 504,
  })
}

const validationError = (message: string): ReportingJobsClientError =>
  new ReportingJobsClientError(message, { code: "VALIDATION", status: 400 })

const requireId = (value: string, field: string): string => {
  const id = asString(value)
  if (!id) throw validationError(`${field} is required.`)
  return id
}

const toReportType = (value: unknown): ReportingReportType | null => {
  const item = asRecord(value)
  const id = asString(item.id)
  if (!id) return null
  return {
    id,
    name: asString(item.name) || id,
    systemManaged: asBoolean(item.systemManaged),
  }
}

const toJob = (value: unknown): ReportingJob | null => {
  const item = asRecord(value)
  const id = asString(item.id)
  if (!id) return null
  return {
    id,
    reportTypeId: asString(item.reportTypeId),
    name: asString(item.name) || asString(item.reportTypeId) || id,
    createTime: asString(item.createTime),
    expireTime: asString(item.expireTime),
    systemManaged: asBoolean(item.systemManaged),
  }
}

const toReport = (value: unknown, fallbackJobId: string): ReportingReport | null => {
  const item = asRecord(value)
  const id = asString(item.id)
  if (!id) return null
  const downloadUrl = asString(item.downloadUrl)
  return {
    id,
    jobId: asString(item.jobId) || fallbackJobId,
    startTime: asString(item.startTime),
    endTime: asString(item.endTime),
    createTime: asString(item.createTime),
    jobExpireTime: asString(item.jobExpireTime),
    downloadUrl,
    downloadable: Boolean(downloadUrl),
  }
}

export const resolveReportingReportsState = (reports: ReportingReport[]): ReportingReportsState => {
  if (!reports.length) return "empty"
  return reports.some((report) => report.downloadable) ? "ready" : "pending"
}

const wrap = async <T>(operation: () => Promise<T>): Promise<T> => {
  try {
    return await operation()
  } catch (error) {
    throw mapReportingJobsError(error)
  }
}

export const listReportingReportTypes = async (): Promise<ReportingReportTypesResult> =>
  wrap(async () => {
    const payload = asRecord(await fetchSimpleReportingTypes())
    const reportTypes = (Array.isArray(payload.reportTypes) ? payload.reportTypes : [])
      .map(toReportType)
      .filter((item): item is ReportingReportType => item !== null)
    return {
      reportTypes,
      nextPageToken: asString(payload.nextPageToken),
    }
  })

export const listReportingJobs = async (): Promise<ReportingJobsResult> =>
  wrap(async () => {
    const payload = asRecord(await fetchSimpleReportingJobs())
    const jobs = (Array.isArray(payload.jobs) ? payload.jobs : [])
      .map(toJob)
      .filter((item): item is ReportingJob => item !== null)
    return {
      jobs,
      nextPageToken: asString(payload.nextPageToken),
    }
  })

export const createReportingJob = async (
  reportTypeId: string,
  name?: string,
): Promise<ReportingJob> => {
  const normalizedTypeId = requireId(reportTypeId, "reportTypeId")
  const normalizedName = asString(name) || undefined
  return wrap(async () => {
    const job = toJob(await createSimpleReportingJob(normalizedTypeId, normalizedName))
    if (!job) throw validationError("Reporting job creation returned an incomplete job.")
    return job
  })
}

export const listReportingReports = async (
  jobId: string,
  options: ReportingReportsQuery = {},
): Promise<ReportingReportsResult> => {
  const normalizedJobId = requireId(jobId, "jobId")
  return wrap(async () => {
    const payload = asRecord(await fetchSimpleReportingReports(normalizedJobId, options))
    const reports = (Array.isArray(payload.reports) ? payload.reports : [])
      .map((item) => toReport(item, normalizedJobId))
      .filter((item): item is ReportingReport => item !== null)
    return {
      jobId: normalizedJobId,
      reports,
      state: resolveReportingReportsState(reports),
      nextPageToken: asString(payload.nextPageToken),
    }
  })
}

export const getReportingReportDownloadUrl = (jobId: string, reportId: string): string => {
  const normalizedJobId = requireId(jobId, "jobId")
  const normalizedReportId = requireId(reportId, "reportId")
  return simpleReportingDownloadUrl(normalizedJobId, normalizedReportId)
}

export const deleteReportingJob = async (jobId: string): Promise<ReportingJobDeleteResult> => {
  const normalizedJobId = requireId(jobId, "jobId")
  return wrap(async () => {
    await deleteSimpleReportingJob(normalizedJobId)
    return { jobId: normalizedJobId, deleted: true }
  })
}
