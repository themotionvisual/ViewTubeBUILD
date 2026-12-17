/** Presentation labels shared by the quota meter component and its tests. */
import type { QuotaBudgetSummary } from "../services/youtube/quotaPlan"

export const QUOTA_BAND_LABELS: Record<QuotaBudgetSummary["level"], string> = {
  ok: "OK",
  watch: "WATCH",
  critical: "CRITICAL",
}
