import React, { useEffect, useId, useMemo, useRef, useState } from "react"
import "./marquee.css"
import {
 AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
 BarChart, Bar, ScatterChart, Scatter, ZAxis, Legend, Cell,
 LineChart, Line, PieChart, Pie, Label, ComposedChart, ReferenceLine, ReferenceArea,
 RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
 Customized,
} from "recharts"
import type { CanonicalVideoRow } from "../services/analytics/DataStore"
import { resolveMetricNumber } from "../services/analytics/MetricRegistry"
import type { CsvFileWithTag } from "../types"
import { CustomIcon } from "./CustomIcon"
import { AnalyticsVisualIcon } from "./AnalyticsVisualIcon"
import { StableChartFrame } from "./StableChartFrame"
import { DataVisualCanvas } from "./DataVisualCanvas"
import {
 useDataVisualDensityBudget,
 useDataVisualMarks,
 useDataVisualPanelBudget,
 useDataVisualSelection,
 useDataVisualSeriesBudget,
 useDataVisualViewportBucket,
 useVisualCanvasBox,
} from "./dataVisualCanvasGeometry"
import {
 VIEWTUBE_CARTESIAN,
 ViewTubeScatterBubble,
 ViewTubeXAxisTick,
 ViewTubeYAxisTick,
 ViewTubeYAxisTitle,
 ViewTubeScatterYAxisTitle,
 formatRoundedAxisTick,
 getNiceScale,
 getBubbleSafePadding,
 getRelativeBarAxisMax,
 getRelativeBarMinPointSize,
 getRelativeBarScale,
 getRelativeScatterDomain,
 getRelativeScatterScale,
 viewTubeAxisLine,
 viewTubeCartesianMargin,
 viewTubeNumericXAxisProps,
 viewTubeNumericYAxisProps,
} from "./ViewTubeCartesian"
import { SubToolboxChartModule, subToolboxChartPresets } from "./SubToolboxChartModule"
import type { ControllerRow, ControllerRankedByRow } from "./VisualModuleController"
import { RankedByRow } from "./VisualModuleController"
import { InsightMarquee } from "./InsightMarquee"
import { HeroIntroBoundary } from "./HeroIntroBoundary"
import type { VtSyncVisualHeaderColorPair } from "../features/vt-sync-local/shell/VtSyncVisualFrame"
import {
 VT_SPECTRUM_PALETTE_06,
 VT_NAV_PALETTE_12,
 VT_VISUAL_METRIC_COLORS,
} from "../styles/toolboxPalette"
import { UPLOAD_CACHE_FILES_KEY } from "../services/analytics/SyncPipeline"
import {
  buildKeywordClustersFromMasterRows,
  buildKeywordSelectionSummary,
  buildKeywordCombinationStats,
  getKeywordMetricDefinition,
  formatKeywordMetricValue,
  KEYWORD_VENN_METRIC_OPTIONS,
  buildKeywordVideoRows,
  getKeywordRankValue,
  keywordMetricSupportsTotal,
  type KeywordMetricKey,
  type KeywordRankingMode,
} from "../services/keywordVennAnalysis"
import {
 buildAdaptiveZeroScale,
 buildLinearAreaBubbleRadii,
 buildLogBubbleRadii,
 buildTieAwarePercentiles,
 interpolateThreeStopColor,
} from "./chartScaleModel"
import {
 buildChannelProgressBuckets,
 buildFormatDominanceContentTypeTotals,
 resolveChannelProgressDailyMetricValue,
 type ChannelProgressMetricKey,
} from "./visualMetricSources"

const mv = (row: CanonicalVideoRow, key: string): number =>
 resolveMetricNumber(row, key as any).value || 0

export interface GChartProps {
 data: CanonicalVideoRow[]
 trafficRows?: Array<Record<string, unknown>>
 trafficByDay?: Array<Record<string, unknown>>
 dailyMetrics?: Array<Record<string, unknown>>
 monthlyMetrics?: Array<Record<string, unknown>>
 contentTypeRows?: Array<Record<string, unknown>>
 demographicRows?: Array<Record<string, unknown>>
 useVideoTrafficFallback?: boolean
 visualStyle?: {
  iconKey?: string
  headerColorPair?: VtSyncVisualHeaderColorPair
 }
}

const COLORS = ["#FF3399","#00E5FF","#CCFF00","#FF9900","#9933FF","#33FF99","#FF7497","#24D3FF","#FFB158"]
const SHORTS_REVENUE_PALETTE = ["#24BCFF", "#45DDB0", "#66FF8A"] as const
const REVENUE_EFFICIENCY_PALETTE = ["#FF7497", "#B14AED", "#26C7EC"] as const
const MISSING_BUBBLE_COLOR = "#D6D6D6"
const visualShellIcon = (visualStyle: GChartProps["visualStyle"], fallbackIcon: string) => (
 <AnalyticsVisualIcon iconKey={visualStyle?.iconKey ?? fallbackIcon} size={60} />
)

const visualShellTheme = (
 visualStyle: GChartProps["visualStyle"],
 fallbackTitleBg: string,
 fallbackIconBg: string,
) => {
 const headerBandBg = visualStyle?.headerColorPair?.title ?? fallbackTitleBg
 const iconBlockBg = visualStyle?.headerColorPair?.icon ?? fallbackIconBg
 return {
  headerBandBg,
  iconBlockBg,
  shadowColor: `${headerBandBg}73`,
 }
}

const ctrPct = (row: CanonicalVideoRow): number => {
 const raw = mv(row, "ctr")
 if (!Number.isFinite(raw)) return 0
 return raw <= 1 ? raw * 100 : raw
}

type DistributionFormatKey = "videos" | "shorts" | "longform"
type DistributionWindowKey = "7d" | "28d" | "90d" | "180d" | "365d" | "lifetime"

const DISTRIBUTION_COUNT_VALUES = [5, 10, 15, 20]
const DISTRIBUTION_FORMAT_VALUES: DistributionFormatKey[] = ["videos", "shorts", "longform"]
const DISTRIBUTION_WINDOW_VALUES: Array<{ value: DistributionWindowKey; label: string }> = [
 { value: "7d", label: "7 DAYS" },
 { value: "28d", label: "28 DAYS" },
 { value: "90d", label: "90 DAYS" },
 { value: "180d", label: "180 DAYS" },
 { value: "365d", label: "365 DAYS" },
 { value: "lifetime", label: "LIFETIME" },
]

const getDistributionFormatLabel = (value: DistributionFormatKey): string => {
 if (value === "shorts") return "SHORTS"
 if (value === "longform") return "LONG FORMAT"
 return "VIDEOS"
}

const cycleDistributionValue = <T,>(values: readonly T[], current: T, dir: 1 | -1): T => {
 const idx = values.indexOf(current)
 const nextIdx = (idx + dir + values.length) % values.length
 return values[nextIdx]
}

const getRowUploadTimestamp = (row: CanonicalVideoRow): number => {
 const uploadValue = String(row.uploadDate || "")
 const parsed = new Date(uploadValue).getTime()
 return Number.isFinite(parsed) ? parsed : 0
}

const isShortDistributionRow = (row: CanonicalVideoRow): boolean => {
 const format = String(row.format || "").toLowerCase()
 const durationSeconds = parseDurationSeconds((row as any).durationSeconds)
 return format.includes("short") || (durationSeconds > 0 && durationSeconds <= 180)
}

const matchesDistributionFormat = (row: CanonicalVideoRow, format: DistributionFormatKey): boolean => {
 if (format === "videos") return true
 const isShort = isShortDistributionRow(row)
 return format === "shorts" ? isShort : !isShort
}

const matchesDistributionWindow = (row: CanonicalVideoRow, windowKey: DistributionWindowKey): boolean => {
 if (windowKey === "lifetime") return true
 const uploadTs = getRowUploadTimestamp(row)
 if (!uploadTs) return true
 const days = Number(windowKey.replace("d", ""))
 const threshold = Date.now() - days * 24 * 60 * 60 * 1000
 return uploadTs >= threshold
}

const getDistributionWindowLabel = (value: DistributionWindowKey): string =>
 DISTRIBUTION_WINDOW_VALUES.find((option) => option.value === value)?.label || "LIFETIME"

const getTrafficSourceFormatLabel = (value: DistributionFormatKey): string => {
 if (value === "shorts") return "ALL CHANNEL SHORTS"
 if (value === "longform") return "ALL LONGFORM VIDEOS"
 return "ALL CHANNEL VIDEOS"
}

const buildDistributionControllerRows = (config: {
 count: number
 onCountPrev: () => void
 onCountNext: () => void
 leadLabel: string
 leadTone: string
 format: DistributionFormatKey
 onFormatPrev: () => void
 onFormatNext: () => void
 formatTone: string
 window: DistributionWindowKey
 onWindowSelect: (value: DistributionWindowKey) => void
}): ControllerRow[] => [
 {
  type: "custom" as const,
  render: () => (
   <div className="grid h-[52px] w-full grid-cols-[minmax(82px,.86fr)_minmax(104px,1.14fr)] overflow-hidden bg-white">
    <div className="grid grid-cols-[22px_minmax(0,1fr)_22px] items-stretch bg-[var(--vt-controller-next)]">
     <button
      type="button"
      onClick={config.onCountPrev}
      className="grid place-items-center border-0 bg-transparent p-0 text-[18px] font-black leading-none"
      aria-label="Show fewer videos">
      ◀
     </button>
     <strong className="grid min-w-0 place-items-center text-[31px] font-[1000] leading-none tabular-nums">
      {config.count}
     </strong>
     <button
      type="button"
      onClick={config.onCountNext}
      className="grid place-items-center border-0 bg-transparent p-0 text-[18px] font-black leading-none"
      aria-label="Show more videos">
      ▶
     </button>
    </div>
    <div className="grid min-w-0 grid-rows-2 border-l-[4px] border-black">
     <div
      className="grid min-w-0 grid-cols-[16px_minmax(0,1fr)] items-center overflow-hidden border-b-[4px] border-black bg-black px-1"
      style={{ color: config.leadTone }}>
      <span className="text-[11px] font-black">◀</span>
      <strong className="truncate text-center text-[9px] font-[1000] uppercase leading-none tracking-0">
       {config.leadLabel}
      </strong>
     </div>
     <button
      type="button"
      onClick={config.onFormatNext}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)_16px] items-center overflow-hidden border-0 px-1 text-black"
      style={{ background: config.formatTone }}
      aria-label={`Change format from ${getDistributionFormatLabel(config.format)}`}>
      <strong className="truncate text-center text-[10px] font-[1000] uppercase leading-none tracking-0">
       {getDistributionFormatLabel(config.format).replace("ALL CHANNEL ", "")}
      </strong>
      <span className="text-[11px] font-black">▶</span>
     </button>
    </div>
   </div>
  ),
 },
 {
  type: "dropdown" as const,
  value: config.window,
  labelPrefix: "WINDOW",
  options: DISTRIBUTION_WINDOW_VALUES,
  onSelect: (value) => config.onWindowSelect(value as DistributionWindowKey),
  fgTone: "#000000",
 },
]

const EngagementKeyItem: React.FC<{ label: string; tone: string }> = ({ label, tone }) => (
 <div className="flex items-center gap-2 min-w-0">
  <div className="relative flex items-center h-5 w-[90px] shrink-0">
   <div className="absolute left-[2px] right-[2px] top-1/2 -translate-y-1/2 h-2" style={{ background: tone }} />
   <div className="flex items-center justify-between w-full relative z-10">
    <div className="w-4 h-4 border-[2px] rounded-full border-black" style={{ background: tone }} />
    <div className="w-4 h-4 border-[2px] rounded-full border-black" style={{ background: tone }} />
    <div className="w-4 h-4 border-[2px] rounded-full border-black" style={{ background: tone }} />
   </div>
  </div>
  <span className="text-[10px] font-black uppercase tracking-[0.08em] whitespace-nowrap" style={{ color: tone }}>
   {label}
  </span>
 </div>
)

const EngagementSelectedDot: React.FC<any> = ({ cx, cy, stroke, radius = 6, dotStrokeWidth = 3 }) => {
 if (!Number.isFinite(cx) || !Number.isFinite(cy)) return null
 return <circle cx={cx} cy={cy} r={radius} fill="#FFFFFF" stroke={stroke} strokeWidth={dotStrokeWidth} />
}

const EngagementHoverDot: React.FC<any> = ({ cx, cy, stroke, metricIndex = 0, radius = 6, dotStrokeWidth = 3 }) => {
 if (!Number.isFinite(cx) || !Number.isFinite(cy)) return null
 return (
  <circle
   cx={cx}
   cy={cy}
   r={radius}
   fill="#FFFFFF"
   stroke={stroke}
   strokeWidth={dotStrokeWidth}
   className="engagement-hover-dot"
   style={{ animationDelay: `${metricIndex * 200}ms` }}
  />
 )
}

/**
 * Rotated axis title listing the left-hand metrics.
 *
 * The label runs along the plot's HEIGHT, so on a short phone plot the full
 * "SUBSCRIBERS • COMMENTS • SHARES" runs past both ends and gets clipped. It
 * drops names from the end until what remains fits, rather than overflowing.
 */
const EngagementLeftAxisLabel: React.FC<{
 viewBox?: { x: number; y: number; width: number; height: number }
 fontSize?: number
 metrics?: ReadonlyArray<{ label: string; color: string }>
}> = ({ viewBox, fontSize = 14, metrics }) => {
 if (!viewBox) return null
 const entries = metrics ?? [
  { label: "SUBSCRIBERS", color: VT_VISUAL_METRIC_COLORS.subscribers },
  { label: "COMMENTS", color: VT_VISUAL_METRIC_COLORS.comments },
  { label: "SHARES", color: VT_VISUAL_METRIC_COLORS.shares },
 ]
 // Rough advance width for the heavy uppercase face, including the separators.
 const runLength = (list: typeof entries) =>
  list.reduce((sum, entry) => sum + entry.label.length, 0) * fontSize * 0.68
  + Math.max(0, list.length - 1) * fontSize * 1.1
 const fitted = entries.slice()
 while (fitted.length > 1 && runLength(fitted) > viewBox.height) fitted.pop()

 const x = viewBox.x - 24
 const y = viewBox.y + viewBox.height / 2
 return (
  <g transform={`translate(${x},${y}) rotate(-90)`}>
   <text
    textAnchor="middle"
    dominantBaseline="middle"
    style={{ fontWeight: 1000, fontSize, letterSpacing: "0.08em" }}
   >
    {fitted.map((entry, index) => (
     <React.Fragment key={entry.label}>
      {index > 0 ? <tspan fill="#000000"> • </tspan> : null}
      <tspan fill={entry.color}>{entry.label}</tspan>
     </React.Fragment>
    ))}
   </text>
  </g>
 )
}

const EngagementRightAxisLabel: React.FC<{
 viewBox?: { x: number; y: number; width: number; height: number }
 fontSize?: number
}> = ({ viewBox, fontSize = 15 }) => {
 if (!viewBox) return null
 const x = viewBox.x + viewBox.width + 24
 const y = viewBox.y + viewBox.height / 2
 return (
  <g transform={`translate(${x},${y}) rotate(90)`}>
   <text
    textAnchor="middle"
    dominantBaseline="middle"
    style={{ fontWeight: 1000, fontSize, letterSpacing: "0.08em", fill: VT_VISUAL_METRIC_COLORS.likes }}
   >
    LIKES
   </text>
  </g>
 )
}

