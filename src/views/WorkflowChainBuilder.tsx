import React, { useEffect, useMemo, useState } from "react"
import { Blocks, CheckCircle2, CircleDot, History, Link2, Network, Plus, Workflow, XCircle } from "lucide-react"
import { AssistantCommandContextBanner } from "../components/AssistantCommandContextBanner"
import SuperToolShell, { type SuperToolMountProps } from "./supertools/SuperToolShell"
import { useBrain } from "../context/useBrain"
import { listSuperTools, listSuperToolsByIds } from "../services/superToolRegistry"
import {
 attachArtifactToWorkflow,
 createWorkflowChain,
 createWorkflowStep,
 listWorkflowChains,
 updateWorkflowStep,
} from "../services/workflowEngine"
import type { SuperToolId, SuperToolSurface, WorkflowChain, WorkflowStepStatus } from "../types"
import { projectWorkflowChainHistory, type WorkflowChainHistoryProjection } from "../services/viewTubeWorkflowChainHistory"
import SuperToolPrototypeWorkspace, {
 type PrototypeWorkspaceConfig,
} from "./supertools/SuperToolPrototypeWorkspace"

const WORKFLOW_TOOL_IDS = [
 "workflow-chain-builder",
 "brain-command-center",
 "project-command-kanban",
 "creator-vault-os",
] as const

const chainTemplates = [
 {
  id: "idea-to-publish",
  title: "Idea To Publish",
  goal: "Move one idea from concept to package, edit, publish, and audience follow-up.",
  steps: [
   ["Generate concept", "studio", "creator-canvas-os", "Create angle, hook, proof, and CTA."],
   ["Package the upload", "studio", "packaging-lab-pro", "Draft title, thumbnail direction, and description."],
   ["Plan production", "projects", "project-command-kanban", "Assign timeline, blockers, and publish checklist."],
   ["Build or edit scenes", "editor", "motion-scene-builder", "Create visual beats and export-ready scenes."],
   ["Review performance", "analytics", "retention-autopsy-experiment-engine", "Compare outcome against retention and traffic expectations."],
  ],
 },
 {
  id: "analytics-to-experiment",
  title: "Analytics To Experiment",
  goal: "Turn one performance problem into a measurable content experiment.",
  steps: [
   ["Diagnose signal", "analytics", "cinematic-analytics-lab", "Find the metric, segment, and affected video set."],
   ["Autopsy retention", "analytics", "retention-autopsy-experiment-engine", "Name the likely drop-off cause and evidence."],
   ["Rewrite packaging", "studio", "packaging-lab-pro", "Create alternate title, thumbnail, or hook direction."],
   ["Schedule test", "projects", "project-command-kanban", "Assign owner, date, and measurable success criteria."],
   ["Feed Brain", "brain", "brain-command-center", "Record what changed and what should be remembered."],
  ],
 },
 {
  id: "vault-to-editor",
  title: "Vault To Editor",
  goal: "Move selected reusable assets into a timeline-ready editor workflow.",
  steps: [
   ["Collect assets", "vault", "creator-vault-os", "Group media, tags, and provenance in the Vault."],
   ["Dock to timeline", "editor", "timeline-asset-vault-dock", "Expose selected files to the editor surface."],
   ["Build motion kit", "editor", "template-and-foley-forge", "Create reusable motion, sound, and template pieces."],
   ["Apply captions and FX", "editor", "caption-and-fx-pipeline", "Attach text, timing, and effect passes."],
   ["Save outputs", "vault", "creator-vault-os", "Persist exports, JSON, and reusable artifacts."],
  ],
 },
] as const

const statusTone: Record<WorkflowStepStatus, string> = {
 pending: "bg-white text-black",
 active: "bg-[#00F0FF] text-black",
 complete: "bg-[#CCFF00] text-black",
 blocked: "bg-[#FF4FD8] text-white",
 skipped: "bg-[#111] text-white",
}

const workflowModules = [
 {
  title: "Chain Templates",
  icon: <Blocks size={20} />,
  tone: "bg-[#CCFF00]",
  body: "Starts from reusable idea-to-publish, analytics-to-experiment, and vault-to-editor chains.",
  controls: ["template", "custom title", "custom goal", "primary tool"],
  outputKind: "workflow template seed",
  integrations: ["SuperTool registry", "Project Command", "Brain Command"],
  selfImprovementSignal: "records which templates create useful workflows",
 },
 {
  title: "Step Builder",
  icon: <Workflow size={20} />,
  tone: "bg-[#00F0FF]",
  body: "Creates ordered steps with owner surface, target tool, details, and status controls.",
  controls: ["step title", "surface", "tool id", "status"],
  outputKind: "ordered workflow steps",
  integrations: ["Workflow engine", "Data Transparency", "Project board"],
  selfImprovementSignal: "tracks repeated blocked or skipped steps",
 },
 {
  title: "Handoff State",
  icon: <Network size={20} />,
  tone: "bg-[#FFEA5A]",
  body: "Keeps each chain's current state, owner surface, blockers, and next receiving tool visible.",
  controls: ["active", "complete", "blocked", "skipped"],
  outputKind: "handoff state map",
  integrations: ["Brain signals", "Project Command", "Agent dispatch"],
  selfImprovementSignal: "checks whether handoffs have a clear receiver and next action",
 },
 {
  title: "Artifact Attachments",
  icon: <Link2 size={20} />,
  tone: "bg-[#FF4FD8] text-white",
  body: "Attaches generation, vault, export, or manual artifact ids so chain history stays inspectable.",
  controls: ["artifact id", "provenance", "chain id", "source"],
  outputKind: "artifact provenance link",
  integrations: ["Vault", "GenerationRecord", "VT_E1 exports"],
  selfImprovementSignal: "records when handoffs lack artifacts",
 },
 {
  title: "Blocker/Provenance Tracking",
  icon: <XCircle size={20} />,
  tone: "bg-[#111] text-white",
  body: "Captures why a step is blocked, what evidence produced the chain, and what tomorrow's agent should inspect.",
  controls: ["blocker reason", "source evidence", "next agent note", "review date"],
  outputKind: "blocker and provenance packet",
  integrations: ["Brain memory", "Daily Brief", "Workflow provenance"],
  selfImprovementSignal: "turns stalled chains into tomorrow inspection targets",
 },
]

