import React, { useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  useCanonicalRows,
  type AnalyticsWindow,
  type CanonicalMetricKey,
  type CanonicalVideoRow,
} from "../services/analytics-canon"
import { StudioDataVisualModule } from "../studio-ui/primitives/StudioDataVisualModule"
import { StudioArrowToggle, StudioSideToggle } from "../studio-ui/primitives/StudioValueToggles"
import { DataVisualCanvas } from "./DataVisualCanvas"
import { useDataVisualDensityBudget } from "./dataVisualCanvasGeometry"

type VisualMetric = Extract<CanonicalMetricKey, "views" | "likes" | "comments">

type StudioDataVisualRow = {
  videoId: string
  label: string
  value: number
}

const METRIC_OPTIONS: readonly VisualMetric[] = ["views", "likes", "comments"]
const WINDOW_OPTIONS: readonly AnalyticsWindow[] = ["7d", "28d", "90d", "365d", "lifetime"]

const METRIC_LABELS: Record<VisualMetric, string> = {
  views: "VIEWS",
  likes: "LIKES",
  comments: "COMMENTS",
}

const METRIC_COLORS: Record<VisualMetric, string> = {
  views: "#00CCFF",
  likes: "#FF7497",
  comments: "#CCFF00",
}

/** Build chart marks only from values VT Sync explicitly marks as available. */
export const buildStudioDataVisualRows = (
  rows: readonly CanonicalVideoRow[],
  metric: VisualMetric,
): StudioDataVisualRow[] =>
  rows
    .flatMap((row) => {
      const cell = row.metrics?.[metric]
      if (!cell || cell.availability !== "available" || cell.value === null || !Number.isFinite(cell.value)) {
        return []
      }
      return [{ videoId: row.videoId || row.id, label: row.title || "Untitled video", value: cell.value }]
    })
    .sort((a, b) => b.value - a.value)

type SummaryMetric = Extract<CanonicalMetricKey, "views" | "subscribersGained" | "revenue">

/** Sum only explicitly available canonical observations; null means no evidence. */
export const sumAvailableStudioDataMetric = (
  rows: readonly CanonicalVideoRow[],
  metric: SummaryMetric,
): number | null => {
  const values = rows
    .map((row) => row.metrics?.[metric])
    .filter((cell) => cell?.availability === "available" && cell.value !== null && Number.isFinite(cell.value))
  if (!values.length) return null
  return values.reduce((sum, cell) => sum + (cell?.value ?? 0), 0)
}