const formatCompact = (value: number): string => {
 if (!Number.isFinite(value)) return "0"
 const abs = Math.abs(value)
 if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
 if (abs >= 10_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`
 return Math.round(value).toLocaleString()
}

const parseDurationSeconds = (value: unknown): number => {
 if (typeof value === "number" && Number.isFinite(value)) return Math.max(0, value)
 if (typeof value !== "string") return 0
 const raw = value.trim()
 if (!raw) return 0
 if (raw.includes(":")) {
  const parts = raw.split(":").map((part) => Number(part) || 0)
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
 }
 const parsed = Number(raw)
 return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
}

const retentionPct = (row: CanonicalVideoRow): number => {
 const aliases = [
  "avp",
  "Average percentage viewed",
  "averageViewPercentage",
  "averagePercentageViewed",
  "AVP %",
  "STW %",
  "Stayed to watch (%)",
  "stayedToWatch",
 ]
 for (const key of aliases) {
  const rawValue = resolveMetricNumber(row, key as any).value
  const raw = typeof rawValue === "number" ? rawValue : 0
  if (!Number.isFinite(raw) || raw <= 0) continue
  if (raw <= 150) return raw
  const normalized = raw / 100
  if (normalized > 0 && normalized <= 150) return normalized
 }
 const views = mv(row, "views")
 const engagedViews = mv(row, "engagedViews")
 if (views > 0 && engagedViews > 0) {
  const derived = (engagedViews / views) * 100
  if (Number.isFinite(derived) && derived > 0 && derived <= 150) return derived
 }
 return 0
}

const isLongFormForValueMatrix = (row: CanonicalVideoRow): boolean => {
 const format = String(row.format || "").toLowerCase()
 if (format.includes("short")) return false
 if (format.includes("long")) return true
 const rowObj = row as unknown as Record<string, unknown>
 const duration = parseDurationSeconds(rowObj.Duration ?? rowObj.Length ?? row.durationSeconds)
 if (duration > 0 && duration <= 70) return false
 return true
}

/* ── Shared tooltip ── */
const ChartTip = ({ active, payload }: any) => {
 if (!active || !payload?.length) return null
 const d = payload[0]?.payload
 return (
  <div className="bg-white border-[3px] border-black p-3 shadow-[4px_4px_0px_0px_black] rounded-xl z-50 max-w-[260px]">
   <p className="font-black text-[11px] uppercase mb-1 border-b-2 border-black/10 pb-1 truncate">
    {d?.title || d?.name || "Data Point"}
   </p>
   {payload.map((e: any, i: number) => (
    <div key={i} className="flex justify-between gap-3 text-[10px] font-bold">
     <span className="uppercase opacity-60" style={{ color: e.color }}>{e.name}:</span>
     <span className="font-black">{typeof e.value === "number" && e.value > 1000 ? e.value.toLocaleString() : e.value}</span>
    </div>
   ))}
  </div>
 )
}

/* ── Chart card shell ── */
const Card: React.FC<{
 title: string; subtitle?: string; headerColor?: string; count?: number; icon?: React.ReactNode; controls?: React.ReactNode; children: React.ReactNode
}> = ({ title, subtitle = "CANONICAL METRIC VIEW", headerColor = "#FFEA00", count, icon = <CustomIcon name="analytics" size={18} />, controls, children }) => (
 <SubToolboxChartModule
  header={{
   title,
   subtitle,
   icon,
   headerStyle: "subtoolbox",
  }}
  theme={{
   headerBandBg: headerColor,
   iconBlockBg: headerColor,
   shadowColor: `${headerColor}55`,
  }}
  activeContext={count !== undefined ? { title: "STATISTICS", stats: [{ label: "VIDEOS", value: String(count), tone: "white" }] } : null}
 >
  <div className="mx-auto max-w-[1020px] border-[3px] border-black rounded-[8px] bg-white p-2 h-[332px]">
   <StableChartFrame minHeightClassName="min-h-[320px]">
    {children}
   </StableChartFrame>
  </div>
 </SubToolboxChartModule>
)

/* ═══════════════════════════════════════════════
   1. VIDEO VALUE MATRIX
   ═══════════════════════════════════════════════ */
export const VideoValueMatrix: React.FC<GChartProps> = ({ data }) => {
 const [mode, setMode] = useState<"top-performing" | "most-recent">("top-performing")
 const [modeMenuOpen, setModeMenuOpen] = useState(false)
 const [selectedCount, setSelectedCount] = useState(25)
 const [countMenuOpen, setCountMenuOpen] = useState(false)
 const [selectedFormat, setSelectedFormat] = useState("All")
 const [hoveredKey, setHoveredKey] = useState<string | null>(null)

 const COUNT_VALUES = [10, 15, 20, 25, 50, 100]
 const COUNT_OPTIONS = COUNT_VALUES.map((n) => ({ value: String(n), label: `TOP ${n}` }))
 const cycleCount = (dir: 1 | -1) => {
  const idx = COUNT_VALUES.indexOf(selectedCount)
  const nextIdx = (idx + dir + COUNT_VALUES.length) % COUNT_VALUES.length
  setSelectedCount(COUNT_VALUES[nextIdx])
  setHoveredKey(null)
 }

 const matrix = useMemo(() => {
  const missing = new Set<string>()
  const warnings = new Set<string>()
  const allLongRows = data.filter((row) => {
   if (selectedFormat === "Long") return isLongFormForValueMatrix(row)
   // "All" includes both long-form and short-form videos
   return true
  })

  const points = allLongRows
   .map((row, index) => {
    const ctr = ctrPct(row)
    const retention = retentionPct(row)
    const views = mv(row, "views")
    const impressions = mv(row, "impressions")
    const likes = mv(row, "likes")
    const uploadTs = new Date(String(row.uploadDate || "")).getTime() || 0
    const title = row.title || `Untitled ${index + 1}`

    if (!(views > 0)) missing.add("views")
    if (!(ctr > 0)) missing.add("ctr_percent")
    if (!(retention > 0)) missing.add("retention_percent")
    if (!(impressions > 0)) warnings.add("impressions_unavailable")

    return {
     key: `${title}-${uploadTs}-${index}`,
     title,
     ctr,
     retention,
     views,
     impressions,
     likes,
     uploadTs,
    }
   })
   .filter((row) => row.views > 0 && row.ctr > 0 && row.retention > 0)

  const sorted =
   mode === "most-recent"
    ? [...points].sort((a, b) => b.uploadTs - a.uploadTs)
    : [...points].sort((a, b) => b.views - a.views)
  const topN = sorted.slice(0, selectedCount)

  const inRangeCtr = topN.map((point) => point.ctr).filter((value) => value > 0 && value <= 20)
  const ctrCeilCandidate = inRangeCtr.length > 0 ? Math.max(...inRangeCtr) * 1.1 : 10
  const ctrDomainMax = Math.max(10, Math.min(20, Math.ceil(ctrCeilCandidate)))
  const plotted = topN.filter((point) => point.ctr <= ctrDomainMax)
  if (plotted.length < topN.length) warnings.add("ctr_outliers_excluded_from_plot")

  const maxViews = Math.max(1, ...plotted.map((point) => point.views))
  const minViews = Math.max(1, Math.min(...plotted.map((point) => point.views)))
  const bubbleSize = (views: number) => {
   if (maxViews === minViews) return 220
   const t = (views - minViews) / (maxViews - minViews)
   return Math.round(80 + t * 620)
  }

  return {
   points: plotted.map((point) => ({ ...point, bubble: bubbleSize(point.views) })),
   count: topN.length,
   ctrDomainMax,
   retentionDomainMax: 150,
   thresholds: { ctr: 5, retention: 75 },
   validRows: points.length,
   missingMetrics: Array.from(missing).sort(),
   qualityWarnings: Array.from(warnings).sort(),
   totalLongRows: allLongRows.length,
  }
 }, [data, mode, selectedCount, selectedFormat])

 const activePoint = useMemo(() => {
  if (matrix.points.length === 0) return null
  const selected = matrix.points.find((point) => point.key === hoveredKey)
  return selected || matrix.points[0]
 }, [matrix.points, hoveredKey])

 return (
  <SubToolboxChartModule
   header={{
    title: "VIDEO VALUE MATRIX",
    subtitle: "Each video placed by click-through rate against retention; bubble size is reach.",
    icon: <CustomIcon name="target" size={18} />,
    headerStyle: "subtoolbox",
   }}
   theme={{
    headerBandBg: "#FFEA00",
    iconBlockBg: "#FF7497",
    shadowColor: "rgba(255,234,0,0.45)",
   }}
   layout={{ moduleMinHeight: "420px", moduleWidth: "100%" }}
   controlBox={{
    count: matrix.count,
    countUnit: "VIDEOS",
    countLabel: matrix.totalLongRows <= selectedCount ? "ALL" : "TOP",
    onCountPrev: () => cycleCount(-1),
    onCountNext: () => cycleCount(1),
    dropdown: {
      value: String(selectedCount),
      isOpen: countMenuOpen,
      onToggle: () => setCountMenuOpen((prev) => !prev),
      onSelect: (value) => {
       setSelectedCount(Number(value))
       setCountMenuOpen(false)
       setHoveredKey(null)
      },
      options: COUNT_OPTIONS,
    },
    dropdown2:
     matrix.totalLongRows > selectedCount
      ? {
          value: mode,
          isOpen: modeMenuOpen,
          onToggle: () => setModeMenuOpen((prev) => !prev),
          onSelect: (value) => {
           setMode(value as "top-performing" | "most-recent")
           setModeMenuOpen(false)
           setHoveredKey(null)
          },
          options: [
           { value: "top-performing", label: "BEST" },
           { value: "most-recent", label: "LAST" },
          ],
         }
      : undefined,
   }}
   activeContext={{
    title: activePoint?.title?.toUpperCase().slice(0, 42) || "HOVER OVER A BUBBLE",
    stats: activePoint
     ? [
        { label: "CTR", value: `${activePoint.ctr.toFixed(2)}%`, tone: "cyan" },
        { label: "RET", value: `${activePoint.retention.toFixed(1)}%`, tone: "pink" },
        { label: "VIEWS", value: activePoint.views.toLocaleString(), tone: "yellow" },
        { label: "LIKES", value: activePoint.likes.toLocaleString(), tone: "pink" },
       ]
     : [],
   }}
   legendLayout={{
    center: (
     <div className="min-w-0 justify-self-center flex items-center gap-3 whitespace-nowrap">
      <span className="text-black font-[1000] text-[16px] leading-none">◀</span>
      <span className="uppercase tracking-[0.1em] text-black font-[1000] text-[14px]">
       CTR %
      </span>
      <span className="text-black font-[1000] text-[16px] leading-none">▶</span>
     </div>
    ),
    right: (
     <div className="min-w-0 flex items-center gap-2 justify-self-start">
      <div className="flex items-center gap-2">
       <div className="flex items-center justify-between w-[115px]">
        <span className="w-2 aspect-square shrink-0 box-border rounded-full bg-[#00CCFF] opacity-[0.75]" />
        <span className="w-3 aspect-square shrink-0 box-border rounded-full bg-[#00CCFF] opacity-[0.75]" />
        <span className="w-4 aspect-square shrink-0 box-border rounded-full bg-[#00CCFF] opacity-[0.75]" />
        <span className="w-5 aspect-square shrink-0 box-border rounded-full bg-[#00CCFF] opacity-[0.75]" />
        <span className="w-6 aspect-square shrink-0 box-border rounded-full bg-[#00CCFF] opacity-[0.75]" />
       </div>
       <span className="text-[14px] font-[1000] uppercase tracking-[0.05em] text-black">Views</span>
      </div>
     </div>
    ),
   }}
  footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[
      { badge: "Chart Insight", text: "Video Value Matrix segments your content into four performance quadrants.", badgeTone: "cyan" },
      {
       badge: "Personal Insight",
       text:
        matrix.points.length > 0
         ? "Focus on Hidden Gems (top-left) and fix Clickbait (bottom-right) with tighter title-thumbnail-content alignment."
         : "Value Matrix needs valid CTR, retention, and views.",
       badgeTone: "lime",
      },
     ]}
   />
  }
   disableActiveContextBottomBorder
  >
   <div className="p-4 h-[420px] relative">
    <div className="h-[320px] relative">
     <StableChartFrame minHeightClassName="min-h-[320px]">
       <ScatterChart margin={viewTubeCartesianMargin("scatter", 20)}>
        <ReferenceArea x1={0} x2={matrix.thresholds.ctr} y1={matrix.thresholds.retention} y2={matrix.retentionDomainMax} fill="#dbeafe" fillOpacity={0.16} />
        <ReferenceArea x1={matrix.thresholds.ctr} x2={matrix.ctrDomainMax} y1={matrix.thresholds.retention} y2={matrix.retentionDomainMax} fill="#dcfce7" fillOpacity={0.16} />
        <ReferenceArea x1={0} x2={matrix.thresholds.ctr} y1={0} y2={matrix.thresholds.retention} fill="#fee2e2" fillOpacity={0.16} />
        <ReferenceArea x1={matrix.thresholds.ctr} x2={matrix.ctrDomainMax} y1={0} y2={matrix.thresholds.retention} fill="#fef3c7" fillOpacity={0.16} />
        <CartesianGrid stroke="rgba(0,0,0,0.12)" strokeDasharray="3 3" />
        <XAxis
         type="number"
         dataKey="ctr"
         name="CTR"
         unit="%"
         domain={[0, matrix.ctrDomainMax]}
         tick={(props: any) => (
          <ViewTubeXAxisTick {...props} formatter={(value: number) => formatRoundedAxisTick(value, { percent: true })} />
         )}
         tickLine={false}
         axisLine={viewTubeAxisLine}
        />
        <YAxis
         type="number"
         dataKey="retention"
         name="Retention"
         unit="%"
         domain={[0, matrix.retentionDomainMax]}
         tick={{ fontWeight: 1000, fontSize: 11, fill: "#B8B8B8"}}
       tickLine={false}
       axisLine={viewTubeAxisLine}
         label={{ value: "RETENTION %", angle: -90, position: "insideLeft", style: { fontSize: 12, fontWeight: 1000 } }}
        
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
        <ZAxis type="number" dataKey="bubble" range={[80, 700]} />
        <ReferenceLine x={matrix.thresholds.ctr} stroke="#111827" strokeOpacity={0.75} strokeWidth={1.5} />
        <ReferenceLine y={matrix.thresholds.retention} stroke="#111827" strokeOpacity={0.75} strokeWidth={1.5} />
        <Tooltip content={<ChartTip />} />
        <Scatter
         name="Long-form"
         data={matrix.points}
         fill="#00CCFF"
         fillOpacity={0.85}
         stroke="#ffffff"
         strokeWidth={1}
         onMouseEnter={(point: any) => setHoveredKey(point?.key || null)}
         onMouseLeave={() => setHoveredKey(null)}
         isAnimationActive
         animationDuration={900}
        />
       </ScatterChart>
     </StableChartFrame>
    </div>
    {matrix.points.length === 0 && (
     <div className="absolute inset-0 p-6 flex items-center justify-center pointer-events-none">
      <div className="max-w-[620px] w-full border-[3px] border-black rounded-xl bg-white/95 p-5 text-center shadow-[6px_6px_0px_0px_black]">
       <p className="text-[11px] font-black uppercase tracking-[0.18em] text-black/55">Data missing for this chart</p>
       <p className="text-2xl font-[1000] uppercase tracking-tight mt-2">Value Matrix needs valid CTR, retention, and views</p>
       <p className="text-[11px] font-black uppercase tracking-[0.14em] text-black/55 mt-3">Valid rows: {matrix.validRows}</p>
       <p className="text-[10px] font-black uppercase tracking-[0.14em] text-black/45 mt-2">
        Missing metrics: {matrix.missingMetrics.length > 0 ? matrix.missingMetrics.join(", ") : "none"}
       </p>
       {matrix.qualityWarnings.length > 0 && (
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-black/45 mt-1">
         Quality warnings: {matrix.qualityWarnings.join(", ")}
        </p>
       )}
      </div>
     </div>
    )}
    <div className="absolute left-8 top-8 text-[10px] font-black uppercase tracking-[0.18em] text-black/30 pointer-events-none">Hidden Gems</div>
    <div className="absolute right-8 top-8 text-[10px] font-black uppercase tracking-[0.18em] text-black/30 pointer-events-none">Gold Mine</div>
    <div className="absolute left-8 bottom-[58px] text-[10px] font-black uppercase tracking-[0.18em] text-black/30 pointer-events-none">Need Work</div>
    <div className="absolute right-8 bottom-[58px] text-[10px] font-black uppercase tracking-[0.18em] text-black/30 pointer-events-none">Clickbait</div>
   </div>
  </SubToolboxChartModule>
 )
}
type AgeGenderAudienceDatum = {
 cohort: string
 male: number
 female: number
 other: number
 total: number
}

const demographicNumber = (value: unknown): number => {
 if (typeof value === "number" && Number.isFinite(value)) return Math.max(0, value)
 if (typeof value === "string") {
  const parsed = Number(value.replace(/[$,% ,]/g, ""))
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
 }
 return 0
}

const demographicLabel = (row: Record<string, unknown>): string =>
 String(row.ageGroupLabel || row.cohort || row.ageGroup || "Unknown")

const buildAgeGenderAudienceData = (rows: Array<Record<string, unknown>> = []): AgeGenderAudienceDatum[] => {
 const byCohort = new Map<string, AgeGenderAudienceDatum>()
 rows.forEach((row) => {
  const cohort = demographicLabel(row)
  if (!cohort || cohort === "Unknown") return
  const existing = byCohort.get(cohort) || { cohort, male: 0, female: 0, other: 0, total: 0 }
  const gender = String(row.gender || "").toLowerCase()
  const directMale = demographicNumber(row.maleViewerPercentage)
  const directFemale = demographicNumber(row.femaleViewerPercentage)
  const directOther = demographicNumber(row.otherViewerPercentage)
  if (directMale || directFemale || directOther) {
   existing.male += directMale
   existing.female += directFemale
   existing.other += directOther
  } else if (gender.includes("female")) {
   existing.female += demographicNumber(row.viewerPercentage ?? row.viewsPct)
  } else if (gender.includes("male")) {
   existing.male += demographicNumber(row.viewerPercentage ?? row.viewsPct)
  } else {
   existing.other += demographicNumber(row.viewerPercentage ?? row.viewsPct)
  }
  existing.total = existing.male + existing.female + existing.other
  byCohort.set(cohort, existing)
 })
 return [...byCohort.values()].filter((row) => row.total > 0).slice(0, 7)
}

/* 2. Revenue Distribution */
export const RevenueDistribution: React.FC<GChartProps> = ({ data }) => {
 const [selectedCount, setSelectedCount] = useState(10)
 const [selectedFormat, setSelectedFormat] = useState<DistributionFormatKey>("videos")
 const [selectedWindow, setSelectedWindow] = useState<DistributionWindowKey>("lifetime")
 const cycleCount = (dir: 1 | -1) => {
  setSelectedCount(cycleDistributionValue(DISTRIBUTION_COUNT_VALUES, selectedCount, dir))
 }
 const cycleFormat = (dir: 1 | -1) => {
  setSelectedFormat(cycleDistributionValue(DISTRIBUTION_FORMAT_VALUES, selectedFormat, dir))
 }
 const filtered = useMemo(() => data.filter((row) => matchesDistributionFormat(row, selectedFormat) && matchesDistributionWindow(row, selectedWindow) && mv(row, "revenue") > 0), [data, selectedFormat, selectedWindow])
 const cd = useMemo(() => [...filtered].sort((a,b) => mv(b,"revenue")-mv(a,"revenue")).slice(0,selectedCount)
  .map(r => ({ name: r.title.substring(0,25), value: +mv(r,"revenue").toFixed(2) })).filter(d=>d.value>0), [filtered, selectedCount])
 const total = useMemo(() => cd.reduce((s, d) => s + d.value, 0), [cd])
 const controllerRows = buildDistributionControllerRows({
  count: cd.length,
  onCountPrev: () => cycleCount(-1),
  onCountNext: () => cycleCount(1),
  leadLabel: "HIGHEST EARNING",
  leadTone: "#CCFF00",
  format: selectedFormat,
  onFormatPrev: () => cycleFormat(-1),
  onFormatNext: () => cycleFormat(1),
  formatTone: "#FF7497",
  window: selectedWindow,
  onWindowSelect: (value) => setSelectedWindow(value),
 })
 return (
  <SubToolboxChartModule
   header={{
   title: "REVENUE DISTRIBUTION",
    subtitle: "Share of estimated revenue carried by each of the ranked videos.",
    icon: <CustomIcon name="analytics" size={18} />,
    headerStyle: "subtoolbox",
    titleClassName: "text-[clamp(18px,2vw,30px)] leading-[.9]",
   }}
   theme={{
    headerBandBg: "#CCFF00",
    iconBlockBg: "#00E5FF",
    shadowColor: "rgba(204,255,0,0.45)",
   }}
   layout={{ moduleMinHeight: "250px", moduleWidth: "100%" }}
   controllerWidth={210}
   controllerRows={controllerRows}
   activeContext={{
    title: cd[0]?.name?.toUpperCase() || "NO DATA",
    stats: [
     { label: "TOP", value: `$${cd[0]?.value?.toFixed(2) ?? 0}`, tone: "lime" },
     { label: "TOTAL", value: `$${total.toFixed(2)}`, tone: "cyan" },
    ],
   }}
   footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[
      { badge: "Revenue", text: "Revenue distribution shows which videos generate the most income - focus on creating more of your top earners.", badgeTone: "lime" },
     ]}
    />
   }
  >
   <div className="h-[250px] px-3 pb-3 pt-1">
    <StableChartFrame minHeightClassName="min-h-[220px]">
     <PieChart>
      <Pie data={cd} innerRadius="30%" outerRadius="90%" dataKey="value" stroke="#fff" strokeWidth={2} label={({value})=>`$${value}`}>
       <Label value="REVENUE" position="center" style={{ fontSize: "11px", fontWeight: 1000, fill: "#000000" }} />
       {cd.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
      </Pie>
      <Tooltip content={<ChartTip/>}/>
     </PieChart>
    </StableChartFrame>
   </div>
  </SubToolboxChartModule>
 )
}

/* 2b. Age x Gender Audience — Interactive Sunburst */
const AGE_SUNBURST_GRADIENT = [
 "#FF3399", "#FF6633", "#FFAA00", "#CCFF00", "#00E5FF", "#3366FF", "#9933FF",
] as const

const GENDER_SUNBURST_COLORS = { Male: "#36E0F6", Female: "#FF7AC8", Other: "#CCFF00" } as const

const ageSunburstColor = (ageIndex: number, ageCount: number): string => {
 const palette = AGE_SUNBURST_GRADIENT
 const t = ageCount <= 1 ? 0.5 : ageIndex / (ageCount - 1)
 const scaled = t * (palette.length - 1)
 const lo = Math.floor(Math.min(scaled, palette.length - 2))
 const hi = lo + 1
 const frac = scaled - lo
 const parse = (hex: string) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
 const [r1, g1, b1] = parse(palette[lo])
 const [r2, g2, b2] = parse(palette[hi])
 return `rgb(${Math.round(r1 + (r2 - r1) * frac)},${Math.round(g1 + (g2 - g1) * frac)},${Math.round(b1 + (b2 - b1) * frac)})`
}

const polarToCart = (cx: number, cy: number, r: number, angle: number) => ({
 x: cx + r * Math.cos(angle),
 y: cy + r * Math.sin(angle),
})

const arcPath = (cx: number, cy: number, r1: number, r2: number, startAngle: number, endAngle: number): string => {
 const s1 = polarToCart(cx, cy, r1, startAngle)
 const s2 = polarToCart(cx, cy, r2, startAngle)
 const e1 = polarToCart(cx, cy, r1, endAngle)
 const e2 = polarToCart(cx, cy, r2, endAngle)
 const large = endAngle - startAngle > Math.PI ? 1 : 0
 return `M${s1.x},${s1.y} A${r1},${r1} 0 ${large} 1 ${e1.x},${e1.y} L${e2.x},${e2.y} A${r2},${r2} 0 ${large} 0 ${s2.x},${s2.y} Z`
}

export const AgeGenderAudienceModule: React.FC<GChartProps> = ({ demographicRows }) => {
 const cd = useMemo(() => buildAgeGenderAudienceData(demographicRows), [demographicRows])
 const leader = useMemo(() => [...cd].sort((a, b) => b.total - a.total)[0], [cd])
 const total = useMemo(() => cd.reduce((sum, row) => sum + row.total, 0), [cd])
 const [hovered, setHovered] = useState<string | null>(null)

 // Gender owns the inner ring. Its outer arc is split into age groups.
 const sunData = useMemo(() => {
 const genders = (["Male", "Female", "Other"] as const).map((label) => ({
  label,
  total: cd.reduce((sum, row) => sum + row[label.toLowerCase() as "male" | "female" | "other"], 0),
 })).filter((gender) => gender.total > 0)
 const allGenderTotal = genders.reduce((sum, gender) => sum + gender.total, 0) || 1
 let genderOffset = 0
 const inner: Array<{ label: typeof genders[number]["label"]; pct: number; arcStart: number; arcEnd: number }> = []
 const outer: Array<{ label: string; pct: number; gender: typeof genders[number]["label"]; ageIndex: number; arcStart: number; arcEnd: number }> = []
 genders.forEach((gender) => {
  const span = gender.total / allGenderTotal
  const arcStart = genderOffset
  const arcEnd = genderOffset + span
  inner.push({ ...gender, pct: gender.total, arcStart, arcEnd })
  let ageOffset = 0
  cd.forEach((age, ageIndex) => {
   const value = age[gender.label.toLowerCase() as "male" | "female" | "other"]
   if (value <= 0) return
   const ageSpan = (value / gender.total) * span
   outer.push({ label: age.cohort, pct: value, gender: gender.label, ageIndex, arcStart: arcStart + ageOffset, arcEnd: arcStart + ageOffset + ageSpan })
   ageOffset += ageSpan
  })
  genderOffset += span
 })
 return { inner, outer }
 }, [cd])

 const CX = 160
 const CY = 155
 const R_IN1 = 50, R_IN2 = 110, R_OUT1 = 115, R_OUT2 = 155
 const toAngle = (t: number) => t * 2 * Math.PI - Math.PI / 2

 const hoveredInner = sunData.inner.find(d => d.label === hovered)
 const hoveredOuter = sunData.outer.find(d => `${d.gender}-${d.label}` === hovered)
 const hoveredLabel = hoveredInner ? hoveredInner.label : hoveredOuter ? `${hoveredOuter.gender} / ${hoveredOuter.label}` : null
 const hoveredPct = hoveredInner ? hoveredInner.pct : hoveredOuter ? hoveredOuter.pct : null

 return (
 <SubToolboxChartModule
 header={{
 title: "AGE × GENDER",
 subtitle: "Viewer share as a sunburst — inner ring is gender, outer ring is age band.",
 icon: <CustomIcon name="analytics" size={18} />,
 headerStyle: "subtoolbox",
 titleClassName: "text-[clamp(18px,2vw,30px)] leading-[.9]",
 }}
 theme={{
 headerBandBg: "#CCFF00",
 iconBlockBg: "#F55EFC",
 shadowColor: "rgba(204,255,0,0.45)",
 }}
 layout={{ moduleMinHeight: "320px", moduleWidth: "100%" }}
 activeContext={{
 title: hoveredLabel ? hoveredLabel.toUpperCase() : (leader?.cohort?.toUpperCase() || "NO DATA"),
 stats: [
 { label: "PCT", value: hoveredPct != null ? `${hoveredPct.toFixed(1)}%` : `${leader?.total.toFixed(1) ?? "0.0"}%`, tone: "lime" },
 { label: "TOTAL", value: `${total.toFixed(1)}%`, tone: "pink" },
 ],
 }}
 footer={
 <InsightMarquee
 mode="insight-lock"
 segments={[{ badge: "Audience", text: "Inner ring = gender · outer ring = age groups within each gender · hover to inspect.", badgeTone: "lime" }]}
 />
 }
 >
 <div className="flex items-center gap-4 px-3 pb-3 pt-1" style={{ background: "#0a0b18" }}>
 <svg viewBox="0 0 320 310" width={320} height={310} style={{ flexShrink: 0, background: "#0a0b18" }}>
 {/* Inner ring — gender totals */}
 {sunData.inner.map((seg) => {
 const key = seg.label
 const isHov = hovered === key
 const col = GENDER_SUNBURST_COLORS[seg.label]
 const sa = toAngle(seg.arcStart)
 const ea = toAngle(seg.arcEnd)
 const gap = 0.01
 return (
 <g key={key}
 onMouseEnter={() => setHovered(key)}
 onMouseLeave={() => setHovered(null)}
 onFocus={() => setHovered(key)}
 onBlur={() => setHovered(null)}
 onClick={() => setHovered(key)}
 onKeyDown={(event) => {
  if (event.key === "Enter" || event.key === " ") {
   event.preventDefault()
   setHovered(key)
  }
 }}
 tabIndex={0}
 role="button"
 aria-label={`${seg.label}: ${seg.pct.toFixed(1)}% of viewers`}
 style={{ cursor: "pointer" }}
 >
 <path
 d={arcPath(CX, CY, R_IN1, isHov ? R_IN2 + 6 : R_IN2, sa + gap, ea - gap)}
 fill={col}
 fillOpacity={isHov ? 1 : 0.82}
 stroke="#0a0b18"
 strokeWidth={2}
 style={{ transition: "all 200ms cubic-bezier(0.34,1.56,0.64,1)", filter: isHov ? `drop-shadow(0 0 6px ${col})` : undefined }}
 />
 {(ea - sa) > 0.18 && (
 <text
 x={polarToCart(CX, CY, (R_IN1 + R_IN2) / 2, (sa + ea) / 2).x}
 y={polarToCart(CX, CY, (R_IN1 + R_IN2) / 2, (sa + ea) / 2).y + 3}
 textAnchor="middle"
 fontSize={isHov ? 9 : 8}
 fontWeight={1000}
 fill="#000"
 style={{ pointerEvents: "none", textTransform: "uppercase" }}
 >
 {seg.label.toUpperCase()}
 </text>
 )}
 </g>
 )
 })}
 {/* Outer ring — age groups within each gender */}
 {sunData.outer.map((seg) => {
 const key = `${seg.gender}-${seg.label}`
 const isHov = hovered === key
 const col = ageSunburstColor(seg.ageIndex, cd.length)
 const sa = toAngle(seg.arcStart)
 const ea = toAngle(seg.arcEnd)
 const gap = 0.006
 return (
 <g key={key}
 onMouseEnter={() => setHovered(key)}
 onMouseLeave={() => setHovered(null)}
 onFocus={() => setHovered(key)}
 onBlur={() => setHovered(null)}
 onClick={() => setHovered(key)}
 onKeyDown={(event) => {
  if (event.key === "Enter" || event.key === " ") {
   event.preventDefault()
   setHovered(key)
  }
 }}
 tabIndex={0}
 role="button"
 aria-label={`${seg.gender}, ${seg.label}: ${seg.pct.toFixed(1)}% of viewers`}
 style={{ cursor: "pointer" }}
 >
 <path
 d={arcPath(CX, CY, R_OUT1, isHov ? R_OUT2 + 8 : R_OUT2, sa + gap, ea - gap)}
 fill={col}
 fillOpacity={isHov ? 1 : 0.85}
 stroke="#0a0b18"
 strokeWidth={1.5}
 style={{ transition: "all 180ms cubic-bezier(0.34,1.56,0.64,1)", filter: isHov ? `drop-shadow(0 0 5px ${col})` : undefined }}
 />
 </g>
 )
 })}
 {/* Centre label */}
 <text x={CX} y={CY - 8} textAnchor="middle" fontSize={11} fontWeight={1000} fill="#fff">GENDER</text>
 <text x={CX} y={CY + 6} textAnchor="middle" fontSize={9} fontWeight={800} fill="rgba(255,255,255,0.6)" style={{ textTransform: "uppercase" }}>× AGE</text>
 </svg>
 {/* Legend */}
 <div className="flex flex-col gap-2 min-w-0">
 <div className="text-[9px] font-black uppercase tracking-[0.1em] text-white/60 mb-1">AGE GROUPS</div>
 {cd.map((row, index) => (
 <div key={row.cohort} className="flex items-center gap-2">
 <span className="w-3 h-3 rounded-sm shrink-0 border border-black/20" style={{ background: ageSunburstColor(index, cd.length) }} />
 <span className="text-[10px] font-black uppercase text-white">{row.cohort}</span>
 <span className="text-[10px] font-[900] text-white/70 ml-auto">{row.total.toFixed(1)}%</span>
 </div>
 ))}
 <div className="text-[9px] font-black uppercase tracking-[0.1em] text-white/60 mt-2 mb-1">GENDER (INNER)</div>
 {sunData.inner.map((gender) => (
 <div key={gender.label} className="flex items-center gap-2">
 <span className="w-3 h-3 rounded-sm shrink-0 border border-black/20" style={{ background: GENDER_SUNBURST_COLORS[gender.label] }} />
 <span className="text-[10px] font-black uppercase text-white">{gender.label}</span>
 </div>
 ))}
 </div>
 </div>
 </SubToolboxChartModule>
 )
}

/* 3. Watch Time Distribution */
export const WatchTimeDistribution: React.FC<GChartProps> = ({ data }) => {
 const [selectedCount, setSelectedCount] = useState(10)
 const [selectedFormat, setSelectedFormat] = useState<DistributionFormatKey>("videos")
 const [selectedWindow, setSelectedWindow] = useState<DistributionWindowKey>("lifetime")
 const cycleCount = (dir: 1 | -1) => {
  setSelectedCount(cycleDistributionValue(DISTRIBUTION_COUNT_VALUES, selectedCount, dir))
 }
 const cycleFormat = (dir: 1 | -1) => {
  setSelectedFormat(cycleDistributionValue(DISTRIBUTION_FORMAT_VALUES, selectedFormat, dir))
 }
 const filtered = useMemo(() => data.filter((row) => matchesDistributionFormat(row, selectedFormat) && matchesDistributionWindow(row, selectedWindow) && mv(row, "watchHours") > 0), [data, selectedFormat, selectedWindow])
 const cd = useMemo(() => [...filtered].sort((a,b) => mv(b,"watchHours")-mv(a,"watchHours")).slice(0,selectedCount)
  .map(r => ({ name: r.title.substring(0,25), value: +mv(r,"watchHours").toFixed(1) })).filter(d=>d.value>0), [filtered, selectedCount])
 const total = useMemo(() => cd.reduce((s, d) => s + d.value, 0), [cd])
 const controllerRows = buildDistributionControllerRows({
  count: cd.length,
  onCountPrev: () => cycleCount(-1),
  onCountNext: () => cycleCount(1),
  leadLabel: "HIGHEST WATCH TIME",
  leadTone: "#FFEA00",
  format: selectedFormat,
  onFormatPrev: () => cycleFormat(-1),
  onFormatNext: () => cycleFormat(1),
  formatTone: "#00E5FF",
  window: selectedWindow,
  onWindowSelect: (value) => setSelectedWindow(value),
 })
 return (
  <SubToolboxChartModule
   header={{
   title: "WATCH TIME DISTRIBUTION",
    subtitle: "Share of watch time carried by each of the ranked videos.",
    icon: <CustomIcon name="calendar" size={18} />,
    headerStyle: "subtoolbox",
    titleClassName: "text-[clamp(18px,2vw,30px)] leading-[.9]",
   }}
   theme={{
    headerBandBg: "#FFEA00",
    iconBlockBg: "#FF7497",
    shadowColor: "rgba(255,234,0,0.45)",
   }}
   layout={{ moduleMinHeight: "250px", moduleWidth: "100%" }}
   controllerWidth={210}
   controllerRows={controllerRows}
   activeContext={{
    title: cd[0]?.name?.toUpperCase() || "NO DATA",
    stats: [
     { label: "TOP", value: `${cd[0]?.value ?? 0}h`, tone: "pink" },
     { label: "TOTAL", value: `${total.toFixed(1)}h`, tone: "yellow" },
    ],
   }}
   footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[
      { badge: "Watch Time", text: "Watch time distribution reveals which videos keep viewers engaged longest — a key factor in algorithmic promotion.", badgeTone: "lime" },
     ]}
    />
   }
  >
   <div className="h-[250px] px-3 pb-3 pt-1">
    <StableChartFrame minHeightClassName="min-h-[220px]">
     <PieChart>
      <Pie data={cd} innerRadius="20%" outerRadius="90%" dataKey="value" stroke="#fff" strokeWidth={2}>
       <Label value="WATCH TIME" position="center" style={{ fontSize: "11px", fontWeight: 1000, fill: "#000000" }} />
       {cd.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
      </Pie>
      <Tooltip content={<ChartTip/>}/>
     </PieChart>
    </StableChartFrame>
   </div>
  </SubToolboxChartModule>
 )
}

/* 4. Subscribers Gained */
export const SubscribersGained: React.FC<GChartProps> = ({ data }) => {
 const [selectedCount, setSelectedCount] = useState(10)
 const [selectedFormat, setSelectedFormat] = useState<DistributionFormatKey>("videos")
 const [selectedWindow, setSelectedWindow] = useState<DistributionWindowKey>("lifetime")
 const cycleCount = (dir: 1 | -1) => {
  setSelectedCount(cycleDistributionValue(DISTRIBUTION_COUNT_VALUES, selectedCount, dir))
 }
 const cycleFormat = (dir: 1 | -1) => {
  setSelectedFormat(cycleDistributionValue(DISTRIBUTION_FORMAT_VALUES, selectedFormat, dir))
 }
 const filtered = useMemo(() => data.filter((row) => matchesDistributionFormat(row, selectedFormat) && matchesDistributionWindow(row, selectedWindow) && mv(row, "subscribersGained") > 0), [data, selectedFormat, selectedWindow])
 const cd = useMemo(() => [...filtered]
  .sort((a, b) => mv(b, "subscribersGained") - mv(a, "subscribersGained"))
  .slice(0, selectedCount)
  .map((r) => ({ name: r.title.substring(0, 18), value: mv(r, "subscribersGained") }))
  .filter((d) => d.value > 0), [filtered, selectedCount])
 const controllerRows = buildDistributionControllerRows({
  count: cd.length,
  onCountPrev: () => cycleCount(-1),
  onCountNext: () => cycleCount(1),
   leadLabel: "HIGHEST SUBSCRIBERS",
  leadTone: "#00E5FF",
  format: selectedFormat,
  onFormatPrev: () => cycleFormat(-1),
  onFormatNext: () => cycleFormat(1),
  formatTone: "#FF7497",
  window: selectedWindow,
  onWindowSelect: (value) => setSelectedWindow(value),
 })
 return (
  <SubToolboxChartModule
   header={{
   title: "SUBSCRIBERS GAINED",
    subtitle: "Subscribers gained by each of the ranked videos.",
    icon: <CustomIcon name="analytics" size={18} />,
    headerStyle: "subtoolbox",
    titleClassName: "text-[clamp(18px,2vw,30px)] leading-[.9]",
   }}
   theme={{
    headerBandBg: "#FFEA00",
    iconBlockBg: "#00E5FF",
    shadowColor: "rgba(255,234,0,0.45)",
   }}
   layout={{ moduleMinHeight: "250px", moduleWidth: "100%" }}
   controllerWidth={210}
   controllerRows={controllerRows}
   activeContext={{
    title: cd[0]?.name?.toUpperCase() || "NO DATA",
    stats: [
     { label: "#1", value: String(cd[0]?.value ?? 0), tone: "cyan" },
     { label: "TOTAL", value: String(cd.reduce((s, d) => s + d.value, 0)), tone: "lime" },
    ],
   }}
   footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[
      { badge: "Growth", text: "Subscriber acquisition reveals which videos convert viewers into fans — double down on these formats.", badgeTone: "cyan" },
     ]}
    />
   }
  >
   <div className="h-[250px] px-3 pb-3 pt-1">
    <StableChartFrame minHeightClassName="min-h-[220px]">
     <BarChart data={cd} margin={{top:10,right:4,left:4,bottom:40}}>
      <CartesianGrid strokeDasharray="3 3" vertical={false}/>
      <XAxis dataKey="name" tick={{fontSize:8,fontWeight:900}} interval={0} angle={-45} textAnchor="end" axisLine={viewTubeAxisLine}/>
      <YAxis tick={{fontSize:10,fontWeight:900,
                      fill: "#B8B8B8",}}
       axisLine={viewTubeAxisLine}
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
      <Tooltip content={<ChartTip/>}/>
      <Bar dataKey="value" fill="#00E5FF" radius={[4,4,0,0]}/>
     </BarChart>
    </StableChartFrame>
   </div>
  </SubToolboxChartModule>
 )
}

/* 4b. Top Performers Trio (spec) */
export const TopPerformersTrio: React.FC<GChartProps> = ({ data }) => {
 const buildTop = (metric: "revenue" | "watchHours" | "subscribersGained", label: string) => {
  const rows = [...data]
   .filter((r) => mv(r, metric) > 0)
   .sort((a, b) => mv(b, metric) - mv(a, metric))
   .slice(0, 10)
   .map((r) => ({ name: r.title.slice(0, 22), value: mv(r, metric) }))
  return { label, rows, top: rows[0] }
 }

 const trio = useMemo(
  () => [
   buildTop("revenue", "Revenue"),
   buildTop("watchHours", "Watch Hrs"),
   buildTop("subscribersGained", "Subscribers"),
  ],
  [data],
 )

 return (
  <SubToolboxChartModule
   header={{ title: "TOP PERFORMERS TRIO", subtitle: "Strongest videos by revenue, watch hours and subscribers, side by side.", icon: <CustomIcon name="analytics" size={18} /> }}
   theme={{ headerBandBg: "#FF7497", iconBlockBg: "#FF83EA", shadowColor: "rgba(255,116,151,0.45)" }}
   activeContext={{ title: "TOP 10 PER METRIC", stats: [{ label: "VIDEOS", value: "10", tone: "pink" }] }}
  >
   <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
    {trio.map((card, idx) => (
     <div key={card.label} className="border-[3px] border-black rounded-xl bg-white p-2 flex flex-col min-w-0">
      <div className="text-[11px] font-[1000] uppercase tracking-[0.12em] mb-1 whitespace-nowrap overflow-hidden text-ellipsis text-black">{card.label}</div>
      <div className="h-[200px] border-[2px] border-black rounded-lg bg-[#F4F4F5] p-1">
       <StableChartFrame minHeightClassName="min-h-[160px]">
        <PieChart>
         <Pie data={card.rows} dataKey="value" nameKey="name" innerRadius={40} outerRadius={72} stroke="#111827" strokeWidth={1} isAnimationActive animationDuration={700} animationBegin={idx * 120}>
          <Label value={card.label.toUpperCase()} position="center" style={{ fontSize: "10px", fontWeight: 1000, fill: "#000000" }} />
          {card.rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
         </Pie>
        </PieChart>
       </StableChartFrame>
      </div>
      <div className="mt-2 h-10 border-[2px] border-black rounded-md bg-[#00CCFF] text-black px-2 flex items-center justify-between min-w-0">
       <span className="text-[9px] font-[1000] uppercase tracking-[0.1em] shrink-0">#1</span>
       <span className="text-[10px] font-[1000] truncate ml-1">{card.top?.name || "N/A"}</span>
      </div>
     </div>
    ))}
   </div>
  </SubToolboxChartModule>
 )
}
/* 5. Shorts Retention */
export const ShortsRetention: React.FC<GChartProps> = ({ data }) => {
 const [mode, setMode] = useState<"top-performing" | "most-recent">("top-performing")
 const [hoveredKey, setHoveredKey] = useState<string | null>(null)
 const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null)
 const [selectedCount, setSelectedCount] = useState(100)
 const [formatFilter, setFormatFilter] = useState<"All" | "Shorts" | "Long">("All")
 const cd = useMemo(() => {
  const isShortRow = (r: CanonicalVideoRow) =>
   String(r.format || "").toLowerCase().includes("short") ||
   (r.durationSeconds > 0 && r.durationSeconds <= 180)
  const isLongRow = (r: CanonicalVideoRow) => !isShortRow(r)
  const filteredByFormat = formatFilter === "Shorts"
   ? data.filter(isShortRow)
   : formatFilter === "Long"
   ? data.filter(isLongRow)
   : data
  const shorts = filteredByFormat
   .map((r) => {
    const views = mv(r, "views")
    const revenue = resolveMetricNumber(r, "revenue")
    const rpm = resolveMetricNumber(r, "rpm")
    const revenueFromRpm = rpm.value === null ? 0 : (rpm.value * Math.max(0, views)) / 1000
    return {
     title: r.title,
     dur: r.durationSeconds,
     avd: (retentionPct(r) / 100) * r.durationSeconds,
     views,
     estIncome: Math.max(revenue.value ?? 0, revenueFromRpm),
     revenueAvailable: revenue.value !== null || rpm.value !== null,
     uploadTs: new Date(String(r.uploadDate || "")).getTime() || 0,
    }
   })
   .filter((d) => d.dur > 0 && d.avd > 0)

  const ranked = mode === "most-recent"
   ? [...shorts].sort((a, b) => b.uploadTs - a.uploadTs)
   : [...shorts].sort((a, b) => b.views - a.views)

  const top100 = ranked.slice(0, selectedCount)
  const durationMax = Math.min(180, Math.max(1, ...top100.map((d) => d.dur)))
  const avdMax = Math.max(1, ...top100.map((d) => d.avd))
  const durationScale = getNiceScale([0, durationMax], { includeZero: true, targetIntervals: 6 })
  const avdScale = getNiceScale([0, avdMax], { includeZero: true, targetIntervals: 5 })
  const revenuePercentiles = buildTieAwarePercentiles(
   top100.map((d) => d.revenueAvailable ? d.estIncome : null),
  )
  const viewRadii = buildLogBubbleRadii(top100.map((d) => d.views), {
   minRadius: 3,
   maxRadius: 32,
  })

  // Exponential outlier formula: compress middle, push 7% extremes to palette edges
  const expPosition = (t: number | null): number | null => {
   if (t === null) return null
   const OUTLIER_THRESHOLD = 0.07
   if (t <= OUTLIER_THRESHOLD) return t / OUTLIER_THRESHOLD * 0.07
   if (t >= 1 - OUTLIER_THRESHOLD) return 0.93 + ((t - (1 - OUTLIER_THRESHOLD)) / OUTLIER_THRESHOLD) * 0.07
   // Exponential compression of middle 86%
   const mid = (t - OUTLIER_THRESHOLD) / (1 - 2 * OUTLIER_THRESHOLD)
   return 0.07 + Math.pow(mid, 1.6) * 0.86
  }

  const points = top100.map((d, index) => {
   const key = `${d.title}-${d.uploadTs}-${d.views}`
   const revenuePosition = revenuePercentiles[index]
   const scaledPos = expPosition(revenuePosition)
   return {
    ...d,
    key,
    radius: viewRadii[index],
    color: scaledPos === null
     ? MISSING_BUBBLE_COLOR
     : interpolateThreeStopColor(scaledPos, SHORTS_REVENUE_PALETTE),
   }
  })

  return {
   points: [...points].sort((a, b) => b.radius - a.radius),
   durationScale,
   avdScale,
  }
 }, [data, mode, selectedCount, formatFilter])

 const bubbleShape = (props: any) => {
  const { cx, cy, payload } = props
  return (
   <ViewTubeScatterBubble
    cx={cx}
    cy={cy}
    radius={payload.radius}
    fill={payload.color}
    isHovered={hoveredKey === payload.key}
    onEnter={() => setHoveredKey(payload.key)}
    onLeave={() => setHoveredKey(null)}
   />
  )
 }

 return (
  <SubToolboxChartModule
   heroVisualId="shorts-retention"
   header={{ title: "SHORTS RETENTION", subtitle: "Each Short placed by length against average view duration; bubble size is views.", icon: <CustomIcon name="analytics" size={18} /> }}
   theme={{ headerBandBg: "#CCFF00", iconBlockBg: "#33FF99", shadowColor: "rgba(204,255,0,0.45)" }}
   activeContext={{
    title: `${cd.points.length} SHOWN \u00b7 TOP AVD ${cd.avdScale.domain[1]}s`,
    stats: [
     { label: "TOTAL", value: String(cd.points.length), tone: "lime" },
    ],
   }}
   controllerRows={[
    {
     type: "number",
     value: selectedCount,
     onPrev: () => {
      const values = [25, 50, 75, 100, 200, 400]
      const index = values.indexOf(selectedCount)
      setSelectedCount(values[(index - 1 + values.length) % values.length])
     },
     onNext: () => {
      const values = [25, 50, 75, 100, 200, 400]
      const index = values.indexOf(selectedCount)
      setSelectedCount(values[(index + 1) % values.length])
     },
     bgTone: "#CCFF00",
     fgTone: "#000000",
    },
    {
     type: "split",
     leftValue: mode === "most-recent" ? "LATEST" : "GREATEST",
     rightValue: formatFilter === "All" ? "VIDEOS" : formatFilter === "Long" ? "LONGFORM" : "SHORTS",
     leftWidthValues: ["LATEST", "GREATEST"],
     rightWidthValues: ["VIDEOS", "LONGFORM", "SHORTS"],
     onPrev: () => setMode((current) => current === "most-recent" ? "top-performing" : "most-recent"),
     onNext: () => setFormatFilter((current) => current === "All" ? "Long" : current === "Long" ? "Shorts" : "All"),
     leftBgTone: "#FF7497",
     rightBgTone: "#33FF99",
     leftFgTone: "#000000",
     rightFgTone: "#000000",
    },
    {
     type: "label",
     value: "RANKED BY AVD",
     bgTone: "#000000",
     fgTone: "#FFEA00",
    },
   ]}
   footer={
    <div className="px-5 pb-3 text-[10px] font-black uppercase opacity-70">Bubble size = Views \u00b7 Color = Estimated Income (Blue \u2192 Green)</div>
   }
  >
   <HeroIntroBoundary visualId="shorts-retention" replayKey={`${mode}-${selectedCount}-${formatFilter}`} seed={`shorts-${mode}-${selectedCount}-${formatFilter}`}>
   <div className="flex-1 p-2 min-h-[300px]">
    <ResponsiveContainer width="100%" height={280} minWidth={1} minHeight={1}>
     <ScatterChart
      margin={viewTubeCartesianMargin("scatter", 32)}
      onMouseMove={(state: any) => {
       if (typeof state?.chartX === "number" && typeof state?.chartY === "number") {
        setMousePos({ x: state.chartX, y: state.chartY })
       }
      }}
      onMouseLeave={() => setMousePos(null)}>
      <CartesianGrid stroke="rgba(107,114,128,0.28)" strokeDasharray="4 4"/>
      <XAxis
       type="number"
       dataKey="dur"
       name="Duration (s)"
       domain={cd.durationScale.domain}
       ticks={cd.durationScale.ticks}
       tick={(props: any) => (
        <ViewTubeXAxisTick
         {...props}
         formatter={(value: number) => formatRoundedAxisTick(value, { unit: "s" })}
        />
       )}
      />
      <YAxis
       type="number"
       dataKey="avd"
       name="AVD (s)"
       domain={cd.avdScale.domain}
       ticks={cd.avdScale.ticks}
       tickFormatter={(value) => value === 0 ? "" : `${value}s`}
       tick={{fontWeight:900,fontSize:10,
                      fill: "#B8B8B8",}}
      
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
      <Tooltip
       content={<ChartTip/>}
       isAnimationActive={false}
       cursor={false}
      />
      <Scatter data={cd.points} shape={bubbleShape} name="Income Gradient"/>
      <Customized component={({ offset, width }: any) => {
       if (!mousePos || !offset) return null
       const left = offset.left
       const top = offset.top
       const right = offset.left + offset.width
       const bottom = offset.top + offset.height
       if (mousePos.x < left || mousePos.x > right || mousePos.y < top || mousePos.y > bottom) return null
       const snappedX = Math.round(mousePos.x) + 0.5
       const snappedY = Math.round(mousePos.y) + 0.5
       return (
        <g pointerEvents="none">
         <line
          x1={left}
          y1={snappedY}
          x2={right}
          y2={snappedY}
          stroke="rgba(255, 51, 153, 0.28)"
          strokeWidth={1}
          strokeDasharray="4 4"
          shapeRendering="crispEdges"
         />
         <line
          x1={snappedX}
          y1={top}
          x2={snappedX}
          y2={bottom}
          stroke="rgba(255, 51, 153, 0.28)"
          strokeWidth={1}
          strokeDasharray="4 4"
          shapeRendering="crispEdges"
         />
        </g>
       )
      }} />
     </ScatterChart>
    </ResponsiveContainer>
   </div>
  </HeroIntroBoundary>
  </SubToolboxChartModule>
 )
}

/* 5b. Shorts Retention Widget Module */
const SHORTS_RETENTION_COUNT_VALUES = [10, 25, 50, 75, 100, 150, 200]
type ShortsFormatFilter = "all" | "shorts" | "longform"

export const ShortsRetentionWidgetModule: React.FC<GChartProps> = ({ data, visualStyle }) => {
 // Canvas geometry comes from the registered `shorts-retention` contract; this
 // module keeps header, controls and the legend strip.
 const [mode, setMode] = useState<"top-performing" | "most-recent">("top-performing")
 const [sortMetric, setSortMetric] = useState<"avd" | "estIncome" | "dur" | "views" | "watchHours">("avd")
 const [modeMenuOpen, setModeMenuOpen] = useState(false)
 const [activeKey, setActiveKey] = useState<string | null>(null)
 const [hoveredBubbleKey, setHoveredBubbleKey] = useState<string | null>(null)
 const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null)
 // Opens on 25 videos in portrait, 50 in landscape, 100 on desktop — then the
 // reader's own choice sticks. Bubble geometry scales with the composition.
 const [selectedCount, setSelectedCount] = useDataVisualSelection("shorts-retention", 100)
 const { scale: scaleShortsMark } = useDataVisualMarks("shorts-retention")
 const rafMouseRef = useRef<number | null>(null)
 const pendingMouseRef = useRef<{ x: number; y: number } | null>(null)
 const cycleCount = (dir: 1 | -1) => {
  const idx = SHORTS_RETENTION_COUNT_VALUES.indexOf(selectedCount)
  const nextIdx = (idx + dir + SHORTS_RETENTION_COUNT_VALUES.length) % SHORTS_RETENTION_COUNT_VALUES.length
  setSelectedCount(SHORTS_RETENTION_COUNT_VALUES[nextIdx])
 }

 const cd = useMemo(() => {
  const isShortRow = (r: CanonicalVideoRow) =>
   String(r.format || "").toLowerCase().includes("short") ||
   (r.durationSeconds > 0 && r.durationSeconds <= 180)
  const baseRows = data.filter(isShortRow)
  const mapped = baseRows
   .map((r) => {
    const views = mv(r, "views")
    const revenue = resolveMetricNumber(r, "revenue")
    const rpm = resolveMetricNumber(r, "rpm")
    const revenueFromRpm = rpm.value === null ? 0 : (rpm.value * Math.max(0, views)) / 1000
    const watchHours = Math.max(0, mv(r, "watchHours"))
    return {
     title: r.title,
     dur: r.durationSeconds,
     avd: (retentionPct(r) / 100) * r.durationSeconds,
     views,
     watchHours,
     estIncome: Math.max(revenue.value ?? 0, revenueFromRpm),
     revenueAvailable: revenue.value !== null || rpm.value !== null,
     uploadTs: new Date(String(r.uploadDate || "")).getTime() || 0,
    }
   })
   .filter((d) => d.dur > 0 && d.avd > 0)

  const ranked = mode === "most-recent"
   ? [...mapped].sort((a, b) => b.uploadTs - a.uploadTs)
   : [...mapped].sort((a, b) => b[sortMetric] - a[sortMetric])

  const top = ranked.slice(0, selectedCount)
  const durationMax = Math.min(180, Math.max(1, ...top.map((d) => d.dur)))
  const avdMax = Math.max(1, ...top.map((d) => d.avd))
  const durationScale = getNiceScale([0, durationMax], { includeZero: true, targetIntervals: 6 })
  const avdScale = getNiceScale([0, avdMax], { includeZero: true, targetIntervals: 5 })
  const revenuePercentiles = buildTieAwarePercentiles(
   top.map((d) => d.revenueAvailable ? d.estIncome : null),
  )
  const viewRadii = buildLinearAreaBubbleRadii(top.map((d) => d.views), {
   minRadius: scaleShortsMark(4, "bubbleRadius"),
   maxRadius: scaleShortsMark(36, "bubbleRadius"),
  })

  // Exponential outlier: top/bottom 7% occupy the palette edges alone
  const expPos = (t: number | null): number | null => {
   if (t === null) return null
   const THRESH = 0.07
   if (t <= THRESH) return (t / THRESH) * THRESH
   if (t >= 1 - THRESH) return 1 - THRESH + ((t - (1 - THRESH)) / THRESH) * THRESH
   const mid = (t - THRESH) / (1 - 2 * THRESH)
   return THRESH + Math.pow(mid, 1.6) * (1 - 2 * THRESH)
  }

  const points = top.map((d, index) => {
   const key = `${d.title}-${d.uploadTs}-${d.views}`
   const scaledPos = expPos(revenuePercentiles[index])
   return {
    ...d,
    key,
    radius: viewRadii[index],
    color: scaledPos === null
     ? MISSING_BUBBLE_COLOR
     : interpolateThreeStopColor(scaledPos, SHORTS_REVENUE_PALETTE),
   }
  })

  return {
   points: [...points].sort((a, b) => b.radius - a.radius),
   durationScale,
   avdScale,
  }
 }, [data, mode, sortMetric, selectedCount, scaleShortsMark])

 useEffect(() => {
  if (cd.points.length === 0) { setActiveKey(null); return }
  if (!activeKey || !cd.points.some((p) => p.key === activeKey)) setActiveKey(cd.points[0].key)
 }, [cd.points, activeKey])

 const activePoint = useMemo(
  () => cd.points.find((p) => p.key === activeKey) || cd.points[0] || null,
  [cd.points, activeKey],
 )

 const shortsInsight = useMemo(() => {
  if (cd.points.length === 0) return "No retention data yet. Sync to unlock insights."
  const best = [...cd.points].sort((a, b) => b.avd - a.avd)[0]
  const longHold = cd.points.filter((p) => p.dur >= 90 && p.avd >= (55/100*p.dur)).length
  return `Strongest hold: ${best.avd.toFixed(1)}s at ${Math.round(best.dur)}s length. ${longHold} videos sustain 55%+ attention past 90s.`
 }, [cd.points])

 const generalInsight = "Bubble = views · color = revenue (blue→green) · position = length vs avg view duration. Outliers (7%) lock to palette edges."

 const bubbleShape = (props: any) => {
  const { cx, cy, payload } = props
  return (
   <ViewTubeScatterBubble
    cx={cx}
    cy={cy}
    radius={payload.radius}
    fill={payload.color}
    isHovered={hoveredBubbleKey === payload.key}
    onEnter={() => {
     setHoveredBubbleKey(payload.key)
     setActiveKey(payload.key)
    }}
    onLeave={() => setHoveredBubbleKey(null)}
   />
  )
 }

 return (
  <SubToolboxChartModule
   header={{
    ...subToolboxChartPresets.shortsRetentionPreset.header,
    icon: visualShellIcon(visualStyle, "video"),
   }}
   theme={visualShellTheme(visualStyle, "#FF82B0", "#26C7EC")}
   layout={{ moduleMinHeight: "0px", moduleWidth: "100%" }}
   controlBox={{
    count: cd.points.length,
    countUnit: "VIDEOS",
    onCountPrev: () => cycleCount(-1),
    onCountNext: () => cycleCount(1),
    dropdown: {
      value: mode,
      isOpen: modeMenuOpen,
      onToggle: () => setModeMenuOpen((prev) => !prev),
      onSelect: (value) => {
        setMode(value as "top-performing" | "most-recent")
        setModeMenuOpen(false)
      },
      options: [
        { value: "top-performing", label: sortMetric === "avd" ? "BEST BY AVD" : sortMetric === "estIncome" ? "BEST BY REVENUE" : sortMetric === "dur" ? "BEST BY LENGTH" : sortMetric === "watchHours" ? "BEST BY WATCH TIME" : "BEST BY VIEWS" },
        { value: "most-recent", label: "NEWEST" },
      ],
    },
   }}
   activeContext={{
     title: activePoint?.title?.toUpperCase() || "NO VIDEO SELECTED",
     stats: [
      { label: "AVD", value: activePoint ? `${activePoint.avd.toFixed(1)}s` : "0s", tone: "lime", onClick: () => setSortMetric("avd"), isActive: sortMetric === "avd" },
      { label: "REV", value: `$${activePoint ? activePoint.estIncome.toFixed(2) : "0.00"}`, tone: "cyan", onClick: () => setSortMetric("estIncome"), isActive: sortMetric === "estIncome" },
      { label: "LENGTH", value: `${activePoint ? Math.round(activePoint.dur) : 0}s`, tone: "yellow", onClick: () => setSortMetric("dur"), isActive: sortMetric === "dur" },
      { label: "VIEWS", value: activePoint ? Math.round(activePoint.views).toLocaleString() : "0", tone: "white", onClick: () => setSortMetric("views"), isActive: sortMetric === "views" },
      { label: "WATCH", value: activePoint ? `${formatCompact(activePoint.watchHours)}h` : "0h", tone: "blue", onClick: () => setSortMetric("watchHours"), isActive: sortMetric === "watchHours" },
     ],
   }}
   metricBadges={[
    { label: "AVD", tone: "lime" },
    { label: "REV", tone: "cyan" },
    { label: "VIEWS", tone: "white" },
   ]}
   footer={
    /* Keys live in the bottom section, never inside the evidence canvas. */
    <div data-vt-data-visual-guides>
     <div
      /* Legend keys stay at full size and the strip scrolls sideways on a
         narrow canvas, rather than the keys being clipped mid-label. */
      className="h-[40px] min-h-[40px] shrink-0 overflow-x-auto px-[22px] grid grid-cols-[minmax(max-content,1fr)_minmax(190px,auto)_minmax(max-content,1fr)] gap-x-10 items-start pt-1 bg-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      data-vt-data-visual-secondary="compact">
      <div className="min-w-0 flex items-center gap-2 justify-self-end">
        <span className="text-[14px] font-[1000] uppercase tracking-[0.05em] text-black">Revenue</span>
        <div className="w-[155px] h-6 border-[2px] border-[#45DDB0] rounded-[2px] bg-gradient-to-r from-[#24BCFF] via-[#45DDB0] to-[#66FF8A]" />
      </div>
      <div className="min-w-0 justify-self-center flex items-center gap-3 whitespace-nowrap px-5">
        <span className="text-black font-[1000] text-[16px] leading-none">◀</span>
        <span className="uppercase tracking-[0.1em] text-black" style={{ fontWeight: 1000, fontSize: 14 }}>Duration</span>
        <span className="text-black font-[1000] text-[16px] leading-none">▶</span>
      </div>
      <div className="min-w-0 flex items-center gap-2 justify-self-start">
        <div className="flex items-center justify-between w-[115px]">
          <span className="w-2 aspect-square shrink-0 rounded-full bg-[#24BCFF] opacity-[0.75]" />
          <span className="w-3 aspect-square shrink-0 rounded-full bg-[#2FC8EF] opacity-[0.75]" />
          <span className="w-4 aspect-square shrink-0 rounded-full bg-[#3AD4DF] opacity-[0.75]" />
          <span className="w-5 aspect-square shrink-0 rounded-full bg-[#45DDB0] opacity-[0.75]" />
          <span className="w-6 aspect-square shrink-0 rounded-full bg-[#66FF8A] opacity-[0.75]" />
        </div>
        <span className="text-[14px] font-[1000] uppercase tracking-[0.05em] text-black">Views</span>
      </div>
     </div>
     <InsightMarquee
      mode="insight-lock"
      segments={[
       { badge: "Chart Insight", text: generalInsight, badgeTone: "cyan" },
       { badge: "Personal Insight", text: shortsInsight, badgeTone: "lime" },
      ]}
     />
    </div>
   }
  >
   <DataVisualCanvas id="shorts-retention" className="bg-white">
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden">
     <div className="relative min-h-0 flex-1 overflow-visible">
      <StableChartFrame minHeightClassName="min-h-0">
       <ScatterChart
       className="[&_svg]:outline-none [&_svg]:overflow-visible [&_*:focus]:outline-none [&_*:focus-visible]:outline-none"
       margin={viewTubeCartesianMargin("scatter")}
       onMouseMove={(state: any) => {
        if (typeof state?.chartX !== "number" || typeof state?.chartY !== "number") return
        pendingMouseRef.current = { x: state.chartX, y: state.chartY }
        if (rafMouseRef.current !== null) return
        rafMouseRef.current = requestAnimationFrame(() => {
         rafMouseRef.current = null
         if (pendingMouseRef.current) setMousePos(pendingMouseRef.current)
        })
       }}
       onMouseLeave={() => {
        setMousePos(null)
        pendingMouseRef.current = null
        if (rafMouseRef.current !== null) { cancelAnimationFrame(rafMouseRef.current); rafMouseRef.current = null }
       }}>
       <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={true} />
       <XAxis
        type="number"
        dataKey="dur"
        {...viewTubeNumericXAxisProps}
        domain={cd.durationScale.domain}
        ticks={cd.durationScale.ticks}
        tick={(props: any) => (
         <ViewTubeXAxisTick
          {...props}
          formatter={(value: number) => formatRoundedAxisTick(value, { unit: "s" })}
         />
        )}
        allowDataOverflow
       />
       <YAxis
        type="number"
        dataKey="avd"
        {...viewTubeNumericYAxisProps("left")}
        domain={cd.avdScale.domain}
        ticks={cd.avdScale.ticks}
        tick={(props: any) => (
         <ViewTubeYAxisTick
          {...props}
          orientation="left"
          formatter={(value: number) => formatRoundedAxisTick(value, { unit: "s" })}
         />
        )}
        label={{
         content: (props: any) => (
          <ViewTubeYAxisTitle {...props} title="AVD (SECONDS)" orientation="left" />
         ),
        }}
        allowDataOverflow
       />
       <Scatter data={cd.points} shape={bubbleShape} name="Income Gradient" />
       <Customized component={({ offset, width }: any) => {
         if (!mousePos || !offset) return null
         const left = offset.left; const top = offset.top
         const right = offset.left + offset.width; const bottom = offset.top + offset.height
         if (mousePos.x < left || mousePos.x > right || mousePos.y < top || mousePos.y > bottom) return null
         const snappedX = Math.round(mousePos.x) + 0.5; const snappedY = Math.round(mousePos.y) + 0.5
         return (
           <g pointerEvents="none">
            <line x1={left} y1={snappedY} x2={right} y2={snappedY} stroke="rgba(0,0,0,0.15)" strokeWidth={1} shapeRendering="crispEdges" />
            <line x1={snappedX} y1={top} x2={snappedX} y2={bottom} stroke="rgba(0,0,0,0.15)" strokeWidth={1} shapeRendering="crispEdges" />
           </g>
         )
        }} />
      </ScatterChart>
     </StableChartFrame>
     </div>
    </div>
   </DataVisualCanvas>
  </SubToolboxChartModule>
 )
}

/* 5c. Algorithm Trigger Module (CTR × Impressions - SubToolbox) */
const ALGORITHM_TRIGGER_COUNT_VALUES = [25, 50, 75, 100]

export const AlgorithmTriggerModule: React.FC<GChartProps> = ({ data }) => {
 const [mode, setMode] = useState<"top-performing" | "most-recent">("top-performing")
 const [sortMetric, setSortMetric] = useState<"ctr" | "impressions" | "views">("impressions")
 const [modeMenuOpen, setModeMenuOpen] = useState(false)
 const [hoveredKey, setHoveredKey] = useState<string | null>(null)
 const [selectedCount, setSelectedCount] = useState(50)
 const cycleCount = (dir: 1 | -1) => {
  const idx = ALGORITHM_TRIGGER_COUNT_VALUES.indexOf(selectedCount)
  const nextIdx = (idx + dir + ALGORITHM_TRIGGER_COUNT_VALUES.length) % ALGORITHM_TRIGGER_COUNT_VALUES.length
  setSelectedCount(ALGORITHM_TRIGGER_COUNT_VALUES[nextIdx])
 }

 const cd = useMemo(() => {
  const all = data
   .filter((r) => r.format !== "shorts")
   .map((r) => ({
    title: r.title,
    ctrRaw: +ctrPct(r).toFixed(2),
    impressions: Math.max(0, mv(r, "impressions")),
    views: mv(r, "views"),
    format: r.format,
    uploadTs: new Date(String(r.uploadDate || "")).getTime() || 0,
   }))
   .map((d) => {
    const derivedCtr =
     d.ctrRaw > 0
      ? d.ctrRaw
      : d.impressions > 0 && d.views > 0
       ? (d.views / d.impressions) * 100
       : 0
    return {
     ...d,
     ctr: +Math.max(0, Math.min(25, derivedCtr)).toFixed(2),
    }
   })
   .filter((d) => d.impressions > 0 && d.views > 0)

  const ranked = mode === "most-recent"
   ? [...all].sort((a, b) => b.uploadTs - a.uploadTs)
   : [...all].sort((a, b) => b[sortMetric] - a[sortMetric])

  const top50 = ranked.slice(0, selectedCount)
  const maxImp = Math.max(1, ...top50.map((d) => d.impressions))
  const minImp = Math.min(...top50.map((d) => d.impressions))
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t

  return top50.map((d) => {
   const key = `${d.title}-${d.uploadTs}-${d.impressions}`
   const impT = maxImp > minImp ? (d.impressions - minImp) / (maxImp - minImp) : 0.5
   const radius = lerp(4, 22, Math.pow(impT, 0.5))
   const color = d.format === "shorts" ? "#00CCFF" : "#FF3399"
   return { ...d, key, radius, color }
  })
 }, [data, mode, sortMetric, selectedCount])

 const bubbleShape = (props: any) => {
  const { cx, cy, payload } = props
  return (
   <ViewTubeScatterBubble
    cx={cx}
    cy={cy}
    radius={payload.radius}
    fill={payload.color}
    isHovered={hoveredKey === payload.key}
    onEnter={() => setHoveredKey(payload.key)}
    onLeave={() => setHoveredKey(null)}
   />
  )
 }

 const activePoint = cd.find((p) => p.key === hoveredKey) || cd[0]

 return (
  <SubToolboxChartModule
   header={{
    title: "ALGORITHM TRIGGER",
    subtitle: "Each video placed by click-through rate against impressions.",
    icon: <CustomIcon name="analytics" size={18} />,
    headerStyle: "subtoolbox",
   }}
   theme={{
    headerBandBg: "#B14AED",
    iconBlockBg: "#CCFF00",
    shadowColor: "rgba(177,74,237,0.45)",
   }}
   layout={{ moduleMinHeight: "420px", moduleWidth: "100%" }}
   controlBox={{
    count: cd.length,
    countUnit: "VIDEOS",
    onCountPrev: () => cycleCount(-1),
    onCountNext: () => cycleCount(1),
    dropdown: {
     value: mode,
     isOpen: modeMenuOpen,
     onToggle: () => setModeMenuOpen((prev) => !prev),
     onSelect: (value) => {
      setMode(value as any)
      setModeMenuOpen(false)
     },
     options: [
      { value: "top-performing", label: "BEST" },
      { value: "most-recent", label: "LAST" },
     ],
    },
   }}
   activeContext={{
    title: activePoint?.title?.toUpperCase() || "SELECT DATA POINT",
    stats: [
     { label: "CTR", value: `${activePoint?.ctr ?? 0}%`, tone: "lime", onClick: () => setSortMetric("ctr"), isActive: sortMetric === "ctr" },
     { label: "IMPRSNS", value: activePoint ? (activePoint.impressions >= 1000000 ? `${(activePoint.impressions / 1000000).toFixed(1)}M` : activePoint.impressions >= 1000 ? `${(activePoint.impressions / 1000).toFixed(0)}K` : String(activePoint.impressions)) : "0", tone: "purple", onClick: () => setSortMetric("impressions"), isActive: sortMetric === "impressions" },
     { label: "VIEWS", value: activePoint ? Math.round(activePoint.views).toLocaleString() : "0", tone: "white", onClick: () => setSortMetric("views"), isActive: sortMetric === "views" },
    ],
   }}
   metricBadges={[
    { label: "CTR%", tone: "lime" },
    { label: "IMP", tone: "purple" },
    { label: "VIEWS", tone: "white" },
   ]}
   footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[
      { badge: "Chart Insight", text: "Algorithm Trigger maps CTR against total impressions to reveal which thumbnails and titles earn the most algorithmic distribution.", badgeTone: "cyan" },
      { badge: "Personal Insight", text: cd.length > 0 ? `Your top-impression video hit ${cd[0]?.impressions >= 1000000 ? `${(cd[0].impressions / 1000000).toFixed(1)}M` : `${(cd[0].impressions / 1000).toFixed(0)}K`} impressions at ${cd[0]?.ctr}% CTR — that's your packaging blueprint.` : "Sync data to unlock trigger insights.", badgeTone: "lime" },
     ]}
    />
   }
  >
   <div className="min-h-[400px] w-full min-w-0 max-w-full border-[0px] border-black rounded-none bg-white p-0 overflow-hidden flex flex-col">
    <div className="h-[400px] min-h-[400px] flex flex-col overflow-hidden">
     <div className="h-[348px] min-h-[348px] relative shrink-0">
      <ViewTubeScatterYAxisTitle title="EST. REVENUE ($)" />
      <StableChartFrame minHeightClassName="min-h-[348px]">
       <ScatterChart
        className="[&_svg]:outline-none [&_*:focus]:outline-none [&_*:focus-visible]:outline-none"
        margin={viewTubeCartesianMargin("scatter", 36)}
        onMouseLeave={() => setHoveredKey(null)}
       >
        <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={true} />
        <XAxis
         type="number"
         dataKey="ctr"
         name="CTR %"
         domain={getRelativeScatterDomain(cd.map((point) => point.ctr))}
         padding={getBubbleSafePadding(36).x}
         tick={(props: any) => (
          <ViewTubeXAxisTick
           {...props}
           formatter={(value: number) => formatRoundedAxisTick(value, { percent: true })}
          />
         )}
         axisLine={viewTubeAxisLine}
         tickLine={false}
        />
        <YAxis
         type="number"
         dataKey="impressions"
         name="Impressions"
         domain={getRelativeScatterDomain(cd.map((point) => point.impressions))}
         padding={getBubbleSafePadding(36).y}
         tick={{ fontWeight: 1000, fontSize: 10, fill: "#B8B8B8"}}
       axisLine={viewTubeAxisLine}
       tickLine={false}
         tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v}
         label={{
          value: 'IMPRESSIONS',
          angle: -90,
          position: 'insideLeft',
          offset: 15,
          style: { fontWeight: 1000, fontSize: 14, fill: '#000', letterSpacing: '0.1em', textAnchor: 'middle' },
         }}
        
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
        <Tooltip content={<ChartTip />} />
        <Scatter data={cd} shape={bubbleShape} />
        <Customized component={({ offset, width }: any) => {
         if (!offset) return null
         const left = offset.left
         const right = offset.left + offset.width
         const top = offset.top
         const bottom = offset.top + offset.height
         return (
          <g pointerEvents="none">
           <line x1={left} y1={top} x2={left} y2={0} stroke="#000" strokeWidth={2} strokeLinecap="round" shapeRendering="geometricPrecision" />
           <line x1={right} y1={bottom} x2={width} y2={bottom} stroke="#000" strokeWidth={2} strokeLinecap="round" shapeRendering="geometricPrecision" />
          </g>
         )
        }} />
       </ScatterChart>
     </StableChartFrame>
     </div>
     <div className="h-[52px] min-h-[52px] shrink-0 px-[24px] grid grid-cols-[minmax(0,1fr)_minmax(200px,auto)_minmax(0,1fr)] gap-x-12 items-center pointer-events-none bg-white">
      <div className="min-w-0 flex items-center gap-2 justify-self-end">
       <div className="flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-full bg-[#FF3399] border-[2px] border-black" />
        <span className="text-[14px] font-[1000] uppercase tracking-[0.05em] text-black">Long</span>
       </div>
      </div>
      <div className="min-w-0 justify-self-center flex items-center gap-3 whitespace-nowrap">
       <span className="text-black font-[1000] text-[16px] leading-none">◀</span>
       <span className="uppercase tracking-[0.1em] text-black" style={{ fontWeight: 1000, fontSize: 14, letterSpacing: "0.1em" }}>
        Click-Through Rate
       </span>
       <span className="text-black font-[1000] text-[16px] leading-none">▶</span>
      </div>
      <div />
     </div>
    </div>
   </div>
  </SubToolboxChartModule>
 )
}