const workflowPrototypeConfig: PrototypeWorkspaceConfig = {
 toolId: "workflow-chain-builder",
 title: "Workflow Chain Prototype",
 description: "Early chain-building layout for templates, ordered steps, artifact links, blockers, provenance, and next-agent notes.",
 lanes: [
  { id: "chain-template-builder", title: "Chain Template Builder", description: "Reusable chain starts", tone: "bg-[#CCFF00]" },
  { id: "step-lane", title: "Step Lane", description: "Ordered tool handoffs", tone: "bg-[#00F0FF]" },
  { id: "artifact-drawer", title: "Artifact Drawer", description: "Generation, vault, export ids", tone: "bg-[#FFEA5A]" },
  { id: "blocker-provenance", title: "Blocker/Provenance Tracker", description: "Why work stopped and what to inspect", tone: "bg-[#FF4FD8] text-white" },
 ],
 cards: [
  {
   id: "template-idea-to-publish",
   laneId: "chain-template-builder",
   title: "Idea-to-publish template",
   summary: "Start from concept, package, project, editor, analytics, and Brain review.",
   status: "active",
   priority: "high",
   chips: ["template", "publish"],
   controls: ["custom title", "primary tool"],
   output: "workflow template seed",
   integrations: ["SuperTool registry"],
   handoffTarget: "Step Lane",
  },
  {
   id: "step-packaging",
   laneId: "step-lane",
   title: "Packaging step",
   summary: "Route title, thumbnail, and description decisions into the chain.",
   status: "queued",
   priority: "medium",
   chips: ["studio", "packaging"],
   controls: ["status", "tool id"],
   output: "ordered workflow step",
   integrations: ["Project board"],
   handoffTarget: "Artifact Drawer",
  },
  {
   id: "artifact-generation",
   laneId: "artifact-drawer",
   title: "Generation artifact link",
   summary: "Attach packet, Vault asset, render export, or manual artifact id.",
   status: "ready",
   priority: "high",
   chips: ["artifact id", "provenance"],
   controls: ["chain id", "source"],
   output: "artifact provenance link",
   integrations: ["Vault", "GenerationRecord"],
   handoffTarget: "Blocker/Provenance Tracker",
  },
  {
   id: "blocker-agent-note",
   laneId: "blocker-provenance",
   title: "Next-agent blocker note",
   summary: "Record blocker reason, source evidence, review date, and tomorrow inspection target.",
   status: "blocked",
   priority: "urgent",
   blocker: "Missing owner or source artifact",
   chips: ["blocker reason", "next agent note"],
   controls: ["source evidence", "review date"],
   output: "blocker and provenance packet",
   integrations: ["Brain memory", "Daily Brief"],
   handoffTarget: "Brain Command",
  },
 ],
 controls: ["choose template", "move step", "attach artifact", "mark blocked"],
 evidence: ["template id", "artifact id", "blocker reason", "next agent note"],
 handoffTargets: ["Brain Command", "Project Command", "Vault"],
}

type WorkflowChainBuilderProps = SuperToolMountProps

