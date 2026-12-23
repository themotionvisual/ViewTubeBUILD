import React from "react"
import { assessBrainEvidence } from "../../services/brain/BrainEvidenceAssessment"
import type { BrainTrace } from "../../services/brain/BrainTrace"
import type { EvidenceRecord } from "../../services/brain/EvidenceRecord"
import { StudioDropdown, StudioTextInput } from "../../studio-ui"

type Props = {
 activeChannelId: string | null
 traces: BrainTrace[]
}

const dateLabel = (value?: string | null): string =>
 value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString() : "Not recorded"

const recordSearchText = (record: EvidenceRecord): string => [
 record.id,
 record.owner,
 record.sourceRef,
 record.sourceSnapshotId || "",
 record.datasetId || "",
 record.metric || "",
 record.value === null || record.value === undefined ? "" : String(record.value),
 record.coverage === null || record.coverage === undefined ? "" : String(record.coverage),
 record.epistemicState,
 record.limitations?.join(" ") || "",
 record.missingness?.join(" ") || "",
 record.assetId || "", record.projectId || "", record.contentBuildId || "", record.videoId || "",
 record.provenance.evidenceIds.join(" "), record.provenance.sourceRoute || "", record.provenance.sourceVersion || "",
 record.window?.kind || "", record.window?.start || "", record.window?.end || "", record.entityType || "", record.entityId || "",
].join(" ").toLocaleLowerCase()

