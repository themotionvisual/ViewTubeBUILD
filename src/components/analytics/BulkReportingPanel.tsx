import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Download, RefreshCw } from "lucide-react"
import { StudioButton, StudioDropdown, StudioTextInput } from "../../studio-ui"
import { useUnifiedAccount } from "../../context/UnifiedAccountContext"
import {
  API_CAPABILITY_REGISTRY,
  type AccountContext,
} from "../../services/youtube/apiCapabilityRegistry"
import {
  createReportingJob,
  deleteReportingJob,
  getReportingReportDownloadUrl,
  isReportingJobsClientError,
  listReportingJobs,
  listReportingReportTypes,
  listReportingReports,
  type ReportingJob,
  type ReportingReport,
  type ReportingReportType,
  type ReportingReportsState,
} from "../../services/youtube/reportingJobsClient"
import { beginSimpleLogin } from "../../auth/session"
import {
  fetchReportingCsvText,
  ingestDownloadedReportingCsv,
} from "../../services/analytics/reportingCsvIngest"

export const REPORTING_JOBS_CAPABILITY_KEY = "reporting.jobs.manage"

export type BulkReportingPanelStatus =
  | "blocked"
  | "loading"
  | "ready"
  | "reconnect"
  | "scope"
  | "owner"
  | "error"

export interface BulkReportingPanelProps {
  accountContext?: AccountContext
  channelId?: string | null
  onReconnect?: () => void
}

export const resolveBulkReportingAccountContext = (input: {
  activeContentOwnerId?: string | null
  contentOwners?: Array<{ id: string }>
  channelId?: string | null
}): AccountContext => {
  if (input.activeContentOwnerId || (input.contentOwners && input.contentOwners.length > 0)) {
    return "content_owner"
  }
  if (input.channelId) return "creator"
  return "unknown"
}

export const isReportingJobsAllowedForAccount = (accountContext: AccountContext): boolean => {
  const capability = API_CAPABILITY_REGISTRY.capabilities.find(
    (entry) => entry.key === REPORTING_JOBS_CAPABILITY_KEY && entry.enabled,
  )
  if (!capability) return false
  return capability.supportedAccountContexts.includes(accountContext)
}

export const describeReportingPanelError = (error: unknown): {
  status: Exclude<BulkReportingPanelStatus, "blocked" | "loading" | "ready">
  message: string
} => {
  if (isReportingJobsClientError(error)) {
    if (error.code === "RECONNECT_REQUIRED" || error.reconnectRequired) {
      return {
        status: "reconnect",
        message: error.message || "Reconnect Google to continue YouTube Reporting.",
      }
    }
    if (error.code === "CONTENT_OWNER_REQUIRED") {
      return {
        status: "owner",
        message: error.message || "Bulk reporting jobs require a YouTube content-owner account.",
      }
    }
    if (error.code === "SCOPE_REQUIRED") {
      return {
        status: "scope",
        message: error.message || "Reconnect Google to grant YouTube Analytics access.",
      }
    }
    return {
      status: "error",
      message: error.message || "YouTube Reporting request failed.",
    }
  }
  return {
    status: "error",
    message: error instanceof Error ? error.message : "YouTube Reporting request failed.",
  }
}

export const triggerReportingCsvDownload = async (jobId: string, reportId: string): Promise<void> => {
  const url = getReportingReportDownloadUrl(jobId, reportId)
  const response = await fetch(url, { credentials: "include" })
  if (!response.ok) {
    const error = new Error("CSV download failed.") as Error & { status?: number }
    error.status = response.status
    throw error
  }
  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = objectUrl
  link.download = `${reportId}.csv`
  link.rel = "noopener"
  document.body.appendChild(link)
  const clickEvent = new MouseEvent("click", { bubbles: true, cancelable: true })
  link.dispatchEvent(clickEvent)
  link.remove()
  URL.revokeObjectURL(objectUrl)
}

const reportsStateCopy: Record<ReportingReportsState, string> = {
  empty: "No reports yet. YouTube generates bulk reports asynchronously after a job is created.",
  pending: "Reports are pending. YouTube is still generating files for this job.",
  ready: "Reports are ready to download.",
}

