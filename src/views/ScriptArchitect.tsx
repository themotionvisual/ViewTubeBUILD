import React, { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useBrain } from "../context/useBrain"
import { resolveScriptArchitectProject } from "../features/script-architect/scriptProjectHandoff"
import { writeScriptProjectState } from "../features/script-architect/scriptProjectStore"
import { projectPackagingPath } from "../features/projects/projectPackaging"
import {
 AlertTriangle,
 ArrowDown,
 ArrowUp,
 Clapperboard,
 Clock,
 FileText,
 Layers,
 Link2,
 NotebookPen,
 Plus,
 Save,
 ShieldCheck,
 Smartphone,
 Sparkles,
 Trash2,
} from "lucide-react"
import {
 SubToolbox,
 SubToolboxDropdownControl,
 SubToolboxGridActionButton,
 ToolboxScaffold,
} from "../components/Toolbox"
import { PostActionReflection } from "../components/PostActionReflection"
import { SubToolboxButton, SubToolboxInput, SubToolboxTextArea, SubToolboxScriptBar } from "../components/subtoolbox/SubToolboxPrimitives"
import { formatClock } from "../services/scriptBudget"
import {
 FRAGMENT_MODES,
 GOAL_OPTIONS,
 PACING_OPTIONS,
 TONE_OPTIONS,
 useScriptArchitect,
} from "../features/script-architect/useScriptArchitect"
import { getToolboxPaletteColors } from "../styles/toolboxPalette"
import type { FragmentMode, Project } from "../types"
import { StudioSplitLeftButton } from "../studio-ui"
import {
 parseOpportunityWorkflowSearch,
} from "../services/studioHub/studioHubWorkflowComposition"

interface ScriptArchitectProps {
 embedded?: boolean
 collapsible?: boolean
 isOpenInitial?: boolean
 paletteIndex?: number
 sourceProject?: Project
 draftScope?: string
}

const FRAGMENT_TONE: Record<FragmentMode, string> = {
 lock: "bg-[#FF77D6]",
 improve: "bg-[#73DEFF]",
 inspire: "bg-[#CCFF00]",
}

const fieldLabel = "text-[10px] font-black uppercase tracking-widest text-black/50"