/* 5d. Engagement Lines Module (Comments/Likes/Shares/Subs - SubToolbox) */
const ENGAGEMENT_METRICS = [
 { key: "subscribersGained", label: "SUBSCRIBERS", color: VT_VISUAL_METRIC_COLORS.subscribers },
 { key: "comments", label: "COMMENTS", color: VT_VISUAL_METRIC_COLORS.comments },
 { key: "likes", label: "LIKES", color: VT_VISUAL_METRIC_COLORS.likes },
 { key: "shares", label: "SHARES", color: VT_VISUAL_METRIC_COLORS.shares },
] as const

const ENGAGEMENT_PULSE_COUNT_OPTIONS = [10, 15, 20, 25, 50]

export const EngagementLinesModule: React.FC<GChartProps> = ({ data, visualStyle }) => {
 // Phone compositions plot fewer videos rather than the same 25 crushed into a
 // few hundred pixels; the count control still reaches the full range.
 const { scale: scaleEngagementMark } = useDataVisualMarks("engagement-pulse")
 const engagementSeriesBudget = useDataVisualSeriesBudget("engagement-pulse", ENGAGEMENT_METRICS.length)
 const [sortMetric, setSortMetric] = useState<string>("likes")
 const [mode, setMode] = useState<"top-performing" | "most-recent">("most-recent")
 const [format, setFormat] = useState<"shorts" | "longform" | "combined">("combined")
 // Opens on 10 videos in portrait, 15 in landscape, 25 on desktop.
 const [selectedCount, setSelectedCount] = useDataVisualSelection("engagement-pulse", 25)
 const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
 const [animKey, setAnimKey] = useState(0)
 const [rankMenuOpen, setRankMenuOpen] = useState(false)

 const cycleCount = (dir: 1 | -1) => {
  const idx = ENGAGEMENT_PULSE_COUNT_OPTIONS.indexOf(selectedCount)
  const nextIdx = (idx + dir + ENGAGEMENT_PULSE_COUNT_OPTIONS.length) % ENGAGEMENT_PULSE_COUNT_OPTIONS.length
  setSelectedCount(ENGAGEMENT_PULSE_COUNT_OPTIONS[nextIdx])
  setAnimKey((k) => k + 1)
 }

 const cd = useMemo(() => {
  const filteredByFormat = data.filter((r) => {
   if (format === "shorts") return r.format === "shorts"
   if (format === "longform") return r.format !== "shorts"
   return true
  })
  const mapped = filteredByFormat.map((r) => ({
   title: r.title,
   comments: mv(r, "comments"),
   likes: mv(r, "likes"),
   shares: mv(r, "shares"),
   subscribersGained: mv(r, "subscribersGained"),
   uploadTs: new Date(String(r.uploadDate || "")).getTime() || 0,
  }))

  const sortedByMetric = (rows: typeof mapped) =>
   [...rows].sort((a, b) => (b as any)[sortMetric] - (a as any)[sortMetric])

  const sorted =
   mode === "most-recent"
    ? sortedByMetric([...mapped].sort((a, b) => b.uploadTs - a.uploadTs).slice(0, selectedCount))
    : sortedByMetric(mapped)

  // The count control governs outright. `defaultSelection` already opens the
  // module at a readable value for this composition, so clamping on top would
  // plot 6 while the control reads 10 — two knobs contradicting each other in
  // front of the reader.
  return sorted.slice(0, selectedCount).map((d, i) => ({
   ...d,
   idx: i,
   name: String(i + 1),
  }))
 }, [data, sortMetric, mode, format, selectedCount])

 // Fixed dual-axis: LEFT = comments/shares/subs, RIGHT = likes (always).
 // Both sides use the shared nice-scale generator so ticks are rounded,
 // evenly spaced, light gray, and never show a redundant zero label.
 const { leftScale, rightScale } = useMemo(() => {
  const leftKeys = ["comments", "shares", "subscribersGained"]
  const leftVals = cd.flatMap((d) => leftKeys.map((k) => Number((d as any)[k] ?? 0)))
  const rightVals = cd.map((d) => Number(d.likes ?? 0))
  return {
   leftScale: getNiceScale(leftVals, { targetIntervals: 4, includeZero: true }),
   rightScale: getNiceScale(rightVals, { targetIntervals: 4, includeZero: true }),
  }
 }, [cd])

 const handleSortChange = (key: string) => {
  setSortMetric(key)
  setAnimKey((k) => k + 1)
 }

 const handleModeChange = (value: string) => {
  setMode(value as any)
  setAnimKey((k) => k + 1)
 }

 const cycleFormat = () => {
  setFormat((prev) => (prev === "combined" ? "shorts" : prev === "shorts" ? "longform" : "combined"))
 }

 const toggleMode = () => {
  handleModeChange(mode === "most-recent" ? "top-performing" : "most-recent")
 }

 const sortLabel = ENGAGEMENT_METRICS.find((m) => m.key === sortMetric)?.label || "LIKES"
 const modeLabel = mode === "most-recent" ? "NEWEST" : "TOP"
 const formatLabel = format === "shorts" ? "SHORTS" : format === "longform" ? "LONGFORM" : "VIDEOS"
 const activeRow = hoveredIdx !== null ? cd[hoveredIdx] : cd[0]
 const renderOrder = useMemo(() => {
  const preferredOrder = ENGAGEMENT_METRICS.map((metric) => metric.key)
  const remaining = preferredOrder.filter((key) => key !== sortMetric)
  return [sortMetric, ...remaining]
 }, [sortMetric])

 // Portrait plots three traces rather than four. The metric being sorted on is
 // always one of them, so the reader never loses the series they chose.
 const plottedMetrics = useMemo(
  () => renderOrder.slice(0, Math.max(1, engagementSeriesBudget)),
  [renderOrder, engagementSeriesBudget],
 )

 // The left axis names only the metrics actually plotted on it.
 const leftAxisLabelMetrics = useMemo(
  () => ENGAGEMENT_METRICS
   .filter((metric) => metric.key !== "likes" && plottedMetrics.includes(metric.key))
   .map((metric) => ({ label: metric.label, color: metric.color })),
  [plottedMetrics],
 )

 const animationMetaByMetric = useMemo(() => {
  const map: Record<string, { beginMs: number; durationMs: number; phase: "primary" | "secondary" }> = {}
  renderOrder.forEach((metricKey, idx) => {
   if (idx === 0) {
    map[metricKey] = { beginMs: 0, durationMs: 3000, phase: "primary" }
    return
   }
   map[metricKey] = {
    beginMs: 3000 + (idx - 1) * 1000,
    durationMs: 1000,
    phase: "secondary",
   }
  })
  return map
 }, [renderOrder])

 return (
  <SubToolboxChartModule
   heroVisualId="engagement-pulse"
   header={{
   title: "ENGAGEMENT PULSE",
   subtitle: "Likes, comments and shares traced across the ranked videos.",
    icon: visualShellIcon(visualStyle, "sparkles"),
    headerStyle: "subtoolbox",
   }}
   theme={visualShellTheme(visualStyle, "#FFB158", "#FF7497")}
   layout={{ moduleMinHeight: "0px", moduleWidth: "100%" }}
   activeContext={{
    title: activeRow?.title?.toUpperCase().slice(0, 40) || "SELECT VIDEO",
    stats: ENGAGEMENT_METRICS.map((metric) => ({
     label: metric.label,
     value: String((activeRow as Record<string, unknown> | undefined)?.[metric.key] ?? 0),
     tone: metric.color,
     valueTone: "#000000",
     lockTone: true,
     onClick: () => handleSortChange(metric.key),
     isActive: sortMetric === metric.key,
    })),
   }}
   controllerRows={[{
    type: "custom",
    render: () => (
<div className="grid h-full w-full grid-cols-[80px_1fr] grid-rows-[1fr_1fr_30px] bg-white">
      <button
       type="button"
       aria-label="Show fewer videos"
       onClick={() => cycleCount(-1)}
       className="row-span-2 flex h-full w-full min-w-0 items-center border-0 border-r-[4px] border-black bg-[#33FF99] px-1 group"
      >
       <span className="text-[15px] font-[999] leading-none transition-transform group-hover:scale-125 inline-block rotate-180">►</span>
       <span className="min-w-0 flex-1 text-center text-[38px] font-[1000] leading-none">{selectedCount}</span>
      </button>
      <button
       type="button"
       aria-label="Change ranking scope"
       onClick={toggleMode}
       className="flex h-full w-full min-w-0 items-center border-0 border-b-[4px] border-black bg-[#FF7497] px-1 group"
      >
       <span className="min-w-0 flex-1 truncate text-[15px] font-[999] uppercase tracking-[-0.05em] text-black">{modeLabel}</span>
       <span className="text-[15px] font-[999] leading-none transition-transform group-hover:scale-125">►</span>
      </button>
      <button
       type="button"
       aria-label="Change video format"
       onClick={cycleFormat}
       className="flex h-full w-full min-w-0 items-center border-0 bg-[#B14AED] px-1 group"
      >
       <span className="min-w-0 flex-1 truncate text-[15px] font-[999] uppercase tracking-[-0.05em] text-black">{formatLabel}</span>
       <span className="text-[15px] font-[999] leading-none transition-transform group-hover:scale-125">►</span>
      </button>
      <div className="col-span-2 flex min-w-0 items-stretch border-t-[4px] border-black bg-black">
       <RankedByRow
        isLast
        row={{
         type: "rankedBy",
         label: "BY",
         value: sortMetric,
         bgTone: "#B14AED",
         open: rankMenuOpen,
         onToggle: () => setRankMenuOpen((prev) => !prev),
         options: ENGAGEMENT_METRICS.map((m) => ({
          key: m.key,
          label: m.label,
          active: sortMetric === m.key,
          onSelect: () => {
           handleSortChange(m.key)
           setRankMenuOpen(false)
          },
         })),
        }}
       />
      </div>
     </div>
    ),
   }]}
   footerBorderless
   footer={
    <div className="bg-black text-white">
     <div className="flex items-stretch gap-3 px-4 py-2">
     <div className="flex flex-1 items-center justify-between gap-4">
       <EngagementKeyItem label="SUBSCRIBERS" tone={VT_VISUAL_METRIC_COLORS.subscribers} />
       <EngagementKeyItem label="COMMENTS" tone={VT_VISUAL_METRIC_COLORS.comments} />
      </div>
      <div className="flex flex-1 items-center justify-between gap-4">
       <EngagementKeyItem label="LIKES" tone={VT_VISUAL_METRIC_COLORS.likes} />
       <EngagementKeyItem label="SHARES" tone={VT_VISUAL_METRIC_COLORS.shares} />
      </div>
     </div>
     <InsightMarquee
      mode="insight-lock"
      segments={[
       { badge: "Chart Insight", text: "Engagement Pulse reveals how each video drives different interaction types — spot which content triggers comments vs. passive likes.", badgeTone: "cyan" },
       { badge: "Personal Insight", text: cd.length > 0 ? `Sorted by ${sortLabel.toLowerCase()}: your #1 video pulled ${(activeRow as any)?.[sortMetric] ?? 0} ${sortLabel.toLowerCase()}. Switch metric chips to rearrange the full ranking.` : "Sync data to unlock engagement insights.", badgeTone: "lime" },
      ]}
     />
    </div>
   }
  >
   <HeroIntroBoundary visualId="engagement-pulse" replayKey={animKey}>
   <DataVisualCanvas id="engagement-pulse" className="bg-white">
    <div className="relative h-full min-h-0 w-full">
     <StableChartFrame minHeightClassName="min-h-0">
       <LineChart
        data={cd}
        margin={{ top: 10, right: 38, bottom: 10, left: 38 }}
        onMouseMove={(state: any) => {
         if (state?.activeTooltipIndex !== undefined) setHoveredIdx(state.activeTooltipIndex)
        }}
        onMouseLeave={() => setHoveredIdx(null)}
       >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
        <XAxis
         dataKey="name"
         tick={false}
         axisLine={viewTubeAxisLine}
         tickLine={false}
         height={2}
        />
        <YAxis
         yAxisId="left"
         {...viewTubeNumericYAxisProps("left")}
         domain={leftScale.domain}
         ticks={leftScale.ticks}
         tick={(props: any) => (
          <ViewTubeYAxisTick
           {...props}
           orientation="left"
           formatter={formatRoundedAxisTick}
          />
         )}
         label={{
          content: (props: any) => (
           <EngagementLeftAxisLabel
            {...props}
            fontSize={scaleEngagementMark(14, "fontSize")}
            metrics={leftAxisLabelMetrics}
           />
          ),
         }}
        />
        <YAxis
         yAxisId="right"
         {...viewTubeNumericYAxisProps("right")}
         domain={rightScale.domain}
         ticks={rightScale.ticks}
         tick={(props: any) => (
          <ViewTubeYAxisTick
           {...props}
           orientation="right"
           formatter={formatRoundedAxisTick}
          />
         )}
         label={{
          content: (props: any) => (
           <EngagementRightAxisLabel {...props} fontSize={scaleEngagementMark(15, "fontSize")} />
          ),
         }}
        />
        <g key={animKey}>
         {ENGAGEMENT_METRICS.filter((m) => plottedMetrics.includes(m.key)).map((m, i) => (
          <Line
           key={`${m.key}-${animKey}`}
           yAxisId={m.key === "likes" ? "right" : "left"}
           type="monotone"
           dataKey={m.key}
           name={m.label}
           stroke={m.color}
           strokeWidth={scaleEngagementMark(m.key === sortMetric ? 5 : 3, "strokeWidth")}
           dot={m.key === sortMetric
            ? (props: any) => (
             <EngagementSelectedDot
              {...props}
              stroke={m.color}
              radius={scaleEngagementMark(6, "bubbleRadius")}
              dotStrokeWidth={scaleEngagementMark(3, "strokeWidth")}
             />
            )
            : false}
           activeDot={(props: any) => (
            <EngagementHoverDot
             {...props}
             stroke={m.color}
             metricIndex={i}
             radius={scaleEngagementMark(6, "bubbleRadius")}
             dotStrokeWidth={scaleEngagementMark(3, "strokeWidth")}
            />
           )}
           isAnimationActive
           animationBegin={animationMetaByMetric[m.key]?.beginMs ?? 0}
           animationDuration={animationMetaByMetric[m.key]?.durationMs ?? 1000}
           animationEasing="ease-out"
           className={`engagement-line-reveal engagement-line-order-${i} ${animationMetaByMetric[m.key]?.phase === "primary" ? "engagement-line-primary" : "engagement-line-secondary"}`}
           style={{
            animationDelay: `${animationMetaByMetric[m.key]?.beginMs ?? 0}ms`,
            animationDuration: `${animationMetaByMetric[m.key]?.durationMs ?? 1000}ms`,
           }}
          />
         ))}
        </g>
       </LineChart>
     </StableChartFrame>
    </div>
   </DataVisualCanvas>
  </HeroIntroBoundary>
  </SubToolboxChartModule>
 )
}

/* 6. Packaging */
const CHART_SELECT_CLASS = "h-7 px-2 bg-white border-[2px] border-black rounded-[4px] text-[9px] font-black uppercase"

export const Packaging: React.FC<GChartProps> = ({ data }) => {
 const [selectedCount, setSelectedCount] = useState(20)
 const [selectedFormat, setSelectedFormat] = useState<"All" | "Shorts" | "Long">("All")
 const cd = useMemo(() => {
  const filtered = data.filter((r) => {
   if (selectedFormat === "Shorts") return r.format === "shorts"
   if (selectedFormat === "Long") return r.format !== "shorts"
   return true
  })
  return [...filtered].slice(0, selectedCount).map(r => ({
   title: r.title, imp: mv(r,"impressions"), ctr: +mv(r,"ctr").toFixed(1), views: mv(r,"views"),
   format: r.format
  })).filter(d=>d.imp>0&&d.ctr>0)
 }, [data, selectedCount, selectedFormat])
 return (
  <Card
   title="PACKAGING"
   subtitle="CTR × Impressions"
   headerColor="#FFEA00"
   count={cd.length}
   controls={
    <div className="flex items-center gap-2">
     <select
      value={selectedCount}
      onChange={(e) => setSelectedCount(Number(e.target.value))}
      className={CHART_SELECT_CLASS}
     >
      {[10, 15, 20, 25, 50].map((n) => (
       <option key={n} value={n}>TOP {n}</option>
      ))}
     </select>
     <select
      value={selectedFormat}
      onChange={(e) => setSelectedFormat(e.target.value as "All" | "Shorts" | "Long")}
      className={CHART_SELECT_CLASS}
     >
      {["All", "Shorts", "Long"].map((f) => (
       <option key={f} value={f}>{f.toUpperCase()}</option>
      ))}
     </select>
    </div>
   }
  >
   <ScatterChart margin={viewTubeCartesianMargin("scatter", 32)}>
    <CartesianGrid strokeDasharray="3 3"/><XAxis type="number" dataKey="imp" name="Impressions" tick={{fontWeight:900,fontSize:10}} tickFormatter={v=>v>1000?`${(v/1000).toFixed(0)}K`:v}/>
    <YAxis type="number" dataKey="ctr" name="CTR %" tick={{fontWeight:900,fontSize:10,
                      fill: "#B8B8B8",}}
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
    <ZAxis type="number" dataKey="views" range={[100,1500]}/>
    <Tooltip content={<ChartTip/>}/>
    <Scatter data={cd.filter(d=>d.format==="shorts")} fill="#FF7497" name="Shorts"/>
    <Scatter data={cd.filter(d=>d.format!=="shorts")} fill="#00E5FF" name="Long"/>
   </ScatterChart>
  </Card>
 )
}

/* 7. Engagement Map */
export const EngagementMap: React.FC<GChartProps> = ({ data }) => {
 const [selectedCount, setSelectedCount] = useState(15)
 const [selectedFormat, setSelectedFormat] = useState<"All" | "Shorts" | "Long">("All")
 const [sortBy, setSortBy] = useState<"best" | "newest">("best")
 const cd = useMemo(() => {
  const filtered = data.filter((r) => {
   if (selectedFormat === "Shorts") return r.format === "shorts"
   if (selectedFormat === "Long") return r.format !== "shorts"
   return true
  })
  const sorted =
   sortBy === "newest"
    ? [...filtered].sort((a, b) => new Date(String(b.uploadDate || "")).getTime() - new Date(String(a.uploadDate || "")).getTime())
    : [...filtered].sort((a, b) => mv(b, "likes") - mv(a, "likes"))
  return sorted.slice(0, selectedCount).map((r) => ({
   name: r.title.substring(0, 28),
   likes: mv(r, "likes"),
   comments: mv(r, "comments"),
   shares: mv(r, "shares"),
  }))
 }, [data, selectedCount, selectedFormat, sortBy])
 const top = cd[0]
 return (
  <SubToolboxChartModule
   header={{ title: "ENGAGEMENT MAP", subtitle: "Likes, comments and shares plotted together for each video.", icon: <CustomIcon name="analytics" size={18} /> }}
   theme={{ headerBandBg: "#FF9900", iconBlockBg: "#FFB158", shadowColor: "rgba(255,153,0,0.45)" }}
   activeContext={{
    title: top?.name?.toUpperCase() || "NO DATA",
    stats: [
     { label: "LATEST", value: String(cd.length), tone: "orange" },
     { label: "CMT PEAK", value: String(Math.max(0, ...cd.map((d) => d.comments))), tone: "cyan" },
     { label: "LIKES", value: String(top?.likes || 0), tone: "pink" },
     { label: "CMTS", value: String(top?.comments || 0), tone: "cyan" },
     { label: "SHARES", value: String(top?.shares || 0), tone: "lime" },
    ],
   }}
   controllerRows={[
    {
     type: "number",
     value: selectedCount,
     onPrev: () => {
      const values = [10, 15, 20, 25, 50]
      const index = values.indexOf(selectedCount)
      setSelectedCount(values[(index - 1 + values.length) % values.length])
     },
     onNext: () => {
      const values = [10, 15, 20, 25, 50]
      const index = values.indexOf(selectedCount)
      setSelectedCount(values[(index + 1) % values.length])
     },
     bgTone: "#FF9900",
     fgTone: "#000000",
    },
    {
     type: "split",
     leftValue: sortBy === "newest" ? "LATEST" : "GREATEST",
     rightValue: selectedFormat === "All" ? "VIDEOS" : selectedFormat === "Long" ? "LONGFORM" : "SHORTS",
     leftWidthValues: ["LATEST", "GREATEST"],
     rightWidthValues: ["VIDEOS", "LONGFORM", "SHORTS"],
     onPrev: () => setSortBy((current) => current === "newest" ? "best" : "newest"),
     onNext: () => setSelectedFormat((current) => current === "All" ? "Long" : current === "Long" ? "Shorts" : "All"),
     leftBgTone: "#FF7497",
     rightBgTone: "#33FF99",
     leftFgTone: "#000000",
     rightFgTone: "#000000",
    },
    {
     type: "label",
     value: "RANKED BY LIKES",
     bgTone: "#000000",
     fgTone: "#FFEA00",
    },
   ]}
   legendLayout={{ left: <span className="text-[10px] font-black uppercase text-black"><span className="inline-block w-3 h-3 bg-[#FF7497] border border-black mr-1" />LIKES</span>, center: <span className="text-[10px] font-black uppercase text-black"><span className="inline-block w-3 h-3 bg-[#00E5FF] border border-black mr-1" />COMMENTS</span>, right: <span className="text-[10px] font-black uppercase text-black"><span className="inline-block w-3 h-3 bg-[#CCFF00] border border-black mr-1" />SHARES</span> }}
   insight={{ personalInsight: "Compares social interaction signatures across recent top-comment videos." }}
  >
   <div className="p-4 h-[340px]">
    <StableChartFrame minHeightClassName="min-h-[300px]">
     <BarChart data={cd} margin={{ top: 10, right: 4, left: 4, bottom: 40 }}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="name" tick={{ fontSize: 8, fontWeight: 900 }} interval={0} angle={-45} textAnchor="end" />
      <YAxis tick={{ fontSize: 10, fontWeight: 900,
                      fill: "#B8B8B8",}} 
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
      <Tooltip content={<ChartTip />} />
      <Bar dataKey="likes" name="Likes" fill="#FF7497" radius={[4, 4, 0, 0]} />
      <Bar dataKey="comments" name="Comments" fill="#00E5FF" radius={[4, 4, 0, 0]} />
      <Bar dataKey="shares" name="Shares" fill="#CCFF00" radius={[4, 4, 0, 0]} />
     </BarChart>
    </StableChartFrame>
   </div>
  </SubToolboxChartModule>
 )
}

