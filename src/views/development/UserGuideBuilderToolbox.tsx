import React from "react"
import { BookOpen, FileText } from "lucide-react"
import { ToolboxScaffold } from "../../components/Toolbox"
import { StudioCollapsingSplitModule, StudioInterModule } from "../../studio-ui"
import {
  GUIDE_PAGE_MODULES,
  GUIDE_STATUS_LABEL,
  type GuideEntry,
  type GuidePageModule,
} from "../../content/user-guide-builder"
import { PAGE_OVERVIEWS, PAGE_TOOL_LINKS } from "../../content/user-guide-builder/pageOverviews"
import { getDevelopmentPathEntries, type DevelopmentPathEntry } from "../developmentPathCatalog"

const labelClass = "text-[10px] font-black uppercase tracking-widest text-black/50"
const bodyClass = "text-[13px] font-bold leading-relaxed text-black"
const NOT_WRITTEN = "Not written yet."
const INTERNAL_SECTIONS = ["system", "unclassified"]

type PageKind = "alias" | "retired" | "internal" | null

interface GuidePageRow {
  key: string
  title: string
  route: string
  module?: GuidePageModule
  registry?: DevelopmentPathEntry
}

const ALL_ENTRIES: readonly GuideEntry[] = GUIDE_PAGE_MODULES.flatMap((page) => page.entries)

const classify = (registry?: DevelopmentPathEntry): PageKind => {
  if (!registry) return null
  if (/\((alias|redirect|tab redirect)\)/i.test(registry.title)) return "alias"
  if (registry.lifecycle === "legacy") return "retired"
  if (registry.lifecycle === "lab" || INTERNAL_SECTIONS.includes(registry.section)) return "internal"
  return null
}

const KIND_NOTE: Record<Exclude<PageKind, null>, string> = {
  alias: "This address opens another page. The guide for that page covers it.",
  retired: "This is a retired page kept for old links. No guide is planned.",
  internal: "This is an internal page. No creator-facing guide is planned.",
}

const buildRows = (): GuidePageRow[] => {
  const pages = getDevelopmentPathEntries().filter((entry) => entry.kind === "page")
  const seen = new Set<string>()
  const withContent: GuidePageRow[] = GUIDE_PAGE_MODULES.map((module) => {
    seen.add(module.route)
    const registry = pages.find((page) => page.path === module.route)
    return { key: module.id, title: registry?.title ?? module.title, route: module.route, module, registry }
  })
  const rest: GuidePageRow[] = []
  for (const page of pages) {
    if (seen.has(page.path)) continue
    seen.add(page.path)
    rest.push({ key: page.path, title: page.title, route: page.path, registry: page })
  }
  const drafted = rest.filter((row) => PAGE_OVERVIEWS[row.route])
  const others = rest.filter((row) => !PAGE_OVERVIEWS[row.route])
  return [...withContent, ...drafted, ...others]
}

const Block: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-1">
    <h4 className={labelClass}>{title}</h4>
    {children}
  </div>
)

const EntryBody: React.FC<{ entry: GuideEntry }> = ({ entry }) => (
  <div className="space-y-4 p-2 sm:p-3">
    <p className={labelClass}>{GUIDE_STATUS_LABEL[entry.status]}</p>
    <Block title="Brief">
      <p className={bodyClass}>{entry.brief}</p>
      <p className={bodyClass}><span className="font-black">Next: </span>{entry.next}</p>
    </Block>
    {entry.quick ? <Block title="Quick"><p className={bodyClass}>{entry.quick}</p></Block> : null}
    {entry.beforeYouStart ? <Block title="Before you start"><p className={bodyClass}>{entry.beforeYouStart}</p></Block> : null}
    {entry.steps?.length ? (
      <Block title="Steps">
        <ol className="list-decimal space-y-2 pl-5">
          {entry.steps.map((step, index) => (
            <li key={index} className={bodyClass}>
              {step.action}
              <span className="mt-0.5 block text-[12px] font-bold text-black/60">You should see: {step.result}</span>
            </li>
          ))}
        </ol>
      </Block>
    ) : null}
    {entry.sections?.map((section) => (
      <Block key={section.title} title={section.title}><p className={bodyClass}>{section.text}</p></Block>
    ))}
    {entry.mistakes?.length ? (
      <Block title="Common mistakes">
        <ul className="list-disc space-y-1 pl-5">{entry.mistakes.map((item) => <li key={item} className={bodyClass}>{item}</li>)}</ul>
      </Block>
    ) : null}
    {entry.example ? <Block title="Example input"><p className={bodyClass}>{entry.example}</p></Block> : null}
    {entry.related?.length ? <Block title="Related"><p className={bodyClass}>{entry.related.join(", ")}</p></Block> : null}
    {entry.pending ? (
      <Block title="Still to write"><p className={bodyClass}>{entry.pending}</p></Block>
    ) : null}
    {entry.technical || entry.verifiedAgainst ? (
      <Block title="Technical">
        {entry.technical ? <p className={bodyClass}>{entry.technical}</p> : null}
        {entry.verifiedAgainst ? <p className={bodyClass}>Verified against: {entry.verifiedAgainst}</p> : null}
      </Block>
    ) : null}
  </div>
)

