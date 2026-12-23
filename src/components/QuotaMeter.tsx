import React, { useEffect, useState } from "react"
import { Gauge } from "lucide-react"
import { summarizeQuotaBudget, type QuotaBudgetSummary } from "../services/youtube/quotaPlan"
import { readQuotaUsageSnapshot } from "../services/youtube/quotaUsage"
import { QUOTA_BAND_LABELS } from "./quotaMeterLabels"

const LEVEL_TONE: Record<QuotaBudgetSummary["level"], string> = {
  ok: "bg-emerald-500",
  watch: "bg-amber-500",
  critical: "bg-red-500",
}

/**
 * Pure presentation for the quota meter so tests can render fixed budgets
 * without touching API accounting state.
 */
export const QuotaMeterPresentation: React.FC<{
  summary: QuotaBudgetSummary
  note?: string
}> = ({ summary, note }) => {
  const width = Math.min(100, Math.max(0, Math.round(summary.percentUsed)))
  return (
    <div
      data-vt-quota-meter=""
      data-level={summary.level}
      className="rounded-lg border border-black/10 bg-white/70 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide">
          <Gauge size={16} strokeWidth={3} />
          YouTube API quota
        </div>
        <span
          data-vt-quota-level=""
          className="rounded-full px-2 py-0.5 text-[10px] font-black uppercase"
        >
          {QUOTA_BAND_LABELS[summary.level]}
        </span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/10">
        <div
          data-vt-quota-bar=""
          className={`h-full rounded-full ${LEVEL_TONE[summary.level]}`}
          style={{ width: `${width}%` }}
        />
      </div>
      <div className="mt-2 text-[11px] font-semibold text-black/70" data-vt-quota-figures="">
        {summary.usedUnits.toLocaleString()} / {summary.dailyLimit.toLocaleString()} units used
        {" · "}
        {summary.remainingUnits.toLocaleString()} left
      </div>
      {note ? <div className="mt-1 text-[10px] text-black/50">{note}</div> : null}
    </div>
  )
}

/**
 * Self-updating quota meter. Counts come from client-side API accounting and
 * reset when the page reloads; the meter labels itself accordingly. YouTube's
 * Analytics API does not consume data-quota units, so this reflects Data API
 * v3 usage (syncs, metadata writes, searches, caption work).
 */
export const QuotaMeter: React.FC = () => {
  const [snapshot, setSnapshot] = useState(() => readQuotaUsageSnapshot())

  useEffect(() => {
    const refresh = () => setSnapshot(readQuotaUsageSnapshot())
    const interval = window.setInterval(refresh, 5000)
    window.addEventListener("vt_local_data_changed", refresh)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener("vt_local_data_changed", refresh)
    }
  }, [])

  return (
    <QuotaMeterPresentation
      summary={summarizeQuotaBudget(snapshot.usedUnits)}
      note="Estimate since page load (resets on refresh); YouTube Analytics reports do not use data quota."
    />
  )
}

export default QuotaMeter