const compactValue = (value: number): string => {
  if (!Number.isFinite(value)) return "—"
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
  if (Math.abs(value) >= 10_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`
  return Math.round(value).toLocaleString()
}

const moneyValue = (value: number): string =>
  Number.isFinite(value) ? value.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : "—"

/**
 * First production consumer of the canonical Studio Data Visual module.
 * It reads only the VT Sync canonical facade; the legacy Graphs page remains
 * below as a migration bridge until its remaining charts are migrated.
 */
export type StudioDataVisualAnalyticsModuleProps = {
  /** Deterministic fixture seam for the existing visual audit bench. */
  rowsOverride?: readonly CanonicalVideoRow[]
}

export const StudioDataVisualAnalyticsModule: React.FC<StudioDataVisualAnalyticsModuleProps> = ({ rowsOverride }) => {
  const [windowValue, setWindowValue] = useState<AnalyticsWindow>("28d")
  const [metric, setMetric] = useState<VisualMetric>("views")
  const [pageIndex, setPageIndex] = useState(0)
  const canonicalRows = useCanonicalRows(windowValue)
  const rows = rowsOverride ?? canonicalRows
  const { budget: densityBudget } = useDataVisualDensityBudget("video-performance", 20)
  const allChartRows = useMemo(
    () => buildStudioDataVisualRows(rows, metric),
    [rows, metric],
  )
  const pageCount = Math.max(1, Math.ceil(allChartRows.length / densityBudget))
  const activePage = Math.min(pageIndex, pageCount - 1)
  const pageOptions = useMemo(
    () => Array.from({ length: pageCount }, (_, index) => `PAGE ${index + 1}/${pageCount}`),
    [pageCount],
  )
  const chartRows = useMemo(
    () => allChartRows.slice(activePage * densityBudget, (activePage + 1) * densityBudget),
    [allChartRows, activePage, densityBudget],
  )

  const viewsTotal = sumAvailableStudioDataMetric(rows, "views")
  const subscribersTotal = sumAvailableStudioDataMetric(rows, "subscribersGained")
  const revenueTotal = sumAvailableStudioDataMetric(rows, "revenue")
  const stats = [
    { label: "VIDEOS", value: rows.length ? compactValue(rows.length) : "—" },
    { label: "VIEWS", value: viewsTotal === null ? "—" : compactValue(viewsTotal), tone: "accent" as const },
    { label: "SUBS GAINED", value: subscribersTotal === null ? "—" : compactValue(subscribersTotal) },
    { label: "REVENUE", value: revenueTotal === null ? "—" : moneyValue(revenueTotal), tone: "warn" as const },
  ]

  return (
    <StudioDataVisualModule
      railIcon={<span aria-hidden="true">V</span>}
      title="VIDEO PERFORMANCE"
      subtitle="VT SYNC CANONICAL DATA · RANKED VIDEO METRICS"
      controllerRows={[
        [
          <StudioArrowToggle
            key="metric"
            options={METRIC_OPTIONS.map((value) => METRIC_LABELS[value])}
            value={METRIC_LABELS[metric]}
            onValueChange={(value) => {
              const next = METRIC_OPTIONS.find((option) => METRIC_LABELS[option] === value)
              if (next) {
                setMetric(next)
                setPageIndex(0)
              }
            }}
            ariaLabel="Rank videos by metric"
            size="compact"
            appearance={{ fillColor: METRIC_COLORS[metric] }}
          />,
          <StudioSideToggle
            key="window"
            options={WINDOW_OPTIONS}
            value={windowValue}
            onValueChange={(value) => {
              setWindowValue(value as AnalyticsWindow)
              setPageIndex(0)
            }}
            ariaLabel="Analytics window"
            size="compact"
          />,
          <StudioArrowToggle
            key="page"
            options={pageOptions}
            value={pageOptions[activePage] ?? "PAGE 1/1"}
            onValueChange={(value) => setPageIndex(Math.max(0, pageOptions.indexOf(value)))}
            ariaLabel="Video performance chart page"
            size="compact"
          />,
        ],
      ]}
      stats={stats}
      insight={{
        tag: "READOUT",
        text: allChartRows.length
          ? `Showing ${activePage * densityBudget + 1}–${Math.min((activePage + 1) * densityBudget, allChartRows.length)} of ${allChartRows.length} available ${METRIC_LABELS[metric].toLowerCase()} values, ranked highest first.`
          : `No available ${METRIC_LABELS[metric].toLowerCase()} values for this window.`,
      }}
      className="w-full"
    >
      <DataVisualCanvas id="video-performance">
        {chartRows.length ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
            <BarChart data={chartRows} margin={{ top: 18, right: 18, bottom: 34, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#D8D8D8" />
              <XAxis
                dataKey="label"
                interval={0}
                angle={-24}
                textAnchor="end"
                height={58}
                tick={{ fill: "#222222", fontSize: 9, fontWeight: 800 }}
                tickLine={false}
                axisLine={{ stroke: "#222222", strokeWidth: 2 }}
              />
              <YAxis
                tickFormatter={compactValue}
                width={48}
                tick={{ fill: "#444444", fontSize: 10, fontWeight: 700 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(value) => [Number(value).toLocaleString(), METRIC_LABELS[metric]]}
                labelFormatter={(label) => String(label)}
              />
              <Bar dataKey="value" name={METRIC_LABELS[metric]} fill={METRIC_COLORS[metric]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="grid h-full min-h-[180px] place-items-center px-6 text-center text-sm font-black uppercase tracking-wide text-black/60" role="status">
            No available {METRIC_LABELS[metric].toLowerCase()} values for this window.
          </div>
        )}
      </DataVisualCanvas>
    </StudioDataVisualModule>
  )
}

export default StudioDataVisualAnalyticsModule
