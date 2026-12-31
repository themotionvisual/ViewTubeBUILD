import React, { useMemo } from "react"
import { Link } from "react-router-dom"
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  CalendarClock,
  CheckCircle2,
  CircleDot,
  Layers3,
  Radar,
  Workflow,
} from "lucide-react"
import { useBrain } from "../context/useBrain"
import { listContentBuildSnapshots } from "../services/assetEngine"
import { useDashboardData } from "./dashboard/useDashboardData"
import { buildCreatorCommandCenterModel } from "./compositions/creatorCommandCenterModel"

const MetricCard: React.FC<{
  label: string
  value: string
  detail: string
  icon: React.ReactNode
}> = ({ label, value, detail, icon }) => (
  <article className="min-w-0 border-[3px] border-black bg-white p-4 shadow-[4px_4px_0_#000]">
    <div className="flex items-center justify-between gap-3">
      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-black/60">{label}</span>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-black bg-[#CCFF00]">{icon}</span>
    </div>
    <strong className="mt-3 block text-3xl font-black leading-none tracking-tight text-black">{value}</strong>
    <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-black/55">{detail}</p>
  </article>
)

const ActionCard: React.FC<{
  title: string
  description: string
  to: string
  icon: React.ReactNode
}> = ({ title, description, to, icon }) => (
  <Link
    to={to}
    className="group flex min-w-0 items-center gap-3 border-[3px] border-black bg-white p-4 text-black transition-colors hover:bg-[#F3F3F3] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1687FF]"
  >
    <span className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-black bg-[#FF7497]">{icon}</span>
    <span className="min-w-0 flex-1">
      <strong className="block text-xs font-black uppercase tracking-wide">{title}</strong>
      <span className="mt-1 block text-[11px] font-medium text-black/60">{description}</span>
    </span>
    <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
  </Link>
)

const CreatorCommandCenter: React.FC = () => {
  const data = useDashboardData()
  const { brain } = useBrain()
  const builds = useMemo(() => listContentBuildSnapshots(), [
    data.lastSyncComplete,
    data.todayTasks,
    data.recentUploads,
  ])
  const projects = Array.isArray(brain.projects) ? brain.projects : []
  const upcomingTaskCount = data.upcomingDays
    .filter((day) => !day.isToday)
    .reduce((count, day) => count + (day.tasks?.length || 0), 0)

  const model = buildCreatorCommandCenterModel({
    authenticated: Boolean(data.authState.isAuthenticated),
    projects,
    builds,
    todayTaskCount: data.todayTasks.length,
    upcomingTaskCount,
    recentUploadCount: data.recentUploads.length,
    alerts: data.alerts,
  })

  return (
    <main className="mx-auto flex w-full max-w-[1800px] flex-col gap-6 px-3 pb-16 pt-5 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-4 border-b-[4px] border-black pb-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-black/50">ViewTube · Creator operations</p>
          <h1 className="mt-2 text-4xl font-black uppercase leading-[0.92] tracking-[-0.06em] text-black sm:text-5xl lg:text-6xl">
            Creator <span className="text-[#FA618A]">Command Center</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-medium text-black/65">
            One operational view of your projects, production pipeline, channel activity and work that needs attention.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 self-start border-[3px] border-black bg-white px-3 py-2 md:self-auto">
          {model.operationalState === "healthy"
            ? <CheckCircle2 className="h-4 w-4 text-green-700" />
            : <AlertTriangle className="h-4 w-4 text-[#B45309]" />}
          <span className="text-[10px] font-black uppercase tracking-wider">
            {model.operationalState === "healthy" ? "No active alerts" : "Attention required"}
          </span>
        </div>
      </header>

      <section aria-label="Creator workspace metrics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Projects" value={model.metrics.projects.value} detail={model.metrics.projects.detail} icon={<Layers3 size={18} />} />
        <MetricCard label="Active builds" value={model.metrics.activeBuilds.value} detail={model.metrics.activeBuilds.detail} icon={<Workflow size={18} />} />
        <MetricCard label="Blockers" value={model.metrics.blockers.value} detail={model.metrics.blockers.detail} icon={<AlertTriangle size={18} />} />
        <MetricCard label="Recent uploads" value={model.metrics.channelUploads.value} detail={model.metrics.channelUploads.detail} icon={<Activity size={18} />} />
        <MetricCard label="Open tasks" value={model.metrics.tasks.value} detail={model.metrics.tasks.detail} icon={<CalendarClock size={18} />} />
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)]">
        <section className="min-w-0 border-[3px] border-black bg-white shadow-[5px_5px_0_#000]">
          <div className="flex items-center justify-between gap-3 border-b-[3px] border-black bg-[#CCFF00] px-4 py-3">
            <div className="flex items-center gap-2">
              <CircleDot size={18} />
              <h2 className="text-xs font-black uppercase tracking-wider">Operational attention</h2>
            </div>
            <span className="text-[10px] font-black uppercase">{model.alerts.length} signals</span>
          </div>
          <div className="divide-y-2 divide-black/10">
            {model.alerts.length ? model.alerts.map((alert, index) => (
              <div key={alert + index} className="flex items-start gap-3 px-4 py-4">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                <p className="text-sm font-semibold text-black/80">{alert}</p>
              </div>
            )) : (
              <div className="flex items-center gap-3 px-4 py-6">
                <CheckCircle2 className="h-5 w-5 text-green-700" />
                <p className="text-sm font-semibold text-black/70">No active operational alerts are reported by the dashboard data sources.</p>
              </div>
            )}
          </div>
        </section>

        <section className="min-w-0 border-[3px] border-black bg-white shadow-[5px_5px_0_#000]">
          <div className="flex items-center gap-2 border-b-[3px] border-black bg-[#00CCFF] px-4 py-3">
            <CalendarClock size={18} />
            <h2 className="text-xs font-black uppercase tracking-wider">Today&apos;s work</h2>
          </div>
          <div className="p-4">
            {data.todayTasks.length ? (
              <ul className="space-y-3">
                {data.todayTasks.slice(0, 6).map((task, index) => (
                  <li key={String(task.text || index)} className="flex items-start gap-2">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 border-2 border-black bg-[#FF7497]" />
                    <span className="text-sm font-semibold text-black/80">{task.text}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm font-medium text-black/55">No tasks are scheduled for today.</p>
            )}
            <Link to="/projects" className="mt-5 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-wider underline decoration-2 underline-offset-4">
              Open project board <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>
      </div>

      <section className="min-w-0">
        <div className="mb-3 flex items-center gap-2">
          <Boxes size={19} />
          <h2 className="text-sm font-black uppercase tracking-wider text-black">Workspaces and next actions</h2>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <ActionCard title="Content pipeline" description="Inspect canonical ContentBuild stages and blockers." to="/content-pipeline" icon={<Workflow size={20} />} />
          <ActionCard title="Opportunity radar" description="Find evidence-backed follow-up and refresh candidates." to="/opportunity-radar" icon={<Radar size={20} />} />
          <ActionCard title="Research workbench" description="Continue source-led research and project preparation." to="/research-lab" icon={<Layers3 size={20} />} />
          <ActionCard title="Studio" description="Open creation, packaging and publishing tools." to="/studio" icon={<Boxes size={20} />} />
          <ActionCard title="Analytics" description="Inspect channel metrics and their source coverage." to="/analytics" icon={<Activity size={20} />} />
          <ActionCard title="Editor" description="Continue editing and media assembly." to="/editor" icon={<Workflow size={20} />} />
        </div>
      </section>

      {model.connectionState === "disconnected" ? (
        <section className="border-[3px] border-black bg-[#FFF4CC] p-4">
          <strong className="text-xs font-black uppercase">Connect your channel</strong>
          <p className="mt-1 text-sm font-medium text-black/70">Channel-specific upload metrics remain unavailable until a channel is connected. The command center does not substitute sample values.</p>
          <Link to="/account/connect" className="mt-3 inline-flex items-center gap-2 text-[10px] font-black uppercase underline underline-offset-4">Connect channel <ArrowUpRight size={14} /></Link>
        </section>
      ) : null}
    </main>
  )
}

export default CreatorCommandCenter
