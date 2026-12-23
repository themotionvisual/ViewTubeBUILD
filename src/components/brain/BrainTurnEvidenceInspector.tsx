import React from "react"
import type { AIBrainConversationTurn } from "../../types"
import { StudioTextInput } from "../../studio-ui"

type Props = {
 activeChannelId: string | null
 turns: AIBrainConversationTurn[]
 loadState?: "loading" | "ready" | "error"
}

type SavedModelInputReceipt = {
 at?: string
 modelInputSnapshot?: {
  evidenceRecords?: unknown
  creatorAnswerEvidenceRecords?: unknown
  producerEvidenceRecords?: unknown
  evidenceSourceReads?: unknown
 }
 evidenceAssessment?: unknown
 evidenceQuestionPlan?: unknown
 retryEvidenceMode?: string
 retryContextContinuity?: string
}

const asObject = (value: unknown): Record<string, unknown> =>
 value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}

const asArray = (value: unknown): unknown[] => Array.isArray(value) ? value : []

const label = (value: unknown): string =>
 typeof value === "string" || typeof value === "number" ? String(value) : "Not recorded"

const pretty = (value: unknown): string => {
 try { return JSON.stringify(value, null, 2) } catch { return String(value) }
}

const receiptFor = (turn: AIBrainConversationTurn): SavedModelInputReceipt | null => {
 const events = asArray(turn.metadata?.interactionLog).map(asObject)
 const matching = events.filter((event) =>
  event.type === "model_input_snapshot" || event.type === "retry_model_input_snapshot",
 )
 const event = matching.at(-1)
 if (!event) return null
 const nested = asObject(event.detail)
 const detail = { ...nested, ...event }
 const snapshot = asObject(detail.modelInputSnapshot)
 return {
  at: typeof event.at === "string" ? event.at : undefined,
  modelInputSnapshot: {
   evidenceRecords: snapshot.evidenceRecords,
   creatorAnswerEvidenceRecords: snapshot.creatorAnswerEvidenceRecords,
   producerEvidenceRecords: snapshot.producerEvidenceRecords,
   evidenceSourceReads: snapshot.evidenceSourceReads,
  },
  evidenceAssessment: detail.evidenceAssessment,
  evidenceQuestionPlan: detail.evidenceQuestionPlan,
  retryEvidenceMode: typeof detail.retryEvidenceMode === "string" ? detail.retryEvidenceMode : undefined,
  retryContextContinuity: typeof detail.retryContextContinuity === "string" ? detail.retryContextContinuity : undefined,
 }
}