/* 8. Performance Trend */
export const PerformanceTrend: React.FC<GChartProps> = ({ data }) => {
 const cd = useMemo(() => [...data].sort((a,b) => new Date(a.uploadDate).getTime()-new Date(b.uploadDate).getTime())
  .map(r => ({ title: r.title.substring(0,20), date: new Date(r.uploadDate).toLocaleDateString(undefined,{month:"short",day:"numeric"}),
   views: mv(r,"views"), subs: mv(r,"subscribersGained") })), [data])
 return (
  <Card title="PERFORMANCE TREND" subtitle="Views vs. Subscriber Trends" headerColor="#FFEA00">
   <ComposedChart data={cd} margin={{top:10,right:4,left:4,bottom:0}}>
    <CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="date" tick={{fontSize:9,fontWeight:900}}/>
    <YAxis yAxisId="l" tick={{fontSize:10,fontWeight:900,
                      fill: "#B8B8B8",}}
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      /><YAxis yAxisId="r" orientation="right" tick={{fontSize:10,fontWeight:900,
                      fill: "#B8B8B8",}}
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
    <Tooltip content={<ChartTip/>}/>
    <Area yAxisId="l" type="monotone" dataKey="views" fill="#FF749730" stroke="#FF7497" strokeWidth={2} name="Views"/>
    <Line yAxisId="r" type="monotone" dataKey="subs" stroke="#00E5FF" strokeWidth={3} dot={false} name="Subscribers"/>
   </ComposedChart>
  </Card>
 )
}

/* 9. Duration Sweet Spot */
export const DurationSweetSpot: React.FC<GChartProps> = ({ data }) => {
 const cd = useMemo(() => data.map(r => ({
  title: r.title, dur: +(r.durationSeconds/60).toFixed(1), views: mv(r,"views"), avp: mv(r,"avp")
 })).filter(d=>d.dur>0&&d.views>0), [data])
 return (
  <Card title="DURATION SWEET SPOT" subtitle="Video Length × Avg Views" headerColor="#CCFF00">
   <ScatterChart margin={viewTubeCartesianMargin("scatter", 32)}>
    <CartesianGrid strokeDasharray="3 3"/><XAxis type="number" dataKey="dur" name="Duration (min)" tick={{fontWeight:900,fontSize:10}}/>
    <YAxis type="number" dataKey="views" name="Views" tick={{fontWeight:900,fontSize:10,
                      fill: "#B8B8B8",}} tickFormatter={v=>v>1000?`${(v/1000).toFixed(0)}K`:v}
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
    <ZAxis type="number" dataKey="avp" range={[30,300]}/>
    <Tooltip content={<ChartTip/>}/><Scatter data={cd} fill="#FF7497" stroke="#000" strokeWidth={1}/></ScatterChart>
  </Card>
 )
}


/* 11. Audience Growth */
export const AudienceGrowth: React.FC<GChartProps> = ({ data }) => {
 const cd = useMemo(() => [...data].sort((a,b) => new Date(a.uploadDate).getTime()-new Date(b.uploadDate).getTime())
  .map(r => ({ title: r.title.substring(0,20), date: new Date(r.uploadDate).toLocaleDateString(undefined,{month:"short",day:"numeric"}),
   subs: mv(r,"subscribersGained") })), [data])
 return (
  <Card title="AUDIENCE GROWTH" subtitle="Discovery vs. Community" headerColor="#FF9900">
   <AreaChart data={cd} margin={{top:10,right:10,left:-10,bottom:0}}>
    <CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="date" tick={{fontSize:9,fontWeight:900}}/><YAxis tick={{fontSize:10,fontWeight:900,
                      fill: "#B8B8B8",}}
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
    <Tooltip content={<ChartTip/>}/><Area type="monotone" dataKey="subs" fill="#CCFF00" stroke="#000" strokeWidth={2} name="Subscribers Gained"/></AreaChart>
  </Card>
 )
}

/* 12. Golden Ratio Radar */
export const GoldenRatioRadar: React.FC<GChartProps> = ({ data }) => {
 const rd = useMemo(() => {
  const avg = (k:string) => { const vals = data.map(r=>mv(r,k)).filter(v=>v>0); return vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0 }
  return [
   { subject:"CTR", A: +avg("ctr").toFixed(1), max: 15 },
   { subject:"AVP", A: +avg("avp").toFixed(1), max: 100 },
   { subject:"Likes/View", A: +(avg("likes")/(avg("views")||1)*100).toFixed(2), max: 10 },
   { subject:"Comments", A: +avg("comments").toFixed(0), max: 200 },
   { subject:"Shares", A: +avg("shares").toFixed(0), max: 100 },
   { subject:"Subscribers", A: +avg("subscribersGained").toFixed(0), max: 50 },
  ]
 }, [data])
 return (
  <SubToolboxChartModule
   header={{ title: "GOLDEN RATIO RADAR", subtitle: "Six performance axes drawn as one shape, so a video's balance reads at a glance.", icon: <CustomIcon name="analytics" size={18} /> }}
   theme={{ headerBandBg: "#00E5FF", iconBlockBg: "#0088FF", shadowColor: "rgba(0,229,255,0.45)" }}
   activeContext={{ title: "CHANNEL AVERAGES", stats: [
    { label: "CTR", value: `${rd[0]?.A ?? 0}%`, tone: "cyan" },
    { label: "AVP", value: `${rd[1]?.A ?? 0}%`, tone: "lime" },
    { label: "LIKES/V", value: `${rd[2]?.A ?? 0}%`, tone: "pink" },
   ]}}
  >
   <div className="p-4 h-[360px] bg-[#1a1a1a]">
    <StableChartFrame minHeightClassName="min-h-[300px]">
     <RadarChart cx="50%" cy="50%" outerRadius="80%" data={rd}>
      <PolarGrid stroke="#444"/><PolarAngleAxis dataKey="subject" tick={{fill:"#fff",fontSize:10,fontWeight:900}}/>
      <PolarRadiusAxis tick={{fill:"#666"}}/><Radar name="Avg" dataKey="A" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.5}/>
     </RadarChart>
    </StableChartFrame>
   </div>
  </SubToolboxChartModule>
 )
}

/* 13. Hook Effectiveness (30s retention) */
export const HookEffectiveness: React.FC<GChartProps> = ({ data }) => {
 const [selectedCount, setSelectedCount] = useState(10)
 const cycleCount = (dir: 1 | -1) => {
  setSelectedCount(cycleDistributionValue(DISTRIBUTION_COUNT_VALUES, selectedCount, dir))
 }
 const cd = useMemo(() => [...data].sort((a,b)=>mv(b,"avp")-mv(a,"avp")).slice(0,selectedCount)
  .map(r => ({ name: r.title.substring(0,20), avp: +mv(r,"avp").toFixed(1) })).filter(d=>d.avp>0), [data, selectedCount])
 return (
  <SubToolboxChartModule
   header={{
    title: "HOOK EFFECTIVENESS",
    subtitle: "How much of the first 30 seconds each video holds.",
    icon: <CustomIcon name="analytics" size={18} />,
    headerStyle: "subtoolbox",
   }}
   theme={{
    headerBandBg: "#CCFF00",
    iconBlockBg: "#33FF99",
    shadowColor: "rgba(204,255,0,0.45)",
   }}
   layout={{ moduleMinHeight: "340px", moduleWidth: "100%" }}
   controlBox={{ count: cd.length, countUnit: "VIDEOS", onCountPrev: () => cycleCount(-1), onCountNext: () => cycleCount(1) }}
   activeContext={{
    title: cd[0]?.name?.toUpperCase() || "NO DATA",
    stats: [
     { label: "BEST", value: `${cd[0]?.avp ?? 0}%`, tone: "lime" },
     { label: "AVG", value: `${cd.length > 0 ? (cd.reduce((s, d) => s + d.avp, 0) / cd.length).toFixed(1) : 0}%`, tone: "cyan" },
    ],
   }}
   footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[
      { badge: "Hook", text: "Hook effectiveness measures how well your first 30 seconds retain viewers — the #1 factor for Shorts virality.", badgeTone: "lime" },
     ]}
    />
   }
  >
   <div className="h-[340px] p-4">
    <StableChartFrame minHeightClassName="min-h-[300px]">
     <BarChart data={cd} layout="vertical" margin={{top:10,right:4,left:4,bottom:5}}>
      <CartesianGrid strokeDasharray="3 3" horizontal={false}/>
      <XAxis type="number" domain={[0,100]} unit="%" tick={{fontWeight:900,fontSize:11}} axisLine={viewTubeAxisLine}/>
      <YAxis dataKey="name" type="category" tick={{fontWeight:900,fontSize:9}} width={120} axisLine={viewTubeAxisLine}/>
      <Tooltip content={<ChartTip/>}/>
      <Bar dataKey="avp" fill="#33FF99" name="AVP %" radius={[0,4,4,0]}/>
     </BarChart>
    </StableChartFrame>
   </div>
  </SubToolboxChartModule>
 )
}