const ScriptArchitect: React.FC<ScriptArchitectProps> = ({
 embedded = false,
 collapsible = false,
 isOpenInitial = true,
 paletteIndex,
 sourceProject,
 draftScope,
}) => {
 const architect = useScriptArchitect(sourceProject, draftScope)
 const { updateProject, setActiveProject } = useBrain()
 const navigate = useNavigate()
 const [searchParams] = useSearchParams()
 const incomingOpportunity = parseOpportunityWorkflowSearch(searchParams.toString())
 const importInputRef = useRef<HTMLInputElement>(null)
 const seededOpportunityKey = useRef<string | null>(null)
 const [importError, setImportError] = useState<string | null>(null)
 const [isOpen, setIsOpen] = useState(isOpenInitial)
 const { project, budget, result } = architect

 useEffect(() => {
  if (!incomingOpportunity?.title) return
  const seedKey = `${incomingOpportunity.videoId}:${incomingOpportunity.title}`
  if (seededOpportunityKey.current === seedKey) return
  seededOpportunityKey.current = seedKey
  if (!project.topic.trim()) architect.setField("topic", incomingOpportunity.title)
 }, [architect, incomingOpportunity, project.topic])
 const scriptText = result?.fullScript ?? ""
 const attached = Boolean(scriptText.trim()) && sourceProject?.script === scriptText

 const attachScript = () => {
  if (!sourceProject || !scriptText.trim() || attached) return
  if (
   sourceProject.script?.trim() &&
   !window.confirm(`Replace the script attached to ${sourceProject.videoTitle || sourceProject.name}?`)
  ) return
  updateProject(sourceProject.id, { script: scriptText, updatedAt: Date.now() })
 }

 const segmentColor = (index: number) => getToolboxPaletteColors(index + 1).header

 return (
  <ToolboxScaffold
   title="SCRIPT ARCHITECT"
   subtitle="Give it a spark or give it everything — assembles a timed script, visuals + priming shorts"
   icon={<NotebookPen size={40} strokeWidth={3} className="text-black" />}
   paletteIndex={paletteIndex}
   collapsible={collapsible}
   isOpen={isOpen}
   onToggle={() => setIsOpen(!isOpen)}
   embedded={embedded}
   helpText="Fill in as much or as little as you want — every field is optional. Paste your own script pieces and mark them Lock (used word-for-word), Improve (rewritten), or Inspire (direction only), then hit Assemble Script."
   shellClassName="animate-fade-in"
   contentClassName={embedded ? "p-0" : "p-8"}>
   {sourceProject && (
    <section aria-label="Linked video project" className="mb-6 flex flex-wrap items-center gap-3">
     <div className="min-w-0 flex-1 basis-48 break-words">
      <p className={fieldLabel}>Linked video project</p>
      <strong>{sourceProject.videoTitle || sourceProject.name}</strong>
      <p role="status" className="text-sm">
       {attached
        ? "Script attached to the project."
        : "Edits stay in this tool's draft until you attach the script to the project."}
      </p>
     </div>
     <SubToolboxButton
      size="compact"
      disabled={!scriptText.trim() || attached || architect.loading}
      onClick={attachScript}>
      Save script to project
     </SubToolboxButton>
     <SubToolboxButton
      size="compact"
      tone="neutral"
      onClick={() => {
       writeScriptProjectState(project, result, draftScope)
       setActiveProject(sourceProject.id)
       navigate("/projects#project-builder")
      }}>
      Back to project
     </SubToolboxButton>
     <SubToolboxButton size="compact" tone="neutral" onClick={() => {
      writeScriptProjectState(project, result, draftScope)
      navigate(projectPackagingPath(sourceProject.id))
     }}>Compare titles and thumbnails</SubToolboxButton>
    </section>
   )}
   <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start w-full">
    {/* ---------------- INPUTS ---------------- */}
    <div className="flex flex-col gap-6 min-w-0">
     <SubToolbox
      title={`Script Vault · ${architect.drafts.length}`}
      subtitle={
       architect.restoredFromDraft
        ? "Your last draft was restored — everything autosaves as you type"
        : "Everything autosaves as you type"
      }
      icon={<Save />}
      collapsible
      isOpenInitial={false}>
      <div className="space-y-3">
       <div className="flex gap-2">
        <div className="flex-1 min-w-0">
         <SubToolboxInput
          aria-label="Draft name"
          value={architect.draftName}
          onChange={(event) => architect.setDraftName(event.target.value)}
          placeholder="NAME THIS SCRIPT…"
         />
        </div>
        <SubToolboxButton level="l1"
         type="button"
         onClick={architect.saveDraft}
         className="shrink-0 px-4 min-h-12 border-[3px] border-black rounded-xl bg-[#FFE357] font-black uppercase text-[10px] shadow-[3px_3px_0_0_black] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none">
         Save
        </SubToolboxButton>
        <SubToolboxButton level="l1"
         type="button"
         onClick={architect.startNewDraft}
         title="Clear the workspace — saved drafts are untouched"
         className="shrink-0 px-4 min-h-12 border-[3px] border-black rounded-xl bg-white font-black uppercase text-[10px] shadow-[3px_3px_0_0_black] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none">
         New
        </SubToolboxButton>
       </div>
       {architect.drafts.map((draft) => (
        <div key={draft.id} className="grid grid-cols-[1fr_auto] gap-2 border-[2px] border-black rounded-lg p-2">
         <SubToolboxButton level="l1"
          type="button"
          className="text-left min-w-0"
          onClick={() => architect.loadDraft(draft.id)}>
          <span className="block text-[9px] font-black uppercase opacity-50">
           {draft.project.targetMinutes} min · {draft.project.chapters.length} chapters
           {draft.result ? " · assembled" : ""}
          </span>
          <span className="block truncate text-xs font-black uppercase">
           {draft.name || draft.project.topic || "Untitled script"}
          </span>
         </SubToolboxButton>
         <SubToolboxButton level="l1"
          type="button"
          aria-label={`Delete draft ${draft.name}`}
          onClick={() => architect.deleteDraft(draft.id)}
          className="size-10 border-[2px] border-black rounded-lg grid place-items-center bg-[#FF77D6]">
          <Trash2 size={15} strokeWidth={3} />
         </SubToolboxButton>
        </div>
       ))}
       {!architect.drafts.length && (
        <p className="p-3 text-center text-[10px] font-black uppercase opacity-50">
         No saved drafts yet.
        </p>
       )}
      </div>
     </SubToolbox>

     <SubToolbox
      title="The Brief"
      subtitle="Everything optional — the engine fills the gaps"
      icon={<Sparkles />}
      collapsible
      isOpenInitial>
      <div className="space-y-4">
       {incomingOpportunity ? (
        <p className="text-[10px] font-black uppercase tracking-wide opacity-60">
         Incoming {(incomingOpportunity.kind || "performance_candidate").replaceAll("_", " ")} · {incomingOpportunity.title}. Story Engine owns narrative structure; the Radar candidate is context, not a finished script.
        </p>
       ) : null}
       <div>
        <label htmlFor="sa-topic" className={fieldLabel}>
         Topic
        </label>
        <SubToolboxInput
         id="sa-topic"
         name="scriptTopic"
         value={project.topic}
         onChange={(event) => architect.setField("topic", event.target.value)}
         placeholder="WHAT THE VIDEO IS ABOUT…"
         className="mt-2"
        />
       </div>
       <div>
        <label htmlFor="sa-angle" className={fieldLabel}>
         Angle
        </label>
        <SubToolboxInput
         id="sa-angle"
         name="scriptAngle"
         value={project.angle || ""}
         onChange={(event) => architect.setField("angle", event.target.value)}
         placeholder="THE SPECIFIC TAKE — CONTRARIAN, BEGINNER, DEEP-DIVE…"
         className="mt-2"
        />
       </div>
       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="min-w-0">
         <label htmlFor="sa-niche" className={fieldLabel}>
          Channel niche
         </label>
         <SubToolboxInput
          id="sa-niche"
          name="scriptNiche"
          value={project.niche || ""}
          onChange={(event) => architect.setField("niche", event.target.value)}
          placeholder="YOUR LANE…"
          className="mt-2"
         />
        </div>
        <div className="min-w-0">
         <label htmlFor="sa-audience" className={fieldLabel}>
          Ideal audience
         </label>
         <SubToolboxInput
          id="sa-audience"
          name="scriptAudience"
          value={project.audience || ""}
          onChange={(event) => architect.setField("audience", event.target.value)}
          placeholder="WHO THIS IS FOR…"
          className="mt-2"
         />
        </div>
       </div>
       <SubToolboxDropdownControl
        label="Tone / voice"
        value={project.tone || TONE_OPTIONS[0]}
        options={TONE_OPTIONS}
        onChange={(value) => architect.setField("tone", value)}
        tone="pink"
       />
       <SubToolboxDropdownControl
        label="Goal / CTA"
        value={project.goal || GOAL_OPTIONS[0]}
        options={GOAL_OPTIONS}
        onChange={(value) => architect.setField("goal", value)}
        tone="cyan"
       />
      </div>
     </SubToolbox>

     <SubToolbox
      title="Format & Pacing"
      subtitle="Duration drives the word budget"
      icon={<Clock />}
      collapsible
      isOpenInitial>
      <div className="space-y-4">
       <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className={fieldLabel}>Target length</span>
        <div className="flex items-center gap-2">
         <SubToolboxButton level="l1"
          type="button"
          aria-label="Decrease target length"
          onClick={() => architect.setField("targetMinutes", Math.max(1, project.targetMinutes - 1))}
          className="size-10 border-[3px] border-black rounded-xl bg-white font-black grid place-items-center shadow-[2px_2px_0_0_black] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
          −
         </SubToolboxButton>
         <span className="min-w-[96px] text-center border-[3px] border-black rounded-full bg-white px-4 py-2 font-black text-sm">
          {project.targetMinutes} MIN
         </span>
         <SubToolboxButton level="l1"
          type="button"
          aria-label="Increase target length"
          onClick={() => architect.setField("targetMinutes", Math.min(90, project.targetMinutes + 1))}
          className="size-10 border-[3px] border-black rounded-xl bg-white font-black grid place-items-center shadow-[2px_2px_0_0_black] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
          +
         </SubToolboxButton>
        </div>
       </div>

       <div>
        <span className={fieldLabel}>Pacing</span>
        <div className="grid grid-cols-3 gap-2 mt-2" aria-label="Pacing">
         {PACING_OPTIONS.map((option) => (
          <SubToolboxButton level="l1"
           key={option.id}
           type="button"
           aria-pressed={project.pacing === option.id}
           onClick={() => architect.setField("pacing", option.id)}
           className={`min-h-11 border-[3px] border-black rounded-xl font-black uppercase text-[10px] shadow-[3px_3px_0_0_black] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-[transform,box-shadow,background-color] ${
            project.pacing === option.id ? "bg-[#FFE357]" : "bg-white"
           }`}>
           {option.label}
          </SubToolboxButton>
         ))}
        </div>
       </div>

       <div className="grid grid-cols-2 gap-2">
        {(
         [
          ["includeHook", "Hook"],
          ["includeOutro", "Outro / CTA"],
         ] as const
        ).map(([key, label]) => (
         <SubToolboxButton level="l1"
          key={key}
          type="button"
          aria-pressed={project[key]}
          onClick={() => architect.setField(key, !project[key])}
          className={`min-h-11 border-[3px] border-black rounded-xl font-black uppercase text-[10px] shadow-[3px_3px_0_0_black] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${
           project[key] ? "bg-[#CCFF00]" : "bg-white"
          }`}>
          {project[key] ? `✓ ${label}` : label}
         </SubToolboxButton>
        ))}
       </div>

       <div className="border-[3px] border-black rounded-xl bg-[#FFF9E8] p-4 grid grid-cols-3 gap-2 text-center">
        <div>
         <div className="text-[9px] font-black uppercase tracking-widest text-black/40">Words</div>
         <div className="text-xl font-[1000]">{budget.wordBudget}</div>
        </div>
        <div>
         <div className="text-[9px] font-black uppercase tracking-widest text-black/40">WPM</div>
         <div className="text-xl font-[1000]">{budget.wpm}</div>
        </div>
        <div>
         <div className="text-[9px] font-black uppercase tracking-widest text-black/40">Sections</div>
         <div className="text-xl font-[1000]">{budget.sections.length}</div>
        </div>
       </div>
      </div>
     </SubToolbox>

     <SubToolbox
      title={`Chapter Builder · ${project.chapters.length}`}
      subtitle="Structure — name, cover, and runtime weight"
      icon={<Layers />}
      collapsible
      isOpenInitial>
      <div className="space-y-3">
       {project.chapters.map((chapter, index) => (
        <div key={chapter.id} className="border-[3px] border-black rounded-xl p-3 bg-white space-y-2">
         <div className="flex items-center gap-2">
          <span className="size-8 shrink-0 grid place-items-center border-[2px] border-black rounded-lg bg-[#B14BFF] text-white font-black text-[10px]">
           {String(index + 1).padStart(2, "0")}
          </span>
          <div className="flex-1 min-w-0">
           <SubToolboxInput
            aria-label={`Chapter ${index + 1} name`}
            value={chapter.name}
            onChange={(event) => architect.updateChapter(chapter.id, { name: event.target.value })}
            placeholder={`CHAPTER ${index + 1} NAME…`}
           />
          </div>
          <SubToolboxButton level="l1"
           type="button"
           aria-label={`Move chapter ${index + 1} up`}
           disabled={index === 0}
           onClick={() => architect.moveChapter(chapter.id, -1)}
           className="size-9 border-[2px] border-black rounded-lg bg-white grid place-items-center disabled:opacity-30">
           <ArrowUp size={14} strokeWidth={3} />
          </SubToolboxButton>
          <SubToolboxButton level="l1"
           type="button"
           aria-label={`Move chapter ${index + 1} down`}
           disabled={index === project.chapters.length - 1}
           onClick={() => architect.moveChapter(chapter.id, 1)}
           className="size-9 border-[2px] border-black rounded-lg bg-white grid place-items-center disabled:opacity-30">
           <ArrowDown size={14} strokeWidth={3} />
          </SubToolboxButton>
          <SubToolboxButton level="l1"
           type="button"
           aria-label={`Remove chapter ${index + 1}`}
           onClick={() => architect.removeChapter(chapter.id)}
           className="size-9 border-[2px] border-black rounded-lg bg-[#FF77D6] grid place-items-center">
           <Trash2 size={14} strokeWidth={3} />
          </SubToolboxButton>
         </div>
         <div className="grid grid-cols-[1fr_88px] gap-2">
          <div className="min-w-0">
           <SubToolboxInput
            aria-label={`Chapter ${index + 1} description`}
            value={chapter.description}
            onChange={(event) =>
             architect.updateChapter(chapter.id, { description: event.target.value })
            }
            placeholder="WHAT THIS CHAPTER COVERS…"
           />
          </div>
          <div className="min-w-0">
           <SubToolboxInput
            aria-label={`Chapter ${index + 1} runtime weight`}
            title="Runtime weight — how much of the body this chapter deserves"
            type="number"
            min={0.5}
            step={0.5}
            value={chapter.weight ?? 1}
            onChange={(event) =>
             architect.updateChapter(chapter.id, { weight: Number(event.target.value) || 1 })
            }
            className="text-center"
           />
          </div>
         </div>
         <div className="text-[9px] font-black uppercase tracking-widest text-black/40">
          {budget.sections.find((section) => section.id === chapter.id)?.words ?? 0} words ·{" "}
          {formatClock(budget.sections.find((section) => section.id === chapter.id)?.minutes ?? 0)}
         </div>
        </div>
       ))}
       {!project.chapters.length && (
        <p className="p-4 text-center text-[10px] font-black uppercase opacity-50">
         No chapters — the engine will infer a structure.
        </p>
       )}
       <SubToolboxButton level="l1"
        type="button"
        onClick={architect.addChapter}
        className="w-full min-h-12 border-[3px] border-black rounded-xl bg-[#D08BFF] font-black uppercase text-xs flex items-center justify-center gap-2 shadow-[3px_3px_0_0_black] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none">
        <Plus size={16} strokeWidth={3} /> Add chapter
       </SubToolboxButton>
      </div>
     </SubToolbox>

     <SubToolbox
      title={`References · ${project.globalReferences.length}`}
      subtitle="Grounding — claims track your research, not the model's guesses"
      icon={<Link2 />}
      collapsible
      isOpenInitial={false}>
      <div className="space-y-3">
       {project.globalReferences.map((reference, index) => (
        <div key={reference.id} className="border-[3px] border-black rounded-xl p-3 bg-white space-y-2">
         <div className="flex gap-2">
          <div className="flex-1 min-w-0">
           <SubToolboxInput
            aria-label={`Reference ${index + 1} link`}
            type="url"
            value={reference.url || ""}
            onChange={(event) => architect.updateReference(reference.id, { url: event.target.value })}
            placeholder="HTTPS://…"
           />
          </div>
          <SubToolboxButton level="l1"
           type="button"
           aria-label={`Remove reference ${index + 1}`}
           onClick={() => architect.removeReference(reference.id)}
           className="size-11 shrink-0 border-[2px] border-black rounded-lg bg-[#FF77D6] grid place-items-center">
           <Trash2 size={14} strokeWidth={3} />
          </SubToolboxButton>
         </div>
         <SubToolboxTextArea
          aria-label={`Reference ${index + 1} note`}
          value={reference.note || ""}
          onChange={(event) => architect.updateReference(reference.id, { note: event.target.value })}
          placeholder="PASTED NOTES, QUOTES, OR FACTS FROM THIS SOURCE…"
          height="compact"
         />
        </div>
       ))}
       {!project.globalReferences.length && (
        <p className="p-4 text-center text-[10px] font-black uppercase opacity-50">
         No references — specific stats and quotes will be avoided.
        </p>
       )}
       <SubToolboxButton level="l1"
        type="button"
        onClick={architect.addReference}
        className="w-full min-h-12 border-[3px] border-black rounded-xl bg-[#8CFF8F] font-black uppercase text-xs flex items-center justify-center gap-2 shadow-[3px_3px_0_0_black] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none">
        <Plus size={16} strokeWidth={3} /> Add reference
       </SubToolboxButton>
      </div>
     </SubToolbox>

     <SubToolbox
      title={`Your Script Pieces · ${project.globalFragments.length}`}
      subtitle="Lock = word-for-word · Improve = rewritten · Inspire = direction only"
      icon={<FileText />}
      collapsible
      isOpenInitial={false}>
      <div className="space-y-3">
       {project.globalFragments.map((fragment, index) => (
        <div key={fragment.id} className="border-[3px] border-black rounded-xl bg-white overflow-hidden">
         <div
          className={`flex items-center gap-2 p-2 border-b-[3px] border-black ${FRAGMENT_TONE[fragment.mode]}`}>
          <div className="flex-1 min-w-0">
           <SubToolboxInput
            aria-label={`Piece ${index + 1} label`}
            value={fragment.label}
            onChange={(event) => architect.updateFragment(fragment.id, { label: event.target.value })}
            placeholder={`PIECE ${index + 1} — E.G. COLD OPEN`}
           />
          </div>
          <SubToolboxButton level="l1"
           type="button"
           aria-label={`Remove piece ${index + 1}`}
           onClick={() => architect.removeFragment(fragment.id)}
           className="size-11 shrink-0 border-[2px] border-black rounded-lg bg-white grid place-items-center">
           <Trash2 size={14} strokeWidth={3} />
          </SubToolboxButton>
         </div>
         <div className="p-3 space-y-2">
          <div className="grid grid-cols-3 gap-2" aria-label={`Piece ${index + 1} mode`}>
           {FRAGMENT_MODES.map((mode) => (
            <SubToolboxButton level="l1"
             key={mode.id}
             type="button"
             title={mode.hint}
             aria-pressed={fragment.mode === mode.id}
             onClick={() => architect.updateFragment(fragment.id, { mode: mode.id })}
             className={`min-h-10 border-[2px] border-black rounded-lg font-black uppercase text-[9px] ${
              fragment.mode === mode.id ? FRAGMENT_TONE[mode.id] : "bg-white"
             }`}>
             {mode.label}
            </SubToolboxButton>
           ))}
          </div>
          <SubToolboxTextArea
           aria-label={`Piece ${index + 1} text`}
           value={fragment.text}
           onChange={(event) => architect.updateFragment(fragment.id, { text: event.target.value })}
           placeholder="PASTE THE LINES YOU ALREADY WROTE…"
           height="standard"
          />
          <SubToolboxDropdownControl
           label="Pin to section"
           value={
            architect.sectionPinOptions.find((option) => option.id === (fragment.chapterId || ""))
             ?.label || "Unpinned"
           }
           options={architect.sectionPinOptions.map((option) => option.label)}
           onChange={(label) =>
            architect.updateFragment(fragment.id, {
             chapterId:
              architect.sectionPinOptions.find((option) => option.label === label)?.id || undefined,
            })
           }
           tone="orange"
          />
          <p className="text-[9px] font-black uppercase tracking-widest text-black/40">
           {FRAGMENT_MODES.find((mode) => mode.id === fragment.mode)?.hint}
          </p>
         </div>
        </div>
       ))}
       {!project.globalFragments.length && (
        <p className="p-4 text-center text-[10px] font-black uppercase opacity-50">
         Nothing pasted yet — the script will be written from scratch.
        </p>
       )}
       <SubToolboxButton level="l1"
        type="button"
        onClick={architect.addFragment}
        className="w-full min-h-12 border-[3px] border-black rounded-xl bg-[#FF9CD8] font-black uppercase text-xs flex items-center justify-center gap-2 shadow-[3px_3px_0_0_black] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none">
        <Plus size={16} strokeWidth={3} /> Add script piece
       </SubToolboxButton>
      </div>
     </SubToolbox>
    </div>

    {/* ---------------- ASSEMBLE + OUTPUTS ---------------- */}
    <div className="flex flex-col gap-6 min-w-0">
     <SubToolbox
      title="Assemble"
      subtitle="Everything above → one script"
      icon={<Sparkles />}
      collapsible
      isOpenInitial>
      <div className="space-y-4">
       <div>
        <SubToolboxScriptBar
         aria-label="Script section timeline"
         segments={budget.sections.map((section, index) => ({
          id: section.id,
          label: section.label,
          minutes: section.minutes,
          words: section.words,
          color: segmentColor(index),
          durationLabel: formatClock(section.minutes),
         }))}
         className="shadow-[3px_3px_0_0_black]"
        />
        <div className="flex justify-between mt-2 text-[9px] font-black uppercase tracking-widest text-black/50">
         <span>Allocated · {formatClock(budget.allocatedMinutes)}</span>
         <span>
          Target · {formatClock(budget.targetMinutes)} ·{" "}
          <span className={budget.headroomMinutes >= 0 ? "text-[#1F9D55]" : "text-[#D6246E]"}>
           {budget.headroomMinutes >= 0 ? "▲" : "▼"} {formatClock(Math.abs(budget.headroomMinutes))}
          </span>
         </span>
        </div>
       </div>

       {budget.lockedOverflow && (
        <div role="alert" className="border-[3px] border-black bg-[#FFB158] rounded-xl p-3 flex gap-2">
         <AlertTriangle size={18} strokeWidth={3} className="shrink-0 mt-0.5" />
         <p className="text-[10px] font-black uppercase leading-relaxed">
          Locked pieces ({budget.lockedWords} words) exceed the {budget.wordBudget}-word budget.
          Raise the target length or switch a piece to Improve so it can be trimmed.
         </p>
        </div>
       )}

       <StudioSplitLeftButton
        icon={<Sparkles size={20} aria-hidden="true" />}
        tone="accent"
        loading={architect.loading}
        disabled={architect.loading}
        onClick={architect.assemble}
       >{architect.loading ? "Assembling…" : "Assemble Script"}</StudioSplitLeftButton>

       {architect.error && (
        <div role="alert" className="border-[3px] border-black bg-[#FF9CD8] rounded-xl p-3 text-[10px] font-black uppercase">
         {architect.error}
        </div>
       )}
       {importError && (
        <div role="alert" className="border-[3px] border-black bg-[#FF9CD8] rounded-xl p-3 text-[10px] font-black uppercase">
         {importError}
        </div>
       )}
       <div role="status" aria-live="polite" className="min-h-4 text-[10px] font-black uppercase text-black/60">
        {architect.status || ""}
       </div>
      </div>
     </SubToolbox>

     {architect.loading && !result && (
      <div className="min-h-[320px] flex flex-col items-center justify-center border-[4px] border-dashed border-black/20 rounded-[32px] bg-gray-50">
       <div className="w-20 h-20 bg-[#00F0FF] border-[4px] border-black rounded-full animate-ping mb-8 shadow-[6px_6px_0px_0px_black]" />
       <p className="font-black text-xl text-black/40 uppercase tracking-widest animate-pulse">
        Budgeting sections + writing…
       </p>
      </div>
     )}

     {!result && !architect.loading && (
      <div className="min-h-[320px] flex flex-col items-center justify-center border-[4px] border-dashed border-black/20 rounded-[32px] bg-gray-50 p-8 text-center">
       <NotebookPen size={72} className="text-black/20 mb-6" />
       <h3 className="text-2xl font-[1000] text-black/40 uppercase tracking-tighter mb-2">
        A Spark Is Enough
       </h3>
       <p className="text-black/30 font-bold max-w-md uppercase text-sm">
        Type a topic and hit assemble. Add chapters, references and your own lines whenever you
        want more control — nothing you write by hand gets overwritten.
       </p>
      </div>
     )}

     {result && (
      <>
       {(result.assumptions.length > 0 || result.groundingNotes.length > 0) && (
        <SubToolbox
         title="Assumptions & Grounding"
         subtitle="What was inferred, and what the references could not support"
         icon={<AlertTriangle />}
         collapsible
         isOpenInitial>
         <div className="space-y-4">
          {result.assumptions.length > 0 && (
           <div>
            <h4 className={fieldLabel}>Inferred for you</h4>
            <ul className="mt-2 space-y-1">
             {result.assumptions.map((item, index) => (
              <li key={index} className="text-xs font-bold uppercase leading-snug">
               • {item}
              </li>
             ))}
            </ul>
           </div>
          )}
          {result.groundingNotes.length > 0 && (
           <div>
            <h4 className={fieldLabel}>Not grounded by your references</h4>
            <ul className="mt-2 space-y-1">
             {result.groundingNotes.map((item, index) => (
              <li key={index} className="text-xs font-bold uppercase leading-snug">
               • {item}
              </li>
             ))}
            </ul>
           </div>
          )}
         </div>
        </SubToolbox>
       )}

       <SubToolbox
        title="Visual Outline"
        subtitle="The skeleton before the prose"
        icon={<Layers />}
        collapsible
        isOpenInitial>
        <div className="space-y-3">
         {result.outline.map((entry) => {
          const timed = result.timeline.find((section) => section.id === entry.sectionId)
          return (
           <div key={entry.sectionId} className="border-[3px] border-black rounded-xl bg-white p-3">
            <div className="flex justify-between items-baseline gap-2">
             <h4 className="font-[1000] uppercase text-sm tracking-tight">{entry.section}</h4>
             {timed && (
              <span className="text-[10px] font-black uppercase text-black/50">
               {formatClock(timed.estMinutes)}
              </span>
             )}
            </div>
            <ul className="mt-2 space-y-1">
             {entry.beats.map((beat, beatIndex) => (
              <li key={beatIndex} className="flex gap-2 text-xs font-bold leading-snug">
               <span className="mt-1.5 size-2 shrink-0 border-[1.5px] border-black bg-[#CCFF00]" />
               <span>{beat}</span>
              </li>
             ))}
            </ul>
           </div>
          )
         })}
         {!result.outline.length && (
          <p className="p-4 text-center text-[10px] font-black uppercase opacity-50">
           No outline returned.
          </p>
         )}
        </div>
       </SubToolbox>

       {architect.lockSummary.total > 0 && (
        <SubToolbox
         title={`Your Locked Words · ${architect.lockSummary.verbatim}/${architect.lockSummary.total}`}
         subtitle="Checked against the script itself, not taken on trust"
         icon={<ShieldCheck />}
         collapsible
         isOpenInitial={architect.lockSummary.altered > 0}>
         <div className="space-y-2">
          {architect.lockChecks.map((check) => (
           <div
            key={check.fragmentId}
            className={`border-[3px] border-black rounded-xl p-3 ${
             check.status === "verbatim"
              ? "bg-[#8CFF8F]"
              : check.status === "empty"
                ? "bg-white"
                : "bg-[#FFB158]"
            }`}>
            <div className="flex items-center justify-between gap-2">
             <span className="font-black uppercase text-xs truncate">{check.label}</span>
             <span className="shrink-0 text-[9px] font-black uppercase tracking-widest">
              {check.status === "verbatim"
               ? "✓ Word-for-word"
               : check.status === "empty"
                 ? "Empty"
                 : "⚠ Not reproduced"}
             </span>
            </div>
            <p className="mt-1 text-[9px] font-black uppercase tracking-widest text-black/60">
             {check.status === "verbatim"
              ? `Found in ${check.foundInSectionLabel}${check.misplaced ? " — not the section you pinned it to" : ""}`
              : check.status === "empty"
                ? "No text in this piece yet."
                : "The model paraphrased or dropped it."}
            </p>
           </div>
          ))}
          {architect.lockSummary.altered > 0 && (
           <SubToolboxGridActionButton
            label="Restore My Wording"
            iconName="checklist"
            tone="pink"
            onClick={architect.restoreLockedText}
           />
          )}
         </div>
        </SubToolbox>
       )}

       {architect.reconciliation && (
        <SubToolbox
         title="Length Check"
         subtitle="What the script actually delivered against the budget"
         icon={<Clock />}
         collapsible
         isOpenInitial={architect.reconciliation.offTarget}>
         <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center border-[3px] border-black rounded-xl bg-[#FFF9E8] p-3">
           <div>
            <div className="text-[9px] font-black uppercase tracking-widest text-black/40">Words</div>
            <div className="text-xl font-[1000]">{architect.reconciliation.actualWords}</div>
           </div>
           <div>
            <div className="text-[9px] font-black uppercase tracking-widest text-black/40">Runtime</div>
            <div className="text-xl font-[1000]">
             {formatClock(architect.reconciliation.actualMinutes)}
            </div>
           </div>
           <div>
            <div className="text-[9px] font-black uppercase tracking-widest text-black/40">
             Vs target
            </div>
            <div
             className={`text-xl font-[1000] ${architect.reconciliation.offTarget ? "text-[#D6246E]" : "text-[#1F9D55]"}`}>
             {architect.reconciliation.driftMinutes >= 0 ? "+" : "−"}
             {formatClock(Math.abs(architect.reconciliation.driftMinutes))}
            </div>
           </div>
          </div>
          <div className="space-y-1">
           {architect.reconciliation.sections.map((section) => (
            <div
             key={section.sectionId}
             className="flex items-center justify-between gap-2 text-[10px] font-black uppercase">
             <span className="truncate">{section.label}</span>
             <span className="shrink-0 text-black/50">
              {section.actualWords} / {section.allocatedWords} w
              <span
               className={
                Math.abs(section.deltaWords) > Math.max(25, section.allocatedWords * 0.15)
                 ? " text-[#D6246E]"
                 : " text-black/40"
               }>
               {" "}
               ({section.deltaWords >= 0 ? "+" : ""}
               {section.deltaWords})
              </span>
             </span>
            </div>
           ))}
          </div>
          {architect.reconciliation.offTarget && (
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SubToolboxGridActionButton
             label="Match Target"
             iconName="target"
             tone="cyan"
             onClick={architect.matchTargetToScript}
            />
            <SubToolboxGridActionButton
             label="Rebalance Weights"
             iconName="layers"
             tone="orange"
             onClick={architect.rebalanceWeightsToScript}
            />
           </div>
          )}
         </div>
        </SubToolbox>
       )}

       <SubToolbox
        title="Full Script"
        subtitle="Edit anything here — counts and lock checks follow your edits"
        icon={<FileText />}
        collapsible
        isOpenInitial>
        <div className="space-y-3">
         <div className="max-h-[520px] overflow-y-auto border-[3px] border-black rounded-xl bg-[#FFF9E8] p-4 space-y-4">
          {result.sections.map((section) => {
           const counts = architect.reconciliation?.sections.find(
            (entry) => entry.sectionId === section.sectionId,
           )
           return (
            <div key={section.sectionId}>
             <div className="flex items-center justify-between gap-2 flex-wrap">
              <h5 className="inline-block border-[2px] border-black bg-[#CCFF00] px-2 py-0.5 font-black uppercase text-[10px] tracking-wider">
               {section.label}
               {section.lockedFragmentIds.length > 0 ? " · locked" : ""}
              </h5>
              {counts && (
               <span className="text-[9px] font-black uppercase tracking-widest text-black/40">
                {counts.actualWords} / {counts.allocatedWords} words
               </span>
              )}
             </div>
             <SubToolboxTextArea
              aria-label={`${section.label} script`}
              value={section.script}
              onChange={(event) =>
               architect.updateSectionScript(section.sectionId, event.target.value)
              }
              placeholder="No copy returned for this section…"
              className="mt-2"
              height="standard"
              // Script prose is the one field meant to be read, so it opts out
              // of the standard field's uppercase transform. Inline style is
              // required: the shared rule outranks a utility class.
              style={{ minHeight: "140px", textTransform: "none", fontWeight: 600 }}
             />
            </div>
           )
          })}
         </div>
         <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            ref={importInputRef}
            type="file"
            accept=".txt,.md,.markdown,text/plain,text/markdown"
            aria-label="Choose a script text file to import"
            className="hidden"
            onChange={async (event) => {
             const input = event.currentTarget
             const file = input.files?.[0]
             input.value = ""
             if (!file) return
             if (result?.fullScript && !window.confirm("Replace the current assembled script with imported text? Saved drafts remain available.")) return
             try {
              const source = await file.text()
              architect.importScriptText(source, file.name)
              setImportError(null)
             } catch {
              setImportError("Could not read this file. Choose a plain-text .txt or .md document.")
             }
            }}
           />
           <SubToolboxGridActionButton
            label="Import TXT/MD"
            iconName="layers"
            tone="purple"
            onClick={() => importInputRef.current?.click()}
           />
          <SubToolboxGridActionButton
           label="Copy Script"
           iconName="layers"
           tone="green"
           disabled={!result.fullScript}
           onClick={architect.copyScript}
          />
          <SubToolboxGridActionButton
           label="Export TXT"
           iconName="download"
           tone="cyan"
           disabled={!result.fullScript}
           onClick={architect.downloadScript}
          />
          <SubToolboxGridActionButton
           label="Export MD"
           iconName="download"
           tone="pink"
           disabled={!result.fullScript}
           onClick={architect.downloadMarkdown}
          />
          <SubToolboxGridActionButton
           label="Save Packet"
           iconName="database"
           tone="yellow"
           onClick={architect.savePacket}
          />
         </div>
        </div>
       </SubToolbox>

       {result.visualSuggestions.length > 0 && (
        <SubToolbox
         title="Visual Suggestions"
         subtitle="B-roll, graphics and overlays per section"
         icon={<Clapperboard />}
         collapsible
         isOpenInitial={false}>
         <div className="space-y-3">
          {result.visualSuggestions.map((suggestion) => {
           const section = result.sections.find(
            (entry) => entry.sectionId === suggestion.sectionId,
           )
           return (
            <div
             key={suggestion.sectionId}
             className="border-[3px] border-black rounded-xl bg-white p-3">
             <h4 className="font-[1000] uppercase text-xs tracking-tight">
              {section?.label || suggestion.sectionId}
             </h4>
             <ul className="mt-2 space-y-1">
              {suggestion.ideas.map((idea, index) => (
               <li key={index} className="flex gap-2 text-xs font-bold leading-snug">
                <span className="mt-1.5 size-2 shrink-0 border-[1.5px] border-black bg-[#73DEFF]" />
                <span>{idea}</span>
               </li>
              ))}
             </ul>
            </div>
           )
          })}
         </div>
        </SubToolbox>
       )}

       {result.shortsIdeas.length > 0 && (
        <SubToolbox
         title={`Priming Shorts · ${result.shortsIdeas.length}`}
         subtitle="Cut from the script to condition the audience before launch"
         icon={<Smartphone />}
         collapsible
         isOpenInitial>
         <div className="space-y-3">
          {result.shortsIdeas.map((short, index) => (
           <div key={index} className="border-[3px] border-black rounded-xl bg-white p-3 space-y-2">
            <div className="flex justify-between items-center gap-2">
             <h4 className="font-[1000] uppercase text-xs tracking-tight">{short.hook}</h4>
             <span className="shrink-0 border-[2px] border-black rounded bg-[#FFC587] px-2 py-0.5 text-[9px] font-black uppercase">
              {short.postWindow}
             </span>
            </div>
            <p className="text-xs font-semibold italic leading-snug border-l-[3px] border-black pl-2">
             {short.excerpt}
            </p>
            <p className="text-[9px] font-black uppercase tracking-widest text-black/50">
             {short.primingRationale}
            </p>
           </div>
          ))}
         </div>
        </SubToolbox>
       )}

       <div className="animate-in slide-in-from-bottom-4 duration-700">
        <PostActionReflection toolId="SCRIPT_ARCHITECT" />
       </div>
      </>
     )}
    </div>
   </div>
  </ToolboxScaffold>
 )
}

export const ScriptArchitectRoute: React.FC = () => {
 const [params] = useSearchParams()
 const { brain, setActiveProject } = useBrain()
 const id = params.get("projectId")
 const sourceProject = id === null ? null : resolveScriptArchitectProject(brain.projects, id)
 const sourceProjectId = sourceProject?.id

 useEffect(() => {
  if (sourceProjectId && brain.activeProjectId !== sourceProjectId) {
   setActiveProject(sourceProjectId)
  }
 }, [sourceProjectId, brain.activeProjectId, setActiveProject])

 if (id === null) return <ScriptArchitect key="standalone" />

 if (!sourceProject) {
  return (
   <section className="space-y-3 p-8">
    <h1>Project unavailable</h1>
    <p>This project is not in the current workspace. No other project was opened in its place.</p>
    <Link className="underline" to="/projects">Back to Projects</Link>
   </section>
  )
 }

 // Project ids are stable in the workspace. Do not include channelIdentity:
 // asynchronous hydration must not change the key or discard unsaved edits.
 const draftScope = `project:${sourceProject.id}`
 return <ScriptArchitect key={draftScope} sourceProject={sourceProject} draftScope={draftScope} />
}

export default ScriptArchitect
