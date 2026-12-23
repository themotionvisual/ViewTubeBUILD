import React from "react"
import { BookOpen, Code2, ExternalLink, Layers3, Route, Wrench } from "lucide-react"
import { ToolboxScaffold } from "../components/Toolbox"
import { ToolboxUIReferenceLibrary } from "../components/ToolboxUIReferenceLibrary"
import { getDevelopmentPathEntries, type DevelopmentPathEntry } from "./developmentPathCatalog"
import UserGuideBuilderToolbox from "./development/UserGuideBuilderToolbox"
import { StudioControlsReconstructionLibrary } from "./development/StudioControlsReconstructionLibrary"
import { BrainDevelopmentToolbox } from "./development/BrainDevelopmentToolbox"
import { BrainProductToolbox } from "./development/BrainProductToolbox"
import { StudioInterModule } from "../studio-ui"

const PATH_GROUPS = [
  { id: "studio", label: "Studio & production", sections: ["studio", "editor", "vault", "resources"] },
  { id: "analytics", label: "Analytics & research", sections: ["analytics"] },
  { id: "reference", label: "Reference & component labs", sections: ["reference"] },
  { id: "account", label: "Account & onboarding", sections: ["account", "onboarding"] },
  { id: "system", label: "System, internal & unclassified", sections: ["system", "unclassified"] },
  { id: "api", label: "API rewrites & development proxies", sections: [] },
] as const

const PathRow: React.FC<{ entry: DevelopmentPathEntry }> = ({ entry }) => (
  <a href={entry.href} className="group flex min-w-0 items-center justify-between gap-3 border-2 border-black/80 bg-white px-3 py-2 text-black shadow-[2px_2px_0_0_#000] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0_0_#000]" title={entry.description || entry.title}>
    <span className="min-w-0"><span className="block truncate text-[11px] font-black uppercase">{entry.title}</span><code className="block break-all text-[10px] font-semibold opacity-70">{entry.path}</code></span>
    <span className="flex shrink-0 items-center gap-2 text-[9px] font-black uppercase opacity-60">{entry.kind === "api" ? "API / proxy" : entry.visibility}<ExternalLink size={13} aria-hidden="true" /></span>
  </a>
)

const DevelopmentPage: React.FC = () => {
  const entries = getDevelopmentPathEntries()
  const pageEntries = entries.filter((entry) => entry.kind === "page")
  const apiEntries = entries.filter((entry) => entry.kind === "api")
  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-2 pb-16 sm:px-4">
      <header className="border-[3px] border-black bg-[#CCFF00] p-5 shadow-[6px_6px_0_0_#000] sm:p-7">
        <div className="flex items-center gap-3"><Code2 size={34} strokeWidth={3} aria-hidden="true" /><div><h1 className="text-4xl font-[1000] uppercase leading-none tracking-[-0.06em] sm:text-6xl">Development</h1><p className="mt-2 text-[10px] font-black uppercase tracking-[0.2em]">Internal workbench · component libraries · route directory</p></div></div>
        <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-black uppercase"><span className="border-2 border-black bg-white px-3 py-2">{pageEntries.length} registered page paths</span><span className="border-2 border-black bg-white px-3 py-2">{apiEntries.length} API / proxy paths</span><span className="border-2 border-black bg-white px-3 py-2">4 development library modules</span></div>
      </header>
      <section aria-label="AI Brain product experience preview" className="w-full min-w-0">
        <BrainProductToolbox />
      </section>
      <StudioInterModule title="DEVELOPER REFERENCE & DIAGNOSTICS" description="Internal inspection of registries, traces, prompts, evidence and implementation contracts." sizeVariant="standard" collapsible defaultOpen={false} className="w-full min-w-0">
        <div className="p-2">
          <BrainDevelopmentToolbox />
        </div>
      </StudioInterModule>
      <section id="development-component-libraries" aria-labelledby="development-component-libraries"><div className="mb-3 flex items-center gap-2"><Layers3 size={22} strokeWidth={3} aria-hidden="true" /><h2 id="development-component-libraries" className="text-xl font-[1000] uppercase tracking-tight">Component libraries</h2></div><div className="space-y-5"><ToolboxUIReferenceLibrary collapsible={true} isOpenInitial={true} paletteIndex={8} /><StudioControlsReconstructionLibrary /></div></section>
      <section aria-labelledby="development-user-guide-builder">
        <div className="mb-3 flex items-center gap-2"><BookOpen size={22} strokeWidth={3} aria-hidden="true" /><h2 id="development-user-guide-builder" className="text-xl font-[1000] uppercase tracking-tight">User guide</h2></div>
        <UserGuideBuilderToolbox />
      </section>
      <section aria-labelledby="development-path-directory">
        <div className="mb-3 flex items-center gap-2"><Route size={22} strokeWidth={3} aria-hidden="true" /><h2 id="development-path-directory" className="text-xl font-[1000] uppercase tracking-tight">Site path directory</h2></div>
        <ToolboxScaffold title="All registered site paths" subtitle="Direct destinations, hidden pages, legacy aliases, dynamic route templates, API rewrites and development proxies." icon={<Wrench size={36} strokeWidth={3} />} paletteIndex={9} collapsible={true} isOpenInitial={true} persistenceId="development-all-registered-site-paths" helpText="Page paths are sourced from the canonical page registry. API entries are known rewrite/proxy patterns, not guarantees that every upstream handler is healthy.">
          <div className="space-y-5 bg-[#f3f4f6] p-3 sm:p-4">
            {PATH_GROUPS.map((group) => {
              const groupEntries = group.id === "api" ? apiEntries : pageEntries.filter((entry) => group.sections.includes(entry.section as never))
              if (!groupEntries.length) return null
              return <section key={group.id} className="space-y-2"><h3 className="border-b-[3px] border-black pb-2 text-xs font-black uppercase tracking-wider">{group.label} <span className="opacity-50">({groupEntries.length})</span></h3><div className="grid grid-cols-1 gap-2 lg:grid-cols-2">{groupEntries.map((entry) => <PathRow key={entry.kind + ":" + entry.path} entry={entry} />)}</div></section>
            })}
          </div>
        </ToolboxScaffold>
      </section>
    </div>
  )
}

export default DevelopmentPage