/* 14. Growth Pulse */
export const GrowthPulse: React.FC<GChartProps> = ({ data }) => {
 const METRIC_OPTIONS = [
  { value: "subscribersGained", label: "SUBSCRIBERS", tone: "lime" as const, isRevenue: false },
  { value: "revenue", label: "REVENUE", tone: "yellow" as const, isRevenue: true },
  { value: "videoCount", label: "VIDEO COUNT", tone: "white" as const, isRevenue: false },
  { value: "views", label: "VIEWS", tone: "pink" as const, isRevenue: false },
  { value: "watchHours", label: "WATCH HRS", tone: "cyan" as const, isRevenue: false },
 ] as const
 const TIME_RANGE_OPTIONS = [
  { value: "2y", label: "TWO YEARS", months: 24 },
  { value: "1y", label: "ONE YEAR", months: 12 },
  { value: "6m", label: "SIX MONTHS", months: 6 },
  { value: "3m", label: "THREE MONTHS", months: 3 },
 ] as const

 const [metric, setMetric] = useState<(typeof METRIC_OPTIONS)[number]["value"]>("views")
 const [timeRange, setTimeRange] = useState<(typeof TIME_RANGE_OPTIONS)[number]["value"]>("1y")
 const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

 const activeMetric = METRIC_OPTIONS.find((o) => o.value === metric) || METRIC_OPTIONS[3]
 const activeTimeRange = TIME_RANGE_OPTIONS.find((o) => o.value === timeRange) || TIME_RANGE_OPTIONS[1]

 const formatMetricValue = (key: (typeof METRIC_OPTIONS)[number]["value"], value: number) => {
  if (key === "revenue") return `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
  if (key === "watchHours") return `${formatCompact(value)}h`
  if (key === "videoCount") return formatCompact(value)
  return formatCompact(value)
 }

 const formatRange = (start: Date, end: Date) =>
  `${start.toLocaleDateString(undefined, { month: "numeric", day: "numeric", year: "2-digit" })} - ${end.toLocaleDateString(undefined, { month: "numeric", day: "numeric", year: "2-digit" })}`

 const scopedRows = useMemo(() => {
  const now = new Date()
  const rangeStart = new Date(now)
  rangeStart.setMonth(rangeStart.getMonth() - activeTimeRange.months)
  return data.filter((r) => {
   const d = new Date(String(r.uploadDate || ""))
   return d >= rangeStart && d <= now
  })
 }, [data, activeTimeRange.months])

 const chartData = useMemo(() => {
  const now = new Date()
  const rangeStart = new Date(now)
  rangeStart.setMonth(rangeStart.getMonth() - activeTimeRange.months)

  const bucketCount = 24
  const bucketMs = Math.max(1, (now.getTime() - rangeStart.getTime()) / bucketCount)
  const buckets = Array.from({ length: bucketCount }, (_, i) => {
   const start = new Date(rangeStart.getTime() + i * bucketMs)
   const end = new Date(rangeStart.getTime() + (i + 1) * bucketMs)
   return {
    start,
    end,
    name: start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    periodAmount: 0,
    totalProgress: 0,
   }
  })

  scopedRows.forEach((r) => {
   const d = new Date(String(r.uploadDate || ""))
   const diff = d.getTime() - rangeStart.getTime()
   const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor(diff / bucketMs)))
   if (idx >= 0 && idx < bucketCount) {
    buckets[idx].periodAmount += metric === "videoCount" ? 1 : mv(r, metric)
   }
  })

  let runningTotal = 0
  return buckets.map((b) => {
   runningTotal += b.periodAmount
   return { ...b, totalProgress: runningTotal }
  })
 }, [activeTimeRange.months, metric, scopedRows])

 const selectedWindowStats = useMemo(
  () => METRIC_OPTIONS.map((option) => {
   const total = scopedRows.reduce((sum, row) => sum + (option.value === "videoCount" ? 1 : mv(row, option.value)), 0)
   return {
    label: option.label,
    value: formatMetricValue(option.value, total),
    tone: option.tone,
    lockTone: true,
    compact: true,
   }
  }),
  [scopedRows],
 )

 const hoveredPeriod = hoveredIdx !== null ? chartData[hoveredIdx] ?? null : null
 const hoveredStats = hoveredPeriod ? [
  {
   label: activeMetric.label,
   value: formatMetricValue(activeMetric.value, hoveredPeriod.periodAmount),
   tone: activeMetric.tone,
   lockTone: true,
   compact: true,
  },
  {
   label: "AREA",
   value: formatMetricValue(activeMetric.value, hoveredPeriod.totalProgress),
   tone: "cyan" as const,
   lockTone: true,
   compact: true,
  },
 ] : null

 const periodRangeLabel = useMemo(() => {
  if (chartData.length === 0) return "NO PERIOD RANGE"
  const start = chartData[0]?.start
  const end = chartData[chartData.length - 1]?.end
  if (!(start instanceof Date) || !(end instanceof Date)) return "NO PERIOD RANGE"
  return formatRange(start, end)
 }, [chartData])

 const activeContextStats = hoveredStats || selectedWindowStats

 return (
  <SubToolboxChartModule
   header={{
    title: "GROWTH PULSE",
    subtitle: "Per-period totals with the running cumulative line above them.",
    icon: <CustomIcon name="analytics" size={18} />,
   }}
   theme={{
    headerBandBg: "#FF82B0",
    iconBlockBg: "#26C7EC",
    shadowColor: "rgba(255,130,176,0.45)",
   }}
   controllerRows={[
    {
      type: "label",
      value: "CHANNEL TOTALS FOR",
      bgTone: "#000000",
      fgTone: "#CCFF00",
    },
    {
      type: "dropdown",
      value: metric,
      options: METRIC_OPTIONS.map((option) => ({ value: option.value, label: option.label })),
      onSelect: (v) => setMetric(v as (typeof METRIC_OPTIONS)[number]["value"]),
      bgTone: "#FF7497",
      fgTone: "#000000",
    },
    {
      type: "text",
      labelPrefix: "PAST",
      value: TIME_RANGE_OPTIONS.find((o) => o.value === timeRange)?.label || timeRange,
      widthValues: TIME_RANGE_OPTIONS.map((option) => option.label),
      onPrev: () => {
       const idx = TIME_RANGE_OPTIONS.findIndex((o) => o.value === timeRange)
       setTimeRange(TIME_RANGE_OPTIONS[(idx - 1 + TIME_RANGE_OPTIONS.length) % TIME_RANGE_OPTIONS.length].value)
      },
      onNext: () => {
       const idx = TIME_RANGE_OPTIONS.findIndex((o) => o.value === timeRange)
       setTimeRange(TIME_RANGE_OPTIONS[(idx + 1) % TIME_RANGE_OPTIONS.length].value)
      },
      bgTone: "#FFEA00",
      fgTone: "#000000",
    },
   ]}
   activeContext={{
    title: hoveredPeriod ? formatRange(hoveredPeriod.start, hoveredPeriod.end) : periodRangeLabel,
    stats: activeContextStats,
   }}
   footer={
    <InsightMarquee
     chartInsight="Cumulative growth tracking identifies the long-term compound value of your content periods."
     personalInsight="Watch for periods where Period Delta (Cyan) remains consistent while Total (Pink) curves up."
    />
   }
  >
   <div className="p-4 h-[360px]">
    <StableChartFrame minHeightClassName="min-h-[260px]">
     <LineChart
      data={chartData}
      margin={{ top: 10, right: 4, left: 4, bottom: 0 }}
      onMouseMove={(state: any) => {
       if (typeof state?.activeTooltipIndex === "number") {
        setHoveredIdx(state.activeTooltipIndex)
       }
      }}
      onMouseLeave={() => setHoveredIdx(null)}
     >
      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
      <XAxis dataKey="title" tick={{ fill: "#666", fontSize: 8, fontWeight: 900 }} />
      <YAxis tick={{ fill: "#B8B8B8", fontSize: 10 }} 
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
      <Tooltip content={<ChartTip />} />
      <Line type="monotone" dataKey="views" stroke="#FF7497" strokeWidth={3} dot={false} name="Views" />
      <Line type="monotone" dataKey="subs" stroke="#00E5FF" strokeWidth={3} dot={false} name="Subscribers" />
      <Line type="monotone" dataKey="rev" stroke="#FFEA00" strokeWidth={3} dot={false} name="Revenue" />
      <Line type="monotone" dataKey="shares" stroke="#CCFF00" strokeWidth={3} dot={false} name="Shares" />
      <Legend wrapperStyle={{ fontSize: "10px", fontWeight: 900 }} />
     </LineChart>
    </StableChartFrame>
   </div>
  </SubToolboxChartModule>
 )
}

export const StackedEngagementPulse = EngagementLinesModule

/* 16. Format Comparison Donuts */
export const FormatComparisonDonuts: React.FC<GChartProps> = ({ data, contentTypeRows }) => {
 const [aggregationMode, setAggregationMode] = useState<"total" | "average">("total")

 const filteredData = data

 // Creator Content Type is the authoritative source for format metrics.
 // Video rows are used only when the Formats dataset has not been synced.
 const contentTypeTotals = useMemo(() => {
  if (!contentTypeRows || contentTypeRows.length === 0) return null
  return buildFormatDominanceContentTypeTotals(contentTypeRows)
 }, [contentTypeRows])

 const formatCounts = useMemo(() => ({
  long: filteredData.filter((row) => !String(row.format || "").toLowerCase().includes("short")).length,
  shorts: filteredData.filter((row) => String(row.format || "").toLowerCase().includes("short")).length,
 }), [filteredData])

 const cd = useMemo(() => {
  const metrics = [
   { key: "watchHours", label: "Watch Hours" },
   { key: "revenue", label: "Revenue" },
   { key: "subscribersGained", label: "Subscribers" },
   { key: "views", label: "Views" },
  ] as const

  return metrics.map((m) => {
   let longTotal: number
   let shortsTotal: number
   const videoLongTotal = filteredData
     .filter((r) => r.format === "long" || r.format === "unknown")
     .reduce((acc, r) => acc + mv(r, m.key), 0)
   const videoShortsTotal = filteredData
     .filter((r) => r.format === "shorts")
     .reduce((acc, r) => acc + mv(r, m.key), 0)
   const creatorBucket = contentTypeTotals?.[m.key]
   longTotal = creatorBucket?.long ?? videoLongTotal
   shortsTotal = creatorBucket?.shorts ?? videoShortsTotal
   if (aggregationMode === "average") {
    longTotal = formatCounts.long > 0 ? longTotal / formatCounts.long : 0
    shortsTotal = formatCounts.shorts > 0 ? shortsTotal / formatCounts.shorts : 0
   }

   const total = longTotal + shortsTotal
   const longRatio = total > 0 ? longTotal / total : 0.5
   const startAngle = 90 + (longRatio * 360) / 2

   return {
    label: m.label,
    key: m.key,
    startAngle,
    data: [
     { name: "Longform", value: longTotal, fill: "#00E5FF" },
     { name: "Shorts", value: shortsTotal, fill: "#FF7497" },
    ],
    total,
   }
  })
 }, [filteredData, contentTypeTotals, aggregationMode, formatCounts])

 const metricTone = (key: (typeof cd)[number]["key"]) => key === "watchHours"
  ? VT_VISUAL_METRIC_COLORS.watchTime
  : key === "subscribersGained"
   ? VT_VISUAL_METRIC_COLORS.subscribers
   : VT_VISUAL_METRIC_COLORS[key as "views" | "revenue"]
 const longStats = [
  { label: "VIDEOS", value: formatCounts.long.toLocaleString(), tone: "#FFFFFF", lockTone: true },
  ...cd.map(m => ({ label: m.label.toUpperCase(), value: Math.round(m.data[0].value).toLocaleString(), tone: metricTone(m.key), lockTone: true })),
 ]
 const shortsStats = [
  { label: "VIDEOS", value: formatCounts.shorts.toLocaleString(), tone: "#FFFFFF", lockTone: true },
  ...cd.map(m => ({ label: m.label.toUpperCase(), value: Math.round(m.data[1].value).toLocaleString(), tone: metricTone(m.key), lockTone: true })),
 ]

 return (
  <SubToolboxChartModule
   heroVisualId="format-dominance"
   header={{
    title: "FORMAT DOMINANCE",
    subtitle: "How each format splits the channel's core metrics.",
    headerStyle: "subtoolbox",
    icon: <CustomIcon name="layers" size={18} />,
   }}
   theme={{
    headerBandBg: "#CCFF00",
    iconBlockBg: "#00E5FF",
    shadowColor: "rgba(204, 255, 0, 0.4)",
   }}
   layout={{ moduleMinHeight: "360px", moduleWidth: "100%" }}
   activeContext={{
    leftTitle: "LONGFORM",
    leftStats: longStats,
    title: (
     <div className="relative w-full h-full flex items-center justify-center">
      <div className="flex items-center gap-8">
       <div className="flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-full bg-[#00E5FF] border-[2px] border-black" />
        <span className="text-[12px] font-[1000] uppercase tracking-[0.05em] text-black">Long</span>
       </div>
       <div className="flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-full bg-[#FF7497] border-[2px] border-black" />
        <span className="text-[12px] font-[1000] uppercase tracking-[0.05em] text-black">Shorts</span>
       </div>
      </div>
     </div>
    ),
    rightTitle: "SHORTS",
    rightStats: shortsStats
   }}
   controllerRows={[
    { type: "number", value: filteredData.length, unitLabel: "VIDEOS", bgTone: "#00E5FF" },
    { type: "label", value: "LONGFORM VS SHORTS" },
    { type: "toggle", labelPrefix: "SHOW AS", value: aggregationMode.toUpperCase(), options: ["TOTAL", "AVERAGE"], onSelect: (value) => setAggregationMode(value.toLowerCase() as "total" | "average"), bgTone: "#FFEA00", fgTone: "#000000" },
   ]}
   footer={
    <InsightMarquee 
      chartInsight="Compares longform and shorts contribution across watch hours, revenue, subscribers, and views."
      personalInsight="Track where one format controls more than half the metric so you can set format-specific publishing targets."
     />
   }
   footerBorderless
  >
   <HeroIntroBoundary visualId="format-dominance" replayKey={aggregationMode}>
    <div className="flex flex-row items-stretch justify-center gap-0 p-0 bg-white h-[352px] overflow-hidden">
    {cd.map((metric) => (
     <div key={metric.key} className="flex-1 h-full min-w-0 relative bg-white flex flex-col">
      <div className="flex-1 min-h-0 relative">
       <StableChartFrame minHeightClassName="min-h-[300px]">
         <PieChart>
          <Pie
           data={metric.data}
           dataKey="value"
           nameKey="name"
           cx="50%"
           cy="50%"
           innerRadius="52%"
           outerRadius="98%"
           stroke="none"
           startAngle={metric.startAngle}
           endAngle={metric.startAngle - 360}
           isAnimationActive
           labelLine={false}
           label={({ cx, cy, midAngle, innerRadius, outerRadius, value }) => {
            const RADIAN = Math.PI / 180
            const radius = Number(innerRadius) + (Number(outerRadius) - Number(innerRadius)) * 0.5
            const angle = Number(midAngle ?? 0)
            const x = Number(cx) + radius * Math.cos(-angle * RADIAN)
            const y = Number(cy) + radius * Math.sin(-angle * RADIAN)
            return (
             <text
              x={x}
              y={y}
              fill="white"
              textAnchor="middle"
              dominantBaseline="central"
              className="text-[32px] font-[1000] tabular-nums"
             >
              {Math.round(value).toLocaleString()}
             </text>
            )
           }}
          >
           {metric.data.map((entry, index) => (
            <Cell key={index} fill={entry.fill} />
           ))}
          </Pie>
          <Tooltip content={<ChartTip />} />
          <text x="50%" y={metric.key === "watchHours" ? "47%" : "50%"} textAnchor="middle" dominantBaseline="middle" fill="#000" className="text-[24px] font-[1000] uppercase">
           {metric.key === "watchHours" ? "WATCH" : metric.label.toUpperCase()}
          </text>
          {metric.key === "watchHours" ? (
           <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" fill="#000" className="text-[24px] font-[1000] uppercase">HOURS</text>
          ) : null}
         </PieChart>
       </StableChartFrame>
      </div>
     </div>
    ))}
    </div>
   </HeroIntroBoundary>
  </SubToolboxChartModule>
 )
}

/* ═══════════════════════════════════════════════
   14b. REVENUE EFFICIENCY (UPGRADED BUBBLE)
   ═══════════════════════════════════════════════ */
const REVENUE_EFFICIENCY_COUNT_VALUES = [25, 50, 75, 100]

export const RevenueEfficiency: React.FC<GChartProps> = ({ data }) => {
  const [selectionMode, setSelectionMode] = useState<"recent" | "greatest">("greatest")
  const [rankMetric, setRankMetric] = useState<"watch-hours" | "revenue" | "views">("revenue")
  const [formatFilter, setFormatFilter] = useState<ShortsFormatFilter>("all")
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [selectedCount, setSelectedCount] = useState(50)
  const cycleCount = (dir: 1 | -1) => {
    const idx = REVENUE_EFFICIENCY_COUNT_VALUES.indexOf(selectedCount)
    const nextIdx = (idx + dir + REVENUE_EFFICIENCY_COUNT_VALUES.length) % REVENUE_EFFICIENCY_COUNT_VALUES.length
    setSelectedCount(REVENUE_EFFICIENCY_COUNT_VALUES[nextIdx])
  }

  const cd = useMemo(() => {
    const raw = data
      .filter((row) => {
        if (formatFilter === "all") return true
        const isShort = isShortDistributionRow(row)
        return formatFilter === "shorts" ? isShort : !isShort
      })
      .map(r => {
        const revenue = resolveMetricNumber(r, "revenue")
        const views = mv(r, "views")
        return {
          title: r.title,
          wh: Math.max(0, mv(r, "watchHours")),
          rpm: +((revenue.value ?? 0) / (views / 1000 || 1)).toFixed(2),
          views,
          rev: revenue.value ?? 0,
          revenueAvailable: revenue.value !== null,
          uploadTs: new Date(String(r.uploadDate || "")).getTime() || 0,
        }
      })
      .filter(d => {
        if (d.wh <= 0) return false
        if (selectionMode === "greatest" && rankMetric === "revenue") {
          return d.revenueAvailable && d.rev > 0
        }
        return true
      })

    const points = selectionMode === "recent"
      ? [...raw].sort((a, b) => b.uploadTs - a.uploadTs).slice(0, selectedCount)
      : rankMetric === "watch-hours"
        ? [...raw].sort((a, b) => b.wh - a.wh).slice(0, selectedCount)
        : rankMetric === "views"
          ? [...raw].sort((a, b) => b.views - a.views).slice(0, selectedCount)
          : [...raw].sort((a, b) => b.rev - a.rev).slice(0, selectedCount)

    const revenuePercentiles = buildTieAwarePercentiles(
      points.map((point) => point.revenueAvailable ? point.rev : null),
    )
    const viewRadii = buildLinearAreaBubbleRadii(points.map((point) => point.views), {
      minRadius: 4,
      maxRadius: 36,
    })
    const watchHoursScale = { domain: getRelativeScatterDomain(points.map((point) => point.wh)), ticks: undefined }
    const revScale = { domain: getRelativeScatterDomain(points.map((point) => point.rev)), ticks: undefined }
    const chartPoints = points.map((d, index) => {
      const key = `${d.title}-${d.uploadTs}-${d.rev}`
      const revenuePosition = revenuePercentiles[index]
      return {
        ...d,
        key,
        radius: viewRadii[index],
        color: revenuePosition === null
          ? MISSING_BUBBLE_COLOR
          : interpolateThreeStopColor(revenuePosition, REVENUE_EFFICIENCY_PALETTE),
      }
    })

    return {
      points: [...chartPoints].sort((a, b) => b.radius - a.radius),
      watchHoursScale,
      revScale,
    }
  }, [data, formatFilter, selectionMode, rankMetric, selectedCount])

  const bubbleShape = (props: any) => {
    const { cx, cy, payload } = props
    return (
      <ViewTubeScatterBubble
        cx={cx}
        cy={cy}
        radius={payload.radius}
        fill={payload.color}
        isHovered={hoveredKey === payload.key}
        onEnter={() => setHoveredKey(payload.key)}
        onLeave={() => setHoveredKey(null)}
      />
    )
  }

  const activePoint = cd.points.find(p => p.key === hoveredKey) || cd.points[0]

  return (
    <SubToolboxChartModule
      header={{
        title: "REVENUE EFFICIENCY",
        subtitle: "Each video placed by watch hours against estimated revenue.",
        headerStyle: "subtoolbox",
        icon: <CustomIcon name="analytics" size={18} />,
      }}
      theme={{
        headerBandBg: "#FFD700",
        iconBlockBg: "#CCFF00",
        shadowColor: "rgba(255, 215, 0, 0.45)",
      }}
      layout={{ moduleMinHeight: "420px", moduleWidth: "100%" }}
      controllerRows={[
        {
          type: "number",
          value: selectedCount,
          onPrev: () => cycleCount(-1),
          onNext: () => cycleCount(1),
        },
        ...(selectionMode === "recent"
          ? [
              {
                type: "toggle" as const,
                value: "RECENTLY PUBLISHED",
                options: ["RECENTLY PUBLISHED", "GREATEST"] as const,
                onSelect: (value: string) =>
                  setSelectionMode(value === "GREATEST" ? "greatest" : "recent"),
              },
              {
                type: "toggle" as const,
                value:
                  formatFilter === "all"
                    ? "VIDEOS"
                    : formatFilter === "shorts"
                      ? "SHORTS"
                      : "LONGFORM",
                options: ["VIDEOS", "LONGFORM", "SHORTS"] as const,
                onSelect: (value: string) =>
                  setFormatFilter(
                    value === "SHORTS"
                      ? "shorts"
                      : value === "LONGFORM"
                        ? "longform"
                        : "all",
                  ),
              },
            ]
          : [
              {
                type: "split" as const,
                leftValue: "GREATEST",
                rightValue:
                  formatFilter === "all"
                    ? "VIDEOS"
                    : formatFilter === "shorts"
                      ? "SHORTS"
                      : "LONGFORM",
                leftWidthValues: ["GREATEST", "RECENT"],
                rightWidthValues: ["VIDEOS", "LONGFORM", "SHORTS"],
                onPrev: () => setSelectionMode("recent"),
                onNext: () =>
                  setFormatFilter((current) =>
                    current === "all"
                      ? "longform"
                      : current === "longform"
                        ? "shorts"
                        : "all",
                  ),
              },
              {
                type: "dropdown" as const,
                labelPrefix: "RANKED BY",
                value: rankMetric,
                options: [
                  { value: "watch-hours", label: "WATCH HOURS" },
                  { value: "revenue", label: "REVENUE" },
                  { value: "views", label: "VIEWS" },
                ],
                onSelect: (value: string) =>
                  setRankMetric(value as "watch-hours" | "revenue" | "views"),
              },
            ]),
      ]}
      activeContext={{
        title: activePoint?.title?.toUpperCase() || "SELECT DATA POINT",
        stats: [
          { label: "EST REV", value: activePoint ? `$${activePoint.rev.toFixed(2)}` : "—", tone: "lime" },
          { label: "WATCH HRS", value: activePoint ? activePoint.wh.toLocaleString() : "—", tone: "cyan" },
          { label: "RPM", value: activePoint ? `$${activePoint.rpm.toFixed(2)}` : "—", tone: "yellow" }
        ]
      }}
      footer={
        <InsightMarquee 
          chartInsight="Efficiency measures how effectively watch time converts into revenue based on your niche RPM."
          personalInsight="Target high-RPM niches (Yellow) with high-retention topics to maximize your earnings per hour."
        />
      }
    >
      <div className="min-h-[400px] w-full min-w-0 max-w-full border-[0px] border-black rounded-none bg-white p-0 overflow-hidden flex flex-col">
        <div className="h-[400px] min-h-[400px] flex flex-col overflow-hidden">
     <div className="h-[348px] min-h-[348px] relative shrink-0">
      <StableChartFrame minHeightClassName="min-h-[348px]">
       <ScatterChart 
                margin={viewTubeCartesianMargin("scatter", 36)}
                onMouseLeave={() => setHoveredKey(null)}
              >
                <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={true} />
                <XAxis 
                  type="number" 
                  dataKey="wh" 
                  name="Watch Hours" 
                  domain={cd.watchHoursScale.domain}
                  padding={getBubbleSafePadding(36).x}
                  tick={(props: any) => (
                    <ViewTubeXAxisTick
                      {...props}
                      formatter={(value: number) => formatRoundedAxisTick(value, { unit: "h" })}
                    />
                  )}
                  axisLine={viewTubeAxisLine}
                  tickLine={false}
                />
                <YAxis 
                  type="number" 
                  dataKey="rev"
                  name="Est. Revenue"
                  domain={cd.revScale.domain}
                  padding={getBubbleSafePadding(36).y}
       tick={(props: any) => (
                    <ViewTubeYAxisTick
                      {...props}
                      formatter={(value: number) => formatRoundedAxisTick(value, { currency: true })}
                    />
                  )}
                  axisLine={viewTubeAxisLine}
       tickLine={false}
                
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
                <Tooltip content={<ChartTip />} />
                <Scatter data={cd.points} shape={bubbleShape} />
                <Customized component={({ offset, width, height }: any) => {
                  if (!offset) return null
                  const left = offset.left
                  const top = offset.top
                  const right = offset.left + offset.width
                  const bottom = offset.top + offset.height
                  return (
                    <g pointerEvents="none">
                      <line x1={left} y1={top} x2={left} y2={0} stroke="#000" strokeWidth={2} strokeLinecap="round" shapeRendering="geometricPrecision" />
                      <line x1={right} y1={bottom} x2={width} y2={bottom} stroke="#000" strokeWidth={2} strokeLinecap="round" shapeRendering="geometricPrecision" />
                    </g>
                  )
                }} />
              </ScatterChart>
          </StableChartFrame>
     </div>
     <div className="h-[52px] min-h-[52px] shrink-0 px-[24px] grid grid-cols-[minmax(0,1fr)_minmax(200px,auto)_minmax(0,1fr)] gap-x-12 items-center pointer-events-none bg-white">
            <div className="min-w-0 flex items-center gap-2 justify-self-end">
              <span className="text-[14px] font-[1000] uppercase tracking-[0.05em] text-black">Revenue</span>
              <div
                className="w-36 h-6 border-[2px] border-[#B14AED] rounded-[2px]"
                style={{ background: "linear-gradient(90deg, #FF7497 0%, #B14AED 50%, #26C7EC 100%)" }}
              />
            </div>
            <div className="justify-self-center flex items-center gap-3">
              <span className="text-black font-[1000] text-[16px] leading-none">◀</span>
              <span className="uppercase tracking-[0.1em] text-black" style={{ fontWeight: 1000, fontSize: 14, letterSpacing: "0.1em" }}>
                Watch Hours
              </span>
              <span className="text-black font-[1000] text-[16px] leading-none">▶</span>
            </div>
            <div className="min-w-0 flex items-center gap-2 justify-self-start">
              <div className="flex items-center gap-2">
                {[2, 3, 4, 5, 6].map((size, index) => (
                  <span
                    key={size}
                    className="aspect-square shrink-0 box-border rounded-full border"
                    style={{
                      width: `${size * 4}px`,
                      backgroundColor: interpolateThreeStopColor(
                        index / 4,
                        REVENUE_EFFICIENCY_PALETTE,
                      ),
                      borderColor: interpolateThreeStopColor(index / 4, REVENUE_EFFICIENCY_PALETTE),
                    }}
                  />
                ))}
                <span className="text-[14px] font-[1000] uppercase tracking-[0.05em] text-black">Views</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SubToolboxChartModule>
  )
}

/* ═══════════════════════════════════════════════ */
const parseChannelProgressPeriodDate = (value: unknown): Date => {
 const raw = String(value ?? "").trim()
 const parts = raw.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/)
 if (parts) return new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3] || 1))
 return new Date(raw)
}

const bucketLabelForChannelProgress = (
  startMs: number,
  endMs: number,
  usesMonthlyGrain: boolean,
  index: number,
  timeRange: string
): string => {
  if (!startMs) return ""
  const d = new Date(startMs)

if (timeRange === "1y") {
    return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" })
  }

  if (timeRange === "6m" || timeRange === "3m") {
    const isThreeMonth = timeRange === "3m"
    if (isThreeMonth && index % 2 !== 0) return ""

    const bucketsPerMonth = isThreeMonth ? 8 : 4
    const weekNum = Math.floor(index % bucketsPerMonth / (isThreeMonth ? 2 : 1)) + 1
    const weekLabel = `W${weekNum}`

    if (Math.floor(index % bucketsPerMonth) === 0) {
      return `${d.toLocaleDateString("en-US", { month: "short" })} ${weekLabel}`
    }
    return weekLabel
  }

  if (usesMonthlyGrain) {
    return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" })
  }
  const end = new Date(endMs)
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.getDate()}`
}

const mixChannelProgressTone = (hex: string, target: "#FFFFFF" | "#000000", amount: number): string => {
 const normalized = hex.replace("#", "")
 if (!/^[0-9a-f]{6}$/i.test(normalized)) return hex
 const targetValue = target === "#FFFFFF" ? 255 : 0
 const ratio = Math.max(0, Math.min(1, amount))
 const channels = [0, 2, 4].map((offset) => {
  const source = Number.parseInt(normalized.slice(offset, offset + 2), 16)
  return Math.round(source + (targetValue - source) * ratio).toString(16).padStart(2, "0")
 })
 return `#${channels.join("")}`.toUpperCase()
}


export const ComboChannelProgress: React.FC<GChartProps> = ({ data, dailyMetrics, monthlyMetrics, visualStyle }) => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(["views"])
  const [timeRange, setTimeRange] = useState<"lifetime" | "3y" | "2y" | "1y" | "6m" | "3m">("1y")
  const [viewMode, setViewMode] = useState<"progress" | "delta">("progress")
  const [layoutMode, setLayoutMode] = useState<"overlay" | "individual">("overlay")
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  // Composition, from the registered contract: how thick a mark may be drawn,
  // how many per-metric panels may be stacked, and how many metrics may share
  // one plot. The canvas owns the height, so a phone already gets a shorter
  // plot; these keep the marks INSIDE it from being desktop-sized.
  const progressBucket = useDataVisualViewportBucket()
  const { scale: scaleProgressMark } = useDataVisualMarks("channel-progress")
  const progressPanelBudget = useDataVisualPanelBudget("channel-progress", 4)
  const progressSeriesBudget = useDataVisualSeriesBudget("channel-progress", 5)
  const plotHostRef = useRef<HTMLDivElement | null>(null)
  const progressPlotBox = useVisualCanvasBox(plotHostRef)
  /**
   * Height of one plot, measured rather than assumed. In the per-metric grid
   * the panels split the canvas, so each one gets its share.
   */
  const progressPlotHeight = (isIndividualGrid: boolean) => {
    const measured = progressPlotBox.height
    if (!(measured > 1)) return isIndividualGrid ? 285 : 340
    return isIndividualGrid ? measured / Math.max(1, visiblePanelRows) : measured
  }

  const METRIC_OPTIONS = [
    { value: "subscribersGained", label: "SUBSCRIBERS", tone: VT_VISUAL_METRIC_COLORS.subscribers, isRevenue: false },
    { value: "revenue", label: "REVENUE", tone: VT_VISUAL_METRIC_COLORS.revenue, isRevenue: true },
    { value: "videoCount", label: "VIDEOS PUBLISHED", tone: "#FFFFFF", isRevenue: false },
    { value: "views", label: "VIEWS", tone: VT_VISUAL_METRIC_COLORS.views, isRevenue: false },
    { value: "watchHours", label: "WATCH HRS", tone: VT_VISUAL_METRIC_COLORS.watchTime, isRevenue: false },
  ]
  const TIME_RANGE_OPTIONS = [
    { value: "lifetime", label: "LIFETIME", months: null, grain: "month" },
    { value: "3y", label: "THREE YEARS", months: 36, grain: "month" },
    { value: "2y", label: "TWO YEARS", months: 24, grain: "month" },
    { value: "1y", label: "ONE YEAR", months: 12, grain: "day" },
    { value: "6m", label: "SIX MONTHS", months: 6, grain: "day" },
    { value: "3m", label: "THREE MONTHS", months: 3, grain: "day" },
  ] as const
  const activeTimeRange = TIME_RANGE_OPTIONS.find((o) => o.value === timeRange) || TIME_RANGE_OPTIONS[1]
  const usesMonthlyGrain = activeTimeRange.grain === "month"

  const formatMetricValue = (key: (typeof METRIC_OPTIONS)[number]["value"], val: number) => {
    const option = METRIC_OPTIONS.find((o) => o.value === key) || METRIC_OPTIONS[0]
    if (option.isRevenue) {
      if (!Number.isFinite(val)) return "$0.00"
      return `$${val.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
    }
    if (option.value === "watchHours") return `${formatCompact(val)}h`
    return formatCompact(val)
  }

  const toggleMetric = (value: string) => {
    setSelectedMetrics((current) => {
      if (current.includes(value)) {
        return current.length > 1 ? current.filter((metricKey) => metricKey !== value) : current
      }
      return current.length < METRIC_OPTIONS.length ? [...current, value] : current
    })
  }

  const formatRange = (start: Date, end: Date) =>
    `${start.toLocaleDateString(undefined, { month: "numeric", day: "numeric", year: "2-digit" })} - ${end.toLocaleDateString(undefined, { month: "numeric", day: "numeric", year: "2-digit" })}`

  const rangeStart = useMemo(() => {
    if (activeTimeRange.months === null) {
      const candidates = [
        ...(monthlyMetrics ?? []).map((row) => String(row.date ?? row.month ?? "")),
        ...(dailyMetrics ?? []).map((row) => String(row.date ?? row.day ?? "")),
        ...data.map((row) => String(row.uploadDate || "")),
      ]
       .map((value) => parseChannelProgressPeriodDate(value))
       .filter((date) => Number.isFinite(date.getTime()))
      return candidates.length > 0
       ? new Date(Math.min(...candidates.map((date) => date.getTime())))
       : new Date()
    }
    const now = new Date()
    const start = new Date(now)
    if (usesMonthlyGrain) {
      start.setDate(1)
      start.setHours(0, 0, 0, 0)
      start.setMonth(start.getMonth() - activeTimeRange.months + 1)
    } else {
      start.setHours(0, 0, 0, 0)
      start.setDate(start.getDate() - activeTimeRange.months * 30 + 1)
    }
    return start
  }, [activeTimeRange, dailyMetrics, data, monthlyMetrics, usesMonthlyGrain])

  const activeMetricRows = useMemo(() => {
    const dates = usesMonthlyGrain ? monthlyMetrics : dailyMetrics
    if (!dates || dates.length === 0) return []
    return dates
      .map((row) => {
        const date = parseChannelProgressPeriodDate(String(row.date ?? row.month ?? row.day ?? ""))
        return { row, date }
      })
      .filter(({ date }) => Number.isFinite(date.getTime()) && date.getTime() >= rangeStart.getTime())
      .sort((a, b) => a.date.getTime() - b.date.getTime())
  }, [dailyMetrics, monthlyMetrics, rangeStart, usesMonthlyGrain])

  const scopedVideoRows = useMemo(
    () =>
      data
        .map((row) => ({ row, date: parseChannelProgressPeriodDate(String(row.uploadDate || "")) }))
        .filter(({ date }) => Number.isFinite(date.getTime()) && date.getTime() >= rangeStart.getTime())
        .map(({ row }) => row),
    [data, rangeStart],
  )

  const chartData = useMemo(() => {
    const now = new Date()
    const rawBuckets = buildChannelProgressBuckets(
      [],
      rangeStart.getTime(),
      now.getTime(),
      24,
    )
    if (rawBuckets.length === 0) return []

    const points = rawBuckets.map((bucket, index) => ({
      name: bucketLabelForChannelProgress(bucket.startMs, bucket.endMs, usesMonthlyGrain, index, timeRange),
      start: bucket.startMs,
      end: bucket.endMs,
    })) as Array<Record<string, any>>

    selectedMetrics.forEach((metricKey) => {
      const sourceRows = metricKey === "videoCount"
        ? scopedVideoRows.map((video) => ({
            date: parseChannelProgressPeriodDate(String(video.uploadDate || "")),
            value: 1,
          }))
        : activeMetricRows.flatMap(({ row, date }) => {
            const value = resolveChannelProgressDailyMetricValue(row, metricKey as ChannelProgressMetricKey)
            return value === undefined ? [] : [{ date, value }]
          })
      const buckets = buildChannelProgressBuckets(
        sourceRows.map(({ date, value }) => ({ timestamp: date.getTime(), value })),
        rangeStart.getTime(),
        now.getTime(),
        24,
      )

      let runningCumulative = 0
      buckets.forEach((bucket, index) => {
        const periodVal = bucket.periodAmount
        runningCumulative += periodVal
        const prevVal = index > 0 ? buckets[index - 1].periodAmount : periodVal
        const delta = periodVal - prevVal
        const isUp = delta >= 0

        points[index][`period_${metricKey}`] = periodVal
        points[index][`total_${metricKey}`] = runningCumulative
        points[index][`delta_${metricKey}`] = delta
        points[index][`prev_${metricKey}`] = prevVal

        points[index][`candle_color_${metricKey}`] = isUp ? "#3FEE56" : "#FA618A"
        points[index][`candle_wick_${metricKey}`] = [
          Math.max(0, Math.min(periodVal, prevVal) * 0.95),
          Math.max(periodVal, prevVal) * 1.05
        ]
        points[index][`candle_body_${metricKey}`] = [
          Math.min(periodVal, prevVal),
          Math.max(periodVal, prevVal)
        ]
      })
    })

    return points
  }, [activeMetricRows, rangeStart, scopedVideoRows, selectedMetrics, usesMonthlyGrain])

  const selectedWindowStats = useMemo(
    () =>
      METRIC_OPTIONS.filter((option) => selectedMetrics.includes(option.value)).map((option) => {
        const sourceValues = option.value === "videoCount"
          ? []
          : activeMetricRows.map(({ row }) => resolveChannelProgressDailyMetricValue(row, option.value as ChannelProgressMetricKey)).filter((value): value is number => value !== undefined)
        const total = option.value === "videoCount"
          ? scopedVideoRows.length
          : sourceValues.length > 0
            ? sourceValues.reduce((sum, value) => sum + value, 0)
            : undefined
        return {
          label: option.label,
          value: total === undefined ? "—" : formatMetricValue(option.value, total),
          tone: option.tone,
          lockTone: true,
          compact: true,
        }
      }),
    [activeMetricRows, scopedVideoRows, selectedMetrics],
  )

  const periodRangeLabel = useMemo(() => {
    if (chartData.length === 0) return "NO PERIOD RANGE"
    // Buckets carry epoch milliseconds, not Date objects — the old
    // `instanceof Date` guard was never true, so the module printed
    // "NO PERIOD RANGE" over a plot that had a perfectly good range.
    const start = Number(chartData[0]?.start)
    const end = Number(chartData[chartData.length - 1]?.end)
    if (!Number.isFinite(start) || !Number.isFinite(end)) return "NO PERIOD RANGE"
    return formatRange(new Date(start), new Date(end))
  }, [chartData])

  const hoveredPeriod = hoveredIdx !== null ? chartData[hoveredIdx] ?? null : null
  const hoveredStats = hoveredPeriod
    ? METRIC_OPTIONS.filter((option) => selectedMetrics.includes(option.value)).map((option) => {
        const periodVal = Number(hoveredPeriod[`period_${option.value}`] ?? 0)
        const deltaVal = Number(hoveredPeriod[`delta_${option.value}`] ?? 0)
        const deltaLabel = viewMode === "delta" ? ` (${deltaVal >= 0 ? "+" : ""}${formatMetricValue(option.value, deltaVal)})` : ""
        return {
          label: option.label,
          value: `${formatMetricValue(option.value, periodVal)}${deltaLabel}`,
          tone: option.tone,
          lockTone: true,
          compact: true,
        }
      })
    : null
  const activePeriodLabel = hoveredPeriod
   ? usesMonthlyGrain
    ? new Date(Number(hoveredPeriod.start)).toLocaleDateString(undefined, { month: "long", year: "numeric" }).toUpperCase()
    : formatRange(new Date(Number(hoveredPeriod.start)), new Date(Number(hoveredPeriod.end)))
   : periodRangeLabel

  const channelProgressTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null
    const point = payload[0]?.payload
    if (!point) return null
    return (
      <div className="z-50 min-w-[210px] rounded-xl border-[3px] border-black bg-white p-3 shadow-[4px_4px_0px_0px_black]">
        <p className="mb-1 border-b-2 border-black/10 pb-1 text-[11px] font-black uppercase">
          {formatRange(new Date(point.start), new Date(point.end))}
        </p>
        {METRIC_OPTIONS.filter((option) => selectedMetrics.includes(option.value)).map((option) => {
          const pVal = Number(point[`period_${option.value}`] ?? 0)
          const tVal = Number(point[`total_${option.value}`] ?? 0)
          const dVal = Number(point[`delta_${option.value}`] ?? 0)
          return (
            <div key={option.value} className="grid grid-cols-[10px_1fr_auto] items-center gap-2 text-[10px] font-bold">
              <span className="h-[8px] w-[8px] rounded-full border border-black" style={{ background: option.tone }} />
              <span className="uppercase opacity-60">{option.label}</span>
              <span className="font-black">
                {viewMode === "delta" ? (
                  <span className={dVal >= 0 ? "text-green-600" : "text-red-600"}>
                    {dVal >= 0 ? "+" : ""}{formatMetricValue(option.value, dVal)}
                  </span>
                ) : (
                  <>
                    {formatMetricValue(option.value, pVal)}
                    <span className="ml-1 opacity-50">/ {formatMetricValue(option.value, tVal)}</span>
                  </>
                )}
              </span>
            </div>
          )
        })}
      </div>
    )
  }

  /*
   * Metrics actually drawn. The control still owns WHICH metrics are selected;
   * the series budget owns how many of them may share one canvas, so a phone
   * plots the reader's top choices rather than slicing the bar width five ways.
   */
  const activeMetrics = METRIC_OPTIONS
    .filter((option) => selectedMetrics.includes(option.value))
    .slice(0, Math.max(1, progressSeriesBudget))
  /*
   * Panels the grid layout may stack at once, and the rows they occupy. Beyond
   * one panel the grid is 2x2 on desktop; a landscape phone stacks two bands
   * and a portrait phone shows one plot at a time.
   */
  const visiblePanels = activeMetrics.slice(0, Math.max(1, progressPanelBudget))
  const useIndividualGrid = layoutMode === "individual" && visiblePanels.length > 1
  const visiblePanelRows = !useIndividualGrid
    ? 1
    : visiblePanels.length <= 2 ? visiblePanels.length : 2

  const CustomCandle = (props: any) => {
    const { x, y, width, height, payload, optionKey } = props
    const wick = payload[`candle_wick_${optionKey}`]
    const body = payload[`candle_body_${optionKey}`]
    const color = payload[`candle_color_${optionKey}`]
    
    if (!wick || !body) return null

    const wickMin = wick[0]
    const wickMax = wick[1]
    const wickRange = wickMax - wickMin || 1

    const bodyMin = body[0]
    const bodyMax = body[1]

    const getPixelY = (val: number) => {
      const ratio = (wickMax - val) / wickRange
      return y + height * ratio
    }

    const bodyTopY = getPixelY(bodyMax)
    const bodyBottomY = getPixelY(bodyMin)
    const bodyHeight = Math.max(1, bodyBottomY - bodyTopY)
    
    const center = x + width / 2

    return (
      <g>
        <rect x={center - 1} y={y} width={2} height={height} fill={color} />
        <rect x={x} y={bodyTopY} width={width} height={bodyHeight} fill={color} />
      </g>
    )
  }

  const renderChartForMetrics = (metricsToRender: typeof METRIC_OPTIONS, isIndividualGrid = false, showXAxisLabels = true) => {
    // Progress mode deliberately uses TWO DIFFERENT Y scales:
    //   LEFT  = raw period values used by the bars
    //   RIGHT = cumulative totals used by the progress line.
    //
    // Every selected metric still gets its own hidden pair of axes so metrics with
    // wildly different units can overlay without flattening each other. Only the
    // first selected metric exposes tick labels on the left/right edges.
    /*
     * Rotated axis titles are a guide, and a guide only earns its place when
     * the plot has room for it. In the per-metric grid each panel already
     * carries a coloured metric label, and the titles are longer than a
     * landscape panel is tall — they collided across stacked panels. On a
     * portrait phone they cost a sixth of the plot width on each side, and the
     * legend under the canvas already names the metric.
     */
    const showAxisTitles = !isIndividualGrid && progressBucket !== "portrait"
    const getPeriodAxisId = (metricKey: string) => `period-axis-${metricKey}`
    const getTotalAxisId = (metricKey: string) => `total-axis-${metricKey}`

    const getPeriodScale = (metricKey: string) =>
      getRelativeBarScale(chartData.map((point) => Number(point[`period_${metricKey}`] ?? 0)))

    const getTotalScale = (metricKey: string) =>
      getNiceScale(
        chartData.map((point) => Number(point[`total_${metricKey}`] ?? 0)),
        { targetIntervals: 4, includeZero: true },
      )

    return (
      <ComposedChart
        data={chartData}
        margin={viewTubeCartesianMargin("composed")}
        barGap={metricsToRender.length === 2 && !isIndividualGrid ? 0 : metricsToRender.length === 3 ? 2 : 3}
        onMouseMove={(state: any) => {
          if (typeof state?.activeTooltipIndex === "number") {
            setHoveredIdx(state.activeTooltipIndex)
          }
        }}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
      <XAxis 
  dataKey="name" 
  axisLine={viewTubeAxisLine}
  tick={(props: any) => {
    if (!showXAxisLabels) return <g />
    const { x, y, payload, index } = props
    const labelColor = mixChannelProgressTone(activeMetrics[0].tone, "#000000", 0.4)

    // Custom label spanning for the 1-year view
    if (timeRange === "1y") {
      if (index % 2 !== 0) return <g /> 
      
      const d = new Date(chartData[index].start)
      return (
        <text 
          x={x} 
          y={y + 12} 
          dx={isIndividualGrid ? 2 : 6} 
          textAnchor="start" 
          fill={labelColor} 
          fontSize={isIndividualGrid ? 8 : 10} 
          fontWeight={900}
        >
          {d.toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
        </text>
      )
    }

    // Two-tier label spanning for the 6-month view
    if (timeRange === "6m") {
      const d = new Date(chartData[index].start)
      const weekNum = (index % 4) + 1
      const isSecondWeek = index % 4 === 1
      
      return (
        <g transform={`translate(${x},${y})`}>
          {/* Top Tier: Week Number */}
          <text 
            x={0} 
            y={12} 
            textAnchor="middle" 
            fill={labelColor} 
            fontSize={isIndividualGrid ? 7 : 9} 
            fontWeight={900}
          >
            W{weekNum}
          </text>
          
          {/* Bottom Tier: Month Label (Anchored to W2 to span across the 4 weeks) */}
          {isSecondWeek && (
            <text 
              x={0} 
              y={26} 
              dx={isIndividualGrid ? 4 : 8}
              textAnchor="start" 
              fill={labelColor} 
              fontSize={isIndividualGrid ? 9 : 11} 
              fontWeight={900}
            >
              {d.toLocaleDateString("en-US", { month: "short" })}
            </text>
          )}
        </g>
      )
    }

    // Default centered label for all other time ranges
    return (
      <text 
        x={x} 
        y={y + 12} 
        textAnchor="middle" 
        fill={labelColor} 
        fontSize={isIndividualGrid ? 8 : 10} 
        fontWeight={900}
      >
        {payload.value}
      </text>
    )
  }} 
/>

        {viewMode === "progress" ? (
          <>
            {metricsToRender.map((option, idx) => {
              const isPrimary = idx === 0
              const periodScale = getPeriodScale(option.value)
              const totalScale = getTotalScale(option.value)
              const metricFormatter = (value: number) =>
                value === 0 ? "" : formatMetricValue(option.value, Number(value))

              return (
                <React.Fragment key={`progress-axes-${option.value}`}>
                  <YAxis
                    yAxisId={getPeriodAxisId(option.value)}
                    {...viewTubeNumericYAxisProps("left")}
                    domain={periodScale.domain}
                    ticks={periodScale.ticks}
                    hide={!isPrimary}
                    tick={(props: any) => (
                      <ViewTubeYAxisTick {...props} orientation="left" formatter={metricFormatter} />
                    )}
                    label={isPrimary && showAxisTitles ? {
                      content: (props: any) => (
                        <ViewTubeYAxisTitle {...props} title={`${option.label} PERIOD`} orientation="left" />
                      ),
                    } : undefined}
                    allowDecimals={option.value === "revenue" || option.value === "watchHours"}
                  />
                  <YAxis
                    yAxisId={getTotalAxisId(option.value)}
                    {...viewTubeNumericYAxisProps("right")}
                    domain={totalScale.domain}
                    ticks={totalScale.ticks}
                    hide={!isPrimary}
                    tick={(props: any) => (
                      <ViewTubeYAxisTick {...props} orientation="right" formatter={metricFormatter} />
                    )}
                    label={isPrimary && showAxisTitles ? {
                      content: (props: any) => (
                        <ViewTubeYAxisTitle {...props} title={`${option.label} TOTAL`} orientation="right" />
                      ),
                    } : undefined}
                    allowDecimals={option.value === "revenue" || option.value === "watchHours"}
                  />
                </React.Fragment>
              )
            })}
          </>
        ) : (
          metricsToRender.map((option, idx) => {
            const orientation = idx === 0 ? "left" : "right"
            return (
              <YAxis
                key={`delta-axis-${option.value}`}
                yAxisId={option.value}
                {...viewTubeNumericYAxisProps(orientation)}
                hide={idx > 1}
                tick={(props: any) => (
                  <ViewTubeYAxisTick
                    {...props}
                    orientation={orientation}
                    formatter={(value: number) =>
                      value === 0 ? "" : formatMetricValue(option.value, Number(value))
                    }
                  />
                )}
                label={idx < 2 && showAxisTitles ? {
                  content: (props: any) => (
                    <ViewTubeYAxisTitle {...props} title={`${option.label} DELTA`} orientation={orientation} />
                  ),
                } : undefined}
              />
            )
          })
        )}

        <Tooltip content={channelProgressTooltip} />

        {metricsToRender.map((option) => {
          const lightTone = mixChannelProgressTone(option.tone, "#FFFFFF", 0.38)
          const darkTone = mixChannelProgressTone(option.tone, "#000000", 0.2)
          const metricCount = Math.max(1, metricsToRender.length)
          const isTwoMetricOverlay = metricCount === 2 && !isIndividualGrid
          const lightLineWidth = scaleProgressMark(
            metricCount === 1 ? 5 :
            metricCount === 2 ? 4 :
            metricCount === 3 ? 3 :
            metricCount === 4 ? 2.5 : 2,
            "strokeWidth",
          )
          const dotRadius = scaleProgressMark(
            metricCount === 1 ? 6 :
            metricCount === 2 ? 5 :
            metricCount === 3 ? 4.5 :
            metricCount === 4 ? 4 : 3.5,
            "bubbleRadius",
          )
          const dotStrokeWidth = scaleProgressMark(
            metricCount <= 2 ? 3 : metricCount === 3 ? 2.5 : 2,
            "strokeWidth",
          )
          const activeDotRadius = dotRadius + 1
          // Bar thickness is a mark, so it scales with the composition. The
          // floor is 3px rather than the touch floor: this is a hover field,
          // and a 24px minimum at five metrics would draw a PHONE bar wider
          // than the desktop bar it is supposed to be a reduction of.
          const barSize = scaleProgressMark(
            isIndividualGrid
              ? 28
              : metricsToRender.length === 1
                ? 46
                : metricsToRender.length === 2
                  ? 23
                  : Math.max(3, Math.floor((48 - (metricsToRender.length - 1) * 2) / metricsToRender.length)),
            3,
          )

          if (viewMode === "delta") {
            return (
              <React.Fragment key={option.value}>
                <Bar
                  yAxisId={option.value}
                  dataKey={`candle_wick_${option.value}`}
                  name={`${option.label} DELTA`}
                  barSize={barSize}
                  isAnimationActive={false}
                  shape={<CustomCandle optionKey={option.value} />}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`candle-${index}`} fill={entry[`candle_color_${option.value}`]} />
                  ))}
                </Bar>
              </React.Fragment>
            )
          }

          return (
            <React.Fragment key={option.value}>
              <Bar
                yAxisId={getPeriodAxisId(option.value)}
                dataKey={`period_${option.value}`}
                name={`${option.label} PERIOD`}
                className={`channel-progress-bar-${option.value}`}
                fill={lightTone}
                stroke="none"
                strokeWidth={0}
                barSize={barSize}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
                // A 10–12px minimum keeps very small non-zero periods visible.
                // At the normal Channel Progress plot heights this is roughly
                // 3.5%+ of the usable chart area.
                // Keyed to the plot the canvas actually handed us. The old
                // constants (285 / 340) were desktop guesses, so on a phone
                // canvas a third of a 203px plot was reserved for bars that
                // carry almost no value.
                minPointSize={getRelativeBarMinPointSize(progressPlotHeight(isIndividualGrid))}
              />

              {/* Cumulative line uses the light metric tone only. */}
              <Line
                yAxisId={getTotalAxisId(option.value)}
                type="monotone"
                dataKey={`total_${option.value}`}
                name={`${option.label} TOTAL`}
                className={`channel-progress-line-${option.value}`}
                stroke={lightTone}
                strokeWidth={isTwoMetricOverlay ? scaleProgressMark(4, "strokeWidth") : lightLineWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                isAnimationActive={false}
                dot={{
                  r: isTwoMetricOverlay ? scaleProgressMark(5, "bubbleRadius") : dotRadius,
                  fill: lightTone,
                  stroke: darkTone,
                  strokeWidth: isTwoMetricOverlay ? scaleProgressMark(2, "strokeWidth") : dotStrokeWidth,
                  style: {
                    transition:
                      "r 350ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 350ms ease, fill 350ms ease",
                  },
                }}
                activeDot={{
                  r: isTwoMetricOverlay ? scaleProgressMark(6, "bubbleRadius") : activeDotRadius,
                  fill: lightTone,
                  stroke: darkTone,
                  strokeWidth: isTwoMetricOverlay ? scaleProgressMark(2.5, "strokeWidth") : dotStrokeWidth,
                  style: {
                    transition:
                      "r 750ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 750ms ease, fill 750ms ease",
                  },
                }}
              />
            </React.Fragment>
          )
        })}
      </ComposedChart>
    )
  }

  return (
    <SubToolboxChartModule
      heroVisualId="channel-progress"
      header={{
        title: "CHANNEL PROGRESS",
        subtitle: "Per-period totals with the cumulative growth line above them.",
        icon: visualShellIcon(visualStyle, "calendar"),
      }}
      theme={visualShellTheme(visualStyle, "#FF82B0", "#26C7EC")}
      // The canvas owns height now, so the shell contributes none of its own.
      layout={{ moduleMinHeight: "0px", moduleWidth: "100%" }}
      controllerWidth={300}
      controllerRows={[
        {
          type: "custom",
          render: () => {
            const modeLabel = viewMode === "progress" ? "PROGRESS TOTALS" : "PERFORMANCE CHANGES"
            const cycleMode = () => setViewMode((mode) => (mode === "progress" ? "delta" : "progress"))
            return (
              <div className="flex h-[30px] min-h-[30px] w-full items-stretch">
                <div className="flex min-w-[58px] shrink-0 items-center justify-center bg-black px-1">
                  <span className="text-[15px] font-[999] uppercase leading-none tracking-[-0.05em] text-[var(--vt-controller-prev)]">
                    CHANNEL
                  </span>
                </div>
                <button
                  type="button"
                  onClick={cycleMode}
                  className="group flex min-w-0 flex-1 items-center border-0 border-l-[4px] border-black bg-[var(--vt-controller-prev)] px-0"
                  aria-label="Change Channel Progress view"
                >
                  <span className="min-w-0 flex-1 truncate px-1 text-center text-[15px] font-[999] uppercase leading-none tracking-[-0.05em] text-black">
                    {modeLabel}
                  </span>
                  <span
                    className="mr-1 inline-flex w-[22px] shrink-0 items-center justify-center text-[15px] font-[999] leading-none text-black transition-transform duration-100 group-hover:scale-125"
                    aria-hidden="true"
                  >
                    ►
                  </span>
                </button>
              </div>
            )
          },
        },
        {
          type: "metricMultiSelect",
          label: "FOR",
          options: METRIC_OPTIONS.map((option) => ({
            label: option.label,
            value: option.value,
            color: option.tone,
          })),
          selectedValues: selectedMetrics,
          onToggleValue: toggleMetric,
          minimumSelected: 1,
          maximumSelected: 5,
          // Combined: keep the animation branch's `maxLabels: 2` cap with
          // codex/unified-account-auth-billing's `bgTone` + time-range picker.
          maxLabels: 2,
          displayMode: "timeline",
          bgTone: "#FFFFFF",
          fgTone: "#000000",
        },
        {
          type: "text",
          value: TIME_RANGE_OPTIONS.find((o) => o.value === timeRange)?.label || timeRange,
          widthValues: TIME_RANGE_OPTIONS.map((option) => option.label),
          onPrev: () => {
            const idx = TIME_RANGE_OPTIONS.findIndex((o) => o.value === timeRange)
            setTimeRange(TIME_RANGE_OPTIONS[(idx - 1 + TIME_RANGE_OPTIONS.length) % TIME_RANGE_OPTIONS.length].value)
          },
          onNext: () => {
            const idx = TIME_RANGE_OPTIONS.findIndex((o) => o.value === timeRange)
            setTimeRange(TIME_RANGE_OPTIONS[(idx + 1) % TIME_RANGE_OPTIONS.length].value)
          },
          bgTone: "#FFEA00",
        },
        {
          type: "custom",
          render: () => {
            const timeLabel = TIME_RANGE_OPTIONS.find((option) => option.value === timeRange)?.label || timeRange
            const layoutLabel = selectedMetrics.length >= 2
              ? (layoutMode === "individual" ? "GRID" : "COMBO")
              : "COMBO"

            const cycleTime = () => {
              const index = TIME_RANGE_OPTIONS.findIndex((option) => option.value === timeRange)
              setTimeRange(TIME_RANGE_OPTIONS[(index - 1 + TIME_RANGE_OPTIONS.length) % TIME_RANGE_OPTIONS.length].value)
            }

            const cycleLayout = () => {
              if (selectedMetrics.length < 2) return
              setLayoutMode((mode) => (mode === "overlay" ? "individual" : "overlay"))
            }

            return (
              <div className="flex h-[30px] min-h-[30px] w-full items-stretch">
                <div className="flex min-w-0 flex-1 items-stretch bg-[#33FF99]">
                  <button
                    type="button"
                    onClick={cycleTime}
                    className="group flex w-[24px] shrink-0 appearance-none items-center justify-center border-0 bg-transparent outline-none focus:outline-none focus-visible:outline-none"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                    aria-label="Previous time window"
                  >
                    <span className="inline-block rotate-180 text-[15px] font-[999] leading-none text-black transition-transform duration-100 group-hover:scale-125">
                      ►
                    </span>
                  </button>
                  <div className="flex min-w-0 flex-1 items-center justify-center truncate px-1 text-[15px] font-[999] uppercase leading-none tracking-[-0.05em] text-black">
                    {timeLabel}
                  </div>
                </div>

                <span className="w-[4px] shrink-0 bg-black" aria-hidden="true" />

                <div className="flex min-w-0 flex-1 items-stretch bg-[var(--vt-controller-middle)]">
                  <button
                    type="button"
                    onClick={cycleLayout}
                    disabled={selectedMetrics.length < 2}
                    className="flex min-w-0 flex-1 appearance-none items-center justify-center truncate border-0 bg-transparent px-1 text-[15px] font-[999] uppercase leading-none tracking-[-0.05em] text-black outline-none focus:outline-none focus-visible:outline-none disabled:cursor-default"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                    aria-label="Change chart layout"
                  >
                    {layoutLabel}
                  </button>
                  <button
                    type="button"
                    onClick={cycleLayout}
                    disabled={selectedMetrics.length < 2}
                    className="group flex w-[24px] shrink-0 appearance-none items-center justify-center border-0 bg-transparent outline-none focus:outline-none focus-visible:outline-none disabled:cursor-default disabled:opacity-30"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                    aria-label="Next chart layout"
                  >
                    <span className="text-[15px] font-[999] leading-none text-black transition-transform duration-100 group-hover:scale-125">
                      ►
                    </span>
                  </button>
                </div>
              </div>
            )
          },
        },
      ]}
      activeContext={{
        title: activePeriodLabel,
        stats: hoveredStats || selectedWindowStats,
      }}
      footer={
        <>
          {/* Keys live in the bottom section, never inside the evidence canvas. */}
          <div data-vt-data-visual-guides>
            <div className="flex flex-row flex-nowrap items-center gap-3 overflow-x-auto bg-white px-2 py-1.5">
              {activeMetrics.map((option) => {
                const lightTone = mixChannelProgressTone(option.tone, "#FFFFFF", 0.38)
                const darkTone = mixChannelProgressTone(option.tone, "#000000", 0.2)
                return (
                  <div key={option.value} className="flex shrink-0 items-center gap-1.5">
                    <span className="h-[10px] w-[18px] shrink-0 border border-black" style={{ background: lightTone, borderColor: darkTone }} />
                    <span className="h-[3px] w-[18px] shrink-0" style={{ background: darkTone }} />
                    <span className="whitespace-nowrap text-[9px] font-[1000] uppercase tracking-[0.04em] text-black">{option.label}</span>
                  </div>
                )
              })}
              {activeMetrics.length < selectedMetrics.length ? (
                <span className="shrink-0 whitespace-nowrap text-[9px] font-[1000] uppercase tracking-[0.04em] text-black/40">
                  +{selectedMetrics.length - activeMetrics.length} hidden
                </span>
              ) : null}
            </div>
          </div>
          <InsightMarquee
            chartInsight="Cumulative growth tracking identifies the long-term compound value of your content periods."
            personalInsight="Toggle CANDLE DELTA to analyze period-over-period performance gains or losses."
          />
        </>
      }
    >
      <HeroIntroBoundary
        visualId="channel-progress"
        replayKey={`${viewMode}-${layoutMode}-${timeRange}-${selectedMetrics.join("|")}-${chartData.length}`}
        className="relative"
      >
        <DataVisualCanvas id="channel-progress">
          <div ref={plotHostRef} className="h-full min-h-0 w-full min-w-0 bg-white">
            {useIndividualGrid ? (
              <div
                className={`grid h-full min-h-0 gap-1 ${visiblePanelRows === 1 ? "grid-cols-1 grid-rows-1" : visiblePanels.length <= 2 ? "grid-cols-1 grid-rows-2" : "grid-cols-2 grid-rows-2"}`}
              >
                {visiblePanels.map((metricOpt, metricIndex) => {
                  const isBottomChart =
                    visiblePanels.length <= 2
                      ? metricIndex === visiblePanels.length - 1
                      : metricIndex >= Math.max(0, visiblePanels.length - 2)
                  return (
                    <div key={metricOpt.value} className="relative h-full min-h-0 bg-white">
                      <div className="absolute top-0 left-2 z-10 text-[9px] font-black uppercase tracking-wider" style={{ color: metricOpt.tone }}>
                        {metricOpt.label}
                      </div>
                      <StableChartFrame minHeightClassName="min-h-0">
                        {renderChartForMetrics([metricOpt], true, isBottomChart)}
                      </StableChartFrame>
                    </div>
                  )
                })}
              </div>
            ) : (
              <StableChartFrame minHeightClassName="min-h-0">
                {renderChartForMetrics(activeMetrics, false)}
              </StableChartFrame>
            )}
          </div>
        </DataVisualCanvas>
      </HeroIntroBoundary>
    </SubToolboxChartModule>
  )
}

type TrafficTimelinePoint = {
 bucket: string
 timestamp: number
 totalViews: number
 shares: Record<string, number>
}

type KeywordNode = { keyword: string; value: number }
type HeatmapBin = { dow: number; hour: number; value: number; count: number }
type FunnelStage = { name: string; value: number; tone: "cyan" | "lime" | "yellow" | "pink" | "white" }
type GaugeTuple = { label: string; value: number; target: number; tone: string }
type LissajousPoint = { t: number; x: number; y: number; label: string; value: number }
type OrbitalPoint = { name: string; orbit: number; angle: number; x: number; y: number; value: number; tone: string }

type ExpansionDatasets = {
 trafficTimeline: TrafficTimelinePoint[]
 keywordNodes: KeywordNode[]
 heatmapBins: HeatmapBin[]
 funnelStages: FunnelStage[]
 gauges: GaugeTuple[]
 lissajous: LissajousPoint[]
 orbital: OrbitalPoint[]
 diagnostics: { rows: number; trafficRows: number; missing: string[] }
}

const parseCsvRows = (): Record<string, unknown>[] => {
 try {
  const files = JSON.parse(localStorage.getItem(UPLOAD_CACHE_FILES_KEY) || "[]") as CsvFileWithTag[]
  if (!Array.isArray(files)) return []
  return files.flatMap((f) => (Array.isArray(f?.data) ? (f.data as Record<string, unknown>[]) : []))
 } catch {
  return []
 }
}

const toNum = (v: unknown): number => {
 if (typeof v === "number" && Number.isFinite(v)) return v
 if (typeof v !== "string") return 0
 const cleaned = v.replace(/[$,%\s,]/g, "")
 const n = Number(cleaned)
 return Number.isFinite(n) ? n : 0
}

const csvSourceGroup = (sourceRaw: string): string => {
 const sourceLabels: Record<string, string> = {
  SHORTS: "Shorts Feed",
  SUBSCRIBER: "Subscribers Feed",
  YT_SEARCH: "YouTube Search",
  EXT_URL: "External Websites",
  YT_CHANNEL: "Channel Pages",
  RELATED_VIDEO: "Suggested Videos",
  YT_OTHER_PAGE: "YouTube Features",
  PLAYLIST: "YouTube Playlists",
  NO_LINK_OTHER: "Direct / Unknown",
  NOTIFICATION: "Notifications",
  SOUND_PAGE: "Audio Pages",
  SHORTS_CONTENT_LINKS: "Shorts Links",
  END_SCREEN: "End Screens",
  HASHTAGS: "Hashtag Pages",
  ANNOTATION: "Annotations",
  IMMERSIVE_LIVE: "Live Streams",
 }
 const s = sourceRaw.toUpperCase()
 if (s.startsWith("EXT_URL.")) return sourceLabels.EXT_URL
 if (s.startsWith("YT_SEARCH.")) return sourceLabels.YT_SEARCH
 if (s.startsWith("YT_RELATED.")) return sourceLabels.RELATED_VIDEO
 if (s.startsWith("SHORTS_CONTENT_LINKS.")) return sourceLabels.SHORTS_CONTENT_LINKS
 if (sourceLabels[s]) return sourceLabels[s]
 return sourceRaw || "Other"
}

const normalizeTrafficSourceKey = (source: string): string => {
 const prefix = String(source || "").trim().toUpperCase().split(".")[0] || "UNKNOWN"
 return TRAFFIC_SOURCE_ALIASES[prefix] || prefix
}

const trafficSourceDisplayName = (value: string): string => {
 const raw = String(value || "").trim()
 if (!raw) return "Unknown"
 const prefix = normalizeTrafficSourceKey(raw)
 const sourceLabels: Record<string, string> = {
  SHORTS: "Shorts Feed",
  SUBSCRIBER: "Subscribers Feed",
  YT_SEARCH: "YouTube Search",
  EXT_URL: "External Websites",
  YT_CHANNEL: "Channel Pages",
  RELATED_VIDEO: "Suggested Videos",
  YT_OTHER_PAGE: "YouTube Features",
  PLAYLIST: "YouTube Playlists",
  NO_LINK_OTHER: "Direct / Unknown",
  NOTIFICATION: "Notifications",
  SOUND_PAGE: "Audio Pages",
  SHORTS_CONTENT_LINKS: "Shorts Links",
  END_SCREEN: "End Screens",
  HASHTAGS: "Hashtag Pages",
  ADVERTISING: "Advertising",
  LIVE_REDIRECT: "Live Streams",
  BROWSE: "Browse Features",
  CAMPAIGN_CARD: "Campaign Card",
  CARD: "Cards",
  YT_PLAYLIST_PAGE: "Playlist Page",
  NO_LINK_EMBEDDED: "Embedded / Unknown",
  ANNOTATION: "Annotations",
 }
 return sourceLabels[prefix] || raw
}

const TRAFFIC_SOURCE_ALIASES: Record<string, string> = {
 "OTHER YOUTUBE FEATURES": "YT_OTHER_PAGE",
 SHORTS_CONTENT_LINK: "SHORTS_CONTENT_LINKS",
 SHORTS_CONTENT_LINKS: "SHORTS_CONTENT_LINKS",
 LIVE_REDIRECT: "LIVE_REDIRECT",
 IMMERSIVE_LIVE: "LIVE_REDIRECT",
 ADVERTISING: "ADVERTISING",
 BROWSE: "BROWSE",
 CAMPAIGN_CARD: "CAMPAIGN_CARD",
 CARD: "CARD",
 YT_PLAYLIST_PAGE: "YT_PLAYLIST_PAGE",
 NO_LINK_EMBEDDED: "NO_LINK_EMBEDDED",
}

const TRAFFIC_SOURCE_ORDER = [
 "SHORTS",
 "SUBSCRIBER",
 "YT_SEARCH",
 "EXT_URL",
 "YT_CHANNEL",
 "RELATED_VIDEO",
 "YT_OTHER_PAGE",
 "PLAYLIST",
 "NO_LINK_OTHER",
 "NOTIFICATION",
 "SOUND_PAGE",
 "SHORTS_CONTENT_LINKS",
 "END_SCREEN",
 "HASHTAGS",
 "ADVERTISING",
 "LIVE_REDIRECT",
 "BROWSE",
 "CAMPAIGN_CARD",
 "CARD",
 "YT_PLAYLIST_PAGE",
 "NO_LINK_EMBEDDED",
] as const

const TRAFFIC_SOURCE_TONES: Record<string, string> = TRAFFIC_SOURCE_ORDER.reduce((acc, key, index) => {
 acc[key] = VT_SPECTRUM_PALETTE_06[index % VT_SPECTRUM_PALETTE_06.length]
 return acc
}, {} as Record<string, string>)

const TRAFFIC_SOURCE_SHORT_LABELS: Record<string, string> = {
 SHORTS: "SHORTS FEED",
 SUBSCRIBER: "SUBSCRIBERS",
 YT_SEARCH: "SEARCH",
 EXT_URL: "EXT. SITES",
 YT_CHANNEL: "CHANNEL",
 RELATED_VIDEO: "SUGGESTED",
 YT_OTHER_PAGE: "OTHER",
 PLAYLIST: "PLAYLISTS",
 NO_LINK_OTHER: "DIRECT",
 NOTIFICATION: "NOTIFICATIONS",
 SOUND_PAGE: "AUDIO",
 SHORTS_CONTENT_LINKS: "SHORTS LINKS",
 END_SCREEN: "END SCREEN",
 HASHTAGS: "HASHTAGS",
 ADVERTISING: "ADVERTISING",
 LIVE_REDIRECT: "LIVE",
 BROWSE: "BROWSE",
 CAMPAIGN_CARD: "CAMPAIGN",
 CARD: "CARDS",
 YT_PLAYLIST_PAGE: "PLAYLIST PAGE",
 NO_LINK_EMBEDDED: "EMBEDDED",
 ANNOTATION: "ANNOTATIONS",
}

const trafficSourceTone = (source: string, fallbackIndex: number): string => {
 const normalized = normalizeTrafficSourceKey(source)
 return TRAFFIC_SOURCE_TONES[normalized] || VT_SPECTRUM_PALETTE_06[fallbackIndex % VT_SPECTRUM_PALETTE_06.length]
}

const trafficSourceSubtitleLabel = (source: string): string => {
 if (source === TRAFFIC_OTHER_KEY) return "OTHER"
 const normalized = normalizeTrafficSourceKey(source)
 return TRAFFIC_SOURCE_SHORT_LABELS[normalized] || trafficSourceDisplayName(source).toUpperCase()
}

/** Synthetic key for the band that carries every source below the budget. */
const TRAFFIC_OTHER_KEY = "__vt_other_sources__"

const trafficSourceLegendLabel = (source: string): string => {
 if (source === TRAFFIC_OTHER_KEY) return "Other sources"
 const normalized = normalizeTrafficSourceKey(source)
 if (normalized === "YT_OTHER_PAGE") return "YouTube Features"
 return trafficSourceDisplayName(source)
}

const trafficSourceLegendLines = (label: string): string[] => {
 const words = label.trim().split(/\s+/).filter(Boolean)
 if (words.length <= 1) return words
 const splitAt = Math.ceil(words.length / 2)
 return [words.slice(0, splitAt).join(" "), words.slice(splitAt).join(" ")]
}

/**
 * Every traffic source the evolution legend lists, whether or not the current
 * window actually charts it. Order is fixed so a source keeps the same swatch
 * colour and legend slot as the window/format selection changes.
 */
const TRAFFIC_SOURCE_LEGEND_KEYS: readonly string[] = [
 "SHORTS",
 "SUBSCRIBER",
 "YT_SEARCH",
 "YT_CHANNEL",
 "EXT_URL",
 "YT_OTHER_PAGE",
 "RELATED_VIDEO",
 "NOTIFICATION",
 "PLAYLIST",
 "SOUND_PAGE",
 "NO_LINK_OTHER",
 "SHORTS_CONTENT_LINKS",
 "END_SCREEN",
 "HASHTAGS",
 "ANNOTATION",
 "ADVERTISING",
 "LIVE_REDIRECT",
]

const TRAFFIC_SOURCE_OVERVIEW_KEYS = new Set<string>(TRAFFIC_SOURCE_LEGEND_KEYS)

/**
 * Timeline rows carry display names ("Shorts Feed"), not registry keys ("SHORTS"),
 * so the canonical lookup has to go through the display label as well.
 */
const TRAFFIC_SOURCE_CANONICAL_BY_DISPLAY: Record<string, string> = TRAFFIC_SOURCE_LEGEND_KEYS.reduce(
 (acc, key) => {
  acc[trafficSourceDisplayName(key).toUpperCase()] = key
  return acc
 },
 {} as Record<string, string>,
)

const trafficSourceCanonicalKey = (source: string): string => {
 const raw = String(source || "").trim().toUpperCase()
 return TRAFFIC_SOURCE_CANONICAL_BY_DISPLAY[raw] || normalizeTrafficSourceKey(source)
}

/**
 * Resolve only the high-level `insightTrafficSourceType` families used by the
 * Traffic Overview report. Detail identities (search terms, video titles,
 * hashtags, domains, and channel names) must never become evolution series.
 */
export const resolveTrafficOverviewSourceKey = (...values: unknown[]): string | null => {
 for (const value of values) {
  const raw = String(value ?? "").trim()
  if (!raw) continue
  const canonical = trafficSourceCanonicalKey(raw)
  if (TRAFFIC_SOURCE_OVERVIEW_KEYS.has(canonical)) return canonical
 }
 return null
}

/** Stack rank drives the colour: rose is the largest/bottom band, then coral, orange, and on down the spectrum. */
const trafficRankTone = (rank: number): string =>
 VT_SPECTRUM_PALETTE_06[rank % VT_SPECTRUM_PALETTE_06.length]

type TrafficPlotOffset = { top?: number; left?: number; width?: number; height?: number }

/**
 * Publishes a rounded clip rect matching the plot area, which `.tse-plot .recharts-area`
 * consumes so the stacked block gets soft corners. Always emits a shape - an unresolved
 * clip-path reference would blank the areas out.
 */
const TrafficPlotClipDefs: React.FC<{ offset?: TrafficPlotOffset; width?: number; height?: number }> = (props) => {
 const offset = props.offset
 const width = offset?.width ?? props.width ?? 0
 const height = offset?.height ?? props.height ?? 0
 const left = offset?.left ?? 0
 const top = offset?.top ?? 0
 const measured = width > 0 && height > 0
 return (
  <defs>
   <clipPath id="tse-plot-clip">
   {measured
     ? <rect x={left} y={top} width={width} height={height} rx={7} ry={7} />
     : <rect x={0} y={0} width={100000} height={100000} />}
   </clipPath>
   <filter id="tse-hover-shadow" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="source-blur" />
    <feOffset in="source-blur" dx="0" dy="-3" result="top-offset" />
    <feOffset in="source-blur" dx="0" dy="3" result="bottom-offset" />
    <feFlood floodColor="#000000" floodOpacity="0.41" result="shadow-ink" />
    <feComposite in="shadow-ink" in2="top-offset" operator="in" result="top-shadow" />
    <feComposite in="shadow-ink" in2="bottom-offset" operator="in" result="bottom-shadow" />
    <feMerge>
     <feMergeNode in="top-shadow" />
     <feMergeNode in="bottom-shadow" />
    </feMerge>
   </filter>
  </defs>
 )
}

const monthBucket = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`

const buildExpansionDatasets = (rows: CanonicalVideoRow[]): ExpansionDatasets => {
 const csvRows = parseCsvRows()
 const missing = new Set<string>()
 if (!rows.length) missing.add("rows")

 const trafficAgg = new Map<string, Map<string, number>>()
 for (const r of csvRows) {
  const source = String(r["Traffic source"] || r["source"] || "").trim()
  if (!source) continue
  const group = csvSourceGroup(source)
  const monthText = String(r["Month"] || r["Date"] || "")
  const ts = monthText ? new Date(monthText) : new Date()
  const bucket = monthBucket(ts)
  const views = toNum(r["Views"])
  if (!trafficAgg.has(bucket)) trafficAgg.set(bucket, new Map())
  const b = trafficAgg.get(bucket)!
  b.set(group, (b.get(group) || 0) + views)
 }

 const fallbackTraffic = new Map<string, Map<string, number>>()
 for (const row of rows) {
  const d = new Date(String(row.uploadDate || ""))
  if (!Number.isFinite(d.getTime())) continue
  const bucket = monthBucket(d)
  const group = String((row as any).insightTrafficSourceType || "All Traffic")
  if (!fallbackTraffic.has(bucket)) fallbackTraffic.set(bucket, new Map())
  const b = fallbackTraffic.get(bucket)!
  b.set(group, (b.get(group) || 0) + mv(row, "views"))
 }

 const trafficSource = trafficAgg.size > 0 ? trafficAgg : fallbackTraffic
 const trafficTimeline: TrafficTimelinePoint[] = Array.from(trafficSource.entries())
  .sort((a, b) => a[0].localeCompare(b[0]))
  .map(([bucket, map]) => {
   const shares: Record<string, number> = {}
   let totalViews = 0
   for (const [k, v] of map.entries()) {
    shares[k] = v
    totalViews += v
   }
   return { bucket, timestamp: new Date(`${bucket}-01`).getTime(), shares, totalViews }
  })

 const keywordNodes = buildKeywordClustersFromMasterRows(rows as unknown as Record<string, unknown>[], "views", {
  minSupport: 2,
  maxKeywords: 24,
 }).map((entry) => ({
  keyword: entry.word,
  value: entry.metrics.views,
 }))

 const heat = new Map<string, HeatmapBin>()
 for (const r of rows) {
  const d = new Date(String(r.uploadDate || ""))
  if (!Number.isFinite(d.getTime())) continue
  const dow = d.getDay()
  const hour = d.getHours()
  const key = `${dow}-${hour}`
  const value = mv(r, "views")
  const prev = heat.get(key) || { dow, hour, value: 0, count: 0 }
  prev.value += value
  prev.count += 1
  heat.set(key, prev)
 }
 const heatmapBins = Array.from(heat.values())

 const totals = rows.reduce(
  (acc, r) => {
   acc.impressions += mv(r, "impressions")
   acc.views += mv(r, "views")
   acc.engaged += mv(r, "engagedViews")
   acc.watch += mv(r, "watchHours")
   acc.subs += mv(r, "subscribersGained")
   return acc
  },
  { impressions: 0, views: 0, engaged: 0, watch: 0, subs: 0 },
 )
 const funnelStages: FunnelStage[] = [
  { name: "Impressions", value: totals.impressions, tone: "cyan" },
  { name: "Views", value: totals.views, tone: "lime" },
  { name: "Engaged", value: totals.engaged, tone: "yellow" },
  { name: "Watch Hrs", value: totals.watch, tone: "pink" },
  { name: "Subscribers", value: totals.subs, tone: "white" },
 ]

 const ctrValues = rows.map((r) => ctrPct(r)).filter((n) => n > 0)
 const avpValues = rows.map((r) => retentionPct(r)).filter((n) => n > 0)
 const gauges: GaugeTuple[] = [
  { label: "CTR", value: ctrValues.length ? ctrValues.reduce((a, b) => a + b, 0) / ctrValues.length : 0, target: 5, tone: "#00E5FF" },
  { label: "RET", value: avpValues.length ? avpValues.reduce((a, b) => a + b, 0) / avpValues.length : 0, target: 75, tone: "#FF7497" },
  { label: "RPM", value: rows.length ? rows.reduce((a, r) => a + mv(r, "rpm"), 0) / rows.length : 0, target: 2, tone: "#CCFF00" },
  { label: "AVD(s)", value: rows.length ? rows.reduce((a, r) => a + mv(r, "avd"), 0) / rows.length : 0, target: 45, tone: "#FFB158" },
 ]

 const lissajous: LissajousPoint[] = rows.slice(0, 120).map((r, i) => {
  const v = mv(r, "views")
  const watch = mv(r, "watchHours")
  const t = i / 10
  return {
   t,
   x: Math.sin(t * 2) * (ctrPct(r) || 1),
   y: Math.cos(t * 3) * (retentionPct(r) || 1),
   label: String(r.title || `Video ${i + 1}`),
   value: v + watch * 100,
  }
 })

 const orbital = keywordNodes.slice(0, 18).map((k, i) => {
  const orbit = 35 + (i % 6) * 22
  const angle = (i / 18) * Math.PI * 2
  return {
   name: k.keyword,
   orbit,
   angle,
   x: Math.cos(angle) * orbit,
   y: Math.sin(angle) * orbit,
   value: k.value,
   tone: COLORS[i % COLORS.length],
  }
 })

 if (trafficTimeline.length === 0) missing.add("traffic_sources")
 if (keywordNodes.length === 0) missing.add("keywords")
 if (heatmapBins.length === 0) missing.add("upload_date")
 if (funnelStages.every((s) => s.value <= 0)) missing.add("funnel_metrics")

 return {
  trafficTimeline,
  keywordNodes,
  heatmapBins,
  funnelStages,
  gauges,
  lissajous,
  orbital,
  diagnostics: { rows: rows.length, trafficRows: csvRows.length, missing: Array.from(missing) },
 }
}

const EmptyState: React.FC<{ missing: string[]; rows: number }> = ({ missing, rows }) => (
 <div className="h-[320px] flex items-center justify-center">
  <div className="border-[3px] border-black rounded-xl bg-white px-5 py-4 shadow-[6px_6px_0px_0px_black] max-w-[520px]">
   <p className="text-[11px] font-black uppercase tracking-[0.15em] text-black/55">Chart diagnostics</p>
   <p className="text-[18px] font-[1000] uppercase mt-1">Missing prerequisites</p>
   <p className="text-[11px] font-black uppercase tracking-[0.1em] text-black/60 mt-2">
    Rows: {rows} · Missing: {missing.join(", ") || "none"}
   </p>
  </div>
 </div>
)

type TrafficDayPoint = {
 bucket: string
 bucketLabel: string
 timestamp: number
 source: string
 views: number
 engagedViews: number
 watchTime: number
 avgDuration: number
 avgPercentageViewed: number
}

const parseTrafficDayTimestamp = (value: unknown): number => {
 if (typeof value === "number" && Number.isFinite(value)) return value
 if (typeof value !== "string") return 0
 const raw = value.trim()
 if (!raw) return 0
 const isoDay = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
 if (isoDay) {
  const ts = new Date(Number(isoDay[1]), Number(isoDay[2]) - 1, Number(isoDay[3])).getTime()
  return Number.isFinite(ts) ? ts : 0
 }
 const direct = new Date(raw).getTime()
 if (Number.isFinite(direct)) return direct
 const m = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/)
 if (!m) return 0
 const month = Number(m[1]) - 1
 const day = Number(m[2])
 const year = Number(m[3].length === 2 ? `20${m[3]}` : m[3])
 const ts = new Date(year, month, day).getTime()
 return Number.isFinite(ts) ? ts : 0
}

const formatTrafficDayBucketKey = (timestamp: number): string => {
 const date = new Date(timestamp)
 return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

const formatTrafficDayAxisLabel = (bucket: string | number): string => {
 if (typeof bucket === "string") {
  const isoDay = bucket.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (isoDay) return `${Number(isoDay[2])}/${Number(isoDay[3])}`
 }
 const parsed = typeof bucket === "number" ? new Date(bucket) : new Date(bucket)
 if (!Number.isFinite(parsed.getTime())) return String(bucket)
 return `${parsed.getMonth() + 1}/${parsed.getDate()}`
}

const TRAFFIC_MONTH_LABELS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]

/** Long-range windows get month sections with week-1..4 subdivisions instead of a dense day scale. */
const TRAFFIC_SECTIONED_AXIS_WINDOWS = new Set<DistributionWindowKey>(["90d", "180d", "365d", "lifetime"])

/** Month boundaries inside a window — the only ticks the sectioned axis labels. */
const buildTrafficMonthTicks = (start: number, end: number): number[] => {
 const ticks: number[] = []
 const cursor = new Date(start)
 cursor.setHours(0, 0, 0, 0)
 cursor.setDate(1)
 while (cursor.getTime() <= end) {
  const tick = cursor.getTime()
  if (tick >= start) ticks.push(tick)
  cursor.setMonth(cursor.getMonth() + 1, 1)
 }
 return ticks
}

/**
 * Half the widest month label, near enough: a centred label closer than this to
 * the left edge would be clipped, so it is dropped instead of drawn cut off.
 */
const TRAFFIC_AXIS_LABEL_EDGE_GUARD = 16

/** The share gridlines the overlay labels; the 0 and 100 edges are unlabelled. */
const TRAFFIC_PERCENT_GUIDES = [25, 50, 75] as const

/**
 * Axis labels drawn OVER the plot rather than in a gutter beside it.
 *
 * Recharts reserves layout space for every axis it renders, and that reserved
 * space was what held the evidence off the left and bottom edges of its canvas.
 * Both axes are therefore hidden — they still define the scales the areas and
 * the grid are drawn against — and their labels are re-drawn here from the same
 * domains, in black, on top of the visual.
 *
 * The plot fills the chart box exactly (zero margins, no visible axes), so the
 * measured host box IS the plot area and positions can be computed directly
 * from the time domain rather than read out of Recharts internals.
 */
const TrafficAxisOverlay: React.FC<{
 width: number
 height: number
 ticks: number[]
 timelineStart: number
 timelineEnd: number
 sectioned: boolean
}> = ({ width, height, ticks, timelineStart, timelineEnd, sectioned }) => {
 if (width < 1 || height < 1 || timelineEnd <= timelineStart) return null
 const span = timelineEnd - timelineStart
 return (
  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
   {TRAFFIC_PERCENT_GUIDES.map((value) => (
    <span
     key={value}
     className="absolute -translate-y-1/2 text-[10px] font-black leading-none text-black"
     style={{ left: TRAFFIC_AXIS_LABEL_EDGE_GUARD / 2, top: height * (1 - value / 100) }}
    >
     {value}
    </span>
   ))}
   {ticks.map((tick) => {
    const label = sectioned
     ? TRAFFIC_MONTH_LABELS[new Date(tick).getMonth()]
     : formatTrafficDayAxisLabel(tick)
    if (!label) return null
    const x = ((tick - timelineStart) / span) * width
    // A centred label this close to an edge would be drawn cut in half, so it
    // is dropped rather than shifted off the boundary it is marking.
    if (x < TRAFFIC_AXIS_LABEL_EDGE_GUARD || x > width - TRAFFIC_AXIS_LABEL_EDGE_GUARD) return null
    return (
     <span
      key={tick}
      className={`absolute -translate-x-1/2 font-black leading-none text-black ${sectioned ? "text-[13px]" : "text-[10px]"}`}
      style={{ left: x, bottom: 6 }}
     >
      {label}
     </span>
    )
   })}
  </div>
 )
}

const normalizeTrafficDayRows = (rows: Array<Record<string, unknown>>): TrafficDayPoint[] =>
 rows
  .map((row) => {
   const timestamp = parseTrafficDayTimestamp(row.day || row.Day || row.date || row.bucket || row.syncedAt)
   if (!timestamp) return null
   const sourceKey = resolveTrafficOverviewSourceKey(
    row.insightTrafficSourceType,
    row.trafficSourceType,
    row.sourceType,
    row.source,
    row["Traffic Source"],
    row.term,
   )
   if (!sourceKey) return null
   const source = trafficSourceDisplayName(sourceKey)
   const views = Number(row.views || row.Views || row.viewCount || row.metricValue || 0)
   if (!Number.isFinite(views) || views <= 0) return null
   return {
    bucket: formatTrafficDayBucketKey(timestamp),
    bucketLabel: formatTrafficDayAxisLabel(timestamp),
    timestamp,
    source,
    views,
    engagedViews: Number(row["Engaged Views"] || row.engagedViews || row.engagedViewCount || 0) || 0,
    watchTime: Number(row["Watch Time"] || row.watchTime || row.estimatedMinutesWatched || 0) || 0,
    avgDuration: Number(row["Average View Duration"] || row.avgDuration || row.averageViewDuration || 0) || 0,
    avgPercentageViewed: Number(row["Average Percentage Viewed (%)"] || row.avgPercentageViewed || row.averageViewPercentage || 0) || 0,
   }
  })
  .filter((row): row is TrafficDayPoint => Boolean(row))

const trafficFormatMatches = (source: string, format: DistributionFormatKey): boolean => {
 if (format === "videos") return true
 const isShort = source.toUpperCase().includes("SHORT")
 return format === "shorts" ? isShort : !isShort
}

const trafficWindowThreshold = (windowKey: DistributionWindowKey): number => {
 if (windowKey === "lifetime") return 0
 const days = Number(windowKey.replace("d", ""))
 if (!Number.isFinite(days) || days <= 0) return 0
 const start = new Date()
 start.setHours(0, 0, 0, 0)
 start.setDate(start.getDate() - (days - 1))
 return start.getTime()
}

const trafficWindowEnd = (): number => {
 const end = new Date()
 end.setHours(23, 59, 59, 999)
 return end.getTime()
}

const buildTrafficAxisTicks = (start: number, end: number, sectioned: boolean): number[] => {
 const ticks: number[] = []
 const cursor = new Date(start)
 cursor.setHours(0, 0, 0, 0)
 if (sectioned) {
  cursor.setDate(1)
  while (cursor.getTime() <= end) {
   for (const day of [1, 8, 15, 22]) {
    const tick = new Date(cursor.getFullYear(), cursor.getMonth(), day).getTime()
    if (tick >= start && tick <= end) ticks.push(tick)
   }
   cursor.setMonth(cursor.getMonth() + 1, 1)
  }
  return ticks
 }
 const spanDays = Math.max(1, Math.ceil((end - start) / 86400000))
 const stepDays = spanDays <= 7 ? 1 : 7
 while (cursor.getTime() <= end) {
  ticks.push(cursor.getTime())
  cursor.setDate(cursor.getDate() + stepDays)
 }
 return ticks
}

/**
 * Thins an ordered tick list down to a simultaneous-label budget, always
 * keeping the first and last tick. Phone compositions show fewer dates rather
 * than the same dates printed small enough to collide.
 */
const thinAxisTicks = (ticks: number[], budget: number): number[] => {
 if (budget <= 1 || ticks.length <= budget) return ticks
 const step = Math.ceil(ticks.length / budget)
 const thinned = ticks.filter((_, index) => index % step === 0)
 const last = ticks[ticks.length - 1]
 if (thinned[thinned.length - 1] !== last) thinned.push(last)
 return thinned
}

export const buildTrafficSourceDailyTimeline = (
 rows: Array<Record<string, unknown>>,
 options: {
  format?: DistributionFormatKey
  minimumTimestamp?: number
 } = {},
) => {
 const format = options.format ?? "videos"
 const minimumTimestamp = options.minimumTimestamp ?? 0
 const buckets = new Map<string, Record<string, number>>()

 normalizeTrafficDayRows(rows)
  .filter((row) => !minimumTimestamp || row.timestamp >= minimumTimestamp)
  .filter((row) => trafficFormatMatches(row.source, format))
  .forEach((row) => {
   const shares = buckets.get(row.bucket) || {}
   shares[row.source] = (shares[row.source] || 0) + row.views
   buckets.set(row.bucket, shares)
  })

 return [...buckets.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([bucket, shares]) => ({ bucket, timestamp: parseTrafficDayTimestamp(bucket), shares }))
}

export const TrafficSourceEvolutionModule: React.FC<GChartProps> = ({
 data,
 trafficByDay,
}) => {
 // Canvas geometry belongs to the registered contract; this module keeps the
 // chrome and reduces its own label density per composition.
 const { budget: trafficAxisTickBudget } = useDataVisualDensityBudget("traffic-source-evolution", 8)
 const trafficSeriesBudget = useDataVisualSeriesBudget("traffic-source-evolution", 8)
 const ds = useMemo(() => buildExpansionDatasets(data), [data])
 const [selectedFormat, setSelectedFormat] = useState<DistributionFormatKey>("videos")
 const [selectedWindow, setSelectedWindow] = useState<DistributionWindowKey>("180d")
 const [hoveredBucketKey, setHoveredBucketKey] = useState<string | null>(null)
 const hoverHostRef = useRef<HTMLDivElement | null>(null)
 // With zero margins and both axes hidden, the host box IS the plot area.
 const plotBox = useVisualCanvasBox(hoverHostRef)
 const hoverLineRef = useRef<HTMLDivElement | null>(null)
 const hoverLabelRef = useRef<HTMLDivElement | null>(null)
 const hoverFrameRef = useRef<number | null>(null)
 const pendingBucketRef = useRef<string | null>(null)
 const [hoveredSourceKey, setHoveredSourceKey] = useState<string | null>(null)
 const hoverAreaOverlayRef = useRef<SVGPathElement | null>(null)
 useEffect(() => () => {
  if (hoverFrameRef.current !== null) cancelAnimationFrame(hoverFrameRef.current)
 }, [])
 const csvTrafficDayRows = useMemo(() => normalizeTrafficDayRows(parseCsvRows()), [])
 const dayPoints = useMemo(() => normalizeTrafficDayRows(trafficByDay || []), [trafficByDay])
 const trafficDayRows = dayPoints.length > 0 ? (trafficByDay || []) : csvTrafficDayRows
 const trafficTimeline = useMemo(
  () => buildTrafficSourceDailyTimeline(
   trafficDayRows as Array<Record<string, unknown>>,
   {
    format: selectedFormat,
    minimumTimestamp: trafficWindowThreshold(selectedWindow),
   },
  ),
  [selectedFormat, selectedWindow, trafficDayRows],
 )

 const keys = Array.from(new Set(trafficTimeline.flatMap((t) => Object.keys(t.shares))))
  .map((key) => ({
   key,
   total: trafficTimeline.reduce((sum, bucket) => sum + (bucket.shares[key] || 0), 0),
  }))
 .sort((a, b) => b.total - a.total || a.key.localeCompare(b.key))
  .filter((entry) => entry.total > 0)
  .map((entry) => entry.key)
 const controllerRows = [
  {
   type: "label" as const,
   value: "TRAFFIC SOURCES FOR",
   bgTone: "#000000",
   fgTone: "#CCFF00",
  },
  {
   type: "dropdown" as const,
   value: selectedFormat,
   options: DISTRIBUTION_FORMAT_VALUES.map((value) => ({ value, label: getTrafficSourceFormatLabel(value) })),
   onSelect: (value: string) => setSelectedFormat(value as DistributionFormatKey),
   bgTone: "#FF7497",
   fgTone: "#000000",
  },
  {
   type: "dropdown" as const,
   value: selectedWindow,
   options: DISTRIBUTION_WINDOW_VALUES,
   onSelect: (value: string) =>
    DISTRIBUTION_WINDOW_VALUES.some((option) => option.value === value)
     && setSelectedWindow(value as DistributionWindowKey),
   bgTone: "#FFEA00",
   fgTone: "#000000",
  },
 ]

 const areaData = trafficTimeline.map((t) => {
  const total = Math.max(1, Object.values(t.shares).reduce((a, b) => a + b, 0))
  const out: Record<string, string | number> = { bucket: t.bucket, timestamp: t.timestamp }
  keys.forEach((k) => {
   out[k] = ((t.shares[k] || 0) / total) * 100
  })
  return out
 })
 const timelineEnd = trafficWindowEnd()
 const earliestTimestamp = trafficTimeline[0]?.timestamp || timelineEnd
 const timelineStart = selectedWindow === "lifetime"
  ? earliestTimestamp
  : trafficWindowThreshold(selectedWindow)
 const axisTicks = thinAxisTicks(
  buildTrafficAxisTicks(
   timelineStart,
   timelineEnd,
   TRAFFIC_SECTIONED_AXIS_WINDOWS.has(selectedWindow),
  ),
  trafficAxisTickBudget,
 )
 const windowTotals = trafficTimeline.reduce((acc, bucket) => {
  keys.forEach((key) => {
   acc[key] = (acc[key] || 0) + (bucket.shares[key] || 0)
  })
  return acc
 }, {} as Record<string, number>)
 const presentKeys = useMemo(
  () => keys.filter((key) => (windowTotals[key] || 0) > 0),
  [keys, windowTotals],
 )
 // Phone compositions plot fewer bands. The smallest sources fold into one
 // OTHER band rather than being dropped, so the stack still totals 100% and no
 // traffic goes missing from the picture.
 const { keys: visibleKeys, folded: foldedTrafficKeys } = useMemo(() => {
  const ranked = [...presentKeys].sort((a, b) => (windowTotals[b] || 0) - (windowTotals[a] || 0))
  if (ranked.length <= trafficSeriesBudget) return { keys: ranked, folded: [] as string[] }
  const kept = ranked.slice(0, Math.max(1, trafficSeriesBudget - 1))
  return { keys: [...kept, TRAFFIC_OTHER_KEY], folded: ranked.slice(kept.length) }
 }, [presentKeys, trafficSeriesBudget, windowTotals])

 const plottedAreaData = useMemo(() => {
  if (foldedTrafficKeys.length === 0) return areaData
  return areaData.map((row) => ({
   ...row,
   [TRAFFIC_OTHER_KEY]: foldedTrafficKeys.reduce((sum, key) => sum + (Number(row[key]) || 0), 0),
  }))
 }, [areaData, foldedTrafficKeys])
 const visibleSourceMeta = visibleKeys.map((key, index) => ({
  key,
  tone: trafficRankTone(index),
  subtitleLabel: trafficSourceSubtitleLabel(key),
  legendLabel: trafficSourceLegendLabel(key),
 }))
 // Clone only the already-calculated hovered SVG path over the completed stack.
 // Reordering stacked <Area>s changes their geometry; an overlay keeps every
 // inactive band pixel-identical while giving the active band a shadow-only
 // foreground overlay. The filter omits SourceGraphic, so no fill/stroke is
 // composited over the original band.
 const visibleKeySignature = visibleKeys.join("|")
 useEffect(() => {
  hoverAreaOverlayRef.current?.remove()
  hoverAreaOverlayRef.current = null
  if (!hoveredSourceKey) return
  const sourceIndex = visibleKeys.indexOf(hoveredSourceKey)
  const host = hoverHostRef.current
  const sourcePath = sourceIndex >= 0
   ? host?.querySelector(`.tse-area-${sourceIndex} .recharts-area-area`) as SVGPathElement | null
   : null
  const svg = sourcePath?.ownerSVGElement
  if (!sourcePath || !svg) return
  const overlay = sourcePath.cloneNode(true) as SVGPathElement
  const sourceClipPath = sourcePath.closest("[clip-path]")?.getAttribute("clip-path")
  if (sourceClipPath) overlay.setAttribute("clip-path", sourceClipPath)
  overlay.setAttribute("pointer-events", "none")
  overlay.setAttribute("aria-hidden", "true")
  overlay.style.transform = "scaleY(1.05)"
  overlay.style.transformBox = "fill-box"
  overlay.style.transformOrigin = "center"
  overlay.setAttribute("filter", "url(#tse-hover-shadow)")
  overlay.style.transition = "transform 180ms ease-out"
  svg.appendChild(overlay)
  hoverAreaOverlayRef.current = overlay
  return () => overlay.remove()
 }, [hoveredSourceKey, visibleKeySignature])
 const useSectionedAxis = TRAFFIC_SECTIONED_AXIS_WINDOWS.has(selectedWindow)
 /*
  * The labelled ticks are their own list. `axisTicks` carries the week markers
  * too, and thinning THAT list to a phone's label budget struck every month
  * boundary out of it by stride — leaving the axis labelless rather than merely
  * sparse. The overlay thins the month boundaries themselves, so whatever
  * survives the budget is something a reader can take a date off.
  */
 const axisLabelTicks = useMemo(
  () => thinAxisTicks(
   useSectionedAxis
    ? buildTrafficMonthTicks(timelineStart, timelineEnd)
    : buildTrafficAxisTicks(timelineStart, timelineEnd, false),
   trafficAxisTickBudget,
  ),
  [useSectionedAxis, timelineStart, timelineEnd, trafficAxisTickBudget],
 )
 // The legend is a fixed roster: charted sources first in stack order so swatch
 // colours line up with the bands, then whatever this window did not chart.
 const chartedCanonicalKeys = new Set(visibleKeys.map(trafficSourceCanonicalKey))
 const legendSourceMeta = [
  ...visibleSourceMeta.map((entry) => ({
   key: entry.key,
   tone: entry.tone,
   legendLabel: entry.legendLabel,
   charted: true,
  })),
  ...TRAFFIC_SOURCE_LEGEND_KEYS
   .filter((key) => !chartedCanonicalKeys.has(key))
   .map((key, index) => ({
    key,
    tone: trafficRankTone(visibleSourceMeta.length + index),
    legendLabel: trafficSourceLegendLabel(key),
    charted: false,
   })),
 ]
 const hoveredDateLabel = (bucket: string): string => {
  const parsed = new Date(bucket)
  if (!Number.isFinite(parsed.getTime())) return bucket
  return `${TRAFFIC_MONTH_LABELS[parsed.getMonth()]} ${parsed.getDate()}, ${parsed.getFullYear()}`
 }
 const hoveredBucket = hoveredBucketKey ? trafficTimeline.find((bucket) => bucket.bucket === hoveredBucketKey) || null : null
 const activeSourceTotals = hoveredBucket?.shares || windowTotals
 const activeSourceTotal = Math.max(1, Object.values(activeSourceTotals).reduce((sum, value) => sum + value, 0))
 const activeContextStats = [
  {
   label: hoveredBucket ? "DAY TOTAL" : "WINDOW TOTAL",
   value: formatCompact(activeSourceTotal),
   tone: "white" as any,
   valueTone: "#000000",
   backgroundTone: "#E5E7EB",
   labelText: hoveredBucket ? "DAY TOTAL" : "WINDOW TOTAL",
   lockTone: true,
   compact: true,
  },
  ...visibleSourceMeta.map((entry) => ({
   label: entry.subtitleLabel,
   value: `${(((activeSourceTotals[entry.key] || 0) / activeSourceTotal) * 100).toFixed(0)}%`,
   tone: entry.tone as any,
   valueTone: "#000000",
   backgroundTone: "#E5E7EB",
   labelText: trafficSourceLegendLines(entry.legendLabel).join("\n"),
   labelClassName: "whitespace-pre-line text-center text-[8px] leading-[8px] tracking-[0.03em]",
   minWidth: 84,
   lockTone: true,
   compact: true,
  })),
 ]
 const activeContextTitle = hoveredBucket
  ? `${formatTrafficDayAxisLabel(hoveredBucket.bucket)} • DAY VIEW`
  : `${getDistributionWindowLabel(selectedWindow)} • ${trafficTimeline.length} DAYS AVAILABLE • ${getTrafficSourceFormatLabel(selectedFormat)}`

 /**
  * The indicator is written straight to the DOM rather than re-rendered: a React
  * pass over 17 stacked areas plus the stat strip cannot keep up with the pointer,
  * which is what made the old tooltip cursor lag behind the cursor.
  */
 const moveHoverIndicator = (event: React.MouseEvent<HTMLDivElement>) => {
  const host = hoverHostRef.current
  const line = hoverLineRef.current
  const label = hoverLabelRef.current
  if (!host || !line || !label || areaData.length === 0) return
  const plot = host.querySelector(".recharts-cartesian-grid")
  if (!plot) return
  const hostRect = host.getBoundingClientRect()
  const plotRect = plot.getBoundingClientRect()
  if (plotRect.width <= 0) return

  const pointerX = Math.min(Math.max(event.clientX, plotRect.left), plotRect.right)
  const lineX = pointerX - hostRect.left
  const ratio = (pointerX - plotRect.left) / plotRect.width
  const targetTimestamp = timelineStart + ratio * (timelineEnd - timelineStart)
  const index = areaData.reduce((closest, row, rowIndex) =>
   Math.abs(Number(row.timestamp) - targetTimestamp) < Math.abs(Number(areaData[closest]?.timestamp) - targetTimestamp)
    ? rowIndex
    : closest, 0)
  const bucket = String(areaData[index]?.bucket ?? "")

  line.style.opacity = "1"
  line.style.height = `${plotRect.height}px`
  line.style.top = `${plotRect.top - hostRect.top}px`
  line.style.transform = `translateX(${lineX}px)`

  label.textContent = hoveredDateLabel(bucket)
  label.style.opacity = "1"
  label.style.top = `${plotRect.top - hostRect.top - 14}px`
  const halfLabel = label.offsetWidth / 2
  const labelX = Math.min(Math.max(lineX, halfLabel), Math.max(halfLabel, hostRect.width - halfLabel))
  label.style.transform = `translateX(${labelX}px) translateX(-50%)`

  if (pendingBucketRef.current === bucket) return
  pendingBucketRef.current = bucket
  if (hoverFrameRef.current !== null) return
  hoverFrameRef.current = window.requestAnimationFrame(() => {
   hoverFrameRef.current = null
   setHoveredBucketKey(pendingBucketRef.current)
  })
 }

 const clearHoverIndicator = () => {
  if (hoverLineRef.current) hoverLineRef.current.style.opacity = "0"
  if (hoverLabelRef.current) hoverLabelRef.current.style.opacity = "0"
  if (hoverFrameRef.current !== null) {
   cancelAnimationFrame(hoverFrameRef.current)
   hoverFrameRef.current = null
  }
  pendingBucketRef.current = null
  setHoveredBucketKey(null)
 }

 return (
  <SubToolboxChartModule
   heroVisualId="traffic-source-evolution"
   header={{ title: "TRAFFIC SOURCE EVOLUTION", subtitle: "How the share of each traffic source moves across the selected window.", icon: <CustomIcon name="analytics" size={18} />, headerStyle: "subtoolbox" }}
   theme={{ headerBandBg: "#B8FF2C", iconBlockBg: "#24D3FF", shadowColor: "rgba(184,255,44,0.45)" }}
   layout={{ moduleMinHeight: "0px", moduleWidth: "100%" }}
   footer={
    /* Keys live in the bottom section, never inside the evidence canvas. */
    <div data-vt-data-visual-guides>
     <div className="shrink-0 select-none bg-black px-2 py-1.5 overflow-x-auto">
      <div className="flex flex-row flex-nowrap items-center justify-between gap-2 min-w-full">
       {legendSourceMeta.map((entry) => (
        <div key={entry.key} className="flex shrink-0 items-center gap-1">
         <span
          className="h-[14px] w-[14px] shrink-0 rounded-[1px] border border-black"
          style={{ background: entry.tone, opacity: entry.charted ? 1 : 0.35 }}
         />
         <span
          className="flex flex-col text-left text-[8px] font-black uppercase leading-[9px] tracking-[0.03em] whitespace-nowrap"
          style={{ color: entry.tone, opacity: entry.charted ? 1 : 0.45 }}
         >
          {trafficSourceLegendLines(entry.legendLabel).map((line, lineIndex) => (
           <span key={`${line}-${lineIndex}`} className="block">{line}</span>
          ))}
         </span>
        </div>
       ))}
      </div>
     </div>
    </div>
   }
  controllerRows={controllerRows}
   activeContext={{
    title: activeContextTitle,
    stats: activeContextStats,
    bgTone: "#080816",
    darkStats: true,
    height: "expanded",
   }}
  >
   <HeroIntroBoundary visualId="traffic-source-evolution" replayKey={`${selectedWindow}-${visibleKeys.join("|")}`}>
   {/* The surface is painted full width so the 16:9 canvas letterbox reads as
       part of the preview rather than as white bands beside it. */}
   <div className="w-full min-w-0 bg-[#090b16]">
   <DataVisualCanvas id="traffic-source-evolution">
    {visibleKeys.length === 0 ? <EmptyState missing={ds.diagnostics.missing} rows={ds.diagnostics.rows} /> : (
     <div className="flex h-full min-h-0 flex-col justify-center">
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#050814]">
       <div
        ref={hoverHostRef}
        className="relative min-h-0 w-full flex-1"
        onMouseMove={moveHoverIndicator}
        onMouseLeave={clearHoverIndicator}
       >
       <StableChartFrame minHeightClassName="min-h-0">
          <AreaChart
          className="tse-plot"
          data={plottedAreaData}
          // No gutters on any side: the axis labels are drawn OVER the plot
          // (see the tick components), so reserving a margin for them would
          // only inset the evidence from the canvas it was given.
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
         >
          <Customized component={TrafficPlotClipDefs} />
          <CartesianGrid
           horizontal
           vertical={false}
           stroke="#000000"
           strokeDasharray=""
          />
          {useSectionedAxis ? (
           <XAxis
            dataKey="timestamp"
            type="number"
            scale="time"
            domain={[timelineStart, timelineEnd]}
            ticks={axisTicks}
            interval={0}
            hide
           />
          ) : (
           <XAxis
            dataKey="timestamp"
            type="number"
            scale="time"
            domain={[timelineStart, timelineEnd]}
            ticks={axisTicks}
            hide
           />
          )}
          <YAxis
           domain={[0, 100]}
           ticks={[...TRAFFIC_PERCENT_GUIDES]}
           allowDataOverflow
           hide
          />
          {visibleKeys.map((k, sourceIndex) => {
           const tone = trafficRankTone(sourceIndex)
           return (
           <Area
            key={k}
            className={`tse-area-${sourceIndex}`}
            type="monotone"
            dataKey={k}
            stackId="1"
            stroke={tone}
            strokeWidth={1.25}
            fill={tone}
            fillOpacity={0.94}
            strokeLinejoin="round"
            strokeLinecap="round"
           isAnimationActive={false}
           dot={false}
           activeDot={false}
           onMouseEnter={() => setHoveredSourceKey(k)}
           onMouseLeave={() => setHoveredSourceKey(null)}
           />
           )
          })}
         </AreaChart>
       </StableChartFrame>
        <TrafficAxisOverlay
         width={plotBox.width}
         height={plotBox.height}
         ticks={axisLabelTicks}
         timelineStart={timelineStart}
         timelineEnd={timelineEnd}
         sectioned={useSectionedAxis}
        />
        <div
         ref={hoverLineRef}
         aria-hidden="true"
         className="pointer-events-none absolute left-0 top-0 w-px bg-black/50 opacity-0"
        />
        <div
         ref={hoverLabelRef}
         aria-hidden="true"
         className="pointer-events-none absolute left-0 top-0 whitespace-nowrap text-[10px] font-black uppercase tracking-[0.08em] text-white opacity-0"
        />
       </div>
      </div>
     </div>
    )}
   </DataVisualCanvas>
   </div>
  </HeroIntroBoundary>
  </SubToolboxChartModule>
 )
}

export const KeywordTreemapModule: React.FC<GChartProps & { renderBare?: boolean }> = ({ data, renderBare = false }) => {
 const ds = useMemo(() => buildExpansionDatasets(data), [data])
 const body = (
  <div className="min-h-[400px] w-full bg-white p-4 overflow-hidden flex flex-col">{ds.keywordNodes.length === 0 ? <EmptyState missing={ds.diagnostics.missing} rows={ds.diagnostics.rows} /> : (
   <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2 h-[340px] overflow-auto border-[3px] border-black rounded-xl p-2 bg-[#f7f7f7]">
    {ds.keywordNodes.map((k, i) => <div key={k.keyword} className="border-[3px] border-black rounded-lg p-2" style={{ background: COLORS[i % COLORS.length], opacity: 0.9 }}><p className="text-[11px] font-black uppercase">{k.keyword}</p><p className="text-[13px] font-[1000]">{formatCompact(k.value)}</p></div>)}
   </div>
  )}</div>
 )
 if (renderBare) return body
 return (
  <SubToolboxChartModule header={{ title: "KEYWORD TREEMAP", subtitle: "Title words sized by the reach of the videos that use them.", icon: <CustomIcon name="target" size={18} /> }} theme={{ headerBandBg: "#00E5FF", iconBlockBg: "#FF7497", shadowColor: "rgba(0,229,255,0.45)" }}>
   {body}
  </SubToolboxChartModule>
 )
}

const KEYWORD_VENN_COLORS = ["#F28CB2", "#73FFFF", "#FFFF80"]
const KEYWORD_VENN_STROKES = [
 "rgba(218, 100, 184, 0.78)",
 "rgba(110, 172, 232, 0.78)",
 "rgba(225, 221, 92, 0.78)",
]
const KEYWORD_VENN_FILLS = ["#F28CB2", "#73FFFF", "#FFFF80"]
const KEYWORD_VENN_OVERLAPS = {
 purple: "#C97DFF",
 orange: "#FFCC8C",
 green: "#CCFF99",
 white: "#FFFFFF",
}

const keywordVennStatTone = (metricKey: KeywordMetricKey): "pink" | "cyan" | "lime" | "yellow" | "white" => {
 if (metricKey === "revenue" || metricKey === "rpm") return "cyan"
 if (metricKey === "averageViewDuration" || metricKey === "averageViewPercentage") return "yellow"
 if (metricKey === "subscribersGained") return "lime"
 if (metricKey === "engagedViews") return "pink"
 return "white"
}

const keywordMetricBadgeLabel = (metricKey: KeywordMetricKey): string => {
 if (metricKey === "averageViewDuration") return "AVG DUR"
 if (metricKey === "averageViewPercentage") return "AVP %"
 if (metricKey === "subscribersGained") return "SUBSCRIBERS"
 if (metricKey === "engagedViews") return "ENGAGED"
 if (metricKey === "impressions") return "IMPRSNS"
 if (metricKey === "revenue") return "REV"
 return getKeywordMetricDefinition(metricKey).label
}

const keywordBadgeStyle = (index: number, active: boolean): React.CSSProperties => ({
 backgroundColor: active ? KEYWORD_VENN_COLORS[index % KEYWORD_VENN_COLORS.length] : "#fff",
 boxShadow: active ? "2px 2px 0 0 #000" : "1px 1px 0 0 rgba(0,0,0,0.18)",
})

const keywordColorIndexForSelection = (selected: string[], keyword: string, fallback = 0): number => {
 const selectedIndex = selected.indexOf(keyword)
 return selectedIndex >= 0 ? selectedIndex : fallback
}

const keywordVennBadge = (label: string, index: number) => (
 <span
  key={`${label}-${index}`}
  className="inline-flex items-center h-5 px-2 border-[2px] border-black rounded-md text-[9px] font-black uppercase tracking-[0.08em]"
  style={{ backgroundColor: KEYWORD_VENN_COLORS[index % KEYWORD_VENN_COLORS.length] }}
 >
  {label}
 </span>
)

const VennDiagramIcon: React.FC<{ width?: number; height?: number; fill?: string; className?: string }> = ({
 width = 16,
 height = 16,
 fill = "currentColor",
 className = "",
}) => (
 <svg width={width} height={height} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <circle cx="9" cy="12" r="6" fill={fill} fillOpacity="0.5" stroke={fill} strokeWidth="1.5" />
  <circle cx="15" cy="12" r="6" fill={fill} fillOpacity="0.5" stroke={fill} strokeWidth="1.5" />
 </svg>
)

const MenuIcon: React.FC<{ width?: number; height?: number; className?: string }> = ({
 width = 16,
 height = 16,
 className = "",
}) => (
 <svg width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
  <line x1="4" x2="20" y1="12" y2="12" />
  <line x1="4" x2="20" y1="6" y2="6" />
  <line x1="4" x2="20" y1="18" y2="18" />
 </svg>
)

const VennValueLabel: React.FC<{
  x: number
  y: number
  title?: string
  count: number
  metricValue: number
  metricKey: KeywordMetricKey
  small?: boolean
  intersection?: boolean
  opacity?: number
  transition?: string
  colorIndex?: number
}> = ({ x, y, title, count, metricValue, metricKey, small = false, intersection = false, opacity = 1, transition, colorIndex = 0 }) => (
 <g className="venn-label" style={{ transform: `translate(${x}px, ${y}px)`, opacity, transition }}>
  {title ? (
   <foreignObject x={-160} y={small ? -72 : -80} width={320} height={70} style={{ overflow: "visible" }}>
    <div className="flex h-full w-full items-end justify-center overflow-visible">
     <button
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      className="pointer-events-none inline-flex items-center h-7 px-3 border-[2px] border-black rounded-md text-[11px] font-black uppercase tracking-[0.06em] whitespace-nowrap"
      style={{ ...keywordBadgeStyle(colorIndex, true), scale: "2", transformOrigin: "center bottom" }}
     >
      {title.length > 18 ? `${title.slice(0, 17)}…` : title}
     </button>
    </div>
   </foreignObject>
  ) : null}
  <text
   x={0}
   y={intersection ? -4 : small ? 10 : 8}
   textAnchor="middle"
   style={{ fontWeight: 1000, fill: "#000", vectorEffect: "non-scaling-stroke" }}
  >
   <tspan style={{ fontSize: small ? 22 : 34 }}>{count}</tspan>
   {intersection ? null : (
    <tspan dx={5} style={{ fontSize: small ? 11 : 15, fontWeight: 800 }}>VIDEOS</tspan>
   )}
  </text>
  <text
   x={0}
   y={intersection ? 18 : small ? 30 : 34}
   textAnchor="middle"
   style={{ fontSize: small ? 12 : 15, fontWeight: 800, fill: "rgba(0,0,0,0.68)", vectorEffect: "non-scaling-stroke" }}
  >
   {intersection
    ? formatKeywordMetricValue(metricKey, metricValue)
    : `${getKeywordMetricDefinition(metricKey).label}: ${formatKeywordMetricValue(metricKey, metricValue)}`}
  </text>
 </g>
)


export const KeywordVennModule: React.FC<GChartProps> = ({ data }) => {
 const vennId = useId()
 const [slots, setSlots] = useState<(string | null)[]>([null, null, null])
 const [replaceIndex, setReplaceIndex] = useState(0)
 const selected = useMemo(() => slots.filter((s): s is string => s !== null), [slots])
 const [pulses, setPulses] = useState<[number, number, number]>([0, 0, 0])
 const prevSlotsRef = useRef<(string | null)[]>([null, null, null])
 useEffect(() => {
  const prev = prevSlotsRef.current
  let changed = false
  const next: [number, number, number] = [...pulses]
  for (let i = 0; i < 3; i++) {
   if (prev[i] !== null && slots[i] !== null && prev[i] !== slots[i]) {
    next[i] += 1
    changed = true
   }
  }
  if (changed) setPulses(next)
  prevSlotsRef.current = slots
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [slots])
 const [metricMode, setMetricMode] = useState<KeywordMetricKey>("views")
 const [rankedByMode, setRankedByMode] = useState<KeywordRankingMode>("total")
 const supportsTotal = keywordMetricSupportsTotal(metricMode)
 useEffect(() => {
  if (!supportsTotal && rankedByMode !== "average") setRankedByMode("average")
 }, [rankedByMode, supportsTotal])

 const ranked = useMemo(
  () =>
   buildKeywordClustersFromMasterRows(
    data as unknown as Record<string, unknown>[],
    metricMode,
    { minSupport: 2, maxKeywords: 50, rankingMode: rankedByMode },
   ),
  [data, metricMode, rankedByMode],
 )
 const summary = useMemo(
  () =>
   buildKeywordSelectionSummary(
    data as unknown as Record<string, unknown>[],
    selected,
    metricMode,
   ),
  [data, selected, metricMode],
 )
 const combinationRows = useMemo(
  () =>
   buildKeywordCombinationStats(
    data as unknown as Record<string, unknown>[],
    selected,
    metricMode,
   ),
  [data, selected, metricMode],
 )
 const topKeywords = ranked.slice(0, 15)
 const rankedKeywords = ranked.slice(0, 10)
 const leaderSignature = `${rankedByMode}:${metricMode}:${ranked.slice(0, 3).map((item) => item.word).join("|")}`
 const leaderSignatureRef = useRef("")
 useEffect(() => {
  if (ranked.length === 0 || leaderSignatureRef.current === leaderSignature) return
  leaderSignatureRef.current = leaderSignature
  setSlots([ranked[0]?.word ?? null, ranked[1]?.word ?? null, ranked[2]?.word ?? null])
  setReplaceIndex(0)
 }, [leaderSignature, ranked])
 const RANKED_BY_COLS = 1
 const rankedByRows = Math.ceil(rankedKeywords.length / RANKED_BY_COLS)
 const rankedByCellBorder = (i: number): string => {
  const col = i % RANKED_BY_COLS
  const row = Math.floor(i / RANKED_BY_COLS)
  return [
   col !== RANKED_BY_COLS - 1 && i !== rankedKeywords.length - 1 ? "border-r-[2px] border-black" : "",
   row !== rankedByRows - 1 ? "border-b-[2px] border-black" : "",
  ].filter(Boolean).join(" ")
 }
 const selectedMetric = getKeywordMetricDefinition(metricMode)
 const a = slots[0] || ""
 const b = slots[1] || ""
 const c = slots[2] || ""
 const singles = combinationRows.filter((item) => item.keywords.length === 1)
 const pairs = combinationRows.filter((item) => item.keywords.length === 2)
 const triple = combinationRows.find((item) => item.keywords.length === 3) || null
 const getPair = (k1: string, k2: string) => k1 && k2 ? pairs.find(item => item.keywords.includes(k1) && item.keywords.includes(k2)) || null : null
 const pairAB = getPair(a, b)
 const pairAC = getPair(a, c)
 const pairBC = getPair(b, c)
 const singleA = a ? singles.find((item) => item.keywords[0] === a) || null : null
 const singleB = b ? singles.find((item) => item.keywords[0] === b) || null : null
 const singleC = c ? singles.find((item) => item.keywords[0] === c) || null : null
 const rankedMax = Math.max(
  1,
  ...rankedKeywords.map((item) => getKeywordRankValue(item, metricMode, rankedByMode)),
 )
 const activeSlots = slots.map((k, i) => k !== null ? i : null).filter(i => i !== null) as number[]
 const activeCount = activeSlots.length
 const vennBox = { w: 760, h: 600 }
 const vennIdleCenter = { x: 380, y: 300 }
 const slotGeom = [
  { cx: vennIdleCenter.x, cy: vennIdleCenter.y, r: 0, opacity: 0, lx: vennIdleCenter.x, ly: vennIdleCenter.y, small: false },
  { cx: vennIdleCenter.x, cy: vennIdleCenter.y, r: 0, opacity: 0, lx: vennIdleCenter.x, ly: vennIdleCenter.y, small: false },
  { cx: vennIdleCenter.x, cy: vennIdleCenter.y, r: 0, opacity: 0, lx: vennIdleCenter.x, ly: vennIdleCenter.y, small: false },
 ]
 if (activeCount === 1) {
  slotGeom[activeSlots[0]] = { cx: 380, cy: 315, r: 245, opacity: 1, lx: 380, ly: 145, small: false }
 } else if (activeCount === 2) {
  slotGeom[activeSlots[0]] = { cx: 222, cy: 300, r: 210, opacity: 1, lx: 120, ly: 480, small: true }
  slotGeom[activeSlots[1]] = { cx: 538, cy: 300, r: 210, opacity: 1, lx: 640, ly: 480, small: true }
 } else if (activeCount === 3) {
  slotGeom[0] = { cx: 380, cy: 205, r: 178, opacity: slots[0] ? 1 : 0, lx: 380, ly: 65, small: true }
  slotGeom[1] = { cx: 255, cy: 405, r: 178, opacity: slots[1] ? 1 : 0, lx: 145, ly: 525, small: true }
  slotGeom[2] = { cx: 505, cy: 405, r: 178, opacity: slots[2] ? 1 : 0, lx: 615, ly: 525, small: true }
 }
 const g0 = slotGeom[0]
 const g1 = slotGeom[1]
 const g2 = slotGeom[2]
 const vennTransition = "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)"
 const totalBreakdownRow = useMemo(() => {
  if (selected.length === 0) return null
  const selectedSingles = selected
   .map((keyword) => singles.find((item) => item.keywords[0] === keyword) || null)
   .filter(Boolean) as typeof singles
  if (selectedSingles.length === 0) return null
  const aggregation = selectedMetric.aggregation
  const totalMetricValue =
   aggregation === "sum"
    ? selectedSingles.reduce((sum, item) => sum + item.metricValue, 0)
    : selectedSingles.reduce((sum, item) => sum + item.metricValue, 0) / selectedSingles.length
  return {
   keywords: [...selected],
   videoCount: selectedSingles.reduce((sum, item) => sum + item.videoCount, 0),
   metricValue: totalMetricValue,
  }
 }, [selected, singles, selectedMetric.aggregation])
 const breakdownRows = useMemo(() => {
  const sortedPairs = [...pairs].sort((left, right) => {
   const leftLength = left.keywords.join("").length
   const rightLength = right.keywords.join("").length
   if (rightLength !== leftLength) return rightLength - leftLength
   return left.keywords.join("|").localeCompare(right.keywords.join("|"))
  })
  const sortedSingles = [...singles].sort((left, right) => {
   const leftWord = left.keywords[0] || ""
   const rightWord = right.keywords[0] || ""
   if (rightWord.length !== leftWord.length) return rightWord.length - leftWord.length
   return leftWord.localeCompare(rightWord)
  })
  return [
   ...(totalBreakdownRow ? [{ kind: "total" as const, key: `total:${selected.join("|")}`, ...totalBreakdownRow }] : []),
   ...(triple ? [{ kind: "triple" as const, key: `triple:${triple.keywords.join("|")}`, ...triple }] : []),
   ...sortedPairs.map((row) => ({ kind: "pair" as const, key: `pair:${row.keywords.join("|")}`, ...row })),
   ...sortedSingles.map((row) => ({ kind: "single" as const, key: `single:${row.keywords.join("|")}`, ...row })),
  ]
 }, [pairs, singles, totalBreakdownRow, triple])
 const visibleBreakdownRows = selected.length > 0 ? breakdownRows : []
 const breakdownSelectionKey = selected.length > 0 ? selected.join("|") : "empty"
 const toggle = (keyword: string) => {
  const index = slots.indexOf(keyword)
  if (index !== -1) {
   const next = [...slots]
   next[index] = null
   setSlots(next)
  } else {
   const emptyIndex = slots.indexOf(null)
   if (emptyIndex !== -1) {
    const next = [...slots]
    next[emptyIndex] = keyword
    setSlots(next)
    setReplaceIndex((emptyIndex + 1) % 3)
   } else {
    const next = [...slots]
    next[replaceIndex] = keyword
    setSlots(next)
    setReplaceIndex((replaceIndex + 1) % 3)
   }
  }
 }

 const top10Videos = useMemo(() => {
  if (selected.length === 0) return []
  const allVideos = buildKeywordVideoRows(data as unknown as Record<string, unknown>[])
  const matched = allVideos.filter(v => selected.every(k => v.keywords.includes(k)))
  return matched.sort((a, b) => b.metrics[metricMode] - a.metrics[metricMode]).slice(0, 10)
 }, [data, selected, metricMode])

 const RANKED_STAT_DEFS: [KeywordMetricKey, string][] = [
  ["views", "VIEWS"],
  ["engagedViews", "ENG"],
  ["subscribersGained", "SUBSCRIBERS"],
  ["likes", "LIKES"],
  ["comments", "CMNTS"],
  ["shares", "SHARE"],
  ["revenue", "REV"],
  ["averageViewDuration", "AVD"],
  ["averageViewPercentage", "AVP"],
  ["rpm", "RPM"],
 ]

 const renderRankedItem = (item: (typeof ranked)[number], extraClassName = "") => {
  const activeIndex = selected.indexOf(item.word)
  const active = activeIndex >= 0
  const badgeColorIndex = keywordColorIndexForSelection(selected, item.word, item.rank - 1)
  const activeColor = KEYWORD_VENN_COLORS[badgeColorIndex % KEYWORD_VENN_COLORS.length]

  const cellBorder = (i: number) =>
   [
    i % 5 !== 4 ? "border-r-[2px] border-black" : "",
    Math.floor(i / 5) < 1 ? "border-b-[2px] border-black" : "",
   ].filter(Boolean).join(" ")

  const formatRankedStatValue = (key: KeywordMetricKey, value: number): string => {
   if (key === "averageViewPercentage") {
    return `${Math.round(Number.isFinite(value) ? value : 0)}%`
   }
   const base = formatKeywordMetricValue(key, value)
   if (key === "revenue" || key === "rpm") {
    return base.replace(/^\$0\./, "$.")
   }
   return base
  }

  return (
   <div
    key={item.word}
    className={`self-start p-1 flex flex-col gap-1 ${extraClassName}`}
    style={{ background: active ? `${activeColor}30` : "#fff" }}
   >
    <button
     type="button"
     onClick={() => toggle(item.word)}
     title={`${item.videoCount} videos · ${item.coveragePct.toFixed(1)}% coverage`}
     className="flex min-h-7 items-center justify-between gap-2 border-[2px] border-black rounded-md px-2 text-left"
     style={{ background: active ? activeColor : "#F6F6F6" }}
    >
     <span className="min-w-0 truncate text-[14px] font-[1000] uppercase text-black">{item.word}</span>
     <span className="shrink-0 text-[11px] font-[1000] uppercase text-black/70">{item.videoCount} {item.videoCount === 1 ? "VIDEO" : "VIDEOS"}</span>
    </button>
    <div className="grid grid-cols-5 border-[2px] border-black rounded-md overflow-hidden bg-white">
     {RANKED_STAT_DEFS.map(([key, label], i) => (
      <div key={key} className={`flex min-w-0 flex-col items-center justify-center px-1 py-0.5 ${cellBorder(i)}`}>
       <span className="text-[7px] font-black uppercase opacity-50">{label}</span>
       <span className="max-w-full truncate text-[10px] font-[1000]">
        {formatRankedStatValue(key, getKeywordRankValue(item, key, rankedByMode))}
       </span>
      </div>
     ))}
    </div>

    <div className="h-3 rounded-full border border-black bg-black/10 overflow-hidden">
     <div
      className="h-full"
      style={{
       width: `${(getKeywordRankValue(item, metricMode, rankedByMode) / rankedMax) * 100}%`,
       background: active ? activeColor : "#000",
      }}
     />
    </div>
   </div>
  )
 }

 return (
  <SubToolboxChartModule
   heroVisualId="keyword-venn"
   header={{
    title: "KEYWORD VENN",
    subtitle: "Title terms that overlap, blocked out by the reach they share.",
    icon: <CustomIcon name="analytics" size={18} />,
    headerStyle: "subtoolbox",
   }}
   theme={{
    headerBandBg: "#CCFF00",
    iconBlockBg: "#FF7497",
    shadowColor: "rgba(204,255,0,0.45)",
   }}
   layout={{ moduleMinHeight: "680px", moduleWidth: "100%" }}
   controllerRows={[
    { type: "label", value: "TITLE WORDS", bgTone: "#000000", fgTone: "#FF7497" },
    { type: "label", value: "TOP VIDEOS", bgTone: "#000000", fgTone: "#CCFF00" },
    {
     type: "toggle",
     labelPrefix: "USING",
     value: rankedByMode.toUpperCase(),
     options: supportsTotal ? ["AVERAGE", "TOTAL"] : ["AVERAGE"],
     onSelect: (value) => setRankedByMode(value.toLowerCase() as KeywordRankingMode),
     bgTone: "#CCFF00",
     fgTone: "#000000",
    },
    {
     type: "dropdown",
     value: metricMode,
     labelPrefix: "RANKED BY",
     options: KEYWORD_VENN_METRIC_OPTIONS.map((option) => ({ value: option, label: getKeywordMetricDefinition(option).label })),
     onSelect: (value) => setMetricMode(value as KeywordMetricKey),
     bgTone: "#FFE357",
     fgTone: "#000000",
    },
   ]}
   activeContext={{
    title:
     selected.length > 0
      ? `${selected.join(" + ").toUpperCase()}`
      : "SELECT UP TO 3 KEYWORDS FROM THE MASTER VIDEO TABLE",
    stats: summary
     ? [
        { label: "Videos", value: String(summary.videoCount), tone: "white" },
        {
         label: keywordMetricBadgeLabel(metricMode),
         value: formatKeywordMetricValue(metricMode, summary.metricValue),
         tone: keywordVennStatTone(metricMode),
        },
       ]
     : [
        { label: "Videos", value: String(data.filter((row) => String(row.title || "").trim()).length), tone: "white" },
       ],
   }}
   footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[
      {
       badge: "Chart",
       text: "Keyword venn pulls only from titles in the loaded master video table and updates live with the selected statistic.",
       badgeTone: "cyan",
      },
      {
       badge: "Action",
       text:
        selected.length > 0 && summary
         ? `${selected.join(" + ")} maps to ${summary.videoCount} videos and ${selectedMetric.label.toLowerCase()} ${formatKeywordMetricValue(metricMode, summary.metricValue)}.`
         : "Select up to 3 recurring title keywords to compare individual and overlap performance.",
       badgeTone: "lime",
      },
     ]}
    />
   }
  >
   <HeroIntroBoundary visualId="keyword-venn" replayKey={breakdownSelectionKey}>
   <div className="w-full bg-white p-2 flex flex-col">
    {topKeywords.length === 0 ? (
     <EmptyState missing={["keywords", "title_rows"]} rows={data.length} />
    ) : (
     <div className="flex flex-col gap-1 flex-1">
     <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-1 items-stretch flex-1 min-h-0">
      <div className="flex min-w-0 flex-col gap-1 min-h-0">

      {/* 1. VENN CIRCLE + TOP KEYWORDS FOOTER */}
      <div className="border-[3px] border-black rounded-xl bg-[#FAFAFA] overflow-hidden flex flex-col flex-1 min-h-[260px]">
       <div className="flex items-center justify-center flex-1 min-h-[240px]">
       <svg
        viewBox={`0 0 ${vennBox.w} ${vennBox.h}`}
        width="100%"
        preserveAspectRatio="xMidYMid meet"
        className="block h-auto w-full max-w-none"
        style={{ aspectRatio: "12 / 10", minHeight: "220px", maxHeight: "min(52vh, 490px)" }}
       >
        <style>{`
         @keyframes kvPulseRing {
          0% { opacity: 0.85; transform: scale(0.88); }
          100% { opacity: 0; transform: scale(1.2); }
         }
        `}</style>
        <defs>
         <clipPath id={`${vennId}-clip-0`}>
          <circle cx={g0.cx} cy={g0.cy} r={g0.r} style={{ transition: vennTransition }} />
         </clipPath>
         <clipPath id={`${vennId}-clip-1`}>
          <circle cx={g1.cx} cy={g1.cy} r={g1.r} style={{ transition: vennTransition }} />
         </clipPath>
         <clipPath id={`${vennId}-clip-2`}>
          <circle cx={g2.cx} cy={g2.cy} r={g2.r} style={{ transition: vennTransition }} />
         </clipPath>
        </defs>
        {selected.length === 0 ? (
         <>
          <text x="380" y="290" textAnchor="middle" style={{ fontWeight: 1000, fontSize: 30, fill: "rgba(0,0,0,0.28)" }}>
           SELECT UP TO 3 KEYWORDS
          </text>
          <text x="380" y="326" textAnchor="middle" style={{ fontWeight: 800, fontSize: 14, fill: "rgba(0,0,0,0.34)" }}>
           Data is derived from titles in the loaded master video table.
          </text>
        </>
        ) : null}

        {/* Base Circles */}
        <circle className="vt-venn-circle" data-vt-venn-circle="0" cx={g0.cx} cy={g0.cy} r={g0.r} fill={KEYWORD_VENN_FILLS[0]} stroke={KEYWORD_VENN_STROKES[0]} strokeWidth={g0.r > 0 ? 5 : 0} opacity={g0.opacity} style={{ transition: vennTransition }} />
        <circle className="vt-venn-circle" data-vt-venn-circle="1" cx={g1.cx} cy={g1.cy} r={g1.r} fill={KEYWORD_VENN_FILLS[1]} stroke={KEYWORD_VENN_STROKES[1]} strokeWidth={g1.r > 0 ? 5 : 0} opacity={g1.opacity} style={{ transition: vennTransition }} />
        <circle className="vt-venn-circle" data-vt-venn-circle="2" cx={g2.cx} cy={g2.cy} r={g2.r} fill={KEYWORD_VENN_FILLS[2]} stroke={KEYWORD_VENN_STROKES[2]} strokeWidth={g2.r > 0 ? 5 : 0} opacity={g2.opacity} style={{ transition: vennTransition }} />

        {/* Overlaps */}
        <g clipPath={`url(#${vennId}-clip-0)`} opacity={Math.min(g0.opacity, g1.opacity)} style={{ transition: vennTransition }}>
          <circle cx={g1.cx} cy={g1.cy} r={g1.r} fill={KEYWORD_VENN_OVERLAPS.purple} style={{ transition: vennTransition }} />
        </g>
        <g clipPath={`url(#${vennId}-clip-0)`} opacity={Math.min(g0.opacity, g2.opacity)} style={{ transition: vennTransition }}>
          <circle cx={g2.cx} cy={g2.cy} r={g2.r} fill={KEYWORD_VENN_OVERLAPS.orange} style={{ transition: vennTransition }} />
        </g>
        <g clipPath={`url(#${vennId}-clip-1)`} opacity={Math.min(g1.opacity, g2.opacity)} style={{ transition: vennTransition }}>
          <circle cx={g2.cx} cy={g2.cy} r={g2.r} fill={KEYWORD_VENN_OVERLAPS.green} style={{ transition: vennTransition }} />
        </g>
        <g clipPath={`url(#${vennId}-clip-0)`} opacity={Math.min(g0.opacity, g1.opacity, g2.opacity)} style={{ transition: vennTransition }}>
          <g clipPath={`url(#${vennId}-clip-1)`}>
            <circle cx={g2.cx} cy={g2.cy} r={g2.r} fill={KEYWORD_VENN_OVERLAPS.white} style={{ transition: vennTransition }} />
          </g>
        </g>

        {/* Borders overlay so intersections don't hide the strokes */}
        <circle cx={g0.cx} cy={g0.cy} r={g0.r} fill="none" stroke={KEYWORD_VENN_STROKES[0]} strokeWidth={g0.r > 0 ? 5 : 0} opacity={g0.opacity} style={{ transition: vennTransition }} />
        <circle cx={g1.cx} cy={g1.cy} r={g1.r} fill="none" stroke={KEYWORD_VENN_STROKES[1]} strokeWidth={g1.r > 0 ? 5 : 0} opacity={g1.opacity} style={{ transition: vennTransition }} />
        <circle cx={g2.cx} cy={g2.cy} r={g2.r} fill="none" stroke={KEYWORD_VENN_STROKES[2]} strokeWidth={g2.r > 0 ? 5 : 0} opacity={g2.opacity} style={{ transition: vennTransition }} />

        {/* Swap pulse rings — flash when a slot's keyword changes while the circle stays in place */}
        <circle
         key={`pulse-0-${pulses[0]}`}
         cx={g0.cx}
         cy={g0.cy}
         r={g0.r}
         fill="none"
         stroke="#ffffff"
         strokeWidth={10}
         style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          opacity: pulses[0] > 0 ? undefined : 0,
          animation: pulses[0] > 0 ? "kvPulseRing 0.5s ease-out forwards" : undefined,
         }}
        />
        <circle
         key={`pulse-1-${pulses[1]}`}
         cx={g1.cx}
         cy={g1.cy}
         r={g1.r}
         fill="none"
         stroke="#ffffff"
         strokeWidth={10}
         style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          opacity: pulses[1] > 0 ? undefined : 0,
          animation: pulses[1] > 0 ? "kvPulseRing 0.5s ease-out forwards" : undefined,
         }}
        />
        <circle
         key={`pulse-2-${pulses[2]}`}
         cx={g2.cx}
         cy={g2.cy}
         r={g2.r}
         fill="none"
         stroke="#ffffff"
         strokeWidth={10}
         style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          opacity: pulses[2] > 0 ? undefined : 0,
          animation: pulses[2] > 0 ? "kvPulseRing 0.5s ease-out forwards" : undefined,
         }}
        />

        {/* Single labels */}
        {singleA ? <VennValueLabel x={g0.lx} y={g0.ly} title={a.toUpperCase()} count={singleA.videoCount} metricValue={singleA.metricValue} metricKey={metricMode} small={g0.small} opacity={g0.opacity} transition={vennTransition} colorIndex={0} /> : null}
        {singleB ? <VennValueLabel x={g1.lx} y={g1.ly} title={b.toUpperCase()} count={singleB.videoCount} metricValue={singleB.metricValue} metricKey={metricMode} small={g1.small} opacity={g1.opacity} transition={vennTransition} colorIndex={1} /> : null}
        {singleC ? <VennValueLabel x={g2.lx} y={g2.ly} title={c.toUpperCase()} count={singleC.videoCount} metricValue={singleC.metricValue} metricKey={metricMode} small={g2.small} opacity={g2.opacity} transition={vennTransition} colorIndex={2} /> : null}

        {/* Pair labels */}
        {pairAB ? (
         <VennValueLabel
          x={(g0.cx + g1.cx) / 2}
          y={(g0.cy + g1.cy) / 2}
          count={pairAB.videoCount}
          metricValue={pairAB.metricValue}
          metricKey={metricMode}
          small
          intersection
          opacity={Math.min(g0.opacity, g1.opacity)}
          transition={vennTransition}
         />
        ) : null}
        {pairAC ? (
         <VennValueLabel
          x={(g0.cx + g2.cx) / 2}
          y={(g0.cy + g2.cy) / 2}
          count={pairAC.videoCount}
          metricValue={pairAC.metricValue}
          metricKey={metricMode}
          small
          intersection
          opacity={Math.min(g0.opacity, g2.opacity)}
          transition={vennTransition}
         />
        ) : null}
        {pairBC ? (
         <VennValueLabel
          x={(g1.cx + g2.cx) / 2}
          y={(g1.cy + g2.cy) / 2}
          count={pairBC.videoCount}
          metricValue={pairBC.metricValue}
          metricKey={metricMode}
          small
          intersection
          opacity={Math.min(g1.opacity, g2.opacity)}
          transition={vennTransition}
         />
        ) : null}
        {triple ? (
         <VennValueLabel
          x={(g0.cx + g1.cx + g2.cx) / 3}
          y={(g0.cy + g1.cy + g2.cy) / 3}
          count={triple.videoCount}
          metricValue={triple.metricValue}
          metricKey={metricMode}
          small
          intersection
          opacity={Math.min(g0.opacity, g1.opacity, g2.opacity)}
          transition={vennTransition}
         />
        ) : null}
       </svg>
       </div>

       {/* Top Keywords footer row, attached to the canvas */}
       <div className="border-t-[3px] border-black bg-white px-3 py-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5">
         <span className="text-[10px] font-black uppercase tracking-[0.12em] mr-1 shrink-0">
          Top Keywords - Click To Select
         </span>
         {topKeywords.map((item) => {
          const activeIndex = selected.indexOf(item.word)
          const active = activeIndex >= 0
         return (
           <button
            key={item.word}
            onClick={() => toggle(item.word)}
            className="inline-flex items-center h-7 px-3 border-[2px] border-black rounded-md text-[11px] font-black uppercase tracking-[0.06em]"
            style={keywordBadgeStyle(keywordColorIndexForSelection(selected, item.word, item.rank - 1), active)}
           >
            {item.word}
           </button>
          )
         })}
         <button
          onClick={() => setSlots([null, null, null])}
          className="h-6 px-2.5 border-[2px] border-black rounded-md bg-white text-[10px] font-black uppercase tracking-[0.12em] ml-auto shrink-0"
         >
          Clear
         </button>
        </div>
       </div>
      </div>

      {/* Combination Breakdown + Top 10 Videos */}
      <div className="grid min-w-0 grid-cols-1 gap-1 md:grid-cols-2">

      {/* Combination Breakdown */}
      <div className="shrink-0">
       <div className="border-[3px] border-black rounded-xl overflow-hidden bg-white flex flex-col">
        <div className="bg-[#E9FF93] text-black px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] border-b-[3px] border-black shrink-0">
         Combination Breakdown
        </div>
        <div key={breakdownSelectionKey} className="divide-y-[1.5px] divide-black bg-white">
         {visibleBreakdownRows.length === 0 ? (
          <div className="px-3 py-2 text-[10px] font-black uppercase opacity-60">
           Select up to 3 keywords to see single and overlap performance.
          </div>
         ) : (
          visibleBreakdownRows.map((row) => {
           const badgeItems: Array<{ key: string; node: React.ReactNode }> =
            row.kind === "total"
             ? [
                { key: "total-pill", node: (
                   <span className="inline-flex items-center h-5 px-2 border-[2px] border-black rounded-md text-[9px] font-black uppercase tracking-[0.08em] bg-white">
                    Total
                   </span>
                  ) },
                ...row.keywords.map((keyword, index) => ({
                 key: `kw-${keyword}`,
                 node: keywordVennBadge(keyword.toUpperCase(), keywordColorIndexForSelection(selected, keyword, index)),
                })),
               ]
             : row.keywords.map((keyword, index) => ({
                key: `kw-${keyword}`,
                node: keywordVennBadge(keyword.toUpperCase(), keywordColorIndexForSelection(selected, keyword, index)),
               }))

           return (
           <div
            key={row.key}
            className="px-3 py-2 flex items-start justify-between gap-2"
            style={{
             background:
              row.kind === "total"
               ? "rgba(255,216,230,0.5)"
               :
              row.keywords.length === 1
               ? "rgba(255,255,255,1)"
               : row.keywords.length === 2
               ? "rgba(0,0,0,0.04)"
               : "rgba(177,74,237,0.12)",
            }}
           >
            <div className="flex flex-wrap items-center gap-1 min-w-0 flex-1">
             {badgeItems.map((b) => <React.Fragment key={b.key}>{b.node}</React.Fragment>)}
            </div>
            <div className="shrink-0 flex flex-col gap-0.5 justify-center text-right whitespace-nowrap">
             <div className="text-[10px] font-black uppercase">{row.videoCount} videos</div>
             <div className="text-[10px] font-black uppercase">
              {row.kind === "total" ? "Total" : selectedMetric.label}: {formatKeywordMetricValue(metricMode, row.metricValue)}
             </div>
            </div>
           </div>
           )
          })
         )}
        </div>
       </div>

      </div>

      {/* Top 10 Videos */}
      <div className="border-[3px] border-black rounded-xl overflow-hidden bg-white flex flex-col flex-1">
       <div className="bg-[#FFD8E6] text-black px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] border-b-[3px] border-black shrink-0 truncate">
        Top 10 Videos {selected.length > 0 ? `Matching: ${selected.join(" + ").toUpperCase()}` : ""} — Ranked By {selectedMetric.label}
       </div>
       <div className="flex flex-col divide-y-[1.5px] divide-black flex-1">
        {top10Videos.length === 0 ? (
         <div className="px-3 py-4 text-[10px] font-black uppercase opacity-60 text-center">
          {selected.length === 0 ? "Select keywords to view top videos" : "No videos found for this combination"}
         </div>
        ) : (
         top10Videos.map((video, idx) => (
          <div key={video.rowId} title={video.title} className="px-3 py-1.5 flex items-center gap-2 bg-white">
           <div className="w-5 h-5 shrink-0 rounded-full border-[2px] border-black bg-[#CCFF00] flex items-center justify-center text-[9px] font-black">
            {idx + 1}
           </div>
           <div className="flex-1 min-w-0 overflow-hidden whitespace-nowrap text-ellipsis text-[10px] font-black uppercase tracking-[0.03em] text-black leading-normal">
            {(() => {
             if (selected.length === 0) return video.title;
             const sorted = [...selected].sort((a, b) => b.length - a.length);
             const regex = new RegExp(`\\b(${sorted.map(k => k.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')).join("|")})\\b`, 'gi');
             const parts = video.title.split(regex);
             return parts.map((part, i) => {
              const lower = part.toLowerCase();
              const matchIndex = selected.indexOf(lower);
              if (matchIndex >= 0) {
               const badgeColorIndex = keywordColorIndexForSelection(selected, lower, matchIndex);
               return (
                <span
                 key={i}
                 className="inline-flex items-center mx-0.5 align-middle h-[15px] px-1.5 rounded text-[9.5px] font-black uppercase tracking-[0.03em]"
                 style={{ background: KEYWORD_VENN_COLORS[badgeColorIndex % KEYWORD_VENN_COLORS.length] }}
                >
                 {part.toUpperCase()}
                </span>
               );
              }
              return <span key={i}>{part}</span>;
             });
            })()}
           </div>
           <div className="shrink-0 text-right whitespace-nowrap leading-tight">
            <p className="text-[12px] font-[1000]">{formatKeywordMetricValue(metricMode, video.metrics[metricMode])}</p>
            <p className="text-[8px] font-black uppercase opacity-60">{selectedMetric.label}</p>
           </div>
          </div>
         ))
        )}
       </div>
      </div>

      </div>
      </div>

     {/* RANKED BY — full-height right rail */}
     <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border-[3px] border-black bg-white">
      <div className="flex items-center justify-between border-b-[3px] border-black bg-[#FFD8E6] px-4 py-2 text-[10px] font-black uppercase tracking-[0.12em] text-black">
       <span>Ranked By {rankedByMode} {selectedMetric.label}</span>
       <span>{rankedKeywords.length} leaders</span>
      </div>
      <div className="grid grid-cols-2 gap-1 overflow-y-auto">
       {rankedKeywords.map((item, i) => renderRankedItem(item, rankedByCellBorder(i)))}
      </div>
     </div>

     </div>

     </div>
    )}
   </div>
  </HeroIntroBoundary>
  </SubToolboxChartModule>
 )
}

