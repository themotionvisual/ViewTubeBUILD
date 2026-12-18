import React, { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { GuideArticlePanel } from "../components/guide/GuideArticlePanel"
import { GuideDatasetExplorer } from "../components/guide/GuideDatasetExplorer"
import { GuideMetricExplorer } from "../components/guide/GuideMetricExplorer"
import { GuideAnalyticsVisualExplorer } from "../components/guide/GuideAnalyticsVisualExplorer"
import { GuideVisualLanguage } from "../components/guide/GuideVisualLanguage"
import { GuideWidgetExplorer } from "../components/guide/GuideWidgetExplorer"
import { GuideTaskNavigator } from "../components/guide/GuideTaskNavigator"
import { getToolboxPaletteColors } from "../styles/toolboxPalette"
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Boxes,
  ChevronRight,
  CircleHelp,
  Database,
  Film,
  Gauge,
  LayoutDashboard,
  Lightbulb,
  Rocket,
  Search,
  Sparkles,
  Upload,
  WandSparkles,
} from "lucide-react"
import {
  GUIDE_ARTICLES,
  GUIDE_DATASETS,
  GUIDE_FEATURES,
  GUIDE_METRICS,
  GUIDE_PAGES,
  GUIDE_TOOLS,
  GUIDE_WIDGETS,
  type GuideDomain,
  type GuideLifecycle,
  type GuidePageDefinition,
} from "../content/guide-v2"

type SearchItem = {
  id: string
  kind: "Guide" | "Feature" | "Dataset" | "Metric" | "Tool" | "Widget"
  title: string
  description: string
  href?: string
  domain?: GuideDomain
}

const domainMeta: Record<GuideDomain, { label: string; className: string }> = {
  start: { label: "Start", className: "bg-[#CCFF00]" },
  analytics: { label: "Analytics", className: "bg-[#40C6E9]" },
  create: { label: "Create", className: "bg-[#FF8AAF]" },
  editor: { label: "Editor", className: "bg-[#FFD84D]" },
  publish: { label: "Publish", className: "bg-[#B79CFF]" },
  data: { label: "Data", className: "bg-[#72E6B1]" },
  reference: { label: "Reference", className: "bg-[#FFB86B]" },
  help: { label: "Help", className: "bg-[#E5E7EB]" },
}

const lifecycleClass: Record<GuideLifecycle, string> = {
  live: "bg-[#CCFF00]",
  beta: "bg-[#FFD84D]",
  experimental: "bg-[#FFB86B]",
  planned: "bg-[#B79CFF]",
  legacy: "bg-[#E5E7EB]",
}

const lifecycleLabel: Record<GuideLifecycle, string> = {
  live: "Live",
  beta: "Beta",
  experimental: "Preview",
  planned: "Planned",
  legacy: "Retired",
}

const featureIconByDomain: Record<GuideDomain, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  start: LayoutDashboard,
  analytics: BarChart3,
  create: Lightbulb,
  editor: Film,
  publish: Rocket,
  data: Database,
  reference: Boxes,
  help: CircleHelp,
}

const articlePageIds = new Set(GUIDE_ARTICLES.map((article) => article.pageId))
const pageSectionHref: Record<string, string> = {
  widgets: "#widgets",
  metrics: "#metrics",
  datasets: "#datasets",
}

const pageHref = (page: GuidePageDefinition) => {
  if (articlePageIds.has(page.id)) return `#guide-${page.id}`
  return pageSectionHref[page.id] ?? "#pages"
}

const quickStarts = [
  {
    title: "Connect your channel",
    copy: "Connect the Google account that manages your channel, then confirm the channel ViewTube should read.",
    icon: Gauge,
    href: "#connect",
    className: "bg-[#CCFF00]",
  },
  {
    title: "Understand Analytics",
    copy: "Choose a dataset and a time window, then compare signals that share a source.",
    icon: BarChart3,
    href: "#analytics",
    className: "bg-[#40C6E9]",
  },
  {
    title: "Create something",
    copy: "Start with the outcome you want, then choose the tool that produces it.",
    icon: WandSparkles,
    href: "#create",
    className: "bg-[#FF8AAF]",
  },
  {
    title: "Publish a video",
    copy: "Package the metadata, check the result, then publish or schedule with approval.",
    icon: Rocket,
    href: "#publish",
    className: "bg-[#FFD84D]",
  },
]

