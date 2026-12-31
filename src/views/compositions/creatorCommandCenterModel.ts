export type CreatorCommandCenterProject = Readonly<{
  id: string
  name?: string | null
}>

export type CreatorCommandCenterBuild = Readonly<{
  id: string
  stage: string
  workflow?: Readonly<{ blockerIds?: readonly string[] | null }> | null
}>

export type CreatorCommandCenterInput = Readonly<{
  authenticated: boolean
  projects: readonly CreatorCommandCenterProject[]
  builds: readonly CreatorCommandCenterBuild[]
  todayTaskCount: number
  upcomingTaskCount: number
  recentUploadCount: number
  alerts: readonly string[]
}>

export type CreatorCommandCenterMetric = Readonly<{
  value: string
  detail: string
}>

export type CreatorCommandCenterModel = Readonly<{
  connectionState: "connected" | "disconnected"
  operationalState: "healthy" | "attention"
  metrics: Readonly<{
    projects: CreatorCommandCenterMetric
    activeBuilds: CreatorCommandCenterMetric
    blockers: CreatorCommandCenterMetric
    channelUploads: CreatorCommandCenterMetric
    tasks: CreatorCommandCenterMetric
  }>
  alerts: readonly string[]
}>

const LIVE_STAGES = new Set(["published", "launch", "monitor"])

const safeCount = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0

export const buildCreatorCommandCenterModel = (
  input: CreatorCommandCenterInput,
): CreatorCommandCenterModel => {
  const activeBuilds = input.builds.filter(
    (build) => !LIVE_STAGES.has(String(build.stage).toLowerCase()),
  )
  const blockerIds = new Set(
    activeBuilds.flatMap((build) =>
      Array.isArray(build.workflow?.blockerIds) ? build.workflow.blockerIds : [],
    ),
  )
  const alerts = input.alerts.filter((alert) => typeof alert === "string" && alert.trim())

  return {
    connectionState: input.authenticated ? "connected" : "disconnected",
    operationalState: alerts.length > 0 ? "attention" : "healthy",
    metrics: {
      projects: {
        value: String(input.projects.length),
        detail: "Canonical projects",
      },
      activeBuilds: {
        value: String(activeBuilds.length),
        detail: "ContentBuilds not yet live",
      },
      blockers: {
        value: String(blockerIds.size),
        detail: "Distinct active-build blockers",
      },
      channelUploads: {
        value: input.authenticated ? String(safeCount(input.recentUploadCount)) : "—",
        detail: input.authenticated ? "Recent channel uploads" : "Connect channel to load",
      },
      tasks: {
        value: String(safeCount(input.todayTaskCount) + safeCount(input.upcomingTaskCount)),
        detail: "Today and upcoming",
      },
    },
    alerts,
  }
}