export const UploadTimeHeatmapModule: React.FC<GChartProps & { renderBare?: boolean }> = ({ data, renderBare = false }) => {
 const ds = useMemo(() => buildExpansionDatasets(data), [data])
 const max = Math.max(1, ...ds.heatmapBins.map((bin) => bin.value))
 const body = (
  <div className="min-h-[400px] w-full bg-white p-4 overflow-hidden flex flex-col">
   {ds.heatmapBins.length === 0 ? (
    <EmptyState missing={ds.diagnostics.missing} rows={ds.diagnostics.rows} />
   ) : (
    <div className="grid grid-cols-24 gap-1 border-[3px] border-black rounded-xl p-2 bg-[#f7f7f7] h-[340px] overflow-auto">
     {Array.from({ length: 7 * 24 }).map((_, index) => {
      const dow = Math.floor(index / 24)
      const hour = index % 24
      const cell = ds.heatmapBins.find((bin) => bin.dow === dow && bin.hour === hour)
      const value = cell?.value || 0
      const alpha = value / max
      return (
       <div key={index} className="h-4 border border-black/20 rounded-[2px]"
        title={`D${dow} ${hour}:00 — ${formatCompact(value)}`}
        style={{ background: `rgba(0,229,255,${Math.max(0.08, alpha)})` }} />
      )
     })}
    </div>
   )}
  </div>
 )
 if (renderBare) return body
 return (
  <SubToolboxChartModule
   header={{ title: "UPLOAD TIME HEATMAP", subtitle: "Which weekday and hour combinations carry the most uploads and views.", icon: <CustomIcon name="calendar" size={18} /> }}
   theme={{ headerBandBg: "#FFEA00", iconBlockBg: "#24D3FF", shadowColor: "rgba(255,234,0,0.45)" }}>
   {body}
  </SubToolboxChartModule>
 )
}

