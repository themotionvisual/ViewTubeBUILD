import React from "react"
import { useNavigate } from "react-router-dom"
import { ArrowUpRight, Boxes, Workflow } from "lucide-react"
import { useDashboardData } from "./dashboard/useDashboardData"
import { DASHBOARD_WIDGET_BY_ID } from "./dashboard/WidgetRegistry"
import { ContentPipelineWidget } from "./dashboard/widgets/ContentPipelineWidget"

const noop = () => undefined

const ContentPipelineVisualizer: React.FC = () => {
  const data = useDashboardData()
  const navigate = useNavigate()
  const widget = DASHBOARD_WIDGET_BY_ID["content-pipeline"]

  if (!widget) {
    return <main className="mx-auto w-full max-w-6xl p-6"><p role="alert">The Content Pipeline widget is not registered.</p></main>
  }

  return (
    <main className="mx-auto flex w-full max-w-[1800px] flex-col gap-5 px-3 pb-16 pt-5 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-3 border-b-[4px] border-black pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-black/50">ViewTube · Project lifecycle</p>
          <h1 className="mt-2 text-4xl font-black uppercase leading-[0.92] tracking-[-0.06em] text-black sm:text-5xl">
            Content <span className="text-[#00A6D6]">Pipeline</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-medium text-black/65">
            Follow canonical ContentBuild records through creation, production, packaging, publication and learning.
          </p>
        </div>
        <button type="button" onClick={() => navigate("/projects")} className="inline-flex min-h-11 items-center justify-center gap-2 border-[3px] border-black bg-[#CCFF00] px-4 py-2 text-[10px] font-black uppercase tracking-wider">
          Open project board <ArrowUpRight size={15} />
        </button>
      </header>

      <section aria-label="Content pipeline lifecycle" className="min-w-0">
        <ContentPipelineWidget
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
        />
      </section>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <article className="border-[3px] border-black bg-white p-4">
          <div className="flex items-center gap-2"><Workflow size={18} /><h2 className="text-xs font-black uppercase tracking-wider">Lifecycle ownership</h2></div>
          <p className="mt-2 text-sm font-medium text-black/65">Project and ContentBuild remain the source of truth. This composition is a read-only lifecycle projection and routes changes to the owning tools.</p>
        </article>
        <article className="border-[3px] border-black bg-white p-4">
          <div className="flex items-center gap-2"><Boxes size={18} /><h2 className="text-xs font-black uppercase tracking-wider">Asset continuity</h2></div>
          <p className="mt-2 text-sm font-medium text-black/65">Selected assets and blockers are read from the canonical build. Asset selection and generation continue through Asset Engine and Vault.</p>
        </article>
      </section>
    </main>
  )
}

export default ContentPipelineVisualizer
