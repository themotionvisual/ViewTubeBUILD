import type { BrainProfileCoverageItem } from "./profileCoverage"

export interface ProfileCompletenessSummary {
 percent: number
 completeCount: number
 total: number
 missing: BrainProfileCoverageItem[]
 /** The most useful next step: first missing item that offers an action. */
 next: BrainProfileCoverageItem | null
}

/** Summarizes coverage items from buildBrainProfileCoverageItems. Pure; no storage. */
export const summarizeProfileCompleteness = (
 items: BrainProfileCoverageItem[],
): ProfileCompletenessSummary => {
 const missing = items.filter((item) => !item.complete)
 const completeCount = items.length - missing.length
 const next = missing.find((item) => item.actionPrompt || item.actionRoute) ?? missing[0] ?? null
 return {
  percent: items.length ? Math.round((completeCount / items.length) * 100) : 0,
  completeCount,
  total: items.length,
  missing,
  next,
 }
}
