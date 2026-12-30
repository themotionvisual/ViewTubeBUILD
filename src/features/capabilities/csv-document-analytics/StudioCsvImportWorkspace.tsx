import React, { useCallback, useMemo, useRef, useState } from "react"
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Upload,
  X,
} from "lucide-react"
import { useBrain } from "../../../context/useBrain"
import {
  buildCsvFilesWithTags,
  expandCsvAndZipFiles,
} from "../../../services/DataEngine"
import {
  canonicalRowsToMasterTableRows,
  getMasterRows,
} from "../../../services/analytics/Selectors"
import {
  buildStudioCsvMergeAudit,
  summarizeStudioCsvMergeCoverage,
} from "../../../services/analytics/studio-csv/studioCsvMergeAudit"
import {
  diffMasterColumnReveal,
  evaluateMasterColumnReveal,
  summarizeMasterColumnReveal,
  MASTER_PRIORITY_REVEAL_HEADERS,
} from "../../../services/analytics/masterTableColumnReveal"
import type { AnalyticsWindow } from "../../../services/analytics-canon"
import {
  summarizeStudioCsvPackages,
  type StudioCsvFileSummary,
} from "./studioCsvImportSummary"

const WINDOW_OPTIONS: AnalyticsWindow[] = ["7d", "28d", "90d", "365d", "lifetime"]

const WINDOW_LABELS: Record<string, string> = {
  "7d": "7 days",
  "28d": "28 days",
  "90d": "90 days",
  "365d": "365 days",
  lifetime: "Lifetime",
}

const PRIORITY_LABELS: Array<{ key: "stw" | "ctr" | "impressions" | "avp"; label: string }> = [
  { key: "stw", label: "Stayed to watch" },
  { key: "ctr", label: "Thumbnail CTR" },
  { key: "impressions", label: "Impressions" },
  { key: "avp", label: "Avg % viewed" },
]

const SOURCE_LABELS: Record<string, string> = {
  csv_only: "CSV only",
  sync_only: "API only",
  both: "API + CSV",
  derived: "Derived",
}

const pillClass =
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"

const formatNumber = (value: number): string =>
  Number.isFinite(value) ? value.toLocaleString() : "-"

const FileBadge: React.FC<{ children: React.ReactNode; tone?: "on" | "off" | "neutral" }> = ({
  children,
  tone = "neutral",
}) => {
  const toneClass =
    tone === "on"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : tone === "off"
        ? "border-black/10 bg-black/5 opacity-60 dark:border-white/15 dark:bg-white/10"
        : "border-black/15 bg-white/60 dark:border-white/15 dark:bg-white/5"
  return <span className={`${pillClass} ${toneClass}`}>{children}</span>
}

const PriorityChips: React.FC<{ file: StudioCsvFileSummary }> = ({ file }) => (
  <div className="flex flex-wrap gap-1.5">
    {PRIORITY_LABELS.map(({ key, label }) => (
      <FileBadge key={key} tone={file.priority[key] ? "on" : "off"}>
        {file.priority[key] ? <CheckCircle2 size={11} /> : <X size={11} />}
        {label}
      </FileBadge>
    ))}
  </div>
)

const FileRow: React.FC<{ file: StudioCsvFileSummary; onRemove: () => void }> = ({
  file,
  onRemove,
}) => (
  <li className="flex flex-col gap-2 rounded-lg border p-3">
    <div className="flex items-start gap-2">
      <FileText size={16} className="mt-0.5 shrink-0 opacity-60" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" title={file.name}>
          {file.name}
        </p>
        <p className="text-[11px] opacity-60">
          {file.role.replace(/_/g, " ")} · {file.shape.replace(/_/g, " ")} · {file.windowLabel} ·{" "}
          {formatNumber(file.rowCount)} rows · {file.columnCount} cols
          {file.mappedMetricCount > 0 ? ` · ${file.mappedMetricCount} metrics mapped` : ""}
        </p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="rounded p-1 opacity-50 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
      >
        <X size={14} />
      </button>
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <FileBadge>{file.tag.replace(/_/g, " ")}</FileBadge>
      <FileBadge>{file.category.replace(/_/g, " ")}</FileBadge>
      <FileBadge tone={file.studioShaped ? "on" : "off"}>
        {file.studioShaped ? "Studio format" : "Generic CSV"}
      </FileBadge>
      <FileBadge tone={file.contentSurface === "shorts" ? "on" : "neutral"}>
        {file.contentSurface.replace(/_/g, " ")}
      </FileBadge>
      {file.isPrimaryTableData ? <FileBadge tone="on">primary table</FileBadge> : null}
    </div>
    <PriorityChips file={file} />
    {file.unmappedHeaders.length > 0 ? (
      <p className="text-[11px] opacity-60">
        Unmapped columns: {file.unmappedHeaders.slice(0, 6).join(", ")}
        {file.unmappedHeaders.length > 6 ? ` +${file.unmappedHeaders.length - 6}` : ""}
      </p>
    ) : null}
  </li>
)