const PageRow: React.FC<{ row: GuidePageRow }> = ({ row }) => {
  const linkedIds = PAGE_TOOL_LINKS[row.route] ?? []
  const entries = row.module?.entries ?? ALL_ENTRIES.filter((entry) => linkedIds.includes(entry.id))
  const overview = row.module?.overview ?? PAGE_OVERVIEWS[row.route]
  const kind = overview ? null : classify(row.registry)
  const verified = entries.filter((entry) => entry.status === "verified").length
  const status = entries.length
    ? `${verified} of ${entries.length} tools verified`
    : overview
      ? "Overview drafted, not checked against the page"
      : kind
        ? "No guide planned"
        : "Not started"
  return (
    <StudioCollapsingSplitModule
      title={row.title}
      split="double"
      startIcon={<BookOpen aria-hidden="true" />}
      sizeVariant="standard"
      defaultOpen={false}
    >
      <div className="space-y-4 p-2 sm:p-3">
        <p className={labelClass}>{row.route} \u00b7 {status}</p>
        {kind ? (
          <p className={bodyClass}>{row.registry?.description ? `${row.registry.description} ` : ""}{KIND_NOTE[kind]}</p>
        ) : (
          <>
            <Block title="What this page is">
              <p className={bodyClass}>{overview?.whatItIs ?? row.registry?.description ?? NOT_WRITTEN}</p>
            </Block>
            <Block title="How to use it"><p className={bodyClass}>{overview?.howToUse ?? NOT_WRITTEN}</p></Block>
            <Block title="What the page does as a whole"><p className={bodyClass}>{overview?.function ?? NOT_WRITTEN}</p></Block>
          </>
        )}
        {entries.map((entry) => (
          <StudioInterModule
            key={entry.id}
            title={entry.title}
            startIcon={<FileText aria-hidden="true" />}
            sizeVariant="compact"
            defaultOpen={false}
          >
            <EntryBody entry={entry} />
          </StudioInterModule>
        ))}
        {!entries.length && !kind ? <p className={labelClass}>No tool entries yet.</p> : null}
      </div>
    </StudioCollapsingSplitModule>
  )
}

export const UserGuideBuilderToolbox: React.FC = () => {
  const rows = React.useMemo(buildRows, [])
  return (
    <ToolboxScaffold
      title="User Guide Builder"
      subtitle="Author the guide for each page and tool. Each page is a module, and each tool inside it is an intersection."
      icon={<BookOpen size={36} strokeWidth={3} />}
      paletteIndex={10}
      collapsible={true}
      isOpenInitial={false}
      persistenceId="development-user-guide-builder"
      helpText="Every site page has a module. Open a module to read its page overview and the tool entries inside it. Alias, retired and internal pages are labeled instead of described."
    >
      <div className="space-y-3 bg-white p-3 sm:p-4">
        {rows.map((row) => <PageRow key={row.key} row={row} />)}
      </div>
    </ToolboxScaffold>
  )
}

export default UserGuideBuilderToolbox