const UserGuide: React.FC = () => {
  const [query, setQuery] = useState("")
  const [domain, setDomain] = useState<GuideDomain | "all">("all")

  const searchItems = useMemo<SearchItem[]>(() => [
    ...GUIDE_PAGES.map((page) => ({
      id: `page:${page.id}`,
      kind: "Guide" as const,
      title: page.title,
      description: page.summary,
      href: pageHref(page),
      domain: page.domain,
    })),
    ...GUIDE_FEATURES.map((feature) => ({
      id: `feature:${feature.id}`,
      kind: "Feature" as const,
      title: feature.title,
      description: feature.summary,
      href: feature.routes[0],
      domain: feature.domain,
    })),
    ...GUIDE_DATASETS.map((dataset) => ({
      id: `dataset:${dataset.id}`,
      kind: "Dataset" as const,
      title: dataset.label,
      description: dataset.description,
      href: "#datasets",
      domain: "analytics" as const,
    })),
    ...GUIDE_METRICS.map((metric) => ({
      id: `metric:${metric.id}`,
      kind: "Metric" as const,
      title: metric.label,
      description: metric.definition,
      href: "#metrics",
      domain: "reference" as const,
    })),
    ...GUIDE_TOOLS.map((tool) => ({
      id: `tool:${tool.id}`,
      kind: "Tool" as const,
      title: tool.title,
      description: tool.summary,
      href: tool.routes[0],
      domain: undefined,
    })),
    ...GUIDE_WIDGETS.map((widget) => ({
      id: `widget:${widget.id}`,
      kind: "Widget" as const,
      title: widget.title,
      description: widget.detailedDescription,
      href: "#widgets",
      domain: "start" as const,
    })),
  ], [])

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return []
    return searchItems.filter((item) => {
      if (domain !== "all" && item.domain && item.domain !== domain) return false
      return `${item.title} ${item.description} ${item.kind}`.toLowerCase().includes(needle)
    }).slice(0, 12)
  }, [domain, query, searchItems])

  const visiblePages = GUIDE_PAGES.filter((page) => domain === "all" || page.domain === domain)
  const visibleFeatures = GUIDE_FEATURES.filter((feature) => domain === "all" || feature.domain === domain)
  const liveFeatures = GUIDE_FEATURES.filter((feature) => feature.lifecycle !== "legacy")

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1500px] overflow-x-hidden px-3 pb-28 pt-4 sm:px-5 lg:px-8">
      <header className="min-w-0 overflow-hidden rounded-[18px] border-[4px] border-black bg-[#CCFF00] shadow-[6px_6px_0_0_#000]">
        <div className="grid min-w-0 items-center gap-4 p-4 lg:grid-cols-[1fr_auto] lg:px-5 lg:py-4">
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border-[2px] border-black bg-white px-2.5 py-1 text-[10px] font-black uppercase tracking-[.14em]">
              <BookOpen size={13} strokeWidth={3} /> User guide
            </div>
            <h1 className="max-w-4xl text-3xl font-black uppercase leading-[.9] tracking-[-.05em] text-black sm:text-4xl lg:text-5xl">
              Learn ViewTube by doing.
            </h1>
            <p className="mt-2 max-w-3xl text-xs font-bold leading-snug text-black/70 sm:text-sm">
              {GUIDE_PAGES[0]?.summary ?? "Find the guide for the task in front of you."}
            </p>
          </div>
          <div className="grid min-w-0 grid-cols-4 gap-2">
            <Stat value={String(liveFeatures.length)} label="Features" />
            <Stat value={String(GUIDE_PAGES.length)} label="Pages" />
            <Stat value={String(GUIDE_WIDGETS.length)} label="Widgets" />
            <Stat value={String(GUIDE_METRICS.length)} label="Metrics" />
          </div>
        </div>
        <div className="min-w-0 border-t-[4px] border-black bg-white p-2.5">
          <label className="flex min-w-0 items-center gap-2 rounded-xl border-[3px] border-black bg-white px-3 focus-within:bg-[#FFFBEA]">
            <Search size={20} strokeWidth={3} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search guides, tools, metrics or widgets"
              className="w-0 min-w-0 flex-1 bg-transparent py-2.5 text-sm font-black outline-none placeholder:text-black/35"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="shrink-0 rounded-md border-2 border-black bg-[#E5E7EB] px-2 py-1 text-[10px] font-black uppercase"
              >
                Clear
              </button>
            ) : null}
          </label>
          {query && (
            <div className="mt-3 grid gap-2">
              {results.length ? results.map((item) => (
                <a key={item.id} href={item.href || "#"} className="flex items-center gap-3 rounded-xl border-[3px] border-black bg-white p-3 font-bold hover:bg-[#40C6E9]">
                  <span className="rounded-md border-2 border-black bg-[#E5E7EB] px-2 py-1 text-[10px] font-black uppercase">{item.kind}</span>
                  <span className="min-w-0 flex-1"><strong className="block truncate">{item.title}</strong><small className="block truncate text-black/60">{item.description}</small></span>
                  <ChevronRight size={18} strokeWidth={3} />
                </a>
              )) : <p className="p-3 text-sm font-black">No matches. Try a tool name, a metric, or a task like "connect channel".</p>}
            </div>
          )}
        </div>
      </header>

      <nav aria-label="Filter guide content by area" className="sticky top-2 z-20 mt-6 flex w-full min-w-0 items-center gap-2 overflow-x-auto overscroll-x-contain rounded-2xl border-[4px] border-black bg-white p-2 shadow-[5px_5px_0_0_#000]">
        <button onClick={() => setDomain("all")} className={`shrink-0 rounded-xl border-[3px] border-black px-3 py-2 text-xs font-black uppercase ${domain === "all" ? "bg-black text-white" : "bg-white"}`}>All</button>
        {(Object.keys(domainMeta) as GuideDomain[]).map((key) => (
          <button key={key} onClick={() => setDomain(key)} className={`shrink-0 rounded-xl border-[3px] border-black px-3 py-2 text-xs font-black uppercase ${domain === key ? domainMeta[key].className : "bg-white"}`}>{domainMeta[key].label}</button>
        ))}
      </nav>

      <section id="start" className="mt-8 scroll-mt-28">
        <SectionTitle eyebrow="Start here" title="Four ways in" icon={Sparkles} />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {quickStarts.map(({ title, copy, icon: Icon, href, className }) => (
            <a key={title} href={href} className={`group rounded-2xl border-[4px] border-black p-5 shadow-[6px_6px_0_0_#000] transition-transform hover:-translate-y-1 ${className}`}>
              <Icon size={30} strokeWidth={3} />
              <h3 className="mt-8 text-2xl font-black uppercase leading-none">{title}</h3>
              <p className="mt-3 text-sm font-bold leading-snug">{copy}</p>
              <ArrowRight className="mt-5 transition-transform group-hover:translate-x-2" strokeWidth={3} />
            </a>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <SectionTitle eyebrow="Find a task" title="What are you trying to do?" icon={Search} />
        <GuideTaskNavigator />
      </section>

      <section id="pages" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Page guides" title="Every guide page" icon={BookOpen} />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visiblePages.map((page) => (
            <a
              key={page.id}
              href={pageHref(page)}
              className="group flex min-w-0 flex-col rounded-2xl border-[3px] border-black bg-white p-4 shadow-[4px_4px_0_0_#000] transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-md border-2 border-black px-2 py-1 text-[9px] font-black uppercase ${domainMeta[page.domain].className}`}>
                  {domainMeta[page.domain].label}
                </span>
                <ArrowRight size={16} strokeWidth={3} className="transition-transform group-hover:translate-x-1" />
              </div>
              <h3 className="mt-3 text-xl font-black uppercase leading-none">{page.title}</h3>
              <p className="mt-2 line-clamp-3 text-[12px] font-bold leading-relaxed text-black/65">{page.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {page.depths.map((depth) => (
                  <span key={depth} className="rounded border-2 border-black bg-[#F3F4F6] px-1.5 py-0.5 text-[8px] font-black uppercase">{depth}</span>
                ))}
              </div>
            </a>
          ))}
        </div>
      </section>

      <section id="app-map" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Product map" title="What is actually in ViewTube?" icon={Boxes} />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {visibleFeatures.map((feature, index) => {
            const Icon = featureIconByDomain[feature.domain]
            const palette = getToolboxPaletteColors(index)
            return (
              <Link
                key={feature.id}
                to={feature.routes[0] || "/user-guide"}
                className="group min-w-0 overflow-hidden rounded-[14px] border-[3px] border-black bg-white shadow-[4px_4px_0_0_#000] transition-transform hover:-translate-y-0.5"
              >
                <div
                  className="flex min-h-[42px] items-stretch border-b-[3px] border-black"
                  style={{ backgroundColor: palette.header }}
                >
                  <span
                    className="flex w-[44px] shrink-0 items-center justify-center border-r-[3px] border-black text-black"
                    style={{ backgroundColor: palette.icon }}
                  >
                    <Icon size={20} strokeWidth={3} />
                  </span>
                  <span className="flex min-w-0 flex-1 items-center px-3 py-2 text-[13px] font-black uppercase leading-none text-black">
                    <span className="truncate">{feature.title}</span>
                  </span>
                  <span className={`m-1.5 flex shrink-0 items-center rounded-full border-2 border-black px-2 text-[8px] font-black uppercase ${lifecycleClass[feature.lifecycle]}`}>
                    {lifecycleLabel[feature.lifecycle]}
                  </span>
                </div>
                <div className="flex min-h-[54px] items-center gap-3 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-black/60">{feature.summary}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className={`rounded-md border-2 border-black px-1.5 py-0.5 text-[8px] font-black uppercase ${domainMeta[feature.domain].className}`}>
                        {domainMeta[feature.domain].label}
                      </span>
                      <span className="truncate text-[9px] font-black text-black/45">{feature.routes[0]}</span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section id="widgets" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Widgets" title="Dashboard module encyclopedia" icon={Boxes} />
        <GuideWidgetExplorer />
      </section>

      <section className="mt-10">
        <SectionTitle eyebrow="Deep guides" title="Choose how deep to go" icon={BookOpen} />
        <div className="grid gap-4">
          {GUIDE_ARTICLES.map((article) => <GuideArticlePanel key={article.pageId} article={article} />)}
        </div>
      </section>

      <section id="analytics" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Analytics" title="Data you can trace" icon={Database} />
        <div className="grid gap-4 lg:grid-cols-[.8fr_1.2fr]">
          <div className="rounded-2xl border-[4px] border-black bg-[#40C6E9] p-5 shadow-[6px_6px_0_0_#000]">
            <h3 className="text-3xl font-black uppercase leading-none">Every number keeps its source.</h3>
            <p className="mt-4 font-bold">The guide reads the same datasets as Analytics. When a table changes, the encyclopedia changes with it instead of drifting into a second list.</p>
            <Link to="/local-analytics" className="mt-6 inline-flex items-center gap-2 rounded-xl border-[3px] border-black bg-white px-4 py-3 text-sm font-black uppercase shadow-[3px_3px_0_0_#000]">Open Analytics <ArrowRight size={17} /></Link>
          </div>
          <div id="datasets" className="scroll-mt-28 lg:col-span-2"><GuideDatasetExplorer /></div>
        </div>
      </section>

      <section id="visuals" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Analytics" title="Visual module encyclopedia" icon={BarChart3} />
        <GuideVisualLanguage />
        <div className="mt-4"><GuideAnalyticsVisualExplorer /></div>
      </section>

      <section id="metrics" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Reference" title="Metric dictionary" icon={BookOpen} />
        <GuideMetricExplorer />
      </section>

      <section id="workflow" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Workflows" title="Create, edit, publish" icon={Upload} />
        <div className="rounded-2xl border-[4px] border-black bg-white p-4 shadow-[6px_6px_0_0_#000]">
          <div className="grid gap-3 md:grid-cols-3">
            <FlowCard id="create" number="1" title="Create" copy="Ideas, audience signals, projects, hooks, thumbnails and storyboards." className="bg-[#FF8AAF]" />
            <FlowCard id="editor" number="2" title="Edit" copy="Timeline composition, clips, transitions, preview, captions and rendering." className="bg-[#FFD84D]" />
            <FlowCard id="publish" number="3" title="Publish" copy="Metadata, packaging, upload preparation and post-publish learning." className="bg-[#B79CFF]" />
          </div>
        </div>
      </section>

      <section id="connect" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Connection" title="Channel setup" icon={Gauge} />
        <div className="rounded-2xl border-[4px] border-black bg-[#CCFF00] p-5 shadow-[6px_6px_0_0_#000]">
          <div className="grid gap-3 md:grid-cols-3">
            {[
              { title: "Connect Google", copy: "Use the account that manages the channel." },
              { title: "Confirm your channel", copy: "Choose the channel ViewTube should read." },
              { title: "Run the datasets you need", copy: "Sync only the tables that answer your question." },
            ].map((step, index) => (
              <div key={step.title} className="rounded-xl border-[3px] border-black bg-white p-4">
                <span className="text-4xl font-black">{index + 1}</span>
                <h3 className="mt-5 text-lg font-black uppercase leading-none">{step.title}</h3>
                <p className="mt-2 text-sm font-bold leading-snug text-black/65">{step.copy}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm font-bold">Connection comes first. Data, tools and publishing depend on the channel you confirm here.</p>
        </div>
      </section>

      <section id="help" className="mt-10 scroll-mt-28">
        <SectionTitle eyebrow="Troubleshooting" title="Find the broken layer" icon={CircleHelp} />
        <div className="grid gap-3 md:grid-cols-4">
          {[
            { title: "Connection", copy: "Start with the account and channel." },
            { title: "Sync and data", copy: "Check the last update before trusting a number." },
            { title: "Tool output", copy: "Confirm the tool had the input it needed." },
            { title: "Editor and render", copy: "Preview before rendering." },
          ].map((step, index) => (
            <div key={step.title} className="rounded-2xl border-[3px] border-black bg-white p-4">
              <span className="text-xs font-black uppercase text-black/45">Check {index + 1}</span>
              <h3 className="mt-2 text-xl font-black uppercase leading-none">{step.title}</h3>
              <p className="mt-2 text-sm font-bold leading-snug text-black/65">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

const Stat = ({ value, label }: { value: string; label: string }) => (
  <div className="min-w-[74px] rounded-lg border-[3px] border-black bg-white px-2.5 py-2 shadow-[2px_2px_0_0_#000]">
    <div className="text-2xl font-black leading-none">{value}</div>
    <div className="mt-0.5 text-[8px] font-black uppercase tracking-wide">{label}</div>
  </div>
)

const SectionTitle = ({ eyebrow, title, icon: Icon }: { eyebrow: string; title: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }) => (
  <div className="mb-4 flex items-end justify-between gap-4">
    <div><p className="text-xs font-black uppercase tracking-[.18em] text-black/50">{eyebrow}</p><h2 className="mt-1 text-3xl font-black uppercase leading-none tracking-[-.035em] sm:text-4xl">{title}</h2></div>
    <Icon size={30} strokeWidth={3} />
  </div>
)

const FlowCard = ({ number, title, copy, className, id }: { number: string; title: string; copy: string; className: string; id?: string }) => (
  <article id={id} className={`scroll-mt-28 rounded-xl border-[3px] border-black p-5 ${className}`}>
    <span className="text-5xl font-black">{number}</span><h3 className="mt-8 text-2xl font-black uppercase">{title}</h3><p className="mt-2 text-sm font-bold">{copy}</p>
  </article>
)

export default UserGuide