export const ConversionFunnelModule: React.FC<GChartProps> = ({ data }) => {
 const ds = useMemo(() => buildExpansionDatasets(data), [data])

 return (
  <SubToolboxChartModule
   header={{ title: "CONVERSION FUNNEL", subtitle: "Impressions narrowing through views, engagement and watch hours to subscribers.", icon: <CustomIcon name="target" size={18} /> }}
   theme={{ headerBandBg: "#CCFF00", iconBlockBg: "#FF82B0", shadowColor: "rgba(204,255,0,0.45)" }}>
   <div className="min-h-[400px] w-full bg-white p-4 overflow-hidden flex flex-col">
    {ds.funnelStages.every((stage) => stage.value <= 0) ? (
     <EmptyState missing={ds.diagnostics.missing} rows={ds.diagnostics.rows} />
    ) : (
     <div className="h-[340px] border-[3px] border-black rounded-xl bg-[#f5f5f0] p-2 overflow-hidden">
      <StableChartFrame minHeightClassName="min-h-[300px]">
        <BarChart data={ds.funnelStages} layout="vertical" margin={{ left: 4, right: 4 }}>
         <CartesianGrid strokeDasharray="3 3" />
         <XAxis type="number" tick={{ fontWeight: 900, fontSize: 10 }} />
         <YAxis type="category" dataKey="name" tick={{ fontWeight: 900, fontSize: 10 }} width={92} />
         <Tooltip content={<ChartTip />} />
         <Bar dataKey="value">
          {ds.funnelStages.map((stage, index) => <Cell key={stage.name} fill={COLORS[index % COLORS.length]} />)}
         </Bar>
        </BarChart>
      </StableChartFrame>
     </div>
    )}
   </div>
  </SubToolboxChartModule>
 )
}