const BulkReportingPanelView: React.FC<{
  accountContext: AccountContext
  channelId?: string | null
  onReconnect: () => void
}> = ({ accountContext, channelId, onReconnect }) => {
  const allowed = isReportingJobsAllowedForAccount(accountContext)
  const [status, setStatus] = useState<BulkReportingPanelStatus>(allowed ? "loading" : "blocked")
  const [message, setMessage] = useState(
    allowed
      ? ""
      : "Bulk reporting jobs are available only to YouTube content-owner accounts. Channel creator accounts cannot list, create, or download these jobs.",
  )
  const [reportTypes, setReportTypes] = useState<ReportingReportType[]>([])
  const [jobs, setJobs] = useState<ReportingJob[]>([])
  const [selectedTypeId, setSelectedTypeId] = useState("")
  const [jobName, setJobName] = useState("")
  const [selectedJobId, setSelectedJobId] = useState("")
  const [reports, setReports] = useState<ReportingReport[]>([])
  const [reportsState, setReportsState] = useState<ReportingReportsState>("empty")
  const [busy, setBusy] = useState(false)
  const [pendingDeleteJobId, setPendingDeleteJobId] = useState<string | null>(null)
  const loadGeneration = React.useRef(0)

  const applyError = useCallback((error: unknown) => {
    const described = describeReportingPanelError(error)
    setStatus(described.status)
    setMessage(described.message)
  }, [])

  const loadJobsAndTypes = useCallback(async () => {
    if (!allowed) {
      setStatus("blocked")
      setMessage("Bulk reporting jobs are available only to YouTube content-owner accounts. Channel creator accounts cannot list, create, or download these jobs.")
      return
    }
    const generation = ++loadGeneration.current
    setBusy(true)
    setStatus("loading")
    setMessage("")
    try {
      const [typesResult, jobsResult] = await Promise.all([
        listReportingReportTypes(),
        listReportingJobs(),
      ])
      if (generation !== loadGeneration.current) return
      setReportTypes(typesResult.reportTypes)
      setJobs(jobsResult.jobs)
      setSelectedTypeId((current) => current || typesResult.reportTypes[0]?.id || "")
      setSelectedJobId((current) => current || jobsResult.jobs[0]?.id || "")
      setStatus("ready")
    } catch (error) {
      if (generation !== loadGeneration.current) return
      applyError(error)
    } finally {
      if (generation === loadGeneration.current) setBusy(false)
    }
  }, [allowed, applyError])

  const loadReports = useCallback(async (jobId: string) => {
    if (!allowed || !jobId) {
      setReports([])
      setReportsState("empty")
      return
    }
    setBusy(true)
    try {
      const result = await listReportingReports(jobId)
      setReports(result.reports)
      setReportsState(result.state)
      setStatus("ready")
    } catch (error) {
      applyError(error)
    } finally {
      setBusy(false)
    }
  }, [allowed, applyError])

  useEffect(() => {
    void loadJobsAndTypes()
  }, [loadJobsAndTypes])

  useEffect(() => {
    if (status === "ready" && selectedJobId) void loadReports(selectedJobId)
  }, [loadReports, selectedJobId, status])

  const typeOptions = useMemo(
    () => reportTypes.map((type) => ({ value: type.id, label: type.name || type.id })),
    [reportTypes],
  )

  const handleCreate = async () => {
    if (!selectedTypeId) return
    setBusy(true)
    try {
      const job = await createReportingJob(selectedTypeId, jobName)
      setJobs((current) => [job, ...current.filter((item) => item.id !== job.id)])
      setSelectedJobId(job.id)
      setJobName("")
      setReports([])
      setReportsState("empty")
      setStatus("ready")
      setMessage("Reporting job created. YouTube will generate reports asynchronously.")
    } catch (error) {
      applyError(error)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (jobId: string) => {
    setBusy(true)
    try {
      await deleteReportingJob(jobId)
      setJobs((current) => current.filter((job) => job.id !== jobId))
      setPendingDeleteJobId(null)
      if (selectedJobId === jobId) {
        setSelectedJobId("")
        setReports([])
        setReportsState("empty")
      }
      setStatus("ready")
      setMessage("Reporting job deleted.")
    } catch (error) {
      applyError(error)
    } finally {
      setBusy(false)
    }
  }

  const handleDownload = async (report: ReportingReport) => {
    setBusy(true)
    try {
      await triggerReportingCsvDownload(report.jobId, report.id)
      setMessage(`Download started for ${report.id}.csv.`)
    } catch (error) {
      applyError(error)
    } finally {
      setBusy(false)
    }
  }

  const handleIngest = async (report: ReportingReport) => {
    if (!report.downloadable) {
      setMessage("This report is still pending. YouTube has not generated a downloadable CSV yet.")
      return
    }
    if (!channelId) {
      setStatus("error")
      setMessage("Connect a channel before importing analytics.")
      return
    }
    setBusy(true)
    try {
      const csvText = await fetchReportingCsvText(report.jobId, report.id)
      const result = await ingestDownloadedReportingCsv({
        csvText,
        channelId,
        jobId: report.jobId,
        reportId: report.id,
        startTime: report.startTime,
        endTime: report.endTime,
        fetchedAt: report.createTime && Number.isFinite(Date.parse(report.createTime))
          ? report.createTime
          : new Date().toISOString(),
      })
      if (!result.ok) {
        setStatus("error")
        setMessage(result.error || "The reporting CSV could not be ingested.")
        return
      }
      setStatus("ready")
      setMessage(`Ingested ${report.id} into canonical analytics${result.partial ? " with missing metrics left unreported" : ""}.`)
    } catch (error) {
      applyError(error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      data-bulk-reporting-panel
      data-state={status}
      data-account-context={accountContext}
      className="space-y-4 rounded-xl border-[3px] border-black bg-white p-4 md:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-black/50">YouTube Reporting</p>
          <h3 className="mt-1 text-xl font-[1000] uppercase tracking-tight">Bulk Reporting</h3>
          <p className="mt-2 max-w-3xl text-xs font-bold leading-relaxed">
            Create reporting jobs, wait for YouTube to generate CSVs, then download completed reports.
          </p>
        </div>
        {allowed && status !== "blocked" && (
          <StudioButton
            type="button"
            sizeVariant="compact"
            tone="neutral"
            disabled={busy}
            onClick={() => void loadJobsAndTypes()}
          >
            <RefreshCw size={14} className={busy ? "animate-spin" : ""} />
            Refresh
          </StudioButton>
        )}
      </div>

      {status === "blocked" || status === "owner" ? (
        <div role="status" data-bulk-reporting-blocked className="rounded-lg border-[3px] border-black bg-[#FFE357] p-3 text-xs font-black">
          {message}
        </div>
      ) : null}

      {status === "reconnect" ? (
        <div role="alert" data-bulk-reporting-reconnect className="space-y-3 rounded-lg border-[3px] border-black bg-[#FFB158] p-3">
          <p className="text-xs font-black">{message}</p>
          <StudioButton type="button" sizeVariant="compact" tone="accent" onClick={onReconnect}>
            Reconnect Google
          </StudioButton>
        </div>
      ) : null}

      {status === "scope" ? (
        <div role="alert" data-bulk-reporting-scope className="space-y-3 rounded-lg border-[3px] border-black bg-[#FFB158] p-3">
          <p className="text-xs font-black">{message}</p>
          <StudioButton type="button" sizeVariant="compact" tone="accent" onClick={onReconnect}>
            Grant Analytics access
          </StudioButton>
        </div>
      ) : null}

      {status === "error" ? (
        <div role="alert" className="rounded-lg border-[3px] border-black bg-[#FFB158] p-3 text-xs font-black">
          {message}
        </div>
      ) : null}

      {status === "loading" ? (
        <p role="status" className="text-xs font-black uppercase tracking-wide opacity-60">Loading reporting jobs…</p>
      ) : null}

      {allowed && (status === "ready" || status === "loading") ? (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-end">
            <label className="block min-w-0">
              <span className="mb-1 block text-[10px] font-black uppercase">Report type</span>
              <StudioDropdown
                ariaLabel="Reporting report type"
                sizeVariant="compact"
                value={selectedTypeId}
                options={typeOptions}
                placeholder={reportTypes.length ? "Select a report type" : "No report types"}
                disabled={!reportTypes.length || busy}
                onChange={setSelectedTypeId}
              />
            </label>
            <label className="block min-w-0">
              <span className="mb-1 block text-[10px] font-black uppercase">Job name</span>
              <StudioTextInput
                aria-label="Reporting job name"
                sizeVariant="compact"
                value={jobName}
                onChange={(event) => setJobName(event.target.value)}
                placeholder="Optional job name"
                disabled={busy}
              />
            </label>
            <StudioButton
              type="button"
              sizeVariant="compact"
              tone="accent"
              disabled={!selectedTypeId || busy}
              onClick={() => void handleCreate()}
            >
              Create job
            </StudioButton>
          </div>

          {jobs.length === 0 ? (
            <p data-bulk-reporting-jobs="empty" className="rounded-lg border-2 border-dashed border-black/30 p-3 text-xs font-bold">
              No reporting jobs yet. Create a job to start asynchronous report generation.
            </p>
          ) : (
            <ul className="space-y-2" data-bulk-reporting-jobs="ready">
              {jobs.map((job) => (
                <li key={job.id} className="rounded-lg border-2 border-black p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      className="min-w-0 text-left"
                      onClick={() => setSelectedJobId(job.id)}
                    >
                      <p className="truncate text-xs font-black uppercase">{job.name}</p>
                      <p className="text-[10px] font-bold opacity-60">{job.reportTypeId} · {job.id}</p>
                    </button>
                    {pendingDeleteJobId === job.id ? (
                      <div className="flex flex-wrap gap-2">
                        <StudioButton type="button" sizeVariant="compact" tone="danger" disabled={busy} onClick={() => void handleDelete(job.id)}>
                          Confirm delete
                        </StudioButton>
                        <StudioButton type="button" sizeVariant="compact" tone="neutral" onClick={() => setPendingDeleteJobId(null)}>
                          Cancel
                        </StudioButton>
                      </div>
                    ) : (
                      <StudioButton type="button" sizeVariant="compact" tone="neutral" disabled={busy} onClick={() => setPendingDeleteJobId(job.id)}>
                        Delete
                      </StudioButton>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {selectedJobId ? (
            <div data-bulk-reporting-reports={reportsState} className="space-y-2 rounded-lg border-2 border-black p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-black uppercase">Reports for {selectedJobId}</p>
                <StudioButton type="button" sizeVariant="compact" tone="neutral" disabled={busy} onClick={() => void loadReports(selectedJobId)}>
                  Refresh reports
                </StudioButton>
              </div>
              <p className="text-xs font-bold">{reportsStateCopy[reportsState]}</p>
              {reportsState === "ready" || reportsState === "pending" ? (
                <ul className="space-y-2">
                  {reports.map((report) => (
                    <li key={report.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-black/20 p-2">
                      <div>
                        <p className="text-xs font-black">{report.id}</p>
                        <p className="text-[10px] font-bold opacity-60">
                          {report.startTime || "unknown start"} — {report.endTime || "unknown end"}
                        </p>
                      </div>
                      {report.downloadable ? (
                        <div className="flex flex-wrap gap-2">
                          <StudioButton type="button" sizeVariant="compact" tone="accent" disabled={busy} onClick={() => void handleDownload(report)}>
                            <Download size={14} />
                            Download CSV
                          </StudioButton>
                          <StudioButton type="button" sizeVariant="compact" tone="neutral" disabled={busy} onClick={() => void handleIngest(report)}>
                            Ingest analytics
                          </StudioButton>
                        </div>
                      ) : (
                        <span className="text-[10px] font-black uppercase opacity-60">Pending</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          {message && status === "ready" ? (
            <p role="status" className="text-xs font-bold">{message}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

const ConnectedBulkReportingPanel: React.FC<Omit<BulkReportingPanelProps, "accountContext">> = ({ onReconnect, channelId }) => {
  const account = useUnifiedAccount()
  const accountContext = resolveBulkReportingAccountContext({
    activeContentOwnerId: account.snapshot.google.activeContentOwnerId,
    contentOwners: account.snapshot.google.contentOwners,
    channelId: account.snapshot.google.channelId,
  })
  return (
    <BulkReportingPanelView
      accountContext={accountContext}
      channelId={channelId || account.snapshot.google.channelId}
      onReconnect={onReconnect || (() => beginSimpleLogin())}
    />
  )
}

export const BulkReportingPanel: React.FC<BulkReportingPanelProps> = ({ accountContext, channelId, onReconnect }) => {
  if (accountContext) {
    return (
      <BulkReportingPanelView
        accountContext={accountContext}
        channelId={channelId}
        onReconnect={onReconnect || (() => beginSimpleLogin())}
      />
    )
  }
  return <ConnectedBulkReportingPanel onReconnect={onReconnect} channelId={channelId} />
}

export default BulkReportingPanel
