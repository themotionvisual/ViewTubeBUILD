import React from "react"
import { BookOpen, FileText } from "lucide-react"
import { SubToolbox, ToolboxScaffold } from "../../components/Toolbox"
import {
  GUIDE_PAGE_MODULES,
  GUIDE_STATUS_LABEL,
  type GuideEntry,
  type GuidePageModule,
} from "../../content/user-guide-builder"

const labelClass = "text-[10px] font-black uppercase tracking-widest text-black/50"
const bodyClass = "text-[13px] font-bold leading-relaxed text-black"

const Block: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-1">
    <h4 className={labelClass}>{title}</h4>
    {children}
  </div>
)

const EntryBody: React.FC<{ entry: GuideEntry }> = ({ entry }) => (
  <div className="space-y-4 bg-white p-3 sm:p-4">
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
      <div className="border-2 border-black bg-[#FFF3C4] p-3">
        <h4 className={labelClass}>Still to write</h4>
        <p className={bodyClass}>{entry.pending}</p>
      </div>
    ) : null}
    {entry.technical || entry.verifiedAgainst ? (
      <details className="border-2 border-black bg-[#f3f4f6] p-3">
        <summary className={`${labelClass} cursor-pointer`}>Technical</summary>
        {entry.technical ? <p className={`${bodyClass} mt-2`}>{entry.technical}</p> : null}
        {entry.verifiedAgainst ? <p className={`${bodyClass} mt-2`}>Verified against: {entry.verifiedAgainst}</p> : null}
      </details>
    ) : null}
  </div>
)

const PageModule: React.FC<{ page: GuidePageModule }> = ({ page }) => {
  const verified = page.entries.filter((entry) => entry.status === "verified").length
  return (
    <SubToolbox
      title={page.title}
      subtitle={`${page.route} \u00b7 ${verified} of ${page.entries.length} verified`}
      icon={<BookOpen />}
      collapsible
      isOpenInitial={false}
      heightMode="standard"
      persistenceId={`guide-builder-page-${page.id}`}
    >
      <div className="space-y-4 bg-white p-3 sm:p-4">
        <Block title="What this page is"><p className={bodyClass}>{page.overview.whatItIs}</p></Block>
        <Block title="How to use it"><p className={bodyClass}>{page.overview.howToUse}</p></Block>
        <Block title="What the page does as a whole"><p className={bodyClass}>{page.overview.function}</p></Block>
        <div className="space-y-2">
          {page.entries.map((entry) => (
            <SubToolbox
              key={entry.id}
              title={entry.title}
              subtitle={GUIDE_STATUS_LABEL[entry.status]}
              icon={<FileText />}
              collapsible
              isOpenInitial={false}
              unmountOnClose
              heightMode="compact"
              persistenceId={`guide-builder-${page.id}-${entry.id}`}
            >
              <EntryBody entry={entry} />
            </SubToolbox>
          ))}
        </div>
      </div>
    </SubToolbox>
  )
}

export const UserGuideBuilderToolbox: React.FC = () => (
  <ToolboxScaffold
    title="User Guide Builder"
    subtitle="Author the guide for each page, tool and widget. Each tool entry holds a brief and a full tutorial."
    icon={<BookOpen size={36} strokeWidth={3} />}
    paletteIndex={10}
    collapsible={true}
    isOpenInitial={false}
    persistenceId="development-user-guide-builder"
    helpText="Pages are listed as modules. Open a module to read its overview and each tool entry. Status shows how far each entry has been checked against the source."
  >
    <div className="space-y-3 bg-[#f3f4f6] p-3 sm:p-4">
      {GUIDE_PAGE_MODULES.map((page) => <PageModule key={page.id} page={page} />)}
    </div>
  </ToolboxScaffold>
)

export default UserGuideBuilderToolbox
