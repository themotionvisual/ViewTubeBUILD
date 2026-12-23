import React from "react"
import type {
 CanonicalIntelligenceDatasetManifest,
 CanonicalIntelligenceEvidenceBundle,
 CanonicalIntelligenceDatasetStatus,
} from "../../services/analytics-canon"
import { StudioDropdown, StudioTextInput } from "../../studio-ui"

type Props = {
 activeChannelId: string | null
 bundle: CanonicalIntelligenceEvidenceBundle | null
 authenticatedChannel?: { channelId?: string | null; channelHandle?: string | null } | null
}

const STATUS_OPTIONS: Array<"all" | CanonicalIntelligenceDatasetStatus> = [
 "all", "available", "partial", "stale", "failed", "unavailable",
]

const STATUS_LABEL: Record<CanonicalIntelligenceDatasetStatus, string> = {
 available: "AVAILABLE",
 partial: "PARTIAL",
 stale: "STALE",
 failed: "FAILED",
 unavailable: "UNAVAILABLE",
}

export const filterBrainDatasetHealthManifest = (
 datasets: readonly CanonicalIntelligenceDatasetManifest[],
 query: string,
 status: "all" | CanonicalIntelligenceDatasetStatus,
): CanonicalIntelligenceDatasetManifest[] => {
 const normalizedQuery = query.trim().toLowerCase()
 return datasets.filter((dataset) => {
  if (status !== "all" && dataset.status !== status) return false
  if (!normalizedQuery) return true
  return [
   dataset.id, dataset.label, dataset.description, dataset.status,
   ...dataset.categoryIds, ...dataset.sources, ...dataset.missingMetrics, ...dataset.evidenceRefs,
   ...dataset.columns.map((column) => `${column.key} ${column.label}`),
   ...Object.keys(dataset.metrics), JSON.stringify(dataset.metrics), JSON.stringify(dataset.sampleRows),
  ].join(" ").toLowerCase().includes(normalizedQuery)
 })
}
const DatasetCard: React.FC<{ dataset: CanonicalIntelligenceDatasetManifest; snapshotId: string }> = ({ dataset, snapshotId }) => {
 const metrics = Object.entries(dataset.metrics).slice(0, 6)
 return (
  <article data-dataset-id={dataset.id} className="grid min-w-0 gap-2 border-2 border-black bg-white p-2">
   <header className="flex min-w-0 flex-wrap items-start justify-between gap-2">
    <div className="grid min-w-0 gap-1">
     <h5 className="break-words text-[11px] font-[1000] uppercase">{dataset.label}</h5>
     <p className="break-all text-[9px] font-bold text-black/60">{dataset.id} · {dataset.categoryIds.join(" / ") || "Uncategorised"}</p>
    </div>
    <span className="shrink-0 border border-black px-2 py-1 text-[9px] font-[1000]">{STATUS_LABEL[dataset.status]}</span>
   </header>
   <p className="text-[10px] font-semibold leading-4 text-black/70">{dataset.description}</p>
   <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
    <div><p className="text-[8px] font-black uppercase text-black/55">Rows</p><p className="text-sm font-[1000] tabular-nums">{dataset.rowCount.toLocaleString()}</p></div>
    <div><p className="text-[8px] font-black uppercase text-black/55">Columns</p><p className="text-sm font-[1000] tabular-nums">{dataset.columns.length}</p></div>
    <div><p className="text-[8px] font-black uppercase text-black/55">Evidence refs</p><p className="text-sm font-[1000] tabular-nums">{dataset.evidenceRefs.length}</p></div>
    <div><p className="text-[8px] font-black uppercase text-black/55">Updated</p><p className="break-all text-[9px] font-bold">{dataset.updatedAt || "Not recorded"}</p></div>
   </div>
   {dataset.status === "unavailable" ? (
    <p className="border border-black p-2 text-[9px] font-bold">UNAVAILABLE: the canonical manifest reports zero visible rows for this dataset. This does not establish that an upstream source read succeeded or returned an empty result.</p>
   ) : null}
   {dataset.missingMetrics.length ? (
    <div className="grid gap-1">
     <p className="text-[8px] font-[1000] uppercase">Missing metrics</p>
     <p className="break-words text-[9px] font-bold">{dataset.missingMetrics.join(" · ")}</p>
    </div>
   ) : null}
   <div className="grid gap-1">
    <p className="text-[8px] font-[1000] uppercase">Canonical sources</p>
    <p className="break-words text-[9px] font-bold">{dataset.sources.join(" · ") || "Unknown"}</p>
   </div>
   {metrics.length ? (
    <div className="grid gap-1">
     <p className="text-[8px] font-[1000] uppercase">Canonical manifest metric summaries · not derived from preview rows</p>
     <div className="grid min-w-0 gap-1">
      {metrics.map(([key, metric]) => (
       <div key={key} className="flex min-w-0 flex-wrap justify-between gap-2 border-t border-black/20 pt-1 text-[9px]">
        <span className="font-black">{key}</span>
        <span className="font-semibold tabular-nums">n={metric.count} · sum={metric.sum} · avg={metric.average} · min={metric.minimum} · max={metric.maximum}</span>
       </div>
      ))}
     </div>
    </div>
   ) : null}
   <p className="break-all border-t border-black/20 pt-1 text-[8px] font-bold text-black/55">SNAPSHOT {snapshotId} · {dataset.evidenceRefs.length} MANIFEST REFS{dataset.evidenceRefs.length ? ` · ${dataset.evidenceRefs.join(" · ")}` : " · none recorded"}</p>
  </article>
 )
}

