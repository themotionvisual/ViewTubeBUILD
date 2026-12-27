/**
 * Studio Hub workflow composition over existing owners.
 *
 * Connects Opportunity Radar → Content Architect → Story Engine and
 * Audience Pulse → Brain follow-up using existing routes, Super Tool IDs,
 * and tool-chain receivers. This module does not register routes or merge
 * superToolRegistry with viewTubeToolChains.
 */

import type { AudiencePulseSignal } from "../../features/creator-engagement/audiencePulse"
import { getStudioHubCapability } from "./studioHubCapabilityMap"

export const OPPORTUNITY_TO_STORY_WORKFLOW = "opportunity-to-story" as const
export const CONTENT_ARCHITECT_HASH = "concept-scene-studio" as const
export const STORY_ENGINE_HASH = "script-architect" as const

export type OpportunityWorkflowKind = "performance_candidate" | "catalog_gap" | "audience_signal"

export interface OpportunityWorkflowCandidate {
  videoId: string
  title: string
  kind?: OpportunityWorkflowKind | string | null
  score?: number | null
  views?: number | null
  evidenceIds?: string[] | null
}

export interface StudioHubWorkflowStep {
  capabilityId: "opportunity-radar" | "content-architect" | "story-engine" | "audience-pulse"
  ownerRoute: string
  superToolIds: string[]
  toolChainIds: string[]
}

const EXISTING_COMPOSITION_ROUTES = [
  "/opportunity-radar",
  "/studio",
  "/script-architect",
  "/storyboard-studio",
  "/ai-brain",
  "/media-analyzer",
  "/analytics",
  "/tools/retention-autopsy-experiment-engine",
] as const

const clean = (value: unknown): string =>
  typeof value === "string" ? value.trim() : ""

export const normalizeOpportunityWorkflowKind = (
  kind: unknown,
): OpportunityWorkflowKind => {
  if (kind === "catalog_gap") return "catalog_gap"
  if (kind === "audience_signal") return "audience_signal"
  return "performance_candidate"
}

export const buildOpportunityQuery = (
  candidate: OpportunityWorkflowCandidate,
  extras: Record<string, string> = {},
): string => {
  const params = new URLSearchParams()
  params.set("workflow", OPPORTUNITY_TO_STORY_WORKFLOW)
  params.set("videoId", clean(candidate.videoId))
  params.set("title", clean(candidate.title))
  params.set("kind", normalizeOpportunityWorkflowKind(candidate.kind))
  if (typeof candidate.score === "number" && Number.isFinite(candidate.score)) {
    params.set("score", String(Math.round(candidate.score)))
  }
  if (typeof candidate.views === "number" && Number.isFinite(candidate.views)) {
    params.set("views", String(Math.round(candidate.views)))
  }
  for (const [key, value] of Object.entries(extras)) {
    if (clean(value)) params.set(key, clean(value))
  }
  return params.toString()
}

export const buildContentArchitectRoute = (
  candidate: OpportunityWorkflowCandidate,
): string =>
  `/studio?${buildOpportunityQuery(candidate)}#${CONTENT_ARCHITECT_HASH}`

export const buildStoryEngineRoute = (
  candidate: OpportunityWorkflowCandidate,
  from: "opportunity-radar" | "content-architect" = "content-architect",
): string =>
  `/script-architect?${buildOpportunityQuery(candidate, { from })}`

export const buildStudioStoryEngineRoute = (
  candidate: OpportunityWorkflowCandidate,
): string =>
  `/studio?${buildOpportunityQuery(candidate, { from: "content-architect" })}#${STORY_ENGINE_HASH}`

export const parseOpportunityWorkflowSearch = (
  search: string,
): OpportunityWorkflowCandidate | null => {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
  if (params.get("workflow") !== OPPORTUNITY_TO_STORY_WORKFLOW) return null
  const videoId = clean(params.get("videoId"))
  const title = clean(params.get("title"))
  if (!videoId && !title) return null
  const score = Number(params.get("score"))
  const views = Number(params.get("views"))
  return {
    videoId,
    title: title || videoId,
    kind: normalizeOpportunityWorkflowKind(params.get("kind")),
    score: Number.isFinite(score) ? score : null,
    views: Number.isFinite(views) ? views : null,
    evidenceIds: [],
  }
}

