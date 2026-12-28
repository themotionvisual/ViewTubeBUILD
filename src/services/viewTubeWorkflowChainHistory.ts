import { listAllContentBuildEvents } from "./asset-engine/ContentBuildRepository"
import type { ContentBuildEvent } from "./asset-engine/contracts"
import { listBrainOutcomes, type BrainOutcomeRecord } from "./brain/BrainOutcomeLedger"
import {
  listViewTubeActionPackets,
  type ViewTubeActionPacket,
  type ViewTubeApprovalState,
  type ViewTubeHandoffIntent,
} from "./viewTubeToolChains"
import { listEvaluationRecords, type EvaluationRecord } from "./viewTubeEvaluationLedger"
import {
  getViewTubeWorkflowRecipe,
  listViewTubeWorkflowRecipes,
  type ViewTubeWorkflowRecipe,
} from "./viewTubeWorkflowRecipes"

export interface WorkflowChainHistoryIdentities {
  projectId: string | null
  contentBuildId: string | null
  videoId: string | null
  evidenceIds: string[]
  assetIds: string[]
}

export interface WorkflowChainHistoryHop {
  packetId: string
  workflowId: string
  operationId: string | null
  parentPacketId: string | null
  sourceToolId: string
  destinationToolIds: string[]
  payloadKind: string
  title: string
  summary: string
  identities: WorkflowChainHistoryIdentities
  intent: ViewTubeHandoffIntent
  approvalState: ViewTubeApprovalState
  createdAt: number
  contentBuildEventIds: string[]
  outcomeIds: string[]
  evaluationIds: string[]
  missing: string[]
}

export interface WorkflowChainHistoryRun {
  workflowId: string
  recipeId: string | null
  recipeTitle: string | null
  approvalBoundary: ViewTubeWorkflowRecipe["approvalBoundary"] | null
  hops: WorkflowChainHistoryHop[]
  identities: WorkflowChainHistoryIdentities
  identityContinuity: {
    project: boolean
    contentBuild: boolean
    video: boolean
    evidence: boolean
  }
  reviewOnly: boolean
  missing: string[]
  outcomeIds: string[]
  evaluationIds: string[]
}

export interface WorkflowChainHistoryProjection {
  runs: WorkflowChainHistoryRun[]
  packetCount: number
  handoffEventCount: number
  outcomeCount: number
  evaluationCount: number
}

const unique = (values: Array<string | null | undefined>): string[] =>
  [...new Set(values.filter((value): value is string => Boolean(value && value.trim())))]

const identitiesFromPacket = (packet: ViewTubeActionPacket): WorkflowChainHistoryIdentities => ({
  projectId: packet.projectId || null,
  contentBuildId: packet.contentBuildId || null,
  videoId: packet.videoId || null,
  evidenceIds: unique(packet.evidence || []),
  assetIds: unique(packet.assetIds || []),
})

const sameIdentity = (left: string | null, right: string | null) =>
  Boolean(left) && left === right

const evidenceSurvives = (origin: string[], later: string[]) =>
  origin.length > 0 && origin.every((id) => later.includes(id))

const hopMissing = (
  packet: ViewTubeActionPacket,
  events: ContentBuildEvent[],
): string[] => {
  const missing: string[] = []
  if (!packet.projectId) missing.push("projectId")
  if (!packet.contentBuildId) missing.push("contentBuildId")
  if (!packet.videoId) missing.push("videoId")
  if (!packet.evidence?.length) missing.push("evidenceIds")
  if (packet.contentBuildId && !events.length) missing.push("handoff.created")
  return missing
}

const recipeIdHint = (workflowId: string): ViewTubeWorkflowRecipe | null => {
  const stripped = workflowId.replace(/^workflow:/, "")
  return getViewTubeWorkflowRecipe(stripped) || getViewTubeWorkflowRecipe(workflowId)
}