const JsonSection: React.FC<{ title: string; value: unknown }> = ({ title, value }) => (
 <section className="grid min-w-0 gap-1 border border-black p-2">
  <h5 className="text-[10px] font-[1000] uppercase">{title}</h5>
  {value === undefined || value === null
   ? <p className="text-[9px] font-bold text-black/60">Field not recorded in this saved receipt; its state is unknown.</p>
   : Array.isArray(value) && value.length === 0
    ? <p className="text-[9px] font-bold text-black/60">Explicitly recorded empty array (0). This is not inferred from a missing field.</p>
    : <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words text-[9px] font-semibold leading-4">{pretty(value)}</pre>}
 </section>
)

export const BrainTurnEvidenceInspector: React.FC<Props> = ({ activeChannelId, turns, loadState = "ready" }) => {
 const [query, setQuery] = React.useState("")
 const scopedTurns = activeChannelId ? turns.filter((turn) => turn.channelId === activeChannelId).slice(0, 20) : []
 const normalizedQuery = query.trim().toLowerCase()
 const visibleTurns = scopedTurns.filter((turn) => !normalizedQuery || [turn.id, turn.rawUserMessage || turn.userText, turn.assistantText, JSON.stringify(turn.metadata?.interactionLog || [])].join(" ").toLowerCase().includes(normalizedQuery))

 if (!activeChannelId) {
  return <p className="text-xs font-bold">Select an active Brain channel to inspect saved turn evidence.</p>
 }
 if (loadState === "loading") return <p role="status" className="text-xs font-bold">Loading saved Brain turns for the active channel…</p>
 if (loadState === "error") return <p role="alert" className="border-2 border-black p-3 text-xs font-bold">Saved turn history could not be read. This is a storage error, not an empty conversation history.</p>
 if (!scopedTurns.length) return <p className="text-xs font-bold">No saved Brain turns are available for this channel.</p>

 return (
  <div data-vt-brain-turn-evidence-inspector="true" className="grid min-w-0 gap-3">
   <header className="grid gap-1">
    <h4 className="text-xs font-[1000] uppercase">BRAIN TURN EVIDENCE INSPECTOR</h4>
    <p className="text-[9px] font-bold text-black/60">READ-ONLY · CANONICAL SAVED CONVERSATION TURNS · NEWEST FIRST</p>
   </header>
   <label className="grid min-w-0 gap-1 text-[9px] font-black uppercase">Search saved turns and receipts
    <StudioTextInput aria-label="Search saved turns and evidence receipts" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="SEARCH TURN, QUESTION, RESPONSE OR EVIDENCE" className="w-full min-w-0" />
   </label>
   {visibleTurns.map((turn) => {
    const receipt = receiptFor(turn)
    const snapshot = receipt?.modelInputSnapshot
    const promptRecords = snapshot?.evidenceRecords
    const creatorRecords = snapshot?.creatorAnswerEvidenceRecords
    const producerRecords = snapshot?.producerEvidenceRecords
    const sourceReads = snapshot?.evidenceSourceReads
    return (
     <article key={turn.id} className="grid min-w-0 gap-2 border-2 border-black p-2" data-turn-id={turn.id}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
       <span className="break-all text-[9px] font-[1000]">{turn.id}</span>
       <span className="text-[9px] font-black uppercase">{label(turn.status)} · {label(turn.updatedAt || turn.createdAt)}</span>
      </div>
      <div className="grid gap-1">
       <p className="text-[9px] font-black uppercase">CREATOR QUESTION</p>
       <p className="break-words text-xs font-bold">{turn.rawUserMessage || turn.userText}</p>
       <p className="text-[9px] font-black uppercase">SAVED BRAIN RESPONSE</p>
       <p className="break-words text-[10px] font-semibold">{turn.assistantText || "No response text saved."}</p>
      </div>
      {receipt ? (
       <>
        <p className="text-[9px] font-bold text-black/60">MODEL INPUT CAPTURED: {label(receipt.at)}{receipt.retryEvidenceMode ? ` · RETRY MODE: ${receipt.retryEvidenceMode}` : ""}{receipt.retryContextContinuity ? ` · ${receipt.retryContextContinuity}` : ""}</p>
        <div className="grid min-w-0 gap-2">
         <JsonSection title={`MODEL-VISIBLE ANALYTICS EVIDENCE${Array.isArray(promptRecords) ? ` · ${promptRecords.length}` : ""}`} value={promptRecords} />
         <JsonSection title={`CREATOR-ANSWER EVIDENCE${Array.isArray(creatorRecords) ? ` · ${creatorRecords.length}` : ""}`} value={creatorRecords} />
         <JsonSection title={`PRODUCER EVIDENCE${Array.isArray(producerRecords) ? ` · ${producerRecords.length}` : ""}`} value={producerRecords} />
         <JsonSection title={`SOURCE READ RECEIPTS${Array.isArray(sourceReads) ? ` · ${sourceReads.length}` : ""}`} value={sourceReads} />
         <JsonSection title="CANONICAL EVIDENCE ASSESSMENT" value={receipt.evidenceAssessment} />
         <JsonSection title="EVIDENCE QUESTION PLAN" value={receipt.evidenceQuestionPlan} />
        </div>
       </>
      ) : (
       <p className="border border-black p-2 text-[10px] font-bold">No model-input evidence receipt was saved for this turn. This is an absence of a saved receipt, not proof that sources returned zero records.</p>
      )}
     </article>
    )
   })}
   {visibleTurns.length === 0 ? <p role="status" className="border border-black p-3 text-xs font-bold">No saved turns match this search.</p> : null}
  </div>
 )
}

export default BrainTurnEvidenceInspector
