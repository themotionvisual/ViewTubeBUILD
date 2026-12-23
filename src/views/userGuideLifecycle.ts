import type { GuideLifecycle } from "../content/guide-v2"

export const guideLifecycleLabel: Record<GuideLifecycle, string> = {
  live: "Live",
  beta: "Beta",
  experimental: "Preview",
  planned: "Planned",
  legacy: "Retired",
}
