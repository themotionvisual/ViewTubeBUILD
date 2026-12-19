import React from "react"
import { BookOpen, FileText } from "lucide-react"
import { ToolboxScaffold } from "../../components/Toolbox"
import { StudioCollapsingSplitModule, StudioInterModule, getStudioToolboxPaletteColors } from "../../studio-ui"
import {
  GUIDE_PAGE_MODULES,
  GUIDE_STATUS_LABEL,
  type GuideEntry,
  type GuidePageModule,
} from "../../content/user-guide-builder"
import { PAGE_OVERVIEWS } from "../../content/user-guide-builder/pageOverviews"
import { PRIMARY_NAV_ITEMS } from "../../components/navigation/navigationContract"
import { getDevelopmentPathEntries, type DevelopmentPathEntry } from "../developmentPathCatalog"

const labelClass = "text-[10px] font-black uppercase tracking-widest text-black/50"
const bodyClass = "text-[13px] font-bold leading-relaxed text-black"
const NOT_WRITTEN = "Not written yet."

interface GuidePageRow {
  key: string
  title: string
  route: string
  module?: GuidePageModule
  registry?: DevelopmentPathEntry
}

/** Each module takes the next pair in the 12-color spectrum: header color at the index, icon rail color four stops on. */
const pairStyle = (index: number): React.CSSProperties => {
  const colors = getStudioToolboxPaletteColors(index)
  return { "--pair-a": colors.header, "--pair-b": colors.icon } as React.CSSProperties
}

/** One module per user-facing page, in the order the application navigation lists them. */
const buildRows = (): GuidePageRow[] => {
  const pages = getDevelopmentPathEntries().filter((entry) => entry.kind === "page")
  return PRIMARY_NAV_ITEMS.map((item) => {
    const module = GUIDE_PAGE_MODULES.find((page) => page.route === item.path)
    const registry = pages.find((page) => page.path === item.path)
    return {
      key: module?.id ?? item.id,
      title: registry?.title ?? module?.title ?? item.label,
      route: item.path,
      module,
      registry,
    }
  })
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

const PageRow: React.FC<{ row: GuidePageRow; index: number }> = ({ row, index }) => {
  const entries = row.module?.entries ?? []
  const overview = row.module?.overview ?? PAGE_OVERVIEWS[row.route]
  const verified = entries.filter((entry) => entry.status === "verified").length
  const status = entries.length
    ? `${verified} of ${entries.length} tools verified`
    : overview
      ? "Overview drafted, not checked against the page"
      : "Not started"
  return (
    <StudioCollapsingSplitModule
      title={row.title}
      split="double"
      startIcon={<BookOpen aria-hidden="true" />}
      sizeVariant="standard"
      defaultOpen={false}
      style={pairStyle(index)}
    >
      <div className="space-y-4 p-2 sm:p-3">
        <p className={labelClass}>{row.route} · {status}</p>
        <Block title="What this page is">
          <p className={bodyClass}>{overview?.whatItIs ?? row.registry?.description ?? NOT_WRITTEN}</p>
        </Block>
        <Block title="How to use it"><p className={bodyClass}>{overview?.howToUse ?? NOT_WRITTEN}</p></Block>
        <Block title="What the page does as a whole"><p className={bodyClass}>{overview?.function ?? NOT_WRITTEN}</p></Block>
        {!entries.length ? <p className={labelClass}>No tool entries yet.</p> : null}
      </div>
      {entries.map((entry, entryIndex) => (
        <StudioInterModule
          key={entry.id}
          title={entry.title}
          startIcon={<FileText aria-hidden="true" />}
          sizeVariant="standard"
          defaultOpen={false}
          style={pairStyle(index + 1 + entryIndex)}
        >
          <EntryBody entry={entry} />
        </StudioInterModule>
      ))}
    </StudioCollapsingSplitModule>
  )
}

export const UserGuideBuilderToolbox: React.FC = () => {
  const rows = React.useMemo(buildRows, [])
  return (
    <ToolboxScaffold
      title="User Guide Builder"
      subtitle="Author the guide for each page in the navigation. Each page is a module, and each tool inside it is an intersection."
      icon={<BookOpen size={36} strokeWidth={3} />}
      paletteIndex={10}
      collapsible={true}
      isOpenInitial={false}
      persistenceId="development-user-guide-builder"
      helpText="One module per page in the navigation. Open a module to read its page overview and the tool intersections inside it. Colors follow the 12-color spectrum, one pair per module."
    >
      <div className="flex flex-col bg-white p-3 sm:p-4" style={{ gap: 4 }}>
        {rows.map((row, index) => <PageRow key={row.key} row={row} index={index} />)}
      </div>
    </ToolboxScaffold>
  )
}

export default UserGuideBuilderToolbox