export const StudioCsvImportWorkspace: React.FC = () => {
  // Uploads land in the shared CSV store the master tables read from, so a file
  // added here immediately feeds the master data tables and their columns.
  const { brain, updateBrain, setResearchLabState } = useBrain()
  const csvStore = brain.channelyticsState.csvFiles
  const files = useMemo(() => csvStore ?? [], [csvStore])
  const setFiles = useCallback(
    (next: typeof files) => {
      updateBrain({ channelyticsState: { ...brain.channelyticsState, csvFiles: next } })
      setResearchLabState({ csvFiles: next })
    },
    [brain.channelyticsState, setResearchLabState, updateBrain],
  )
  const [isReading, setIsReading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [windowKey, setWindowKey] = useState<AnalyticsWindow>("lifetime")
  const inputRef = useRef<HTMLInputElement>(null)

  const ingest = useCallback(async (incoming: FileList | File[]) => {
    const list = Array.from(incoming)
    if (list.length === 0) return
    setIsReading(true)
    setError(null)
    try {
      const { csvFiles } = await expandCsvAndZipFiles(list)
      if (csvFiles.length === 0) {
        setError("No CSV files were found in that selection. Studio exports can be uploaded as CSV files or a ZIP of them.")
        return
      }
      const tagged = await buildCsvFilesWithTags(csvFiles, "auto")
      setFiles([...(csvStore ?? []), ...tagged])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong while reading those files.")
    } finally {
      setIsReading(false)
    }
  }, [csvStore, setFiles])

  const plan = useMemo(() => summarizeStudioCsvPackages(files), [files])

  const apiRows = useMemo(() => canonicalRowsToMasterTableRows(getMasterRows(windowKey, "api")), [
    windowKey,
  ])
  const mergedRows = useMemo(
    () =>
      canonicalRowsToMasterTableRows(
        getMasterRows(windowKey, files.length > 0 ? "hybrid" : "api", files),
      ),
    [windowKey, files],
  )

  const mergedReveal = useMemo(
    () => summarizeMasterColumnReveal(evaluateMasterColumnReveal({ rows: mergedRows })),
    [mergedRows],
  )
  const revealDelta = useMemo(
    () =>
      diffMasterColumnReveal(
        evaluateMasterColumnReveal({ rows: apiRows }),
        evaluateMasterColumnReveal({ rows: mergedRows }),
      ),
    [apiRows, mergedRows],
  )

  const audit = useMemo(
    () => buildStudioCsvMergeAudit(getMasterRows(windowKey, files.length > 0 ? "hybrid" : "api", files)),
    [windowKey, files],
  )
  const priorityAudit = useMemo(() => summarizeStudioCsvMergeCoverage(audit), [audit])

  const apiCoveredMetrics = useMemo(() => {
    const covered = new Set<string>()
    apiRows.forEach((row) => {
      const cells = (row as Record<string, unknown>).__metricCells as
        | Record<string, { status?: string }>
        | undefined
      Object.entries(cells ?? {}).forEach(([key, cell]) => {
        if (cell?.status !== "unavailable") covered.add(key)
      })
    })
    return covered
  }, [apiRows])

  const removeFile = (id: string) =>
    setFiles(files.filter((file) => file.id !== id))
  const clearAll = () => setFiles([])

  return (
    <div className="flex flex-col gap-5">
      <section
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          void ingest(event.dataTransfer.files)
        }}
        className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? "border-emerald-500/60 bg-emerald-500/5"
            : "border-black/15 dark:border-white/20"
        }`}
      >
        <Upload size={22} className="opacity-60" />
        <div>
          <p className="text-sm font-medium">Upload YouTube Studio CSV exports</p>
          <p className="text-xs opacity-60">
            Drop the whole export folder as a ZIP, or individual files such as Table data.csv,
            Chart data.csv, Totals.csv and Audience retention.csv.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isReading}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/10"
          >
            {isReading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            {isReading ? "Reading files" : "Choose files"}
          </button>
          {files.length > 0 ? (
            <button
              type="button"
              onClick={clearAll}
              className="rounded-md border px-3 py-1.5 text-sm opacity-70 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
            >
              Clear upload
            </button>
          ) : null}
          <label className="inline-flex items-center gap-2 text-xs opacity-70">
            Window
            <select
              value={windowKey}
              onChange={(event) => setWindowKey(event.target.value as AnalyticsWindow)}
              className="rounded border bg-transparent px-2 py-1 text-xs"
            >
              {WINDOW_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {WINDOW_LABELS[option]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".csv,.zip"
          className="hidden"
          onChange={(event) => {
            if (event.target.files) void ingest(event.target.files)
            event.target.value = ""
          }}
        />
        {error ? (
          <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
            <AlertTriangle size={13} /> {error}
          </p>
        ) : null}
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Packages", value: plan.packageCount },
          { label: "Files", value: plan.fileCount },
          { label: "Studio-format files", value: plan.studioFileCount },
          { label: "Parsed rows", value: plan.totalRows },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border p-3">
            <p className="text-[11px] uppercase tracking-wide opacity-60">{stat.label}</p>
            <p className="text-lg font-semibold">{formatNumber(stat.value)}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Activity size={15} /> CSV-critical statistics in this upload
        </h2>
        <div className="flex flex-wrap gap-2">
          {PRIORITY_LABELS.map(({ key, label }) => {
            const fileHits = plan.priorityCoverage[key] ?? 0
            return (
              <FileBadge key={key} tone={fileHits > 0 ? "on" : "off"}>
                {fileHits > 0 ? <CheckCircle2 size={11} /> : <X size={11} />}
                {label}
                {fileHits > 0 ? ` · ${fileHits} file${fileHits === 1 ? "" : "s"}` : ""}
              </FileBadge>
            )
          })}
        </div>
        <p className="text-xs opacity-60">
          Stayed to watch exists only in Studio exports, so it can only reach the master tables
          through this upload. CTR, impressions and average percentage viewed prefer the synced
          API value and fall back to CSV.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Database size={15} /> Organised import packages
        </h2>
        {plan.packages.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-xs opacity-60">
            No files yet. Upload a Studio export to see how its files group into report packages.
          </p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {plan.packages.map((pack) => (
              <article key={pack.packageId} className="rounded-xl border p-3">
                <header className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="min-w-0 flex-1 truncate text-sm font-medium" title={pack.packageName}>
                    {pack.packageName}
                  </h3>
                  <FileBadge>{WINDOW_LABELS[pack.windowLabel] || pack.windowLabel}</FileBadge>
                  <FileBadge>{formatNumber(pack.totalRows)} rows</FileBadge>
                  {pack.primaryFileCount > 0 ? (
                    <FileBadge tone="on">{pack.primaryFileCount} primary</FileBadge>
                  ) : (
                    <FileBadge tone="off">no table data</FileBadge>
                  )}
                </header>
                <ul className="flex flex-col gap-2">
                  {pack.files.map((file) => (
                    <FileRow key={file.id} file={file} onRemove={() => removeFile(file.id)} />
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Eye size={15} /> Master table columns this data unlocks
        </h2>
        <p className="text-xs opacity-60">
          {mergedReveal.revealedCount} of {mergedReveal.revealedCount + mergedReveal.hiddenCount}{" "}
          master columns can be filled at the {WINDOW_LABELS[windowKey]} window.
          {revealDelta.newlyRevealed.length > 0
            ? ` This upload reveals ${revealDelta.newlyRevealed.join(", ")}.`
            : files.length > 0
              ? " This upload adds no new columns beyond the synced API data."
              : ""}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {MASTER_PRIORITY_REVEAL_HEADERS.map((header) => {
            const entry = mergedReveal.entries.find((candidate) => candidate.header === header)
            const isNew = revealDelta.newlyRevealed.includes(header)
            const apiHas = entry?.canonicalMetricKey
              ? apiCoveredMetrics.has(entry.canonicalMetricKey)
              : false
            return (
              <div
                key={header}
                className={`flex items-center gap-2 rounded-lg border p-3 ${
                  entry?.revealed ? "" : "opacity-60"
                }`}
              >
                {entry?.revealed ? (
                  <Eye size={15} className="text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <EyeOff size={15} className="opacity-50" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{header}</p>
                  <p className="text-[11px] opacity-60">
                    {entry?.revealed
                      ? `${formatNumber(entry.populatedRows)} rows · ${
                          SOURCE_LABELS[entry.sourceCapability || ""] || "source agnostic"
                        }`
                      : "no values yet"}
                    {isNew ? " · revealed by this upload" : apiHas ? " · already from API" : ""}
                  </p>
                </div>
                <FileBadge tone={entry?.revealed ? "on" : "off"}>
                  {entry?.revealed ? "visible" : "hidden"}
                </FileBadge>
              </div>
            )
          })}
        </div>
        {mergedReveal.hiddenCount > 0 ? (
          <details className="rounded-lg border p-3 text-xs">
            <summary className="cursor-pointer opacity-70">
              {mergedReveal.hiddenCount} columns still hidden
            </summary>
            <p className="mt-2 opacity-60">{mergedReveal.hiddenHeaders.join(", ")}</p>
          </details>
        ) : null}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <CheckCircle2 size={15} /> Merge result for CSV-critical metrics
        </h2>
        <p className="text-xs opacity-60">
          {formatNumber(audit.rowCount)} master rows inspected · {formatNumber(audit.apiRowCount)} API
          only · {formatNumber(audit.csvRowCount)} CSV only · {formatNumber(audit.hybridRowCount)}{" "}
          merged.
        </p>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="bg-black/5 dark:bg-white/10">
              <tr>
                <th className="px-3 py-2 font-medium">Metric</th>
                <th className="px-3 py-2 font-medium">Authority</th>
                <th className="px-3 py-2 font-medium">From API</th>
                <th className="px-3 py-2 font-medium">From CSV</th>
                <th className="px-3 py-2 font-medium">Missing</th>
                <th className="px-3 py-2 font-medium">Coverage</th>
              </tr>
            </thead>
            <tbody>
              {priorityAudit.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-3 opacity-60">
                    No CSV-critical metrics in the current rows.
                  </td>
                </tr>
              ) : (
                priorityAudit.map((metric) => (
                  <tr key={metric.metricKey} className="border-t">
                    <td className="px-3 py-2">{metric.label}</td>
                    <td className="px-3 py-2">
                      <FileBadge tone={metric.authority === "csv" ? "on" : "neutral"}>
                        {metric.authority === "csv" ? "CSV authoritative" : `${metric.authority} first`}
                      </FileBadge>
                    </td>
                    <td className="px-3 py-2">{formatNumber(audit.metrics.find((row) => row.metricKey === metric.metricKey)?.apiCount ?? 0)}</td>
                    <td className="px-3 py-2">{formatNumber(metric.csvCount)}</td>
                    <td className="px-3 py-2">{formatNumber(metric.missingCount)}</td>
                    <td className="px-3 py-2">{metric.coveragePct.toFixed(1)}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {plan.warnings.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <AlertTriangle size={15} /> Import warnings
          </h2>
          <ul className="flex flex-col gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
            {plan.warnings.slice(0, 8).map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
            {plan.warnings.length > 8 ? <li>+{plan.warnings.length - 8} more</li> : null}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

export default StudioCsvImportWorkspace
