import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Activity } from "lucide-react"
import { StudioButton } from "../../studio-ui"
import { ToolboxScaffold } from "../Toolbox"
import {
  SubToolboxBadge,
  SubToolboxSurface,
} from "../subtoolbox/SubToolboxPrimitives"
import { SubToolboxStack } from "../subtoolbox/SubToolboxLayouts"
import {
  WidgetActionButton,
  WidgetBadge,
  WidgetProgressBar,
  WidgetSection,
  WidgetToast,
} from "../../views/dashboard/WidgetPrimitives"
import {
  cancelVideoDirectorJob,
  getVideoDirectorCapabilities,
  isActiveVideoDirectorJobStatus,
  listVideoDirectorJobs,
  toVideoDirectorDrawerJobState,
  VideoDirectorApiError,
  type VideoDirectorCapabilities,
  type VideoDirectorDrawerJobState,
  type VideoDirectorRemoteJob,
} from "../../features/video-director/jobClient"

export type VideoDirectorJobsDrawerSurface = "studio" | "widget" | "hub"

export interface VideoDirectorJobsDrawerProps {
  projectId?: string
  surface?: VideoDirectorJobsDrawerSurface
  limit?: number
  pollIntervalMs?: number
  title?: string
  defaultOpen?: boolean
}

const STATE_LABEL: Record<VideoDirectorDrawerJobState, string> = {
  queued: "Queued",
  running: "Running",
  succeeded: "Succeeded",
  failed: "Failed",
  canceled: "Canceled",
}

const capabilityMessage = (
  capabilities: VideoDirectorCapabilities | null,
  signedOut: boolean,
  loadError: string,
) => {
  const persistenceNote = !capabilities
    ? "Checking Video Director job storage and worker capability…"
    : !capabilities.persistence.available
      ? (capabilities.persistence.reason || "Durable Video Director job storage is unavailable.")
      : !capabilities.persistence.durable
        ? (capabilities.persistence.reason || "Video Director jobs are not using durable production storage.")
        : !capabilities.worker.available
          ? (capabilities.worker.reason || "Queued jobs wait for a non-Vercel Video Director worker.")
          : capabilities.persistence.mode === "postgres"
            ? "Durable Postgres job storage is available."
            : "Video Director job storage is available."

  if (signedOut) {
    return `Sign in to ViewTube to access durable generation jobs. ${persistenceNote}`
  }
  if (loadError) return loadError
  return persistenceNote
}