const orderedRecipeScore = (recipe: ViewTubeWorkflowRecipe, hops: WorkflowChainHistoryHop[]): number => {
  if (!hops.length) return 0
  const recipeTools = recipe.steps.map((step) => step.toolId)
  if (hops.some((hop) => !recipeTools.includes(hop.sourceToolId))) return 0
  if (!recipe.startsWith.includes(hops[0].sourceToolId)) return 0
  let score = 2
  let cursor = 0
  for (const hop of hops) {
    const index = recipe.steps.findIndex((step, stepIndex) => stepIndex >= cursor && step.toolId === hop.sourceToolId)
    if (index >= 0) {
      score += 3
      cursor = index + 1
      continue
    }
    if (recipe.steps.some((step) => step.toolId === hop.sourceToolId)) {
      score += 1
      continue
    }
    return 0
  }
  return score
}

const matchRecipe = (workflowId: string, hops: WorkflowChainHistoryHop[]): ViewTubeWorkflowRecipe | null => {
  const hinted = recipeIdHint(workflowId)
  if (hinted) return orderedRecipeScore(hinted, hops) > 0 ? hinted : null
  const scored = listViewTubeWorkflowRecipes()
    .map((recipe) => ({ recipe, score: orderedRecipeScore(recipe, hops) }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score || right.recipe.steps.length - left.recipe.steps.length)
  if (!scored.length) return null
  if (scored[1] && scored[1].score === scored[0].score) return null
  return scored[0].recipe
}

const continuityFor = (hops: WorkflowChainHistoryHop[]) => {
  const first = hops[0]
  if (!first) {
    return { project: false, contentBuild: false, video: false, evidence: false }
  }
  return {
    project: hops.every((hop) => sameIdentity(first.identities.projectId, hop.identities.projectId)),
    contentBuild: hops.every((hop) => sameIdentity(first.identities.contentBuildId, hop.identities.contentBuildId)),
    video: hops.every((hop) => sameIdentity(first.identities.videoId, hop.identities.videoId)),
    evidence: first.identities.evidenceIds.length > 0
      && hops.every((hop) => evidenceSurvives(first.identities.evidenceIds, hop.identities.evidenceIds)),
  }
}

const reviewOnlyRun = (hops: WorkflowChainHistoryHop[]) =>
  hops.every((hop) => hop.intent !== "execute" && hop.approvalState !== "approved")

const readHandoffEvents = (): ContentBuildEvent[] => {
  try {
    return listAllContentBuildEvents().filter((event) => event.eventType === "handoff.created")
  } catch {
    return []
  }
}

const readOutcomes = (): BrainOutcomeRecord[] => {
  try {
    return listBrainOutcomes()
  } catch {
    return []
  }
}

const readEvaluations = (): EvaluationRecord[] => {
  try {
    return listEvaluationRecords()
  } catch {
    return []
  }
}

const outcomeMatchesHop = (outcome: BrainOutcomeRecord, packet: ViewTubeActionPacket) =>
  outcome.actionPacketId === packet.id

const evaluationMatchesHop = (record: EvaluationRecord, packet: ViewTubeActionPacket) =>
  record.actionPacketId === packet.id

const uniqueEvents = (events: ContentBuildEvent[]): ContentBuildEvent[] => {
  const seen = new Set<string>()
  const next: ContentBuildEvent[] = []
  for (const event of events) {
    const key = event.actionPacketId || event.id
    if (seen.has(key)) continue
    seen.add(key)
    next.push(event)
  }
  return next
}

const runMatchesLineage = (
  hops: WorkflowChainHistoryHop[],
  workflowId?: string | null,
  contentBuildId?: string | null,
) =>
  hops.some((hop) =>
    (Boolean(workflowId) && hop.workflowId === workflowId)
    || (Boolean(contentBuildId) && hop.identities.contentBuildId === contentBuildId),
  )

const groupHistoryHops = (hops: WorkflowChainHistoryHop[]): Map<string, WorkflowChainHistoryHop[]> => {
  const parent = new Map(hops.map((hop) => [hop.packetId, hop.packetId]))
  const find = (id: string): string => {
    const current = parent.get(id) || id
    if (current === id) return id
    const root = find(current)
    parent.set(id, root)
    return root
  }
  const union = (left: string, right: string) => {
    const leftRoot = find(left)
    const rightRoot = find(right)
    if (leftRoot !== rightRoot) parent.set(leftRoot, rightRoot)
  }
  const byWorkflow = new Map<string, string>()
  for (const hop of hops) {
    const existing = byWorkflow.get(hop.workflowId)
    if (existing) union(hop.packetId, existing)
    else byWorkflow.set(hop.workflowId, hop.packetId)
    if (hop.parentPacketId && parent.has(hop.parentPacketId)) union(hop.packetId, hop.parentPacketId)
  }
  const grouped = new Map<string, WorkflowChainHistoryHop[]>()
  for (const hop of hops) {
    const key = find(hop.packetId)
    const current = grouped.get(key) || []
    current.push(hop)
    grouped.set(key, current)
  }
  return grouped
}

export const projectWorkflowChainHistory = (): WorkflowChainHistoryProjection => {
  const packets = listViewTubeActionPackets().slice().sort((left, right) => left.createdAt - right.createdAt)
  const handoffEvents = readHandoffEvents()
  const outcomes = readOutcomes()
  const evaluations = readEvaluations()

  const hops: WorkflowChainHistoryHop[] = packets.map((packet) => {
    const events = uniqueEvents(handoffEvents.filter((event) => event.actionPacketId === packet.id))
    const hopOutcomes = outcomes.filter((outcome) => outcomeMatchesHop(outcome, packet))
    const hopEvaluations = evaluations.filter((record) => evaluationMatchesHop(record, packet))
    return {
      packetId: packet.id,
      workflowId: packet.workflowId || `legacy:${packet.id}`,
      operationId: packet.operationId || null,
      parentPacketId: packet.parentPacketId || null,
      sourceToolId: packet.sourceToolId,
      destinationToolIds: [...(packet.suggestedTargets || [])],
      payloadKind: packet.payloadKind,
      title: packet.title,
      summary: packet.summary,
      identities: identitiesFromPacket(packet),
      intent: packet.intent || "prepare",
      approvalState: packet.approvalState || "not-required",
      createdAt: packet.createdAt,
      contentBuildEventIds: events.map((event) => event.id),
      outcomeIds: hopOutcomes.map((outcome) => outcome.id),
      evaluationIds: hopEvaluations.map((record) => record.id),
      missing: hopMissing(packet, events),
    }
  })

  const grouped = groupHistoryHops(hops)

  const runs: WorkflowChainHistoryRun[] = [...grouped.entries()]
    .map(([groupId, runHops]) => {
      const ordered = runHops.slice().sort((left, right) => left.createdAt - right.createdAt)
      const workflowId = ordered[0]?.workflowId || groupId
      const recipe = matchRecipe(workflowId, ordered)
      const runOutcomes = outcomes.filter((outcome) =>
        !outcome.actionPacketId && runMatchesLineage(ordered, outcome.workflowId, outcome.contentBuildId),
      )
      const runEvaluations = evaluations.filter((record) =>
        !record.actionPacketId && runMatchesLineage(ordered, record.workflowId, record.contentBuildId),
      )
      const first = ordered[0]
      const identities: WorkflowChainHistoryIdentities = {
        projectId: first?.identities.projectId || null,
        contentBuildId: first?.identities.contentBuildId || null,
        videoId: first?.identities.videoId || null,
        evidenceIds: unique(ordered.flatMap((hop) => hop.identities.evidenceIds)),
        assetIds: unique(ordered.flatMap((hop) => hop.identities.assetIds)),
      }
      const identityContinuity = continuityFor(ordered)
      const missing = unique([
        ...ordered.flatMap((hop) => hop.missing),
        identityContinuity.project ? null : "project continuity",
        identityContinuity.contentBuild ? null : "ContentBuild continuity",
        identityContinuity.video ? null : "video continuity",
        identityContinuity.evidence ? null : "evidence continuity",
      ])
      return {
        workflowId,
        recipeId: recipe?.id || null,
        recipeTitle: recipe?.title || null,
        approvalBoundary: recipe?.approvalBoundary || null,
        hops: ordered,
        identities,
        identityContinuity,
        reviewOnly: reviewOnlyRun(ordered),
        missing,
        outcomeIds: unique([
          ...ordered.flatMap((hop) => hop.outcomeIds),
          ...runOutcomes.map((outcome) => outcome.id),
        ]),
        evaluationIds: unique([
          ...ordered.flatMap((hop) => hop.evaluationIds),
          ...runEvaluations.map((record) => record.id),
        ]),
      }
    })
    .sort((left, right) => (right.hops.at(-1)?.createdAt || 0) - (left.hops.at(-1)?.createdAt || 0))

  return {
    runs,
    packetCount: packets.length,
    handoffEventCount: uniqueEvents(handoffEvents).length,
    outcomeCount: outcomes.length,
    evaluationCount: evaluations.length,
  }
}

export const certifyWorkflowChainIdentityContinuity = (
  workflowId: string,
  required: {
    projectId: string
    contentBuildId: string
    videoId: string
    evidenceIds: string[]
  },
): {
  ok: boolean
  run: WorkflowChainHistoryRun | null
  issues: string[]
} => {
  const run = projectWorkflowChainHistory().runs.find((item) =>
    item.workflowId === workflowId || item.hops.some((hop) => hop.workflowId === workflowId),
  ) || null
  const issues: string[] = []
  if (!run) {
    return { ok: false, run: null, issues: [`No persisted chain history for workflow ${workflowId}.`] }
  }
  if (run.hops.length < 2) issues.push("Identity continuity requires at least two persisted handoff hops.")
  if (!required.evidenceIds.length) issues.push("Certification requires originating evidence IDs.")
  for (const [index, hop] of run.hops.entries()) {
    if (index > 0) {
      const previous = run.hops[index - 1]
      if (hop.parentPacketId !== previous.packetId) {
        issues.push(`Hop ${hop.packetId} is not linked to preceding packet ${previous.packetId}.`)
      }
      if (!previous.destinationToolIds.includes(hop.sourceToolId)) {
        issues.push(`Hop ${previous.packetId} did not hand off to ${hop.sourceToolId}.`)
      }
    }
    if (hop.identities.contentBuildId && !hop.contentBuildEventIds.length) {
      issues.push(`Hop ${hop.packetId} has no ContentBuild handoff.created receipt.`)
    }
    if (!hop.identities.evidenceIds.length) {
      issues.push(`Hop ${hop.packetId} is missing evidence IDs.`)
    }
    if (hop.identities.projectId !== required.projectId) {
      issues.push(`Hop ${hop.packetId} lost Project ID ${required.projectId}.`)
    }
    if (hop.identities.contentBuildId !== required.contentBuildId) {
      issues.push(`Hop ${hop.packetId} lost ContentBuild ID ${required.contentBuildId}.`)
    }
    if (hop.identities.videoId !== required.videoId) {
      issues.push(`Hop ${hop.packetId} lost video ID ${required.videoId}.`)
    }
    for (const evidenceId of required.evidenceIds) {
      if (!hop.identities.evidenceIds.includes(evidenceId)) {
        issues.push(`Hop ${hop.packetId} lost evidence ID ${evidenceId}.`)
      }
    }
    if (hop.intent === "execute") {
      issues.push(`Hop ${hop.packetId} used execute intent; review-only chains must stay inspect/prepare/propose.`)
    }
    if (hop.approvalState === "approved") {
      issues.push(`Hop ${hop.packetId} is approved; review-only chains must not auto-approve.`)
    }
  }
  if (!run.reviewOnly) issues.push("Chain history is not review-only.")
  return { ok: issues.length === 0, run, issues }
}