export const seedTextIfEmpty = (current: string, incoming: string | null | undefined): string => {
  if (clean(current)) return current
  return clean(incoming)
}

export const opportunityWorkflowLimitations = (
  kind: OpportunityWorkflowKind,
): string[] => {
  const limitations = [
    "Radar ranking is a measured performance candidate, not proof of demand or a growth trend.",
    "Content Architect owns concept selection; Story Engine owns narrative structure.",
  ]
  if (kind === "catalog_gap") {
    limitations.push("Persisted catalog_gap records stay catalog_gap; this handoff does not relabel them.")
  } else if (kind === "audience_signal") {
    limitations.push("Audience Pulse follow-up is inferred comment context, not a measured Radar performance candidate.")
  } else {
    limitations.push("Newly derived rows stay performance_candidate and are not rewritten as catalog_gap.")
  }
  return limitations
}

export const buildAudiencePulseFollowUpRoutes = (
  signal: Pick<AudiencePulseSignal, "intent" | "videoId" | "interpretation">,
  packetId?: string | null,
): {
  brain: string
  opportunityRadar: string
  contentArchitect: string
  storyEngine: string
  commentResponder: string
} => {
  const title = clean(signal.interpretation) || `Audience ${signal.intent} follow-up`
  const candidate: OpportunityWorkflowCandidate = {
    videoId: clean(signal.videoId),
    title,
    kind: "audience_signal",
  }
  const brain = clean(packetId) ? `/ai-brain?handoff=${encodeURIComponent(clean(packetId))}` : "/ai-brain"
  return {
    brain,
    opportunityRadar: "/opportunity-radar",
    contentArchitect: `${buildContentArchitectRoute(candidate).replace("#concept-scene-studio", "")}&from=audience-pulse#concept-scene-studio`,
    storyEngine: `${buildStoryEngineRoute(candidate, "content-architect")}&from=audience-pulse`,
    commentResponder: "/studio#comment-responder",
  }
}

export const listOpportunityToStoryWorkflow = (): StudioHubWorkflowStep[] => {
  const radar = getStudioHubCapability("opportunity-radar")
  const architect = getStudioHubCapability("content-architect")
  const story = getStudioHubCapability("story-engine")
  return [
    {
      capabilityId: "opportunity-radar",
      ownerRoute: "/opportunity-radar",
      superToolIds: [...(radar?.superToolIds || [])],
      toolChainIds: [...(radar?.toolChainIds || [])],
    },
    {
      capabilityId: "content-architect",
      ownerRoute: `/studio#${CONTENT_ARCHITECT_HASH}`,
      superToolIds: [...(architect?.superToolIds || [])],
      toolChainIds: [...(architect?.toolChainIds || [])],
    },
    {
      capabilityId: "story-engine",
      ownerRoute: "/script-architect",
      superToolIds: [...(story?.superToolIds || [])],
      toolChainIds: [...(story?.toolChainIds || [])],
    },
  ]
}

export const listAudiencePulseFollowUpWorkflow = (): StudioHubWorkflowStep[] => {
  const pulse = getStudioHubCapability("audience-pulse")
  return [
    {
      capabilityId: "audience-pulse",
      ownerRoute: "/studio#comment-responder",
      superToolIds: [...(pulse?.superToolIds || [])],
      toolChainIds: [...(pulse?.toolChainIds || [])],
    },
  ]
}

export const compositionRoutesAreExisting = (
  routes: readonly string[] = EXISTING_COMPOSITION_ROUTES,
): readonly string[] => routes

export const EXISTING_STUDIO_HUB_COMPOSITION_ROUTES = EXISTING_COMPOSITION_ROUTES