const normalizeHandle = (value?: string | null): string | null => {
 const normalized = String(value || "").trim().replace(/^@/, "").toLowerCase()
 return normalized || null
}

export const BrainDatasetHealthExplorer: React.FC<Props> = ({ activeChannelId, bundle, authenticatedChannel }) => {
 const [query, setQuery] = React.useState("")
 const [status, setStatus] = React.useState<"all" | CanonicalIntelligenceDatasetStatus>("all")

 if (!activeChannelId) {
  return <p className="text-xs font-bold">Select an active Brain channel to inspect its VT-SYNC dataset health.</p>
 }
 if (!bundle) {
  return <p className="border-2 border-black p-3 text-xs font-bold">No canonical VT-SYNC snapshot is currently available for inspection.</p>
 }
 if (!bundle.channelId) {
  return <p className="border-2 border-black p-3 text-xs font-bold">The current VT-SYNC snapshot cannot verify its channel identity. Dataset details are hidden to prevent cross-channel attribution.</p>
 }
 const authenticatedId = authenticatedChannel?.channelId || null
 const authenticatedHandle = normalizeHandle(authenticatedChannel?.channelHandle)
 const matchesById = bundle.channelId === activeChannelId
 const matchesAuthenticatedHandle = Boolean(authenticatedId && bundle.channelId === authenticatedId && authenticatedHandle && normalizeHandle(activeChannelId) === authenticatedHandle)
 if (!matchesById && !matchesAuthenticatedHandle) {
  return <p className="border-2 border-black p-3 text-xs font-bold">The current VT-SYNC snapshot belongs to a different channel. Dataset details are hidden until the snapshot channel matches the active Brain channel.</p>
 }

 const datasets = filterBrainDatasetHealthManifest(bundle.datasets, query, status)

 return (
  <section data-vt-brain-dataset-health="true" className="grid w-full min-w-0 gap-3">
   <header className="grid min-w-0 gap-1">
    <h4 className="text-xs font-[1000] uppercase">VT-SYNC DATASET HEALTH</h4>
    <p className="break-all text-[9px] font-bold text-black/60">CHANNEL {bundle.channelName || bundle.channelId} · {bundle.channelId} · SNAPSHOT {bundle.snapshotId} · CAPTURED {bundle.capturedAt} · WINDOW {bundle.selectedWindow}</p>
    <p className="text-[9px] font-bold text-black/60">Canonical manifest coverage; not a live upstream connectivity check. Snapshot refresh is controlled by VT-SYNC. Row counts and metric summaries are distinct from the bounded sample rows shown in this manifest.</p>
   </header>
   <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
    {([
     ["TOTAL", bundle.coverage.total],
     ["AVAILABLE", bundle.coverage.available],
     ["PARTIAL", bundle.coverage.partial],
     ["STALE", bundle.coverage.stale],
     ["FAILED", bundle.coverage.failed],
     ["UNAVAILABLE", bundle.coverage.unavailable],
    ] as const).map(([label, value]) => (
     <div key={label} className="min-w-0 border-2 border-black p-2">
      <p className="text-[8px] font-[1000] uppercase">{label}</p>
      <p className="text-xl font-[1000] tabular-nums">{value}</p>
     </div>
    ))}
   </div>
   <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(150px,220px)]">
    <label className="grid min-w-0 gap-1 text-[9px] font-[1000] uppercase">
     Search datasets
     <StudioTextInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="SEARCH DATASETS, METRICS OR SOURCES" aria-label="Search datasets, metrics or sources" className="w-full min-w-0" />
    </label>
    <label className="grid min-w-0 gap-1 text-[9px] font-[1000] uppercase">
     Health status
     <StudioDropdown ariaLabel="Filter datasets by health status" value={status} onChange={(value) => setStatus(value as typeof status)} sizeVariant="standard" options={STATUS_OPTIONS.map((option) => ({ value: option, label: option === "all" ? "ALL STATUSES" : STATUS_LABEL[option] }))} />
    </label>
   </div>
   <p className="text-[9px] font-bold text-black/60" aria-live="polite">{datasets.length} OF {bundle.datasets.length} CANONICAL DATASETS</p>
   {datasets.length ? (
    <div className="grid min-w-0 gap-2">
     {datasets.map((dataset) => <DatasetCard key={dataset.id} dataset={dataset} snapshotId={bundle.snapshotId} />)}
    </div>
   ) : (
    <p className="border border-black p-3 text-xs font-bold">No datasets match the current search and health filter.</p>
   )}
  </section>
 )
}

export default BrainDatasetHealthExplorer
