import React, { useEffect, useMemo, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { GuideArticlePanel } from "../components/guide/GuideArticlePanel"
import { GuideDatasetExplorer } from "../components/guide/GuideDatasetExplorer"
import { GuideMetricExplorer } from "../components/guide/GuideMetricExplorer"
import { GuideAnalyticsVisualExplorer } from "../components/guide/GuideAnalyticsVisualExplorer"
import { GuideVisualLanguage } from "../components/guide/GuideVisualLanguage"
import { GuideWidgetExplorer } from "../components/guide/GuideWidgetExplorer"
import { GuideTaskNavigator } from "../components/guide/GuideTaskNavigator"
import { getToolboxPaletteColors } from "../styles/toolboxPalette"
import "../styles/user-guide-workspace.css"
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Boxes,
  ChevronRight,
  CircleHelp,
  Compass,
  Database,
  FileText,
  Gauge,
  LayoutDashboard,
  Lightbulb,
  Rocket,
  Search,
  Sparkles,
  Upload,
  WandSparkles,
  Wrench,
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
import { StudioPanelModule } from "../studio-ui"
import { guideLifecycleLabel } from "./userGuideLifecycle"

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

const featureIconByDomain: Record<GuideDomain, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  start: LayoutDashboard,
  analytics: BarChart3,
  create: Lightbulb,
  editor: FileText,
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
    href: "#guide-connect",
    className: "bg-[#CCFF00]",
  },
  {
    title: "Understand Analytics",
    copy: "Choose a dataset and a time window, then compare signals that share a source.",
    icon: BarChart3,
    href: "#guide-analytics",
    className: "bg-[#40C6E9]",
  },
  {
    title: "Create something",
    copy: "Start with the outcome you want, then choose the tool that produces it.",
    icon: WandSparkles,
    href: "#guide-create",
    className: "bg-[#FF8AAF]",
  },
  {
    title: "Publish a video",
    copy: "Package the metadata, check the result, then publish or schedule with approval.",
    icon: Rocket,
    href: "#guide-publish",
    className: "bg-[#FFD84D]",
  },
]

type GuideSectionId = "start" | "tasks" | "pages" | "product" | "widgets" | "guides" | "data" | "workflows" | "help"

const sectionHash: Record<string, GuideSectionId> = {
  "#start": "start",
  "#tasks": "tasks",
  "#pages": "guides",
  "#product": "product",
  "#app-map": "product",
  "#widgets": "product",
  "#guides": "guides",
  "#deep-guides": "guides",
  "#data": "data",
  "#datasets": "data",
  "#metrics": "data",
  "#visuals": "data",
  "#workflows": "workflows",
  "#workflow": "workflows",
  "#create": "workflows",
  "#connect": "workflows",
  "#help": "help",
  "#troubleshooting": "help",
}

const sectionFromHash = (hash: string): GuideSectionId | null => {
  const clean = hash.split("?")[0]
  if (clean.startsWith("#guide-")) return "guides"
  return sectionHash[clean] ?? null
}