const WorkflowChainBuilder: React.FC<WorkflowChainBuilderProps> = (props) => {
 const { emitSignal } = useBrain()
 const [selectedTemplateId, setSelectedTemplateId] = useState<string>(chainTemplates[0].id)
 const [customTitle, setCustomTitle] = useState("")
 const [customGoal, setCustomGoal] = useState("")
 const [artifactId, setArtifactId] = useState("")
 const [blockerReason, setBlockerReason] = useState("")
 const [nextAgentNote, setNextAgentNote] = useState("")
 const [selectedChainId, setSelectedChainId] = useState<string | null>(null)
 const [refreshTick, setRefreshTick] = useState(0)
 const [status, setStatus] = useState<string | null>(null)
 const [selectedHistoryWorkflowId, setSelectedHistoryWorkflowId] = useState<string | null>(null)

 const workflows = useMemo(() => {
  void refreshTick
  return listWorkflowChains()
 }, [refreshTick])
 const chainHistory = useMemo<WorkflowChainHistoryProjection>(() => {
  void refreshTick
  try {
   return projectWorkflowChainHistory()
  } catch {
   return { runs: [], packetCount: 0, handoffEventCount: 0, outcomeCount: 0, evaluationCount: 0 }
  }
 }, [refreshTick])
 const selectedHistoryRun = chainHistory.runs.find((run) => run.workflowId === selectedHistoryWorkflowId) || chainHistory.runs[0] || null
 const superTools = useMemo(() => listSuperTools(), [])
 const railTools = useMemo(() => listSuperToolsByIds([...WORKFLOW_TOOL_IDS]), [])
 const selectedTemplate = chainTemplates.find((template) => template.id === selectedTemplateId) || chainTemplates[0]
 const selectedChain = workflows.find((workflow) => workflow.id === selectedChainId) || workflows[0] || null

 useEffect(() => {
  const refreshHistory = () => setRefreshTick((value) => value + 1)
  window.addEventListener("storage", refreshHistory)
  window.addEventListener("vt_content_build_repository_changed", refreshHistory)
  window.addEventListener("vt_brain_outcome_ledger_changed", refreshHistory)
  window.addEventListener("viewtube:action-packets-changed", refreshHistory)
  window.addEventListener("viewtube:evaluation-ledger-changed", refreshHistory)
  return () => {
   window.removeEventListener("storage", refreshHistory)
   window.removeEventListener("vt_content_build_repository_changed", refreshHistory)
   window.removeEventListener("vt_brain_outcome_ledger_changed", refreshHistory)
   window.removeEventListener("viewtube:action-packets-changed", refreshHistory)
   window.removeEventListener("viewtube:evaluation-ledger-changed", refreshHistory)
  }
 }, [])

 const surfaceCounts = workflows.reduce<Record<string, number>>((acc, workflow) => {
  workflow.steps.forEach((step) => {
   acc[step.ownerSurface] = (acc[step.ownerSurface] || 0) + 1
  })
  return acc
 }, {})

 const handleCreateChain = async () => {
  const title = customTitle.trim() || selectedTemplate.title
  const goal = customGoal.trim() || selectedTemplate.goal
  const steps = selectedTemplate.steps.map(([stepTitle, surface, toolId, details]) =>
   createWorkflowStep(
    stepTitle,
    surface as SuperToolSurface,
    toolId as SuperToolId,
    details,
   ),
  )
  const chain = createWorkflowChain({
   title,
   goal,
   primaryToolId: "workflow-chain-builder",
   steps,
   provenance: [`workflow-chain-builder.template.${selectedTemplate.id}`],
  })
  await emitSignal("WORKFLOW_CHAIN_BUILDER", "CHAIN_CREATED", {
   chainId: chain.id,
   title: chain.title,
   templateId: selectedTemplate.id,
   steps: chain.steps.length,
   selfImprovement: {
    inputsUsed: ["template", customTitle.trim() ? "custom title" : null, customGoal.trim() ? "custom goal" : null].filter(Boolean),
    inferred: `Created ${selectedTemplate.title} chain with ${chain.steps.length} steps.`,
    missing: ["artifact attachments are optional until outputs exist"],
    handedOffTo: chain.steps.map((step) => `${step.ownerSurface}:${step.toolId}`),
    improveNext: workflowModules.map((module) => module.selfImprovementSignal),
   },
  })
  setSelectedChainId(chain.id)
  setCustomTitle("")
  setCustomGoal("")
  setStatus(`Created workflow: ${chain.title}`)
  setRefreshTick((value) => value + 1)
 }

 const handleStepStatus = async (chain: WorkflowChain, stepId: string, nextStatus: WorkflowStepStatus) => {
  const selectedStep = chain.steps.find((step) => step.id === stepId)
  const blockerDetails =
   nextStatus === "blocked" ?
    [
     selectedStep?.details || "",
     blockerReason.trim() ? `Blocker: ${blockerReason.trim()}` : "Blocker: reason not specified",
     nextAgentNote.trim() ? `Next agent note: ${nextAgentNote.trim()}` : "Next agent note: not specified",
    ]
     .filter(Boolean)
     .join("\n")
   : undefined
  const updated = updateWorkflowStep(chain.id, stepId, nextStatus, blockerDetails)
  if (!updated) return
  await emitSignal("WORKFLOW_CHAIN_BUILDER", "STEP_STATUS_CHANGED", {
   chainId: chain.id,
   stepId,
   nextStatus,
   blockerReason: nextStatus === "blocked" ? blockerReason.trim() : null,
   nextAgentNote: nextStatus === "blocked" ? nextAgentNote.trim() : null,
  })
  setSelectedChainId(chain.id)
  setStatus(`Step marked ${nextStatus}.`)
  if (nextStatus === "blocked") {
   setBlockerReason("")
   setNextAgentNote("")
  }
  setRefreshTick((value) => value + 1)
 }

 const handleAttachArtifact = async () => {
  if (!selectedChain || !artifactId.trim()) return
  const updated = attachArtifactToWorkflow(
   selectedChain.id,
   artifactId.trim(),
   `workflow-chain-builder.manual-artifact.${artifactId.trim()}`,
  )
  if (!updated) return
  await emitSignal("WORKFLOW_CHAIN_BUILDER", "ARTIFACT_ATTACHED", {
   chainId: selectedChain.id,
   artifactId: artifactId.trim(),
  })
  setArtifactId("")
  setStatus("Artifact attached to selected workflow.")
  setRefreshTick((value) => value + 1)
 }

 return (
  <SuperToolShell
   toolNumber="15"
   title="Workflow Chain Builder"
   subtitle="Resumable creator workflows with explicit handoffs, blockers, provenance, artifacts, and Brain feedback."
   accentClassName="bg-[#00F0FF]"
   railTitle="Workflow Glue Layer"
   railSubtitle="Idea, analytics, vault, editor, publish, and follow-up chains"
   railNote="Workflow Chain Builder owns handoffs and progress. It should reuse sibling tools rather than becoming a shadow version of them."
   sisterTools={railTools}
   {...props}>
   <AssistantCommandContextBanner targetToolId="workflow-chain-builder" />


   <section className="rounded-[22px] border-[4px] border-black bg-white shadow-[8px_8px_0px_0px_black]">
    <div className="border-b-[4px] border-black bg-[#00F0FF] px-6 py-5">
     <div className="text-[10px] font-black uppercase tracking-[0.22em] text-black/55">
      Toolbox Modules
     </div>
     <div className="text-3xl font-[1000] uppercase tracking-[-0.05em]">
      Workflow Construction
     </div>
    </div>
    <div className="grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-3">
     {workflowModules.map((module) => (
      <article key={module.title} className="rounded-[18px] border-[4px] border-black bg-[#f8f7f1] shadow-[5px_5px_0px_0px_black]">
       <div className={`${module.tone} flex items-center gap-3 border-b-[4px] border-black px-4 py-3`}>
        {module.icon}
        <div className="text-lg font-[1000] uppercase tracking-[-0.04em]">{module.title}</div>
       </div>
       <div className="grid gap-4 p-4">
        <p className="text-sm font-bold leading-6 text-black/70">{module.body}</p>
        <div className="flex flex-wrap gap-2">
         {module.controls.map((control) => (
          <span key={control} className="rounded-[9px] border-[3px] border-black bg-white px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em]">
           {control}
          </span>
         ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
         <div className="rounded-[12px] border-[3px] border-black bg-white p-3">
          <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/45">Output</div>
          <div className="mt-1 text-xs font-black uppercase leading-5 tracking-[0.08em]">{module.outputKind}</div>
         </div>
         <div className="rounded-[12px] border-[3px] border-black bg-white p-3">
          <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/45">Improves By</div>
          <div className="mt-1 text-xs font-black uppercase leading-5 tracking-[0.08em]">{module.selfImprovementSignal}</div>
         </div>
        </div>
        <div className="flex flex-wrap gap-2">
         {module.integrations.map((integration) => (
          <span key={integration} className="rounded-[9px] border-[3px] border-black bg-[#CCFF00] px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em]">
           {integration}
          </span>
         ))}
        </div>
       </div>
      </article>
     ))}
    </div>
   </section>

   <div className="max-sm:-mx-16 sm:mx-0">
    <SuperToolPrototypeWorkspace config={workflowPrototypeConfig} />
   </div>

   <section className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
    <div className="rounded-[22px] border-[4px] border-black bg-white shadow-[8px_8px_0px_0px_black]">
     <div className="border-b-[4px] border-black bg-[#CCFF00] px-6 py-5">
      <div className="text-[10px] font-black uppercase tracking-[0.22em] text-black/55">
       Chain Factory
      </div>
      <div className="text-3xl font-[1000] uppercase tracking-[-0.05em]">
       Create Workflow
      </div>
     </div>
     <div className="grid gap-4 p-6">
      <label className="flex flex-col gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-black/60">
       Template
       <select
        value={selectedTemplateId}
        onChange={(event) => setSelectedTemplateId(event.target.value)}
        className="h-12 rounded-[14px] border-[4px] border-black bg-white px-4 text-sm font-bold uppercase tracking-[0.08em] text-black"
       >
        {chainTemplates.map((template) => (
         <option key={template.id} value={template.id}>
          {template.title}
         </option>
        ))}
       </select>
      </label>
      <label className="flex flex-col gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-black/60">
       Custom title
       <input
        value={customTitle}
        onChange={(event) => setCustomTitle(event.target.value)}
        className="h-12 rounded-[14px] border-[4px] border-black bg-white px-4 text-sm font-bold uppercase tracking-[0.08em] text-black"
        placeholder={selectedTemplate.title}
       />
      </label>
      <label className="flex flex-col gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-black/60">
       Custom goal
       <textarea
        value={customGoal}
        onChange={(event) => setCustomGoal(event.target.value)}
        className="min-h-28 rounded-[14px] border-[4px] border-black bg-white px-4 py-3 text-sm font-bold leading-6 text-black"
        placeholder={selectedTemplate.goal}
       />
      </label>
      <div className="rounded-[16px] border-[4px] border-black bg-[#f8f7f1] p-4">
       <div className="text-[10px] font-black uppercase tracking-[0.18em] text-black/55">
        Template steps
       </div>
       <div className="mt-3 grid gap-2">
        {selectedTemplate.steps.map((step) => {
         const [title, surface, toolId] = step
         return (
          <div key={`${title}-${toolId}`} className="flex items-center justify-between gap-3 rounded-[12px] border-[3px] border-black bg-white px-3 py-2">
           <span className="text-xs font-black uppercase tracking-[0.08em]">{title}</span>
           <span className="text-[10px] font-black uppercase tracking-[0.14em] text-black/50">
            {surface} · {toolId}
           </span>
          </div>
         )
        })}
       </div>
      </div>
      <button
       type="button"
       onClick={handleCreateChain}
       className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] border-[4px] border-black bg-[#FF4FD8] px-5 text-xs font-black uppercase tracking-[0.14em] text-white shadow-[5px_5px_0px_0px_black] transition-transform hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
      >
       <Plus size={16} />
       Create Chain
      </button>
      {status ? (
       <div className="rounded-[14px] border-[3px] border-black bg-[#FFEA5A] px-4 py-3 text-[10px] font-black uppercase tracking-[0.16em] text-black/70">
        {status}
       </div>
      ) : null}
     </div>
    </div>

    <div className="grid gap-8">
     <div className="rounded-[22px] border-[4px] border-black bg-[#111] text-white shadow-[8px_8px_0px_0px_#CCFF00]">
      <div className="border-b-[4px] border-black bg-[#00F0FF] px-6 py-5 text-black">
       <div className="text-[10px] font-black uppercase tracking-[0.22em] text-black/55">
        Chain Coverage
       </div>
       <div className="text-3xl font-[1000] uppercase tracking-[-0.05em]">
        Workflow Map
       </div>
      </div>
      <div className="grid gap-4 p-6 md:grid-cols-3">
       {[
        { label: "Chains", value: workflows.length, icon: <Workflow size={18} /> },
        { label: "Tools", value: superTools.length, icon: <Blocks size={18} /> },
        { label: "Surfaces", value: Object.keys(surfaceCounts).length, icon: <Network size={18} /> },
       ].map((metric) => (
        <div key={metric.label} className="rounded-[16px] border-[4px] border-white/20 bg-black/40 px-5 py-4">
         <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-white/55">
          {metric.icon}
          {metric.label}
         </div>
         <div className="mt-2 text-4xl font-[1000] leading-none tracking-[-0.04em] text-[#CCFF00]">
          {metric.value}
         </div>
        </div>
       ))}
      </div>
     </div>

     <div className="rounded-[22px] border-[4px] border-black bg-white shadow-[8px_8px_0px_0px_black]">
      <div className="border-b-[4px] border-black bg-[#FFEA5A] px-6 py-5">
       <div className="text-[10px] font-black uppercase tracking-[0.22em] text-black/55">
        Artifact Provenance
       </div>
       <div className="text-2xl font-[1000] uppercase tracking-[-0.04em]">
        Attach Output
       </div>
      </div>
      <div className="grid gap-3 p-5 md:grid-cols-[1fr_auto]">
       <input
        value={artifactId}
        onChange={(event) => setArtifactId(event.target.value)}
        className="h-12 rounded-[14px] border-[4px] border-black bg-white px-4 text-sm font-bold text-black"
        placeholder="Paste generation, vault, or export artifact id"
       />
       <button
        type="button"
        onClick={handleAttachArtifact}
        disabled={!selectedChain}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] border-[4px] border-black bg-[#111] px-5 text-xs font-black uppercase tracking-[0.14em] text-[#CCFF00] shadow-[5px_5px_0px_0px_black] disabled:opacity-50"
       >
        <Link2 size={16} />
        Attach
       </button>
      </div>
      <div className="border-t-[4px] border-black p-5">
       <div className="text-[10px] font-black uppercase tracking-[0.18em] text-black/55">
        Selected chain artifacts
       </div>
       <div className="mt-3 flex flex-wrap gap-2">
        {selectedChain?.artifactIds?.length ? (
         selectedChain.artifactIds.map((id) => (
          <span key={id} className="rounded-[9px] border-[3px] border-black bg-[#f8f7f1] px-3 py-2 text-[10px] font-black uppercase tracking-[0.12em]">
           {id}
          </span>
         ))
        ) : (
         <span className="rounded-[9px] border-[3px] border-dashed border-black/35 bg-[#f8f7f1] px-3 py-2 text-[10px] font-black uppercase tracking-[0.12em] text-black/50">
          No artifact ids attached yet.
         </span>
        )}
       </div>
      </div>
     </div>
    </div>
   </section>

   <section className="rounded-[22px] border-[4px] border-black bg-white shadow-[8px_8px_0px_0px_black]" data-workflow-chain-history>
    <div className="border-b-[4px] border-black bg-[#FFEA5A] px-6 py-5">
     <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
       <div className="text-[10px] font-black uppercase tracking-[0.22em] text-black/55">
        Persisted Packet Receipts
       </div>
       <div className="text-3xl font-[1000] uppercase tracking-[-0.05em]">
        Chain History
       </div>
      </div>
      <button
       type="button"
       onClick={() => setRefreshTick((value) => value + 1)}
       className="inline-flex h-11 items-center gap-2 rounded-[12px] border-[3px] border-black bg-white px-4 text-[10px] font-black uppercase tracking-[0.14em] shadow-[3px_3px_0px_0px_black]"
      >
       <History size={16} />
       Refresh history
      </button>
     </div>
     <p className="mt-2 max-w-3xl text-xs font-bold leading-5 text-black/65">
      History is projected from existing ActionPacket receipts, ContentBuild handoff.created events, and recorded outcomes. Missing identities stay marked missing.
     </p>
    </div>
    <div className="grid gap-4 p-5 md:grid-cols-4">
     {[
      { label: "Packets", value: chainHistory.packetCount },
      { label: "Handoff events", value: chainHistory.handoffEventCount },
      { label: "Outcomes", value: chainHistory.outcomeCount },
      { label: "Evaluations", value: chainHistory.evaluationCount },
     ].map((metric) => (
      <div key={metric.label} className="rounded-[14px] border-[3px] border-black bg-[#f8f7f1] p-4">
       <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/55">{metric.label}</div>
       <div className="mt-2 text-2xl font-[1000]">{metric.value}</div>
      </div>
     ))}
    </div>
    <div className="grid items-start gap-4 border-t-[3px] border-black p-5 xl:grid-cols-[0.9fr_1.1fr]">
     <div className="grid content-start gap-3">
      {chainHistory.runs.length ? chainHistory.runs.map((run) => (
       <button
        key={run.workflowId}
        type="button"
        onClick={() => setSelectedHistoryWorkflowId(run.workflowId)}
        className={`rounded-[16px] border-[4px] border-black px-4 py-3 text-left ${
         selectedHistoryRun?.workflowId === run.workflowId ? "bg-[#CCFF00]" : "bg-[#f8f7f1]"
        }`}
       >
        <div className="text-sm font-[1000] uppercase tracking-[-0.03em]">{run.recipeTitle || "Unmatched packet chain"}</div>
        <div className="mt-1 break-all text-[10px] font-black uppercase tracking-[0.12em] text-black/55">{run.workflowId}</div>
        <div className="mt-2 text-[10px] font-black uppercase tracking-[0.12em] text-black/70">
         {run.hops.length} hops · {run.reviewOnly ? "review only" : "approval recorded"}
        </div>
       </button>
      )) : (
       <div className="rounded-[16px] border-[4px] border-dashed border-black/35 bg-[#f8f7f1] px-5 py-8 text-center text-[11px] font-black uppercase tracking-[0.2em] text-black/55">
        No persisted ActionPacket receipts yet. Send a packet from a producer tool to populate chain history.
       </div>
      )}
     </div>
     <div className="grid gap-3">
      {selectedHistoryRun ? (
       <>
        <div className="grid gap-3 md:grid-cols-2">
         {[
          { label: "Project ID", value: selectedHistoryRun.identities.projectId || "Missing" },
          { label: "ContentBuild ID", value: selectedHistoryRun.identities.contentBuildId || "Missing" },
          { label: "Video ID", value: selectedHistoryRun.identities.videoId || "Missing" },
          { label: "Evidence IDs", value: selectedHistoryRun.identities.evidenceIds.join(", ") || "Missing" },
         ].map((item) => (
          <div key={item.label} className="rounded-[14px] border-[3px] border-black bg-[#f8f7f1] p-4">
           <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/55">{item.label}</div>
           <code className="mt-2 block break-all text-xs font-black">{item.value}</code>
          </div>
         ))}
        </div>
        <div className="rounded-[14px] border-[3px] border-black bg-white p-4">
         <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/55">Identity continuity</div>
         <div className="mt-2 flex flex-wrap gap-2">
          {([
           ["Project", selectedHistoryRun.identityContinuity.project],
           ["ContentBuild", selectedHistoryRun.identityContinuity.contentBuild],
           ["Video", selectedHistoryRun.identityContinuity.video],
           ["Evidence", selectedHistoryRun.identityContinuity.evidence],
          ] as const).map(([label, ok]) => (
           <span key={label} className={`rounded-[9px] border-[3px] border-black px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] ${ok ? "bg-[#CCFF00]" : "bg-[#FF4FD8] text-white"}`}>
            {label}: {ok ? "survived" : "broken"}
           </span>
          ))}
          <span className={`rounded-[9px] border-[3px] border-black px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] ${selectedHistoryRun.reviewOnly ? "bg-[#00F0FF]" : "bg-[#FFEA5A]"}`}>
           {selectedHistoryRun.reviewOnly ? "Review only" : "Contains approved or execute hops"}
          </span>
         </div>
         {selectedHistoryRun.missing.length ? (
          <p className="mt-3 text-xs font-bold leading-5 text-black/70">Missing: {selectedHistoryRun.missing.join(", ")}</p>
         ) : (
          <p className="mt-3 text-xs font-bold leading-5 text-black/70">No missing identities on this projected chain.</p>
         )}
         <p className="mt-2 text-[10px] font-black uppercase tracking-[0.12em] text-black/55">
          Run outcomes: {selectedHistoryRun.outcomeIds.length} · evaluations: {selectedHistoryRun.evaluationIds.length}
         </p>
        </div>
        <div className="grid gap-3">
         {selectedHistoryRun.hops.map((hop, index) => (
          <article key={hop.packetId} className="rounded-[14px] border-[3px] border-black bg-[#f8f7f1] p-4">
           <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/55">
            Hop {index + 1} · {hop.sourceToolId} → {hop.destinationToolIds[0] || "unspecified"}
           </div>
           <div className="mt-1 text-lg font-[1000] uppercase tracking-[-0.03em]">{hop.title}</div>
           <p className="mt-2 text-xs font-bold leading-5 text-black/70">{hop.summary}</p>
           <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-black uppercase tracking-[0.12em]">
            <span className="rounded-[9px] border-[3px] border-black bg-white px-3 py-1">{hop.payloadKind}</span>
            <span className="rounded-[9px] border-[3px] border-black bg-white px-3 py-1">{hop.intent}</span>
            <span className="rounded-[9px] border-[3px] border-black bg-white px-3 py-1">{hop.approvalState}</span>
            <span className="rounded-[9px] border-[3px] border-black bg-white px-3 py-1">{hop.contentBuildEventIds.length} handoff {hop.contentBuildEventIds.length === 1 ? "event" : "events"}</span>
            <span className="rounded-[9px] border-[3px] border-black bg-white px-3 py-1">{hop.outcomeIds.length} {hop.outcomeIds.length === 1 ? "outcome" : "outcomes"}</span>
           </div>
           {hop.missing.length ? (
            <p className="mt-2 text-[10px] font-black uppercase tracking-[0.12em] text-black/55">Missing on hop: {hop.missing.join(", ")}</p>
           ) : null}
          </article>
         ))}
        </div>
       </>
      ) : (
       <div className="rounded-[16px] border-[4px] border-dashed border-black/35 bg-[#f8f7f1] px-5 py-8 text-center text-[11px] font-black uppercase tracking-[0.2em] text-black/55">
        Select a persisted chain to inspect identities, events, and outcomes.
       </div>
      )}
     </div>
    </div>
   </section>

   <section className="rounded-[22px] border-[4px] border-black bg-white shadow-[8px_8px_0px_0px_black]">
    <div className="border-b-[4px] border-black bg-[#00F0FF] px-6 py-5">
     <div className="text-[10px] font-black uppercase tracking-[0.22em] text-black/55">
      Production Handoff Lineage
     </div>
     <div className="text-3xl font-[1000] uppercase tracking-[-0.05em]">
      Exact Workflow Identity
     </div>
     <p className="mt-2 max-w-3xl text-xs font-bold leading-5 text-black/65">
      Canonical ActionPackets, operation receipts, ContentBuild references, evidence, and generated artifacts stay attached to the existing workflow chain.
     </p>
    </div>
    <div className="grid gap-4 p-5 md:grid-cols-3">
     <div className="rounded-[14px] border-[3px] border-black bg-[#f8f7f1] p-4">
      <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/55">Workflow ID</div>
      <code className="mt-2 block break-all text-xs font-black">{selectedChain?.id || "No workflow selected"}</code>
     </div>
     <div className="rounded-[14px] border-[3px] border-black bg-[#f8f7f1] p-4">
      <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/55">Project ID</div>
      <code className="mt-2 block break-all text-xs font-black">{selectedChain?.projectId || "No Project linked"}</code>
     </div>
     <div className="rounded-[14px] border-[3px] border-black bg-[#f8f7f1] p-4">
      <div className="text-[10px] font-black uppercase tracking-[0.16em] text-black/55">Attached Artifacts</div>
      <div className="mt-2 text-2xl font-[1000]">{selectedChain?.artifactIds?.length || 0}</div>
     </div>
    </div>
    <div className="border-t-[3px] border-black p-5">
     <div className="text-[10px] font-black uppercase tracking-[0.18em] text-black/55">Provenance and Handoff Receipts</div>
     <div className="mt-3 flex flex-wrap gap-2">
      {selectedChain?.provenance?.length ? selectedChain.provenance.map((reference, index) => (
       <span key={`${selectedChain.id}-lineage-${index}`} className="max-w-full break-all rounded-[9px] border-[3px] border-black bg-[#f8f7f1] px-3 py-2 text-[10px] font-black tracking-[0.04em]">
        {reference}
       </span>
      )) : (
       <span className="rounded-[9px] border-[3px] border-dashed border-black/35 bg-[#f8f7f1] px-3 py-2 text-[10px] font-black uppercase tracking-[0.12em] text-black/50">
        No canonical handoff receipts are linked to this chain yet.
       </span>
      )}
     </div>
    </div>
   </section>

   <section className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
    <div className="rounded-[22px] border-[4px] border-black bg-white shadow-[8px_8px_0px_0px_black]">
     <div className="border-b-[4px] border-black bg-[#FF4FD8] px-6 py-5 text-white">
      <div className="text-[10px] font-black uppercase tracking-[0.22em] text-white/70">
       Saved Chains
      </div>
      <div className="text-3xl font-[1000] uppercase tracking-[-0.05em]">
       Select Chain
      </div>
     </div>
     <div className="grid gap-3 p-5">
      {workflows.length ?
       workflows.map((workflow) => (
        <button
         key={workflow.id}
         type="button"
         onClick={() => setSelectedChainId(workflow.id)}
         className={`rounded-[16px] border-[4px] border-black px-4 py-3 text-left transition-transform hover:translate-x-1 ${
          selectedChain?.id === workflow.id ? "bg-[#CCFF00]" : "bg-[#f8f7f1]"
         }`}
        >
         <div className="flex items-center justify-between gap-3">
          <div className="text-lg font-[1000] uppercase tracking-[-0.03em]">{workflow.title}</div>
          <div className={`rounded-[9px] border-[3px] border-black px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] ${statusTone[workflow.status]}`}>
           {workflow.status}
          </div>
         </div>
         <p className="mt-2 text-xs font-bold leading-5 text-black/65">{workflow.goal}</p>
        </button>
       ))
      : (
       <div className="rounded-[16px] border-[4px] border-dashed border-black/35 bg-[#f8f7f1] px-5 py-8 text-center text-[11px] font-black uppercase tracking-[0.2em] text-black/55">
        No workflow chains yet. Create one from a template above.
       </div>
      )}
     </div>
    </div>

    <div className="rounded-[22px] border-[4px] border-black bg-white shadow-[8px_8px_0px_0px_black]">
     <div className="border-b-[4px] border-black bg-[#CCFF00] px-6 py-5">
      <div className="text-[10px] font-black uppercase tracking-[0.22em] text-black/55">
       Chain Execution
      </div>
      <div className="text-3xl font-[1000] uppercase tracking-[-0.05em]">
       Step Controls
      </div>
     </div>
     <div className="grid gap-4 p-5">
      {selectedChain ? (
       <div className="grid gap-3 rounded-[16px] border-[4px] border-black bg-[#FFEA5A] p-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-black/60">
         Blocker reason
         <textarea
          value={blockerReason}
          onChange={(event) => setBlockerReason(event.target.value)}
          className="min-h-24 rounded-[14px] border-[4px] border-black bg-white px-4 py-3 text-sm font-bold leading-6"
          placeholder="What is blocking this step?"
         />
        </label>
        <label className="flex flex-col gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-black/60">
         Next agent note
         <textarea
          value={nextAgentNote}
          onChange={(event) => setNextAgentNote(event.target.value)}
          className="min-h-24 rounded-[14px] border-[4px] border-black bg-white px-4 py-3 text-sm font-bold leading-6"
          placeholder="What should the next agent inspect or do?"
         />
        </label>
       </div>
      ) : null}
      {selectedChain ?
       selectedChain.steps.map((step, index) => (
        <article key={step.id} className="rounded-[16px] border-[4px] border-black bg-[#f8f7f1]">
         <div className="flex flex-col gap-3 border-b-[3px] border-black bg-white px-4 py-3 md:flex-row md:items-center md:justify-between">
          <div>
           <div className="text-[10px] font-black uppercase tracking-[0.18em] text-black/55">
            Step {index + 1} · {step.ownerSurface} · {step.toolId || "manual"}
           </div>
           <div className="mt-1 text-xl font-[1000] uppercase tracking-[-0.04em]">{step.title}</div>
          </div>
          <div className={`rounded-[9px] border-[3px] border-black px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] ${statusTone[step.status]}`}>
           {step.status}
          </div>
         </div>
         <div className="grid gap-3 p-4">
          <p className="text-sm font-bold leading-6 text-black/70">{step.details}</p>
          <div className="flex flex-wrap gap-2">
           {[
            ["active", <CircleDot size={14} />],
            ["complete", <CheckCircle2 size={14} />],
            ["blocked", <XCircle size={14} />],
            ["skipped", <XCircle size={14} />],
           ].map(([nextStatus, icon]) => (
            <button
             key={nextStatus as string}
             type="button"
             onClick={() => handleStepStatus(selectedChain, step.id, nextStatus as WorkflowStepStatus)}
             className="inline-flex h-10 items-center gap-2 rounded-[12px] border-[3px] border-black bg-white px-3 text-[10px] font-black uppercase tracking-[0.14em] shadow-[3px_3px_0px_0px_black] transition-transform hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
            >
             {icon}
             {nextStatus as string}
            </button>
           ))}
          </div>
         </div>
        </article>
       ))
      : (
       <div className="rounded-[16px] border-[4px] border-dashed border-black/35 bg-[#f8f7f1] px-5 py-8 text-center text-[11px] font-black uppercase tracking-[0.2em] text-black/55">
        Select or create a workflow chain to control steps.
       </div>
      )}
    </div>
   </div>
  </section>

   <section className="rounded-[22px] border-[4px] border-black bg-[#f8f7f1] shadow-[8px_8px_0px_0px_black]">
    <div className="border-b-[4px] border-black bg-[#FFEA5A] px-6 py-5">
     <div className="text-[10px] font-black uppercase tracking-[0.22em] text-black/55">
      Agent Self-Improvement Loop
     </div>
     <div className="text-3xl font-[1000] uppercase tracking-[-0.05em]">
      Chain Provenance and Tomorrow Notes
     </div>
    </div>
    <div className="grid gap-4 p-6 md:grid-cols-5">
     {[
      { label: "Inputs Used", value: selectedTemplate.title },
      { label: "Inferred", value: selectedChain ? `${selectedChain.title} has ${selectedChain.steps.length} steps` : "No chain selected" },
      { label: "Missing", value: selectedChain?.artifactIds?.length ? "No missing artifact link detected" : "Attach artifact ids when outputs exist" },
      { label: "Handoff", value: selectedChain?.steps.map((step) => step.toolId || step.ownerSurface).join(" -> ") || "No handoff chain selected" },
      { label: "Improve Next", value: "Review blocked steps and artifactless handoffs tomorrow" },
     ].map((item) => (
      <article key={item.label} className="rounded-[16px] border-[4px] border-black bg-white p-4 shadow-[4px_4px_0px_0px_black]">
       <div className="text-[10px] font-black uppercase tracking-[0.18em] text-black/50">{item.label}</div>
       <p className="mt-2 text-xs font-black uppercase leading-5 tracking-[0.08em] text-black/75">{item.value}</p>
      </article>
     ))}
    </div>
   </section>
  </SuperToolShell>
 )
}

export default WorkflowChainBuilder