export const BrainEvidenceExplorer: React.FC<Props> = ({ activeChannelId, traces }) => {
 const [traceQuery, setTraceQuery] = React.useState("")
 const [recordQuery, setRecordQuery] = React.useState("")
 const [ownerFilter, setOwnerFilter] = React.useState("all")
 const [stateFilter, setStateFilter] = React.useState("all")
 const scopedTraces = React.useMemo(
  () => activeChannelId ? traces.filter((trace) => trace.channelId === activeChannelId) : [],
  [activeChannelId, traces],
 )
 const filteredTraces = React.useMemo(() => {
  const query = traceQuery.trim().toLocaleLowerCase()
  return scopedTraces.filter((trace) => !query || [
   trace.id, trace.intent || "", trace.kind, trace.status, trace.outputRef || "",
   trace.evidence.requested.join(" "), trace.evidence.returned.join(" "), trace.evidence.missing.join(" "),
   (trace.evidence.records || []).map(recordSearchText).join(" "),
  ].join(" ").toLocaleLowerCase().includes(query))
 }, [scopedTraces, traceQuery])
 const [selectedTraceId, setSelectedTraceId] = React.useState<string | null>(null)
 const selectedTrace = filteredTraces.find((trace) => trace.id === selectedTraceId) || filteredTraces[0] || null
 const records = React.useMemo(() => selectedTrace?.evidence.records ?? [], [selectedTrace])
 const inScopeRecords = React.useMemo(() => records.filter((record) => !record.channelId || record.channelId === activeChannelId), [activeChannelId, records])
 const foreignRecords = records.filter((record) => Boolean(record.channelId && record.channelId !== activeChannelId))
 const assessment = React.useMemo(() => inScopeRecords.length ? assessBrainEvidence({ records: inScopeRecords, expectedChannelId: activeChannelId }) : null, [activeChannelId, inScopeRecords])
 React.useEffect(() => { setRecordQuery(""); setOwnerFilter("all"); setStateFilter("all") }, [activeChannelId, selectedTrace?.id])
 const visibleRecords = records.filter((record) => {
  const query = recordQuery.trim().toLocaleLowerCase()
  if (ownerFilter !== "all" && record.owner !== ownerFilter) return false
  if (stateFilter !== "all" && record.epistemicState !== stateFilter) return false
  return !query || recordSearchText(record).includes(query)
 })

 return (
  <section data-vt-brain-evidence-explorer="true" aria-label="Brain Evidence Explorer" className="grid min-w-0 gap-3">
   <header className="grid min-w-0 gap-1 border-b-[3px] border-black pb-2">
    <h3 className="text-sm font-[1000] uppercase tracking-tight">BRAIN EVIDENCE EXPLORER</h3>
    <p className="text-[10px] font-bold leading-4 text-black/65">
     Read-only inspection of evidence records captured on Brain operation traces. This view does not refresh sources or create evidence.
    </p>
   </header>

   {!activeChannelId ? (
    <p role="status" className="border-2 border-black bg-[#FFDD00]/30 p-3 text-xs font-black">
     Select an active Brain channel to inspect evidence. Cross-channel trace listing is disabled.
    </p>
   ) : (
    <>
     <div className="grid min-w-0 gap-2 sm:grid-cols-3">
      <div className="border-2 border-black p-2">
       <span className="block text-[9px] font-black uppercase">Channel-scoped traces</span>
       <strong className="text-xl font-[1000] tabular-nums">{scopedTraces.length}</strong>
      </div>
      <div className="border-2 border-black p-2">
       <span className="block text-[9px] font-black uppercase">Records in selected trace</span>
       <strong className="text-xl font-[1000] tabular-nums">{records.length}</strong>
      </div>
      <div className="border-2 border-black p-2">
       <span className="block text-[9px] font-black uppercase">Evidence assessment</span>
       <strong className="text-xl font-[1000] uppercase">{!selectedTrace ? "—" : records.length === 0 ? "NOT ASSESSED" : foreignRecords.length ? "SCOPE MISMATCH" : assessment?.verdict || "NOT ASSESSED"}</strong>
      </div>
     </div>

     <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <section className="grid min-w-0 content-start gap-2">
       <label className="grid gap-1 text-[9px] font-black uppercase">
        Find a trace
        <StudioTextInput aria-label="Find a Brain evidence trace" value={traceQuery} onChange={(event) => setTraceQuery(event.target.value)} placeholder="SEARCH INTENT, TRACE ID, SOURCE OR OUTPUT" className="w-full min-w-0" />
       </label>
       <div className="grid max-h-[420px] min-w-0 gap-1 overflow-y-auto" aria-label="Channel trace list">
        {filteredTraces.length ? filteredTraces.map((trace) => {
         const active = selectedTrace?.id === trace.id
         return (
          <button
           key={trace.id}
           type="button"
           aria-pressed={active}
           onClick={() => setSelectedTraceId(trace.id)}
           className={`grid min-w-0 gap-1 border-2 border-black p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-black ${active ? "bg-[#36E0F6]/25" : "bg-white hover:bg-black/5"}`}
          >
           <span className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-[9px] font-black uppercase">
            <span>{trace.kind} · {trace.status === "complete" && trace.evidence.records === undefined ? "COMPLETE · NO EVIDENCE RECEIPT" : trace.status === "complete" && trace.evidence.records.length === 0 ? "COMPLETE · ZERO TYPED RECORDS" : trace.status}</span>
            <span>{dateLabel(trace.createdAt)}</span>
           </span>
           <span className="break-words text-xs font-bold">{trace.intent || "No intent recorded"}</span>
           <span className="break-all text-[8px] font-bold text-black/55">{trace.id}</span>
           <span className="text-[9px] font-black uppercase">{trace.evidence.records === undefined ? "typed receipt not captured" : `${trace.evidence.records.length} typed records captured`} · {trace.evidence.missing.length} missing refs</span>
          </button>
         )
        }) : (
         <p role="status" className="border-2 border-dashed border-black/40 p-3 text-xs font-bold">
          No trace evidence is available for this channel and search. This does not establish that the underlying sources are empty.
         </p>
        )}
       </div>
      </section>

      <section className="grid min-w-0 content-start gap-3">
       {selectedTrace ? (
        <>
         <div className="grid min-w-0 gap-1 border-2 border-black p-2">
          <h4 className="text-[10px] font-[1000] uppercase">Selected operation</h4>
          <p className="break-all text-[9px] font-bold">{selectedTrace.id}</p>
          <p className="text-xs font-bold">{selectedTrace.intent || "No intent recorded"}</p>
          <p className="break-words text-[9px] font-semibold text-black/65">
           {selectedTrace.evidence.requested.length} requested · {selectedTrace.evidence.returned.length} returned · {selectedTrace.evidence.missing.length} missing
          </p>
          {selectedTrace.outputRef ? <p className="break-all text-[9px] font-bold">OUTPUT REF: {selectedTrace.outputRef}</p> : null}
         </div>

         <div className="grid min-w-0 gap-2">
          <h4 className="text-[10px] font-[1000] uppercase">Source requests recorded on this trace</h4>
          {selectedTrace.evidence.requested.length ? (
           <div className="flex min-w-0 flex-wrap gap-1">
            {selectedTrace.evidence.requested.map((item) => <span key={item} className="max-w-full break-all border border-black px-2 py-1 text-[9px] font-bold">{item}</span>)}
           </div>
          ) : <p className="text-[10px] font-bold text-black/55">No requested source classes were recorded.</p>}
          {selectedTrace.evidence.missing.length ? (
           <p className="border-2 border-black bg-[#FFDD00]/25 p-2 text-[10px] font-bold">
            Missing references: {selectedTrace.evidence.missing.join(", ")}
           </p>
          ) : null}
         </div>

         <div className="grid min-w-0 gap-2 border-t-2 border-black pt-2">
          <h4 className="text-[10px] font-[1000] uppercase">CANONICAL EVIDENCE ASSESSMENT · IN-SCOPE RECORDS</h4>
          {records.length === 0 ? <p className="text-[10px] font-bold">NOT ASSESSED: no typed evidence records were captured. A missing typed receipt is not a successful empty source read.</p> : null}
          {foreignRecords.length ? <p className="border-2 border-black bg-[#FFDD00]/25 p-2 text-[10px] font-bold">SCOPE MISMATCH: {foreignRecords.length} record(s) name another channel. They remain visible for diagnosis but are excluded from the active-channel assessment.</p> : null}
          {assessment ? <><p className="text-[10px] font-bold">{assessment.value}</p>{assessment.meaning.map((meaning) => <p key={meaning} className="break-words border border-black/30 p-2 text-[9px] font-bold">{meaning}</p>)}</> : null}
          {assessment?.byOwner.length ? (
           <div className="grid min-w-0 gap-1">
            {assessment?.byOwner.map((dossier) => (
             <div key={dossier.owner} className="flex min-w-0 flex-wrap items-center justify-between gap-2 border border-black px-2 py-1 text-[9px] font-bold">
              <span>{dossier.owner}</span>
              <span>{dossier.usability.toUpperCase()} · {dossier.usableCount}/{dossier.recordCount} usable</span>
             </div>
            ))}
           </div>
          ) : null}
         </div>

         <div className="grid min-w-0 gap-2">
          <h4 className="text-[10px] font-[1000] uppercase">Evidence record filters</h4>
          <label className="grid gap-1 text-[9px] font-black uppercase">
           Search records
           <StudioTextInput aria-label="Search evidence records" value={recordQuery} onChange={(event) => setRecordQuery(event.target.value)} placeholder="SEARCH IDS, METRICS, SCOPE OR PROVENANCE" className="w-full min-w-0" />
          </label>
          <div className="grid min-w-0 grid-cols-2 gap-2">
           <label className="grid gap-1 text-[9px] font-black uppercase">
            Owner
            <StudioDropdown ariaLabel="Filter evidence by owner" value={ownerFilter} onChange={setOwnerFilter} sizeVariant="standard" options={[{ value: "all", label: "ALL OWNERS" }, ...Array.from(new Set(records.map((record) => record.owner))).sort().map((owner) => ({ value: owner, label: owner.toUpperCase() }))]} />
           </label>
           <label className="grid gap-1 text-[9px] font-black uppercase">
            Epistemic state
            <StudioDropdown ariaLabel="Filter evidence by epistemic state" value={stateFilter} onChange={setStateFilter} sizeVariant="standard" options={[{ value: "all", label: "ALL STATES" }, ...Array.from(new Set(records.map((record) => record.epistemicState))).sort().map((state) => ({ value: state, label: state }))]} />
           </label>
          </div>
         </div>

         {visibleRecords.length ? visibleRecords.map((record) => {
          const dossier = record.channelId && record.channelId !== activeChannelId ? undefined : assessment?.byOwnerRecord[record.owner]
          return (
           <details key={record.id} className="min-w-0 border-2 border-black bg-white">
            <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-black">
             <span className="min-w-0">
              <span className="block break-all text-[9px] font-[1000]">{record.id}</span>
              <span className="block text-[9px] font-bold text-black/60">{record.owner} · {record.metric || record.datasetId || "Unlabelled record"}</span>
             </span>
             <span className="border border-black px-2 py-1 text-[8px] font-black">{record.epistemicState}</span>
            </summary>
            <div className="grid min-w-0 gap-2 border-t-2 border-black p-2">
             <div className="grid min-w-0 grid-cols-2 gap-1 text-[9px] font-bold">
              <p className="break-words">VALUE: {record.value === null || record.value === undefined ? "Unknown" : String(record.value)} {record.unit || ""}</p>
              <p>COVERAGE: {typeof record.coverage === "number" ? record.coverage : "Not recorded"}</p>
              <p>FRESHNESS: {record.freshness}</p>
              <p className="break-all">SOURCE: {record.sourceRef}</p>
              <p className="break-all">SNAPSHOT: {record.sourceSnapshotId || "Not recorded"}</p>
              <p>OBSERVED: {dateLabel(record.observedAt)}</p>
              <p>UPDATED: {dateLabel(record.updatedAt)}</p>
              <p>CHANNEL: {record.channelId || "Not recorded"}</p>
              <p>PROJECT: {record.projectId || "Not recorded"}</p>
              <p>CONTENT BUILD: {record.contentBuildId || "Not recorded"}</p>
              <p>VIDEO: {record.videoId || "Not recorded"}</p>
              <p>WINDOW: {record.window?.kind || "Not recorded"}{record.window?.start || record.window?.end ? ` · ${record.window.start || "?"} → ${record.window.end || "?"}` : ""}</p>
              <p>DATASET: {record.datasetId || "Not recorded"}</p>
              <p>ENTITY: {record.entityType || "Not recorded"} · {record.entityId || "Not recorded"}</p>
              <p>POPULATION: {record.population || "Not recorded"}</p>
              <p>FORMAT: {record.format || "Not recorded"}</p>
              <p>GEOGRAPHY: {record.geography || "Not recorded"}</p>
              <p>AGGREGATION: {record.aggregation || "Not recorded"}</p>
              <p>AVAILABILITY: {record.availability || "Not recorded"}</p>
              {typeof record.confidence === "number" ? <p>RECORDED CONFIDENCE: {record.confidence}</p> : null}
              {dossier ? <p>OWNER ASSESSMENT: {dossier.usability}</p> : null}
             </div>
             <div className="grid min-w-0 gap-1">
              <p className="text-[9px] font-black uppercase">Provenance references</p>
              {record.provenance.evidenceIds.length ? record.provenance.evidenceIds.map((id) => <p key={id} className="break-all border border-black/20 p-1 text-[9px] font-bold">{id}</p>) : <p className="text-[9px] font-bold text-black/55">No provenance IDs recorded.</p>}
              {record.provenance.sourceRoute ? <p className="break-all text-[9px] font-bold">SOURCE ROUTE: {record.provenance.sourceRoute}</p> : null}
              {record.provenance.sourceVersion ? <p className="text-[9px] font-bold">SOURCE VERSION: {record.provenance.sourceVersion}</p> : null}
             </div>
             {record.missingness?.length ? <p className="break-words border-2 border-black bg-[#FFDD00]/25 p-2 text-[9px] font-bold">MISSINGNESS: {record.missingness.join(" · ")}</p> : null}
             {record.limitations?.length ? <p className="break-words border-2 border-black bg-[#FF7497]/15 p-2 text-[9px] font-bold">LIMITATIONS: {record.limitations.join(" · ")}</p> : null}
            </div>
           </details>
          )
         }) : (
          <p role="status" className="border-2 border-dashed border-black/40 p-3 text-xs font-bold">No records match these filters.</p>
         )}

         {assessment?.links.length ? (
          <div className="grid min-w-0 gap-1 border-t-2 border-black pt-2">
           <h4 className="text-[10px] font-[1000] uppercase">Cross-record provenance links</h4>
           {assessment!.links.slice(0, 30).map((link) => (
            <p key={`${link.fromId}:${link.toId}`} className="break-all text-[9px] font-bold">
             {link.fromId} → {link.toId} · {link.status}{link.toOwner ? ` · ${link.toOwner}` : ""}
            </p>
           ))}
           {assessment!.links.length > 30 ? <p className="text-[9px] font-bold">Showing 30 of {assessment!.links.length} links.</p> : null}
          </div>
         ) : null}
        </>
       ) : (
        <p role="status" className="border-2 border-dashed border-black/40 p-3 text-xs font-bold">No trace evidence is available for this channel. This is not proof that underlying evidence sources are empty.</p>
       )}
       {selectedTrace && records.length === 0 ? (
        <p role="status" className="border-2 border-black bg-[#FFDD00]/25 p-3 text-[10px] font-bold">
         {selectedTrace.evidence.records === undefined ? "No typed evidence records were captured in this trace. No typed evidence receipt was captured, and this does not mean the source was read successfully and returned zero records." : "An explicit typed evidence receipt contains zero records. This does not establish that every requested source was read successfully."}
        </p>
       ) : null}
      </section>
     </div>
    </>
   )}
  </section>
 )
}

export default BrainEvidenceExplorer
