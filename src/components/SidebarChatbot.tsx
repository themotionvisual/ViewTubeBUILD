import React, { useEffect, useMemo, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { ArrowRight, Brain, Send, Zap } from "lucide-react"
import { useBrain } from "../context/useBrain"
import { hasGeminiKey } from "../services/gemini"
import {
 buildAIBrainContextSnapshot,
 buildAIBrainSystemPrompt,
} from "../services/aiBrainCommandInterface"
import {
 buildCreatorGrowthContext,
 sanitizeCreatorFacingBrainCopy,
} from "../services/aiBrainConversationStore"
import {
 buildBrainConversationHistory,
 loadBrainConversationState,
 notifyBrainConversationChanged,
 subscribeBrainConversationChanges,
} from "../services/brain/BrainConversationController"
import { runBrainTask } from "../services/brain/runtime/BrainRuntime"
import { readSelectedPublicHandleContext } from "../services/publicHandleMode"
import { recordCreatorCommunicationEvidence } from "../services/brain/BrainCommunicationIngestion"
import {
 readBrainUserControls,
 setActiveBrainControlChannel,
 type BrainUserControls,
} from "../services/brain/BrainUserControls"
import { parseBrainSurfaceContextFromLocation } from "../services/brain/BrainSurfaceContext"
import {
 BRAIN_SURFACE_SELECTION_EVENT,
 readBrainSurfaceSelection,
 type BrainSurfaceSelection,
} from "../services/brain/BrainSurfaceSelection"
import type { AIBrainConversationTurn } from "../types"
import { BrainAnswerModuleGrid } from "./brain/BrainAnswerModules"
import { BrainEvidenceDrawer } from "./brain/BrainEvidenceDrawer"

export const SidebarChatbot: React.FC = () => {
 const { brain, authState, channelConnection, emitSignal, getBrainMemory } = useBrain()
 const location = useLocation()
 const [input, setInput] = useState("")
 const [busy, setBusy] = useState(false)
 const [turns, setTurns] = useState<AIBrainConversationTurn[]>([])
 const [activeTurn, setActiveTurn] = useState<AIBrainConversationTurn | null>(null)
 const [selection, setSelection] = useState<BrainSurfaceSelection | null>(() =>
  readBrainSurfaceSelection(location.pathname),
 )
 const channelId = authState.channelId || authState.channelHandle || null
 const [controls, setControls] = useState<BrainUserControls>(() => readBrainUserControls(channelId))

 const surface = useMemo(
  () => parseBrainSurfaceContextFromLocation(location, controls),
  [location.pathname, location.search, controls],
 )
 const snapshot = useMemo(() => buildAIBrainContextSnapshot({
  brain,
  authState,
  channelConnection,
  brainMemory: controls.personalization ? getBrainMemory() : null,
  recentConversationTurns: controls.personalization ? turns : [],
 }), [brain, authState, channelConnection, turns, controls.personalization, getBrainMemory])
 const growthContext = useMemo(() => buildCreatorGrowthContext(snapshot, turns, []), [snapshot, turns])
 const contextProjectId = controls.allowProjects
  ? selection?.projectId ?? surface.projectId ?? brain.activeProjectId ?? null
  : null
 const contextProject = contextProjectId
  ? brain.projects.find((project) => project.id === contextProjectId) || null
  : null
 const contextVideoId = selection?.videoId ?? surface.videoId ?? null
 const contextDateRange = controls.allowAnalytics ? selection?.dateRange ?? surface.dateRange ?? null : null
 const contextAssetLabel = selection?.label || null

 const restore = async () => {
  try {
   const state = await loadBrainConversationState(channelId)
   setTurns(state.turns)
   setActiveTurn(state.latestVisibleTurn)
  } catch (error) {
   console.warn("[SidebarCopilot] Shared thread unavailable:", error)
  }
 }

 useEffect(() => {
  setActiveBrainControlChannel(channelId, authState.channelHandle)
  setControls(readBrainUserControls(channelId))
  void restore()
  return subscribeBrainConversationChanges(channelId, () => {
   void restore()
  })
 }, [channelId])

 useEffect(() => {
  setSelection(readBrainSurfaceSelection(location.pathname))
 }, [location.pathname])

 useEffect(() => {
  const onControls = (event: Event) => {
   const detail = (event as CustomEvent<BrainUserControls>).detail
   setControls(detail || readBrainUserControls(channelId))
  }
  const onSelection = (event: Event) => {
   const detail = (event as CustomEvent<BrainSurfaceSelection | null>).detail
   setSelection(detail?.route === location.pathname ? detail : null)
  }
  window.addEventListener("vt_brain_user_controls_changed", onControls as EventListener)
  window.addEventListener(BRAIN_SURFACE_SELECTION_EVENT, onSelection as EventListener)
  return () => {
   window.removeEventListener("vt_brain_user_controls_changed", onControls as EventListener)
   window.removeEventListener(BRAIN_SURFACE_SELECTION_EVENT, onSelection as EventListener)
  }
 }, [channelId, location.pathname])

 const handleSend = async () => {
  const userText = input.trim()
  if (!userText || busy || !controls.enabled) return
  setInput("")
  setBusy(true)
  void emitSignal("VIEWTUBE_COPILOT", "USER_MESSAGE", {
   text: userText,
   route: surface.route,
   capabilityIds: surface.capabilityIds,
   superToolIds: surface.superToolIds,
   selectedItem: selection ? {
    sourceId: selection.sourceId,
    label: selection.label,
    videoId: selection.videoId,
    commentId: selection.commentId,
    projectId: selection.projectId,
   } : null,
  })
  try {
   const baseSystemPrompt = buildAIBrainSystemPrompt({
    brain,
    authState,
    channelConnection,
    brainMemory: controls.personalization ? getBrainMemory() : null,
    recentConversationTurns: controls.personalization ? turns : [],
    creatorGrowthContext: growthContext,
   })
   const visibleContext = {
    route: surface.route,
    projectId: selection?.projectId ?? surface.projectId,
    videoId: selection?.videoId ?? surface.videoId,
    commentId: selection?.commentId ?? surface.commentId,
    dateRange: selection?.dateRange ?? surface.dateRange,
    selectedItem: selection ? {
     sourceId: selection.sourceId,
     label: selection.label,
     evidenceIds: selection.evidenceIds || [],
     context: selection.context || {},
     updatedAt: selection.updatedAt,
    } : null,
    availableCapabilities: surface.capabilityIds,
    matchingSuperTools: surface.superToolIds,
    sourcesOfTruth: surface.sourceOfTruth,
    blockedCapabilities: surface.blockedCapabilities,
   }
   const requestedProjectId = selection?.projectId ?? surface.projectId ?? brain.activeProjectId
   const activeProject = controls.allowProjects && requestedProjectId
    ? brain.projects.find((project) => project.id === requestedProjectId) || null
    : null
   const systemPrompt = `${baseSystemPrompt}\n\nCURRENT VIEWTUBE SURFACE CONTEXT\n${JSON.stringify(visibleContext, null, 2)}\nUse this surface context to understand references such as "this chart", "this project", "this comment", "this video", or "this tool". Never use a blocked capability. Treat selected-item context as current UI context, not automatically as durable channel memory.`

   if (channelId && controls.enabled && controls.personalization && controls.learnFromInteractions && controls.captureCreatorCommunications) {
    try {
     recordCreatorCommunicationEvidence({
      channelId,
      communicationId: `sidebar:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
      text: userText,
      projectId: selection?.projectId ?? surface.projectId ?? null,
     })
    } catch (error) {
     // Unclassified or unavailable communication evidence must never block the chat turn.
     if (!(error instanceof Error && error.message.includes("does not match a supported classification"))) {
      console.warn("[SidebarCopilot] Communication evidence capture skipped:", error)
     }
    }
   }

   const result = await runBrainTask({
    surface: "sidebar-chatbot",
    publicHandleContext: !authState.isAuthenticated && !channelConnection.isConnected ? readSelectedPublicHandleContext() : null,
    projectId: selection?.projectId ?? surface.projectId ?? null,
    project: activeProject,
    projects: brain.projects,
    visibleContext,
    channelId,
    userText,
    snapshot,
    systemPrompt,
    growthContext,
    recentTurns: controls.personalization ? turns : [],
    history: controls.personalization ? buildBrainConversationHistory(turns) : [],
    allowModel: hasGeminiKey(),
   })
   setActiveTurn(result.turn)
   await restore()
   notifyBrainConversationChanged({
    channelId,
    source: "sidebar-chatbot",
    turnId: result.turn.id,
   })
  } catch (error) {
   console.warn("[SidebarCopilot] Response unavailable:", error)
   setInput(userText)
  } finally {
   setBusy(false)
  }
 }

 return (
  <section className="flex max-h-[520px] flex-col overflow-hidden rounded-[14px] border-[2px] border-black bg-white shadow-[4px_4px_0_0_#000]" aria-label="ViewTube Copilot">
   <header className="flex shrink-0 items-center justify-between gap-2 border-b-[2px] border-black bg-[#C0F240] px-3 py-2">
    <span className="inline-flex items-center gap-2 text-[10px] font-[1000] uppercase tracking-[0.08em]"><Brain size={15} />ViewTube Copilot</span>
    <Link to="/ai-brain" className="inline-flex items-center gap-1 text-[9px] font-black uppercase">Open Hub <ArrowRight size={11} /></Link>
   </header>

   <div className="shrink-0 border-b-[2px] border-black bg-[#f8f8f4] px-3 py-2" aria-label="Current Brain context">
    <p className="mb-1 text-[8px] font-[1000] uppercase tracking-[0.1em] text-black/55">Context for this answer</p>
    <div className="flex flex-wrap gap-1">
     <span className="max-w-full truncate rounded-[5px] border border-black bg-white px-1.5 py-0.5 text-[8px] font-black uppercase">Channel: {channelConnection.isConnected ? snapshot.channel.label || "Connected channel" : "Not connected"}</span>
     <span className="max-w-full truncate rounded-[5px] border border-black bg-white px-1.5 py-0.5 text-[8px] font-black uppercase">Profile: {controls.personalization ? "On" : "Off"}</span>
     {contextProjectId ? <span className="max-w-full truncate rounded-[5px] border border-black bg-[#C0F240] px-1.5 py-0.5 text-[8px] font-black uppercase">Project: {contextProject?.name || contextProjectId.slice(0, 12)}</span> : null}
     {contextProject?.contentBuildId ? <span className="max-w-full truncate rounded-[5px] border border-black bg-white px-1.5 py-0.5 text-[8px] font-black uppercase">ContentBuild: {contextProject.contentBuildId.slice(0, 10)}</span> : null}
     {contextVideoId ? <span className="max-w-full truncate rounded-[5px] border border-black bg-white px-1.5 py-0.5 text-[8px] font-black uppercase">Video: {contextVideoId.slice(0, 12)}</span> : null}
     {contextDateRange ? <span className="max-w-full truncate rounded-[5px] border border-black bg-white px-1.5 py-0.5 text-[8px] font-black uppercase">Window: {contextDateRange}</span> : null}
     {contextAssetLabel ? <span className="max-w-full truncate rounded-[5px] border border-black bg-[#FFDA47] px-1.5 py-0.5 text-[8px] font-black uppercase">Selected: {contextAssetLabel}</span> : null}
     <span className="max-w-full truncate rounded-[5px] border border-black bg-white px-1.5 py-0.5 text-[8px] font-black uppercase">Surface: {surface.route}</span>
    </div>
    {surface.sourceOfTruth.length ? <p className="mt-1 truncate text-[8px] font-bold text-black/45">Source: {surface.sourceOfTruth.slice(0, 2).join(" · ")}</p> : null}
   </div>

   {selection ? (
    <div className="shrink-0 border-b-[2px] border-black bg-[#36E0F6]/25 px-3 py-1.5">
     <p className="truncate text-[8px] font-[1000] uppercase text-black/55">Current selection</p>
     <p className="truncate text-[10px] font-black">{selection.label}</p>
    </div>
   ) : null}

   <div className="grid min-h-[132px] flex-1 content-start gap-2 overflow-y-auto p-3">
    {activeTurn?.response ? (
     <>
      <p className="text-xs font-black leading-5">{sanitizeCreatorFacingBrainCopy(activeTurn.response.keyInsight)}</p>
      {(activeTurn.response.evidenceChips || []).length ? (
       <div className="flex flex-wrap gap-1" aria-label="Evidence provenance summary">
        {(activeTurn.response.evidenceChips || []).slice(0, 3).map((chip, index) => (
         <span key={`${index}:${chip}`} className="max-w-full rounded-[5px] border border-black bg-[#36E0F6]/25 px-1.5 py-1 text-[8px] font-bold leading-3">{chip}</span>
        ))}
       </div>
      ) : null}
      <BrainAnswerModuleGrid modules={(activeTurn.response.modules || []).slice(0, 1)} compact />
      {controls.showEvidence ? (
       <BrainEvidenceDrawer
        evidencePack={snapshot.evidencePack}
        confidence={activeTurn.response.confidence}
        evidenceChips={activeTurn.response.evidenceChips || []}
        inference
        summaryLabel="Why this answer?"
        caveats={activeTurn.response.evidenceIds?.length
         ? []
         : ["This answer has limited channel-specific evidence attached."]}
       />
      ) : null}
     </>
    ) : (
     <div>
      <h3 className="text-base font-[1000] uppercase">How can I help?</h3>
      <p className="mt-1 text-[10px] font-bold leading-4 text-black/60">Ask about your next video, audience, analytics, goals, packaging, publishing, or revenue.</p>
     </div>
    )}
    {busy ? <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase"><Zap size={12} className="animate-pulse" />Building a channel-specific answer</span> : null}
   </div>

   <div className="flex shrink-0 gap-2 border-t-[2px] border-black bg-[#f8f8f4] p-2">
    <input
     type="text"
     value={input}
     onChange={(event) => setInput(event.target.value)}
     onKeyDown={(event) => { if (event.key === "Enter") void handleSend() }}
     placeholder={controls.enabled ? "Ask ViewTube Copilot..." : "Brain is disabled in User Controls"}
     disabled={!controls.enabled}
     className="min-w-0 flex-1 rounded-[8px] border-[2px] border-black bg-white px-2 py-1.5 text-[11px] font-bold outline-none focus:bg-[#FFDA47]/20 disabled:bg-black/5 disabled:text-black/35"
    />
    <button type="button" onClick={() => void handleSend()} disabled={!input.trim() || busy || !controls.enabled} className="grid w-9 shrink-0 place-items-center rounded-[8px] border-[2px] border-black bg-[#3FEE56] disabled:opacity-40" aria-label="Send to ViewTube Copilot">
     <Send size={14} />
    </button>
   </div>
  </section>
 )
}