export const PerformanceGaugesModule: React.FC<GChartProps & { renderBare?: boolean }> = ({ data, renderBare = false }) => {
 const ds = useMemo(() => buildExpansionDatasets(data), [data])
 const body = (
  <div className="min-h-[400px] w-full bg-white p-4 overflow-hidden flex flex-col">
   {ds.gauges.length === 0 ? (
    <EmptyState missing={ds.diagnostics.missing} rows={ds.diagnostics.rows} />
   ) : (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
     {ds.gauges.map((gauge) => {
      const percentage = Math.max(0, Math.min(100, (gauge.value / Math.max(gauge.target, 1)) * 100))
      return (
       <div key={gauge.label} className="border-[3px] border-black rounded-xl p-3 bg-white">
        <p className="text-[11px] font-black uppercase">{gauge.label}</p>
        <div className="h-3 border-[2px] border-black rounded-full mt-3 overflow-hidden">
         <div className="h-full" style={{ width: `${percentage}%`, backgroundColor: gauge.tone }} />
        </div>
        <p className="text-xl font-[1000] mt-2">{gauge.value.toFixed(2)}</p>
       </div>
      )
     })}
    </div>
   )}
  </div>
 )
 if (renderBare) return body
 return (
  <SubToolboxChartModule
   header={{ title: "PERFORMANCE GAUGES", subtitle: "Core channel rates read against their targets as dials.", icon: <CustomIcon name="analytics" size={18} /> }}
   theme={{ headerBandBg: "#F5E44D", iconBlockBg: "#F06D98", shadowColor: "rgba(245,228,77,0.45)" }}>
   {body}
  </SubToolboxChartModule>
 )
}

export const LissajousWebModule: React.FC<GChartProps> = ({ data }) => {
 const ds = useMemo(() => buildExpansionDatasets(data), [data])

 return (
  <SubToolboxChartModule
   header={{ title: "LISSAJOUS WEB", subtitle: "Click-through rate against average percentage viewed, traced as one signature.", icon: <CustomIcon name="analytics" size={18} /> }}
   theme={{ headerBandBg: "#B14AED", iconBlockBg: "#24D3FF", shadowColor: "rgba(180,74,237,0.45)" }}>
   <div className="min-h-[400px] w-full bg-white p-4 overflow-hidden flex flex-col">
    {ds.lissajous.length === 0 ? (
     <EmptyState missing={ds.diagnostics.missing} rows={ds.diagnostics.rows} />
    ) : (
     <div className="h-[340px] border-[3px] border-black rounded-xl bg-[#060A24] p-2 overflow-hidden">
      <StableChartFrame minHeightClassName="min-h-[300px]">
        <ScatterChart margin={viewTubeCartesianMargin("scatter", 20)}>
         <CartesianGrid stroke="rgba(255,255,255,0.12)" />
         <XAxis type="number" dataKey="x" tick={{ fontWeight: 900, fontSize: 10, fill: "#9ca3af" }} />
         <YAxis type="number" dataKey="y" tick={{ fontWeight: 900, fontSize: 10, fill: "#B8B8B8"}} 
       axisLine={viewTubeAxisLine}
      
       tickLine={false}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
         <Tooltip content={<ChartTip />} />
         <Scatter data={ds.lissajous} fill="#00E5FF" fillOpacity={0.85} />
        </ScatterChart>
      </StableChartFrame>
     </div>
    )}
   </div>
  </SubToolboxChartModule>
 )
}

export const OrbitalModule: React.FC<GChartProps & { renderBare?: boolean }> = ({ data, renderBare = false }) => {
 const ds = useMemo(() => buildExpansionDatasets(data), [data])
 const body = (
  <div className="min-h-[400px] w-full bg-white p-4 overflow-hidden flex flex-col">
   {ds.orbital.length === 0 ? (
    <EmptyState missing={ds.diagnostics.missing} rows={ds.diagnostics.rows} />
   ) : (
    <div className="h-[390px] border-[3px] border-black rounded-xl bg-[#020617] relative overflow-hidden">
     {[80, 110, 140].map((radius) => (
      <div key={radius} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
       style={{ width: `${radius * 2}px`, height: `${radius * 2}px` }} />
     ))}
     <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FFE857] shadow-[0_0_24px_8px_rgba(255,232,87,0.6)]" />
     {ds.orbital.map((planet, index) => (
      <div key={`${planet.name}-${index}`}
       className="absolute text-[9px] font-black uppercase px-2 py-1 rounded-full border-[2px] border-white text-white"
       style={{ left: `calc(50% + ${planet.x}px)`, top: `calc(50% + ${planet.y}px)`, background: "rgba(2,6,23,0.8)", boxShadow: `0 0 0 2px ${planet.tone}` }}
       title={`${planet.name}: ${formatCompact(planet.value)}`}>{planet.name}</div>
     ))}
    </div>
   )}
  </div>
 )
 if (renderBare) return body
 return (
  <SubToolboxChartModule
   header={{ title: "ORBITAL", subtitle: "Content categories as orbits — distance is value score, size is reach.", icon: <CustomIcon name="target" size={18} /> }}
   theme={{ headerBandBg: "#FF9900", iconBlockBg: "#B14AED", shadowColor: "rgba(180,74,237,0.45)" }}>
   {body}
  </SubToolboxChartModule>
 )
}

/* ═══════════════════════════════════════════════
   CUSTOM SCATTER MODULE — 4-dropdown generic bubble plot
   ═══════════════════════════════════════════════ */
const CUSTOM_SCATTER_METRICS = [
 { key: "views", label: "VIEWS" },
 { key: "watchHours", label: "WATCH HRS" },
 { key: "revenue", label: "REVENUE" },
 { key: "rpm", label: "RPM" },
 { key: "likes", label: "LIKES" },
 { key: "comments", label: "COMMENTS" },
 { key: "subscribersGained", label: "SUBS GAINED" },
 { key: "shares", label: "SHARES" },
] as const
type CustomScatterMetricKey = typeof CUSTOM_SCATTER_METRICS[number]["key"]
const CUSTOM_SCATTER_PALETTE = ["#CCFF00", "#FFCC00", "#FF8C00"] as const
const CUSTOM_SCATTER_COUNTS = [10, 25, 50, 75, 100, 200] as const
type CustomScatterFormat = "all" | "shorts" | "longform"

const scatterMv = (r: CanonicalVideoRow, key: string): number => {
 if (key === "revenue") {
  const rev = resolveMetricNumber(r, "revenue")
  return rev.value ?? 0
 }
 return mv(r, key)
}

export const CustomScatterModule: React.FC<GChartProps> = ({ data }) => {
 const [xMetric, setXMetric] = useState<CustomScatterMetricKey>("views")
 const [yMetric, setYMetric] = useState<CustomScatterMetricKey>("watchHours")
 const [sizeMetric, setSizeMetric] = useState<CustomScatterMetricKey>("likes")
 const [colorMetric, setColorMetric] = useState<CustomScatterMetricKey>("revenue")
 const [count, setCount] = useState<number>(50)
 const [format, setFormat] = useState<CustomScatterFormat>("all")
 const [hovered, setHovered] = useState<string | null>(null)
 const [countMenuOpen, setCountMenuOpen] = useState(false)
 const [formatMenuOpen, setFormatMenuOpen] = useState(false)

 const cycleCount = (dir: 1 | -1) => {
  const idx = CUSTOM_SCATTER_COUNTS.indexOf(count as any)
  const next = (idx + dir + CUSTOM_SCATTER_COUNTS.length) % CUSTOM_SCATTER_COUNTS.length
  setCount(CUSTOM_SCATTER_COUNTS[next])
 }
 const cycleFormat = (dir: 1 | -1) => {
  const opts: CustomScatterFormat[] = ["all", "shorts", "longform"]
  const idx = opts.indexOf(format)
  setFormat(opts[(idx + dir + opts.length) % opts.length])
 }

 const isShort = (r: CanonicalVideoRow) =>
  String(r.format || "").toLowerCase().includes("short") || (r.durationSeconds > 0 && r.durationSeconds <= 180)

 const cd = useMemo(() => {
  const filtered = format === "shorts" ? data.filter(isShort)
   : format === "longform" ? data.filter((r) => !isShort(r))
   : data
  const mapped = filtered.map((r) => ({
   title: String(r.title || ""),
   x: scatterMv(r, xMetric),
   y: scatterMv(r, yMetric),
   size: scatterMv(r, sizeMetric),
   colorVal: scatterMv(r, colorMetric),
   key: `${r.title}-${r.uploadDate}`,
  })).filter((d) => d.x >= 0 && d.y >= 0)
  const sorted = [...mapped].sort((a, b) => b.colorVal - a.colorVal).slice(0, count)
  const colorPercentiles = buildTieAwarePercentiles(sorted.map((d) => d.colorVal))
  const radii = buildLinearAreaBubbleRadii(sorted.map((d) => d.size), { minRadius: 4, maxRadius: 36 })
  const expPos = (t: number | null) => {
   if (t === null) return null
   const TH = 0.07
   if (t <= TH) return (t / TH) * TH
   if (t >= 1 - TH) return 1 - TH + ((t - (1 - TH)) / TH) * TH
   return TH + Math.pow((t - TH) / (1 - 2 * TH), 1.6) * (1 - 2 * TH)
  }
  const points = sorted.map((d, i) => ({
   ...d,
   radius: radii[i],
   color: colorPercentiles[i] === null
    ? "#888"
    : interpolateThreeStopColor(expPos(colorPercentiles[i])!, CUSTOM_SCATTER_PALETTE),
  }))
  const xScale = buildAdaptiveZeroScale(points.map((p) => p.x), { fallbackMax: 100 })
  const yScale = buildAdaptiveZeroScale(points.map((p) => p.y), { fallbackMax: 100 })
  return { points: [...points].sort((a, b) => b.radius - a.radius), xScale, yScale }
 }, [data, xMetric, yMetric, sizeMetric, colorMetric, count, format])

 const metricLabel = (k: CustomScatterMetricKey) => CUSTOM_SCATTER_METRICS.find((m) => m.key === k)?.label ?? k

 const bubbleShape = (props: any) => {
  const { cx, cy, payload } = props
  return (
   <ViewTubeScatterBubble
    cx={cx}
    cy={cy}
    radius={payload.radius}
    fill={payload.color}
    isHovered={hovered === payload.key}
    onEnter={() => setHovered(payload.key)}
    onLeave={() => setHovered(null)}
   />
  )
 }

 const hoveredPoint = cd.points.find((p) => p.key === hovered) || cd.points[0] || null

 return (
  <SubToolboxChartModule
   header={{ title: "CUSTOM SCATTER", subtitle: "A bubble plot you choose all four axes for: X, Y, size and colour.", icon: <CustomIcon name="analytics" size={18} /> }}
   theme={{ headerBandBg: "#CCFF00", iconBlockBg: "#FF9900", shadowColor: "rgba(204,255,0,0.45)" }}
   layout={{ moduleMinHeight: "480px", moduleWidth: "100%" }}
   controlBox={{
    count: cd.points.length,
    countUnit: "VIDEOS",
    onCountPrev: () => cycleCount(-1),
    onCountNext: () => cycleCount(1),
    dropdown: {
     value: format,
     isOpen: countMenuOpen,
     onToggle: () => setCountMenuOpen((p) => !p),
     onSelect: (v) => { setFormat(v as CustomScatterFormat); setCountMenuOpen(false) },
     options: [
      { value: "all", label: "ALL FORMATS" },
      { value: "shorts", label: "SHORTS ONLY" },
      { value: "longform", label: "LONG-FORM ONLY" },
     ],
    },
   }}
   controllerRows={[
    {
     type: "dropdown" as const,
     value: xMetric,
     labelPrefix: "PLOT",
     options: CUSTOM_SCATTER_METRICS.map((m) => ({ label: m.label, value: m.key })),
     onSelect: (v: string) => setXMetric(v as CustomScatterMetricKey),
     bgTone: "#CCFF00",
     fgTone: "#000000",
    },
    {
     type: "dropdown" as const,
     value: yMetric,
     labelPrefix: "VERSUS",
     options: CUSTOM_SCATTER_METRICS.map((m) => ({ label: m.label, value: m.key })),
     onSelect: (v: string) => setYMetric(v as CustomScatterMetricKey),
     bgTone: "#00E5FF",
     fgTone: "#000000",
    },
    {
     type: "dropdown" as const,
     value: sizeMetric,
     labelPrefix: "SIZE",
     options: CUSTOM_SCATTER_METRICS.map((m) => ({ label: m.label, value: m.key })),
     onSelect: (v: string) => setSizeMetric(v as CustomScatterMetricKey),
     bgTone: "#FF9900",
     fgTone: "#000000",
    },
    {
     type: "dropdown" as const,
     value: colorMetric,
     labelPrefix: "COLOR",
     options: CUSTOM_SCATTER_METRICS.map((m) => ({ label: m.label, value: m.key })),
     onSelect: (v: string) => setColorMetric(v as CustomScatterMetricKey),
     bgTone: "#FF82B0",
     fgTone: "#000000",
    },
   ]}
   activeContext={{
    title: hoveredPoint?.title?.toUpperCase() || "HOVER A BUBBLE",
    stats: [
     { label: metricLabel(xMetric), value: hoveredPoint ? formatCompact(hoveredPoint.x) : "—", tone: "lime" },
     { label: metricLabel(yMetric), value: hoveredPoint ? formatCompact(hoveredPoint.y) : "—", tone: "cyan" },
     { label: metricLabel(sizeMetric), value: hoveredPoint ? formatCompact(hoveredPoint.size) : "—", tone: "yellow" },
     { label: metricLabel(colorMetric), value: hoveredPoint ? formatCompact(hoveredPoint.colorVal) : "—", tone: "pink" },
    ],
   }}
   footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[{
      badge: "Scatter",
      text: `X=${metricLabel(xMetric)} · Y=${metricLabel(yMetric)} · Bubble=${metricLabel(sizeMetric)} · Color=${metricLabel(colorMetric)} · Gradient: Lime → Yellow → Orange`,
      badgeTone: "lime",
     }]}
    />
   }
  >
   <div className="h-[420px] w-full bg-white relative overflow-hidden">
    <StableChartFrame minHeightClassName="min-h-[420px]">
     <ScatterChart margin={viewTubeCartesianMargin("scatter", 20)}>
      <CartesianGrid stroke="rgba(0,0,0,0.06)" />
      <XAxis
       type="number"
       dataKey="x"
       domain={cd.xScale.domain}
       ticks={cd.xScale.ticks}
       tickFormatter={formatCompact}
       axisLine={viewTubeAxisLine}
       tickLine={false}
       tick={{ fontWeight: 1000, fontSize: 10, fill: "#000" }}
       label={{ value: metricLabel(xMetric), position: "insideBottom", offset: -10, style: { fontWeight: 1000, fontSize: 12, fill: "#000" } }}
      />
      <YAxis
       type="number"
       dataKey="y"
       domain={cd.yScale.domain}
       ticks={cd.yScale.ticks}
       tickFormatter={formatCompact}
       axisLine={viewTubeAxisLine}
       tickLine={false}
       tick={{ fontWeight: 1000, fontSize: 10, fill: "#B8B8B8"}}
       label={{ value: metricLabel(yMetric), angle: -90, position: "insideLeft", offset: 12, style: { fontWeight: 1000, fontSize: 12, fill: "#000", textAnchor: "middle" } }}
      
       mirror={true}
      
       tickMargin={6}
      
       width={1}
      />
      <Scatter data={cd.points} shape={bubbleShape} />
     </ScatterChart>
    </StableChartFrame>
    <div className="absolute bottom-2 right-4 flex items-center gap-2 pointer-events-none">
     <span className="text-[11px] font-black uppercase text-black">{metricLabel(colorMetric)}</span>
     <div className="w-[120px] h-5 border-[2px] border-black rounded-[2px] bg-gradient-to-r from-[#CCFF00] via-[#FFCC00] to-[#FF8C00]" />
    </div>
   </div>
  </SubToolboxChartModule>
 )
}

/* ═══════════════════════════════════════════════
   SIGNAL MATRIX MODULE — keyword × metric heatmap
   ═══════════════════════════════════════════════ */
const SIGNAL_MATRIX_METRICS = [
 { key: "views", label: "VIEWS", fmt: formatCompact },
 { key: "revenue", label: "REV", fmt: (v: number) => `$${formatCompact(v)}` },
 { key: "rpm", label: "RPM", fmt: (v: number) => `$${v.toFixed(2)}` },
 { key: "likes", label: "LIKES", fmt: formatCompact },
 { key: "comments", label: "CMNT", fmt: formatCompact },
 { key: "avp", label: "AVP%", fmt: (v: number) => `${v.toFixed(1)}%` },
] as const
type SignalMatrixMetricKey = typeof SIGNAL_MATRIX_METRICS[number]["key"]

const signalMatrixHeatColor = (t: number): string =>
 interpolateThreeStopColor(t, ["#050814", "#3FEE56", "#C0F240"] as const)

export const SignalMatrixModule: React.FC<GChartProps> = ({ data }) => {
 const [sortBy, setSortBy] = useState<SignalMatrixMetricKey>("views")
 const [topN, setTopN] = useState(15)
 const [hovered, setHovered] = useState<{ keyword: string; metric: SignalMatrixMetricKey } | null>(null)

 const matrix = useMemo(() => {
  const wordMap = new Map<string, CanonicalVideoRow[]>()
  data.forEach((row) => {
   const words = String(row.title || "")
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length >= 4)
   const seen = new Set<string>()
   words.forEach((word) => {
    if (seen.has(word)) return
    seen.add(word)
    if (!wordMap.has(word)) wordMap.set(word, [])
    wordMap.get(word)!.push(row)
   })
  })
  const rows = Array.from(wordMap.entries())
   .filter(([, videos]) => videos.length >= 2)
   .map(([keyword, videos]) => {
    const avg = (key: string) => {
     const vals = videos.map((v) => mv(v, key)).filter((n) => n > 0)
     return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
    }
    return {
     keyword, count: videos.length,
     views: avg("views"), revenue: avg("revenue"), rpm: avg("rpm"),
     likes: avg("likes"), comments: avg("comments"), avp: avg("avp"),
    }
   })
   .sort((a, b) => b[sortBy] - a[sortBy])
   .slice(0, topN)
  const colMax: Record<string, number> = {}
  SIGNAL_MATRIX_METRICS.forEach(({ key }) => {
   colMax[key] = Math.max(...rows.map((r) => (r as any)[key]), 1)
  })
  return { rows, colMax }
 }, [data, sortBy, topN])

  return (
   <SubToolboxChartModule
    header={{ title: "SIGNAL MATRIX", subtitle: "Keywords against metrics as a heat grid; click a column to re-sort.", icon: <CustomIcon name="analytics" size={18} /> }}
    theme={{ headerBandBg: "#C0F240", iconBlockBg: "#3FEE56", shadowColor: "rgba(192,242,64,0.5)" }}
    layout={{ moduleWidth: "100%" }}
    controllerRows={[
     {
      type: "dropdown",
      labelPrefix: "SHOW",
      value: topN.toString(),
      options: [10, 15, 20, 25, 30].map((n) => ({ label: `${n} KEYWORDS`, value: n.toString() })),
      onSelect: (val) => setTopN(parseInt(val, 10)),
      bgTone: "#C0F240",
      fgTone: "#000000",
     },
    ]}
   activeContext={{
    bgTone: "#080816",
    title: hovered ? `${hovered.keyword.toUpperCase()} · ${hovered.metric.toUpperCase()}` : `SIGNAL MATRIX · ${topN} KEYWORDS`,
    stats: hovered
     ? (() => {
        const row = matrix.rows.find((r) => r.keyword === hovered.keyword)
        if (!row) return []
        return SIGNAL_MATRIX_METRICS.map((m) => ({
         label: m.label,
         value: m.fmt((row as any)[m.key]),
         tone: m.key === sortBy ? "lime" as const : "white" as const,
        }))
       })()
     : [{ label: "SORT BY", value: sortBy.toUpperCase(), tone: "lime" as const }],
   }}
   footer={
    <InsightMarquee
     mode="insight-lock"
     segments={[{ badge: "Signal", text: "Each cell = avg metric for all videos containing that title keyword. Brightest = highest. Click column to sort.", badgeTone: "cyan" }]}
    />
   }
  >
   <div className="flex h-full min-h-0 w-full overflow-auto bg-[#0a0a1a]">
    {matrix.rows.length === 0 ? (
     <div className="flex items-center justify-center h-40 text-white/40 text-sm font-black uppercase">No keyword data — load master table</div>
    ) : (
     <table className="w-full border-collapse text-[11px] font-black uppercase">
      <thead>
       <tr className="border-b-[3px] border-white/20">
        <th className="sticky left-0 bg-[#060e1e] px-3 py-2 text-left text-[9px] text-white/50 tracking-[0.12em] w-[140px]">KEYWORD</th>
        <th className="px-2 py-2 text-center text-[9px] text-white/50">VIDS</th>
        {SIGNAL_MATRIX_METRICS.map((m) => (
         <th key={m.key} className="px-2 py-2 text-center tracking-[0.1em] cursor-pointer select-none hover:text-[#CCFF00] transition-colors"
          style={{ color: sortBy === m.key ? "#CCFF00" : "rgba(255,255,255,0.6)" }}
          onClick={() => setSortBy(m.key)}>
          {m.label}{sortBy === m.key && <span className="ml-1">▼</span>}
         </th>
        ))}
       </tr>
      </thead>
      <tbody>
       {matrix.rows.map((row, ri) => (
        <tr key={row.keyword} className="border-b border-white/10" style={{ background: ri % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent" }}>
         <td className="sticky left-0 px-3 py-1.5 font-black text-white text-[10px] tracking-[0.06em]" style={{ background: ri % 2 === 0 ? "#070f1f" : "#060e1e" }}>
          {row.keyword}
         </td>
         <td className="px-2 py-1.5 text-center text-white/50">{row.count}</td>
         {SIGNAL_MATRIX_METRICS.map((m) => {
          const val = (row as any)[m.key] as number
          const t = val / (matrix.colMax[m.key] || 1)
          const isHov = hovered?.keyword === row.keyword && hovered?.metric === m.key
          return (
           <td key={m.key}
            className="px-2 py-1.5 text-center cursor-pointer transition-all"
            style={{
             background: signalMatrixHeatColor(Math.pow(t, 0.55)),
             color: t > 0.45 ? "#000" : "#fff",
             fontWeight: 1000, fontSize: 10,
             outline: isHov ? "2px solid #CCFF00" : undefined,
             outlineOffset: "-2px",
            }}
            onMouseEnter={() => setHovered({ keyword: row.keyword, metric: m.key })}
            onMouseLeave={() => setHovered(null)}
           >
            {val > 0 ? m.fmt(val) : "—"}
           </td>
          )
         })}
        </tr>
       ))}
      </tbody>
     </table>
    )}
   </div>
  </SubToolboxChartModule>
 )
}

/* ═══════════════════════════════════════════════
   DATA VISUALS 2 — PORTED ADVANCED VISUAL MODULES
   ═══════════════════════════════════════════════ */
export { TrajectoryForecasterModule as TrajectoryForecaster } from "./DataVisuals/modules2/TrajectoryForecaster"
export { MultiMetricTimelineModule as MultiMetricTimeline } from "./DataVisuals/modules2/MultiMetricTimeline"
export { WeeklySparklinesModule as WeeklySparklines } from "./DataVisuals/modules2/WeeklySparklines"
export { RevenueMosaicModule as RevenueMosaic } from "./DataVisuals/modules2/RevenueMosaic"
export { SearchTermGravityModule as SearchTermGravity } from "./DataVisuals/modules2/SearchTermGravity"
export { ChannelBigBangTimelineModule as ChannelBigBangTimeline } from "./DataVisuals/modules2/ChannelBigBangTimeline"
export { VideoPerformanceFingerprintModule as VideoPerformanceFingerprint } from "./DataVisuals/modules2/VideoPerformanceFingerprint"
