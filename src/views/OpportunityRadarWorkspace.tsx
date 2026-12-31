import React, { useCallback, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowUpRight, Compass, ShieldCheck } from "lucide-react"
import { useDashboardData } from "./dashboard/useDashboardData"
import { DASHBOARD_WIDGET_BY_ID } from "./dashboard/WidgetRegistry"
import { OpportunityRadarWidget } from "./dashboard/widgets/OpportunityRadarWidget"
import { DashboardBarrier } from "./dashboard/DashboardBarrier"
import {
  buildContentArchitectRoute,
  buildStoryEngineRoute,
  opportunityWorkflowLimitations,
} from "../services/studioHub/studioHubWorkflowComposition"

const noop = () => undefined

type SelectedRadarCandidate = {
  id: string
  title: string
  views: number
  score: number
}

const OpportunityRadarWorkspace: React.FC = () => {
  const data = useDashboardData()
  const navigate = useNavigate()
  const widget = DASHBOARD_WIDGET_BY_ID["opportunity-radar"]
  const [selected, setSelected] = useState<SelectedRadarCandidate | null>(null)
  const handleSelectedCandidateChange = useCallback((candidate: SelectedRadarCandidate | null) => {
    setSelected((current) => {
      if (!candidate) return current ? null : current
      if (
        current
        && current.id === candidate.id
        && current.title === candidate.title
        && current.views === candidate.views
        && current.score === candidate.score
      ) {
        return current
      }
      return {
        id: candidate.id,
        title: candidate.title,
        views: candidate.views,
        score: candidate.score,
      }
    })
  }, [])

  if (!widget) {
    return <main className="mx-auto w-full max-w-6xl p-6"><p role="alert">The Opportunity Radar widget is not registered.</p></main>
  }

  const workflowCandidate = selected
    ? {
      videoId: selected.id,
      title: selected.title,
      kind: "performance_candidate" as const,
      score: Math.round(selected.score * 100),
      views: selected.views,
    }
    : null

  return (
    <main className="mx-auto flex w-full max-w-[1800px] flex-col gap-5 px-3 pb-16 pt-5 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-3 border-b-[4px] border-black pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-black/50">ViewTube · Content discovery</p>
          <h1 className="mt-2 text-4xl font-black uppercase leading-[0.92] tracking-[-0.06em] text-black sm:text-5xl">
            Opportunity <span className="text-[#FA618A]">Radar</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-medium text-black/65">
            Explore follow-up, sequel and refresh candidates ranked from the performance evidence available in your connected video catalog.
          </p>
        </div>
        <button type="button" onClick={() => navigate("/projects")} className="inline-flex min-h-11 items-center justify-center gap-2 border-[3px] border-black bg-[#CCFF00] px-4 py-2 text-[10px] font-black uppercase tracking-wider">
          Open projects <ArrowUpRight size={15} />
        </button>
      </header>

      <section aria-label="Evidence-backed content opportunities" className="min-w-0">
        <DashboardBarrier>
        <OpportunityRadarWidget
          widget={widget}
          instance={{ collapsed: false, size: "full", height: "massive" }}
          editMode={false}
          canEdit={false}
          onToggleCollapse={noop}
          onCycleSize={noop}
          onDecSize={noop}
          onCycleHeight={noop}
          onDecHeight={noop}
          onRemove={noop}
          data={data}
          onNavigate={navigate}
          onSelectedCandidateChange={handleSelectedCandidateChange}
        />
        </DashboardBarrier>
      </section>

      <section aria-label="Continue into Studio Hub" className="border-[3px] border-black bg-white p-4">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/50">Studio Hub workflow</p>
        <h2 className="mt-2 text-lg font-black uppercase tracking-tight">Opportunity Radar → Content Architect → Story Engine</h2>
        <p className="mt-2 max-w-3xl text-sm font-medium text-black/65">
          {workflowCandidate
            ? `Selected candidate “${workflowCandidate.title}” stays a measured performance candidate. Continue on the existing Studio Hub owners; Radar does not choose the final concept or write the story.`
            : "Select a ranked candidate to continue into Concept Scene Studio and Script Architect. The dashboard widget stays independently usable."}
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs font-medium text-black/60">
          {opportunityWorkflowLimitations("performance_candidate").map((limitation) => (
            <li key={limitation}>{limitation}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={!workflowCandidate}
            onClick={() => workflowCandidate && navigate(buildContentArchitectRoute(workflowCandidate))}
            className="inline-flex min-h-11 items-center justify-center gap-2 border-[3px] border-black bg-[#CCFF00] px-4 py-2 text-[10px] font-black uppercase tracking-wider disabled:opacity-40"
          >
            Shape in Content Architect <ArrowUpRight size={15} />
          </button>
          <button
            type="button"
            disabled={!workflowCandidate}
            onClick={() => workflowCandidate && navigate(buildStoryEngineRoute(workflowCandidate, "opportunity-radar"))}
            className="inline-flex min-h-11 items-center justify-center gap-2 border-[3px] border-black bg-white px-4 py-2 text-[10px] font-black uppercase tracking-wider disabled:opacity-40"
          >
            Continue in Story Engine <ArrowUpRight size={15} />
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <article className="border-[3px] border-black bg-white p-4">
          <div className="flex items-center gap-2"><Compass size={18} /><h2 className="text-xs font-black uppercase tracking-wider">How candidates are ranked</h2></div>
          <p className="mt-2 text-sm font-medium text-black/65">The existing radar combines relative catalog performance, recency and available metric coverage. Its score is a prioritization heuristic, not a forecast or proof of audience demand.</p>
        </article>
        <article className="border-[3px] border-black bg-white p-4">
          <div className="flex items-center gap-2"><ShieldCheck size={18} /><h2 className="text-xs font-black uppercase tracking-wider">Evidence boundaries</h2></div>
          <p className="mt-2 text-sm font-medium text-black/65">Only connected catalog evidence is ranked here. External search demand, competitor strength and audience fit are not implied unless their own evidence sources are connected.</p>
        </article>
      </section>
    </main>
  )
}

export default OpportunityRadarWorkspace
