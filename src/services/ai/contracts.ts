/**
 * Provider-neutral AI contracts shared by the Brain runtime, adapters and the
 * provider module. Living here (not in the provider module) keeps the gateway
 * contract importable without loading any vendor SDK.
 */
export interface StructuredBrainModelOutput {
  headline: string
  keyInsight: string
  body: string
  mode:
    | "strategy_brief"
    | "analytics_diagnosis"
    | "seo_keyword_plan"
    | "video_idea_sprint"
    | "journal_reflection"
    | "goal_coach"
    | "publishing_checklist"
    | "revenue_levers"
    | "creator_asset_draft"
    | "audience_insight"
  modules: Array<{
    title: string
    body: string
    tone: "green" | "yellow" | "pink" | "blue" | "orange" | "white"
    kind: string
    /** Optional structured payload the model fills from the evidence pack. */
    data?: {
      metrics?: Array<{ label: string; value?: number | null; displayValue?: string; change?: number | null }>
      points?: Array<{ label: string; value: number | null }>
      rows?: Array<Record<string, string | number | null>>
      items?: Array<{ title: string; detail?: string; score?: number | null; status?: string }>
    }
  }>
  actions: string[]
  /** Claim-level citations must quote response text and reference only supplied canonical evidence IDs. */
  claimEvidence?: Array<{ claim: string; evidenceIds: string[] }>
  question?: string
  modelIdentity?: { provider: "google-genai"; requestedModel: string; servedModel: string | null }
}