const UserGuide: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const activeSection = sectionFromHash(location.hash) ?? "start"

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
      return `${item.title} ${item.description} ${item.kind}`.toLowerCase().includes(needle)
    }).slice(0, 10)
  }, [query, searchItems])

  useEffect(() => {
    if (!location.hash) return
    const id = decodeURIComponent(location.hash.slice(1))
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [activeSection, location.hash])

  const selectSection = (id: GuideSectionId) => {
    navigate({ hash: `#${id}` }, { replace: true })
  }

  const sections: Array<{ id: GuideSectionId; label: string; icon: React.ReactNode; content: React.ReactNode }> = [
    {
      id: "start",
      label: "Start",
      icon: <Sparkles size={20} strokeWidth={3} />,
      content: (
        <GuideSection eyebrow="Start here" title="Four ways in" description="Pick the outcome you want. Each path opens the guide that gets you there.">
          <div className="grid gap-3 sm:grid-cols-2">
            {quickStarts.map(({ title, copy, icon: Icon, href, className }) => (
              <a key={title} href={href} className="group flex min-w-0 gap-3 rounded-lg border-[2px] border-black bg-white p-3 shadow-[3px_3px_0_0_#000]">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-[2px] border-black ${className}`}>
                  <Icon size={19} strokeWidth={3} />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-[13px] font-black uppercase leading-tight">{title}</strong>
                  <span className="mt-1 block text-[11px] font-bold leading-snug text-black/60">{copy}</span>
                </span>
                <ArrowRight size={16} strokeWidth={3} className="mt-1 shrink-0 transition-transform group-hover:translate-x-1" />
              </a>
            ))}
          </div>
          <div className="mt-4 grid gap-2 rounded-lg border-[2px] border-black bg-[#F7F7F5] p-3 sm:grid-cols-3">
            {[
              { title: "Search the guide", copy: "Use the search field above for a tool, metric, dataset or task." },
              { title: "Follow a task", copy: "Open Find a task when you know the job but not the page name." },
              { title: "Go deeper", copy: "Deep guides add quick, learn and technical detail for each page." },
            ].map((item) => (
              <div key={item.title} className="min-w-0">
                <strong className="block text-[11px] font-black uppercase">{item.title}</strong>
                <span className="mt-1 block text-[11px] font-bold leading-snug text-black/55">{item.copy}</span>
              </div>
            ))}
          </div>
        </GuideSection>
      ),
    },
    {
      id: "tasks",
      label: "Find a task",
      icon: <Compass size={20} strokeWidth={3} />,
      content: (
        <GuideSection eyebrow="Task navigator" title="What are you trying to do?" description="Start with the job in front of you, then follow the guide to the surface that does it.">
          <GuideTaskNavigator />
        </GuideSection>
      ),
    },
    {
      id: "guides",
      label: "Guides",
      icon: <FileText size={20} strokeWidth={3} />,
      content: (
        <GuideSection eyebrow="Guides" title="Every guide page" description="Open a page for its quick, learn and technical layers, or jump straight to the deep guide index below.">
          <div id="pages" className="grid scroll-mt-24 gap-2 sm:grid-cols-2">
            {GUIDE_PAGES.map((page) => (
              <a
                key={page.id}
                href={pageHref(page)}
                className="group flex min-w-0 items-start gap-3 rounded-lg border-[2px] border-black bg-white p-3 shadow-[2px_2px_0_0_#000]"
              >
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-[2px] border-black ${domainMeta[page.domain].className}`}>
                  {React.createElement(featureIconByDomain[page.domain], { size: 14, strokeWidth: 3 })}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <strong className="min-w-0 truncate text-[13px] font-black uppercase leading-tight">{page.title}</strong>
                    <span className="shrink-0 rounded border-2 border-black bg-white px-1 py-0.5 text-[8px] font-black uppercase">{domainMeta[page.domain].label}</span>
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[11px] font-bold leading-snug text-black/60">{page.summary}</span>
                </span>
                <ChevronRight size={16} strokeWidth={3} className="mt-0.5 shrink-0" />
              </a>
            ))}
          </div>

          <div id="deep-guides" className="mt-5 scroll-mt-24 border-t-[2px] border-black pt-4">
            <h3 className="text-base font-black uppercase leading-none">Choose how deep to go</h3>
            <p className="mt-1 text-[11px] font-bold leading-snug text-black/55">Quick gives the answer, Learn explains the workflow and Technical covers the underlying model.</p>
            <div className="mt-3 grid gap-3">
              {GUIDE_ARTICLES.map((article) => <GuideArticlePanel key={article.pageId} article={article} />)}
            </div>
          </div>
        </GuideSection>
      ),
    },
    {
      id: "product",
      label: "Product",
      icon: <Boxes size={20} strokeWidth={3} />,
      content: (
        <GuideSection eyebrow="Product map" title="What is actually in ViewTube?" description="Every live surface, what it does and where to find it.">
          <div id="app-map" className="grid scroll-mt-24 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {GUIDE_FEATURES.map((feature, index) => {
              const Icon = featureIconByDomain[feature.domain]
              const palette = getToolboxPaletteColors(index)
              return (
                <Link
                  key={feature.id}
                  to={feature.routes[0] || "/user-guide"}
                  className="group flex min-w-0 items-center gap-3 rounded-lg border-[2px] border-black bg-white p-2.5 shadow-[2px_2px_0_0_#000]"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-[2px] border-black"
                    style={{ backgroundColor: palette.icon }}
                  >
                    <Icon size={16} strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-2">
                      <strong className="min-w-0 truncate text-[13px] font-black uppercase leading-tight">{feature.title}</strong>
                      <span className={`shrink-0 rounded-full border-2 border-black px-1.5 text-[8px] font-black uppercase leading-4 ${lifecycleClass[feature.lifecycle]}`}>
                        {guideLifecycleLabel[feature.lifecycle]}
                      </span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[11px] font-bold leading-snug text-black/55">{feature.summary}</span>
                  </span>
                  <ChevronRight size={15} strokeWidth={3} className="shrink-0" />
                </Link>
              )
            })}
          </div>

          <div id="widgets" className="mt-5 scroll-mt-24 border-t-[2px] border-black pt-4">
            <h3 className="text-base font-black uppercase leading-none">Dashboard module encyclopedia</h3>
            <p className="mt-1 text-[11px] font-bold leading-snug text-black/55">What each widget shows, how to read it and which controls change it.</p>
            <div className="mt-3"><GuideWidgetExplorer /></div>
          </div>
        </GuideSection>
      ),
    },
    {
      id: "data",
      label: "Data reference",
      icon: <Database size={20} strokeWidth={3} />,
      content: (
        <GuideSection eyebrow="Data reference" title="Trace every number" description="Datasets, visuals and metrics use the same definitions as Analytics.">
          <div id="datasets" className="scroll-mt-24">
            <h3 className="mb-2 text-sm font-black uppercase">Dataset encyclopedia</h3>
            <GuideDatasetExplorer />
          </div>
          <div id="visuals" className="mt-5 scroll-mt-24 border-t-[2px] border-black pt-4">
            <h3 className="mb-2 text-sm font-black uppercase">Visual language</h3>
            <GuideVisualLanguage />
            <div className="mt-3"><GuideAnalyticsVisualExplorer /></div>
          </div>
          <div id="metrics" className="mt-5 scroll-mt-24 border-t-[2px] border-black pt-4">
            <h3 className="mb-2 text-sm font-black uppercase">Metric dictionary</h3>
            <GuideMetricExplorer />
          </div>
        </GuideSection>
      ),
    },
    {
      id: "workflows",
      label: "Workflows",
      icon: <Upload size={20} strokeWidth={3} />,
      content: (
        <GuideSection eyebrow="Workflows" title="Create, edit, publish" description="The production path from an idea to a published video.">
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { id: "create", number: "1", title: "Create", copy: "Ideas, audience signals, projects, hooks, thumbnails and storyboards.", className: "bg-[#FF8AAF]" },
              { id: "editor", number: "2", title: "Edit", copy: "Timeline composition, clips, transitions, preview, captions and rendering.", className: "bg-[#FFD84D]" },
              { id: "publish", number: "3", title: "Publish", copy: "Metadata, packaging, upload preparation and post-publish learning.", className: "bg-[#B79CFF]" },
            ].map((step) => (
              <div key={step.id} id={step.id} className="scroll-mt-24 rounded-lg border-[2px] border-black bg-white p-3">
                <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md border-[2px] border-black text-sm font-black ${step.className}`}>{step.number}</span>
                <h3 className="mt-2 text-base font-black uppercase leading-none">{step.title}</h3>
                <p className="mt-1 text-[11px] font-bold leading-snug text-black/60">{step.copy}</p>
              </div>
            ))}
          </div>

          <div id="connect" className="mt-5 scroll-mt-24 border-t-[2px] border-black pt-4">
            <h3 className="text-base font-black uppercase leading-none">Channel setup</h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {[
                { title: "Connect Google", copy: "Use the account that manages the channel." },
                { title: "Confirm your channel", copy: "Choose the channel ViewTube should read." },
                { title: "Run the datasets you need", copy: "Sync only the tables that answer your question." },
              ].map((step, index) => (
                <div key={step.title} className="rounded-lg border-[2px] border-black bg-[#F7F7F5] p-3">
                  <span className="text-xs font-black text-black/40">Step {index + 1}</span>
                  <strong className="mt-1 block text-[12px] font-black uppercase leading-tight">{step.title}</strong>
                  <span className="mt-1 block text-[11px] font-bold leading-snug text-black/60">{step.copy}</span>
                </div>
              ))}
            </div>
          </div>
        </GuideSection>
      ),
    },
    {
      id: "help",
      label: "Troubleshooting",
      icon: <Wrench size={20} strokeWidth={3} />,
      content: (
        <GuideSection eyebrow="Troubleshooting" title="Find the broken layer" description="Work from connection to data to tool to output before changing settings.">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { title: "Connection", copy: "Start with the account and channel." },
              { title: "Sync and data", copy: "Check the last update before trusting a number." },
              { title: "Tool output", copy: "Confirm the tool had the input it needed." },
              { title: "Editor and render", copy: "Preview before rendering." },
            ].map((step, index) => (
              <div key={step.title} className="rounded-lg border-[2px] border-black bg-white p-3">
                <span className="text-[10px] font-black uppercase text-black/40">Check {index + 1}</span>
                <strong className="mt-1 block text-[13px] font-black uppercase leading-tight">{step.title}</strong>
                <span className="mt-1 block text-[11px] font-bold leading-snug text-black/60">{step.copy}</span>
              </div>
            ))}
          </div>
        </GuideSection>
      ),
    },
  ]

  const activeIndex = Math.max(0, sections.findIndex((section) => section.id === activeSection))
  const panelItems = sections.map((section) => ({
    icon: section.icon,
    label: section.label,
    content: section.content,
  }))

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1400px] overflow-x-hidden px-3 pb-24 pt-3 sm:px-5 lg:px-8">
      <header className="min-w-0 overflow-hidden rounded-xl border-[3px] border-black bg-white shadow-[4px_4px_0_0_#000]">
        <div className="grid min-w-0 gap-3 p-3 lg:grid-cols-[1fr_auto] lg:items-center lg:p-4">
          <div className="min-w-0">
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-md border-[2px] border-black bg-[#CCFF00] px-2 py-0.5 text-[9px] font-black uppercase tracking-[.14em]">
              <BookOpen size={12} strokeWidth={3} /> User guide
            </div>
            <h1 className="text-xl font-black uppercase leading-[.95] tracking-[-.04em] sm:text-2xl lg:text-3xl">
              Learn ViewTube by doing.
            </h1>
            <p className="mt-1 max-w-3xl text-[11px] font-bold leading-snug text-black/60 sm:text-xs">
              {GUIDE_PAGES[0]?.summary ?? "Find the guide for the task in front of you."}
            </p>
          </div>
          <div className="flex min-w-0 flex-wrap gap-1.5">
            <Stat value={String(GUIDE_FEATURES.filter((feature) => feature.lifecycle !== "legacy").length)} label="Features" />
            <Stat value={String(GUIDE_PAGES.length)} label="Pages" />
            <Stat value={String(GUIDE_WIDGETS.length)} label="Widgets" />
            <Stat value={String(GUIDE_METRICS.length)} label="Metrics" />
          </div>
        </div>
        <div className="border-t-[3px] border-black bg-[#F7F7F5] p-2.5">
          <label className="flex min-w-0 items-center gap-2 rounded-lg border-[2px] border-black bg-white px-2.5 focus-within:ring-2 focus-within:ring-[#CCFF00]">
            <Search size={17} strokeWidth={3} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search guides, tools, metrics or widgets"
              className="w-0 min-w-0 flex-1 bg-transparent py-2 text-xs font-black outline-none placeholder:text-black/35"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="shrink-0 rounded border-2 border-black bg-[#E5E7EB] px-1.5 py-0.5 text-[9px] font-black uppercase"
              >
                Clear
              </button>
            ) : null}
          </label>
          {query && (
            <div className="mt-2 grid gap-1.5">
              {results.length ? results.map((item) => (
                <a key={item.id} href={item.href || "#"} className="flex min-w-0 items-center gap-2 rounded-lg border-[2px] border-black bg-white p-2 hover:bg-[#CCFF00]">
                  <span className="shrink-0 rounded border-2 border-black bg-[#E5E7EB] px-1.5 py-0.5 text-[8px] font-black uppercase">{item.kind}</span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-[12px] font-black">{item.title}</strong>
                    <small className="block truncate text-[10px] font-bold text-black/55">{item.description}</small>
                  </span>
                  <ChevronRight size={15} strokeWidth={3} />
                </a>
              )) : <p className="p-2 text-xs font-black">No matches. Try a tool name, a metric, or a task like "connect channel".</p>}
            </div>
          )}
        </div>
      </header>

      <div className="mt-3 min-w-0">
        <StudioPanelModule
          items={panelItems}
          activeIndex={activeIndex}
          onActiveIndexChange={(index) => {
            const next = sections[index]
            if (next) selectSection(next.id)
          }}
          aria-label="Guide areas"
          className="vt-guide-workspace"
        />
      </div>
    </main>
  )
}

const Stat = ({ value, label }: { value: string; label: string }) => (
  <div className="min-w-[58px] rounded-md border-[2px] border-black bg-[#F7F7F5] px-2 py-1">
    <div className="text-base font-black leading-none">{value}</div>
    <div className="mt-0.5 text-[8px] font-black uppercase tracking-wide text-black/55">{label}</div>
  </div>
)

const GuideSection = ({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: React.ReactNode }) => (
  <section
    className="min-w-0"
    style={{
      textTransform: "none",
      fontSize: 13,
      fontWeight: 400,
      lineHeight: 1.45,
      letterSpacing: 0,
      WebkitTextStroke: "0 transparent",
      color: "#000",
      whiteSpace: "normal",
    }}
  >
    <div className="mb-3 border-b-[2px] border-black pb-2">
      <p className="text-[9px] font-black uppercase tracking-[.16em] text-black/40">{eyebrow}</p>
      <h2 className="mt-0.5 text-lg font-black uppercase leading-none tracking-[-.02em] sm:text-xl">{title}</h2>
      <p className="mt-1 max-w-2xl text-[11px] font-bold leading-snug text-black/55">{description}</p>
    </div>
    {children}
  </section>
)

export default UserGuide