export const VideoDirectorJobsDrawer: React.FC<VideoDirectorJobsDrawerProps> = ({
  projectId,
  surface = "studio",
  limit = 24,
  pollIntervalMs = 4_000,
  title = "Background Jobs",
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen || surface !== "hub")
  const [jobs, setJobs] = useState<VideoDirectorRemoteJob[]>([])
  const [capabilities, setCapabilities] = useState<VideoDirectorCapabilities | null>(null)
  const [loading, setLoading] = useState(false)
  const [signedOut, setSignedOut] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [notice, setNotice] = useState("")
  const [cancelingId, setCancelingId] = useState<string | null>(null)

  const refresh = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    try {
      const nextCapabilities = await getVideoDirectorCapabilities(signal)
      setCapabilities(nextCapabilities)
      if (!nextCapabilities.persistence.available) {
        setJobs([])
        setSignedOut(false)
        setLoadError(nextCapabilities.persistence.reason || "Durable Video Director job storage is unavailable.")
        return
      }
      const remote = await listVideoDirectorJobs({ projectId, limit, signal })
      setJobs(remote)
      setSignedOut(false)
      setLoadError("")
    } catch (error) {
      if (signal?.aborted) return
      if (error instanceof VideoDirectorApiError && error.status === 401) {
        setJobs([])
        setSignedOut(true)
        setLoadError("")
        return
      }
      if (error instanceof VideoDirectorApiError && error.code === "VIDEO_DIRECTOR_DURABLE_STORE_UNAVAILABLE") {
        setJobs([])
        setSignedOut(false)
        setLoadError(error.message)
        return
      }
      setLoadError(error instanceof Error ? error.message : "Could not load Video Director jobs.")
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [limit, projectId])

  useEffect(() => {
    const controller = new AbortController()
    void refresh(controller.signal)
    return () => controller.abort()
  }, [refresh])

  const hasActiveJobs = jobs.some((job) => isActiveVideoDirectorJobStatus(job.status))
  const storeUnavailable = Boolean(capabilities && !capabilities.persistence.available)

  useEffect(() => {
    if (signedOut || storeUnavailable) return
    if (!hasActiveJobs && !loadError) return
    const timer = window.setInterval(() => { void refresh() }, Math.max(1_000, pollIntervalMs))
    return () => window.clearInterval(timer)
  }, [hasActiveJobs, loadError, pollIntervalMs, refresh, signedOut, storeUnavailable])

  const cancelJob = useCallback(async (jobId: string) => {
    setCancelingId(jobId)
    try {
      await cancelVideoDirectorJob(jobId)
      setNotice("Cancellation requested.")
      await refresh()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not cancel generation.")
    } finally {
      setCancelingId(null)
    }
  }, [refresh])

  const statusCopy = useMemo(
    () => capabilityMessage(capabilities, signedOut, loadError),
    [capabilities, loadError, signedOut],
  )

  const jobRows = jobs.map((job) => {
    const drawerState = toVideoDirectorDrawerJobState(job.status)
    const active = isActiveVideoDirectorJobStatus(job.status)
    const progress = Math.round(job.progress * 100)
    return { job, drawerState, active, progress }
  })

  const body = (
    <div className="flex flex-col gap-2" data-video-director-jobs-drawer={surface}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 flex-1 text-[10px] font-bold opacity-70" role="status">{statusCopy}</p>
        {surface === "widget" ? (
          <WidgetActionButton disabled={loading} onClick={() => { void refresh() }}>
            {loading ? "REFRESHING…" : "REFRESH"}
          </WidgetActionButton>
        ) : (
          <StudioButton sizeVariant="compact" tone="neutral" loading={loading} onClick={() => { void refresh() }}>
            Refresh
          </StudioButton>
        )}
      </div>
      {notice ? (
        surface === "widget"
          ? <WidgetToast title={notice} status="neutral" onDismiss={() => setNotice("")} />
          : <SubToolboxSurface tone="subtle" role="status">{notice}</SubToolboxSurface>
      ) : null}
      {!signedOut && !loadError && !jobs.length && !loading ? (
        surface === "widget"
          ? <WidgetToast title="NO GENERATION JOBS" detail="No generation jobs have been submitted for this project yet." status="neutral" />
          : (
            <SubToolboxSurface tone="subtle">
              <p className="text-[10px] font-bold opacity-70">No generation jobs have been submitted for this project yet.</p>
            </SubToolboxSurface>
          )
      ) : null}
      <div className="flex flex-col gap-2">
        {jobRows.map(({ job, drawerState, active, progress }) => (
          surface === "widget" ? (
            <WidgetSection key={job.id} surface="white">
              <div className="vtdw-shot">
                <span>{STATE_LABEL[drawerState].toUpperCase()}</span>
                <strong>{job.stage}</strong>
                <WidgetProgressBar height={24} value={progress} label="Progress" />
                <WidgetBadge>{job.status}</WidgetBadge>
                {active ? (
                  <WidgetActionButton
                    disabled={cancelingId === job.id}
                    onClick={() => { void cancelJob(job.id) }}
                  >
                    {cancelingId === job.id ? "CANCELING…" : "CANCEL"}
                  </WidgetActionButton>
                ) : null}
              </div>
            </WidgetSection>
          ) : (
            <SubToolboxSurface key={job.id} tone={drawerState === "failed" ? "accent" : "white"}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1">
                    <SubToolboxBadge>{STATE_LABEL[drawerState]}</SubToolboxBadge>
                    <SubToolboxBadge>{progress}%</SubToolboxBadge>
                    {job.providerId ? <SubToolboxBadge>{job.providerId}</SubToolboxBadge> : null}
                    {job.modelId ? <SubToolboxBadge>{job.modelId}</SubToolboxBadge> : null}
                  </div>
                  <strong className="block mt-2 text-[12px] font-black uppercase truncate">{job.stage}</strong>
                  <p className="mt-1 text-[10px] font-bold opacity-60">
                    {job.progressMessage || job.lastError || "Waiting for the next worker update."}
                  </p>
                  <div className="mt-2 h-3 border-[2px] border-current rounded-full overflow-hidden bg-white" aria-label={`${progress} percent complete`}>
                    <span className="block h-full bg-current opacity-40" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="mt-2 text-[9px] font-black uppercase opacity-50">
                    Attempt {job.attemptCount}/{job.maxAttempts} · {job.eventLog.length} event{job.eventLog.length === 1 ? "" : "s"}
                  </div>
                  {job.previewAssetUri ? (
                    <img src={job.previewAssetUri} alt="Generation preview" className="mt-2 w-full max-h-40 object-cover border-[2px] border-current rounded-[8px]" />
                  ) : null}
                </div>
                {active ? (
                  <StudioButton
                    sizeVariant="compact"
                    tone="danger"
                    loading={cancelingId === job.id}
                    onClick={() => { void cancelJob(job.id) }}
                  >
                    Cancel
                  </StudioButton>
                ) : null}
              </div>
            </SubToolboxSurface>
          )
        ))}
      </div>
    </div>
  )

  if (surface === "widget") {
    return (
      <WidgetSection>
        <div className="vtdw-summary-row">
          <strong>{title.toUpperCase()} · {jobs.length}</strong>
        </div>
        {body}
      </WidgetSection>
    )
  }

  if (surface === "hub") {
    return (
      <ToolboxScaffold
        title={`${title} · ${jobs.length}`}
        icon={<Activity />}
        paletteIndex={11}
        collapsible
        isOpen={open}
        onToggle={() => setOpen((value) => !value)}
        unmountWhenClosed={false}
        helpText="Shows Video Director generation jobs, durable storage state, and whether a non-Vercel worker can drain the queue."
      >
        {body}
      </ToolboxScaffold>
    )
  }

  return (
    <SubToolboxStack>
      {body}
    </SubToolboxStack>
  )
}

export default VideoDirectorJobsDrawer
