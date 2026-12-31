import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { BookOpen, Check, CircleHelp, RotateCcw, Sparkles, Trash2 } from "lucide-react"
import { useBrain } from "../context/useBrain"
import {
  dismissAIBrainLearning,
  listAIBrainLearningEntries,
  promoteAIBrainLearning,
  teachAIBrainExplicitly,
  forgetAIBrainClaim,
} from "../services/aiBrainSelfImprovement"
import { listActiveBrainMemoryClaims } from "../services/brain/BrainMemoryClaims"
import type { AIBrainLearningEntry, BrainMemoryClaim } from "../types"
import { StudioButton, StudioInterModule, StudioTextArea, StudioTextInput } from "../studio-ui"

const readable = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, letter => letter.toUpperCase())
const sourceLabel = (value: AIBrainLearningEntry["source"]) => ({ copilot: "Brain conversation", feedback: "Your feedback", journal: "You taught Brain", micro_poll: "Quick question", vt_sync: "Channel data update", generation: "Content creation", daily_oracle: "Daily priority", command_handoff: "Brain task", system: "Brain activity" })[value]
const dateLabel = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString()
}

export const BrainKnowledgeMemoryWorkspace: React.FC = () => {
  const { authState } = useBrain()
  const navigate = useNavigate()
  const channelId = authState.channelId || authState.channelHandle || null
  const channelLabel = authState.channelName || authState.channelHandle || "selected channel"
  const [claims, setClaims] = useState<BrainMemoryClaim[]>([])
  const [entries, setEntries] = useState<AIBrainLearningEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [summary, setSummary] = useState("")
  const [detail, setDetail] = useState("")
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState("")
  const [status, setStatus] = useState("")
  const requestRef = useRef(0)
  const activeChannelRef = useRef(channelId)
  activeChannelRef.current = channelId

  const refresh = useCallback(async () => {
    if (activeChannelRef.current !== channelId) return
    const requestId = ++requestRef.current
    if (!channelId) {
      setClaims([])
      setEntries([])
      setLoading(false)
      setLoadError("")
      return
    }
    setLoading(true)
    setLoadError("")
    try {
      const [nextClaims, nextEntries] = await Promise.all([
        listActiveBrainMemoryClaims(channelId),
        listAIBrainLearningEntries({ channelId }),
      ])
      if (requestId !== requestRef.current || activeChannelRef.current !== channelId) return
      setClaims(nextClaims)
      setEntries(nextEntries.filter(entry => entry.status === "captured" || entry.status === "reflected"))
    } catch {
      if (requestId === requestRef.current && activeChannelRef.current === channelId) {
        setLoadError("Brain knowledge could not be loaded. Your saved information has not been changed.")
      }
    } finally {
      if (requestId === requestRef.current && activeChannelRef.current === channelId) setLoading(false)
    }
  }, [channelId])

  useEffect(() => {
    setClaims([])
    setEntries([])
    setBusyId("")
    setStatus("")
    void refresh()
  }, [refresh])

  const sortedClaims = useMemo(() => [...claims].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [claims])
  const sortedEntries = useMemo(() => [...entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [entries])

  const teach = async () => {
    const cleanSummary = summary.trim()
    const cleanDetail = detail.trim()
    if (!channelId || activeChannelRef.current !== channelId || !cleanSummary || saving) return
    setSaving(true)
    setStatus("")
    try {
      const result = await teachAIBrainExplicitly({
        channelId,
        summary: cleanSummary,
        detail: cleanDetail || cleanSummary,
      })
      if (activeChannelRef.current !== channelId) return
      setSummary("")
      setDetail("")
      setStatus(result.promotion.allowed
        ? "Your instruction was saved to Brain memory."
        : `Your instruction was recorded for review, but not added to durable memory: ${result.promotion.reason}`)
      await refresh()
    } catch (error) {
      if (activeChannelRef.current === channelId) setStatus(error instanceof Error ? error.message : "Brain could not save that instruction. Check your Brain personalization settings and try again.")
    } finally {
      setSaving(false)
    }
  }

  const promote = async (entry: AIBrainLearningEntry) => {
    if (!channelId || activeChannelRef.current !== channelId || entry.channelId !== channelId) {
      setStatus("This suggestion is not part of the currently selected channel. Reload before continuing.")
      return
    }
    setBusyId(entry.id)
    setStatus("")
    try {
      const result = await promoteAIBrainLearning(entry.id)
      if (activeChannelRef.current === channelId) {
        setStatus(result.allowed ? "Added to Brain memory." : `Not added to permanent memory: ${result.reason}`)
        await refresh()
      }
    } catch {
      if (activeChannelRef.current === channelId) setStatus("Approval did not finish cleanly. Reload your Brain memory before retrying so you can check whether the change was applied.")
    } finally {
      if (activeChannelRef.current === channelId) setBusyId("")
    }
  }

  const dismiss = async (entry: AIBrainLearningEntry) => {
    if (!channelId || activeChannelRef.current !== channelId || entry.channelId !== channelId) {
      setStatus("This suggestion is not part of the currently selected channel. Reload before continuing.")
      return
    }
    setBusyId(entry.id)
    setStatus("")
    try {
      const result = await dismissAIBrainLearning(entry.id)
      if (!result) throw new Error("Learning suggestion not found")
      if (activeChannelRef.current === channelId) {
        setStatus("Suggestion dismissed. It will not be promoted from this entry.")
        await refresh()
      }
    } catch {
      if (activeChannelRef.current === channelId) setStatus("That suggestion could not be dismissed.")
    } finally {
      if (activeChannelRef.current === channelId) setBusyId("")
    }
  }

  const undo = async (claim: BrainMemoryClaim) => {
    if (!channelId || activeChannelRef.current !== channelId || claim.channelId !== channelId) {
      setStatus("This memory item is not part of the currently selected channel. Reload before continuing.")
      return
    }
    if (!window.confirm("Remove this item from Brain's active memory? This does not delete its original learning history.")) return
    if (activeChannelRef.current !== channelId) return
    setBusyId(claim.id)
    setStatus("")
    try {
      const result = await forgetAIBrainClaim(claim.id)
      if (!result) throw new Error("Memory item not found")
      if (activeChannelRef.current === channelId) {
        setStatus("Removed from active Brain memory. Its learning history remains available.")
        await refresh()
      }
    } catch {
      if (activeChannelRef.current === channelId) setStatus("Memory removal or its context refresh did not finish cleanly. Reload your Brain memory before retrying to check the current state.")
    } finally {
      if (activeChannelRef.current === channelId) setBusyId("")
    }
  }

  return (
    <main data-vt-brain-knowledge-memory="true" className="mx-auto grid w-full min-w-0 max-w-[1440px] gap-4 px-2 pb-12 sm:px-4">
      <header className="grid min-w-0 gap-3 border-[3px] border-black bg-[#CCFF00] p-4 shadow-[5px_5px_0_0_#000] sm:p-6">
        <p className="text-[10px] font-[1000] uppercase tracking-[0.18em]">VIEWTUBE BRAIN / YOUR KNOWLEDGE</p>
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center border-[3px] border-black bg-white"><BookOpen size={24} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h1 className="text-2xl font-[1000] uppercase leading-none tracking-tight sm:text-4xl">Knowledge & Memory</h1>
            <p className="mt-2 max-w-3xl text-sm font-bold leading-5">Teach Brain what matters, review what it has learned and decide which information should guide future work.</p>
          </div>
        </div>
        <p className="text-xs font-black uppercase">CURRENT SCOPE: {channelLabel}</p>
      </header>

      {!channelId ? <p role="note" className="border-2 border-black bg-[#FFDA47] p-3 text-sm font-bold">Select a channel to review its Brain knowledge and memory.</p> : null}

      <StudioInterModule title="TEACH BRAIN" description="Add a fact, preference, goal or working rule you want Brain to use." sizeVariant="supreme" defaultOpen>
        <form className="grid min-w-0 gap-3 p-3" onSubmit={event => { event.preventDefault(); void teach() }}>
          <StudioTextInput
            variant="floating-label"
            label="What should Brain know about your work?"
            value={summary}
            onChange={event => setSummary(event.target.value)}
            placeholder="Example: My channel focuses on Napoleonic military history."
            aria-label="What should Brain know about your work?"
            className="w-full"
          />
          <StudioTextArea
            variant="floating-label"
            label="More context (optional)"
            value={detail}
            onChange={event => setDetail(event.target.value)}
            placeholder="Add nuance, boundaries or examples."
            aria-label="More context (optional)"
            rows={3}
            className="w-full"
          />
          <p className="text-xs font-semibold leading-5">Nothing is saved until you choose Teach Brain. Explicit teaching is handled by your Brain personalization settings.</p>
          <StudioButton type="submit" sizeVariant="standard" tone="success" disabled={!channelId || !summary.trim() || saving} className="w-full sm:max-w-[320px]">{saving ? "SAVING…" : "TEACH BRAIN"}</StudioButton>
        </form>
      </StudioInterModule>

      <StudioInterModule title="WHAT BRAIN REMEMBERS" description="These are the active, durable items currently used as Brain context." startIcon={<Sparkles size={18} aria-hidden="true" />} sizeVariant="supreme" defaultOpen>
        <div className="grid min-w-0 gap-2 p-3">
          {loading ? <p className="text-sm font-bold">Loading your Brain memory…</p> : null}
          {!loading && !loadError && channelId && sortedClaims.length === 0 ? <p className="text-sm font-semibold">No active memory items yet. Teach Brain something above or review a learning suggestion below.</p> : null}
          {sortedClaims.map(claim => (
            <article key={claim.id} className="grid min-w-0 gap-2 border-2 border-black bg-white p-3">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-[1000] uppercase">{readable(claim.category)} · {claim.confirmationState === "explicit" ? "Creator taught" : "Learned from patterns"}</p>
                <span className="text-[10px] font-bold">{claim.confidence} confidence</span>
              </div>
              <p className="break-words text-sm font-bold leading-5">{claim.value}</p>
              <p className="text-[10px] font-semibold text-black/60">Updated {dateLabel(claim.updatedAt)} · {claim.evidence.length} supporting reference(s)</p>
              <StudioButton type="button" sizeVariant="compact" tone="neutral" disabled={busyId === claim.id} onClick={() => void undo(claim)} className="w-full sm:max-w-[260px]"><RotateCcw size={14} /> REMOVE FROM ACTIVE MEMORY</StudioButton>
            </article>
          ))}
        </div>
      </StudioInterModule>

      <StudioInterModule title="LEARNING TO REVIEW" description="Brain may suggest useful patterns. You decide whether they become lasting context." startIcon={<CircleHelp size={18} aria-hidden="true" />} sizeVariant="supreme" defaultOpen>
        <div className="grid min-w-0 gap-2 p-3">
          <p className="text-xs font-semibold leading-5">Suggestions stay separate until you choose to teach or approve them. Corrections, uncertain patterns and data-sync observations may need confirmation or may not qualify for permanent memory.</p>
          {loading ? <p className="text-sm font-bold">Loading suggestions…</p> : null}
          {!loading && !loadError && channelId && sortedEntries.length === 0 ? <p className="text-sm font-semibold">Nothing needs review right now.</p> : null}
          {sortedEntries.map(entry => (
            <article key={entry.id} className="grid min-w-0 gap-2 border-2 border-black bg-white p-3">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-[1000] uppercase">{readable(entry.category)} · {sourceLabel(entry.source)}</p>
                <span className="text-[10px] font-bold">{entry.confidence} confidence · {entry.recurrenceCount} occurrence(s)</span>
              </div>
              <p className="break-words text-sm font-bold leading-5">{entry.summary}</p>
              {entry.detail !== entry.summary ? <p className="break-words text-xs font-semibold leading-5 text-black/65">{entry.detail}</p> : null}
              <p className="text-[10px] font-semibold text-black/60">Captured {dateLabel(entry.createdAt)}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <StudioButton type="button" sizeVariant="standard" tone="success" disabled={busyId === entry.id} onClick={() => void promote(entry)} className="w-full"><Check size={14} /> APPROVE MEMORY</StudioButton>
                <StudioButton type="button" sizeVariant="standard" tone="neutral" disabled={busyId === entry.id} onClick={() => void dismiss(entry)} className="w-full"><Trash2 size={14} /> DISMISS</StudioButton>
              </div>
            </article>
          ))}
        </div>
      </StudioInterModule>

      {loadError ? <div role="alert" className="grid min-w-0 gap-2 border-2 border-black bg-[#FFDA47] p-3"><p className="text-sm font-bold">{loadError}</p><StudioButton type="button" sizeVariant="compact" tone="neutral" onClick={() => void refresh()} className="w-full sm:max-w-[180px]">RETRY</StudioButton></div> : null}
      {status ? <p role="status" aria-live="polite" className="border-2 border-black bg-white p-3 text-sm font-bold">{status}</p> : null}
      <aside className="grid min-w-0 gap-2 border-2 border-black bg-white p-3">
        <h2 className="text-sm font-[1000] uppercase">Your control stays with you</h2>
        <p className="text-xs font-semibold leading-5">Brain's learning and personalization controls determine whether information can be used or promoted. Removing an item from active memory does not erase its original learning history.</p>
        <StudioButton type="button" sizeVariant="standard" tone="neutral" onClick={() => navigate("/brain-controls")} className="w-full sm:max-w-[300px]">OPEN BRAIN PERSONALIZATION</StudioButton>
      </aside>
    </main>
  )
}

export default BrainKnowledgeMemoryWorkspace
