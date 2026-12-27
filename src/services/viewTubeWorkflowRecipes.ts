import {
  VIEWTUBE_SUGGESTED_TOOL_CHAINS,
  VIEWTUBE_TOOL_CAPABILITIES,
  getViewTubeToolCapability,
  type ViewTubePayloadKind,
  type ViewTubeSuggestedToolChain,
  type ViewTubeToolChainStep,
} from "./viewTubeToolChains"

export type ViewTubeWorkflowIdentity = "project" | "contentBuild" | "video" | "evidence" | "asset" | "channel"
export type ViewTubeWorkflowApprovalBoundary =
  | "none"
  | "creator-review"
  | "creator-approval-before-external-write"
export type ViewTubeWorkflowRecipeSource = "suggested-chain" | "pilot"

export interface ViewTubeWorkflowRecipeStep {
  toolId: string
  purpose: string
  optional?: boolean
  accepts: ViewTubePayloadKind[]
  produces: ViewTubePayloadKind[]
}

export interface ViewTubeWorkflowRecipe {
  id: string
  title: string
  description: string
  purpose: string
  startsWith: string[]
  steps: ViewTubeWorkflowRecipeStep[]
  outcome: string
  promptIntent: string
  approvalBoundary: ViewTubeWorkflowApprovalBoundary
  survivingIdentities: ViewTubeWorkflowIdentity[]
  source: ViewTubeWorkflowRecipeSource
  specRecipeNumber?: number
}

export interface ViewTubeWorkflowRecipeValidation {
  ok: boolean
  errors: string[]
  unregisteredTools: string[]
}

export interface ViewTubeWorkflowPlannedTool {
  id: string
  label: string
  accepts: ViewTubePayloadKind[]
  produces: ViewTubePayloadKind[]
}

const PAYLOAD_KINDS: readonly ViewTubePayloadKind[] = [
  "video", "thumbnail", "image", "script", "storyboard", "metadata", "comment",
  "community-post", "poll", "analysis", "tactic", "hook", "project", "calendar-item",
  "timeline", "asset", "evidence", "json",
]

/**
 * Spec-named tools that are not yet in VIEWTUBE_TOOL_CAPABILITIES.
 * Recipes may reference them; live Send To still lands on registered receivers.
 */
export const VIEWTUBE_WORKFLOW_PLANNED_TOOLS: readonly ViewTubeWorkflowPlannedTool[] = [
  { id: "variant-comparator", label: "Variant Comparator", accepts: ["thumbnail", "image", "metadata", "analysis"], produces: ["analysis", "thumbnail", "metadata"] },
  { id: "analytics", label: "Analytics", accepts: ["video", "metadata", "analysis", "evidence"], produces: ["analysis", "evidence"] },
  { id: "research-lab", label: "Research Lab", accepts: ["project", "evidence", "analysis", "video"], produces: ["evidence", "analysis", "script"] },
  { id: "video-director", label: "Video Director", accepts: ["timeline", "script", "image", "asset", "analysis"], produces: ["asset", "image", "video"] },
  { id: "asset-engine", label: "Asset Engine", accepts: ["asset", "project", "image", "video", "json"], produces: ["asset", "json", "analysis"] },
  { id: "daily-oracle", label: "Daily Oracle", accepts: ["analysis", "evidence", "video", "project"], produces: ["tactic", "evidence", "analysis"] },
  { id: "video-autopsy", label: "Video Autopsy", accepts: ["video", "analysis", "evidence", "metadata"], produces: ["analysis", "evidence", "tactic", "video"] },
]

const plannedToolById = new Map(VIEWTUBE_WORKFLOW_PLANNED_TOOLS.map((tool) => [tool.id, tool]))

const capabilityPayloads = (toolId: string): { accepts: ViewTubePayloadKind[]; produces: ViewTubePayloadKind[] } | null => {
  const live = getViewTubeToolCapability(toolId)
  if (live) return { accepts: [...live.accepts], produces: [...live.produces] }
  const planned = plannedToolById.get(toolId)
  return planned ? { accepts: [...planned.accepts], produces: [...planned.produces] } : null
}

const identitiesForChain = (chain: ViewTubeSuggestedToolChain): ViewTubeWorkflowIdentity[] => {
  const identities = new Set<ViewTubeWorkflowIdentity>(["evidence"])
  const toolIds = chain.steps.map((step) => step.toolId)
  if (toolIds.some((id) => ["project-calendar", "storyboard-studio", "video-editor", "vault"].includes(id))) {
    identities.add("project")
    identities.add("contentBuild")
  }
  if (toolIds.some((id) => ["video-manager", "video-publisher", "comment-responder", "thumbnail-studio", "metadata-master", "content-analysis"].includes(id))) {
    identities.add("video")
    identities.add("channel")
  }
  if (toolIds.some((id) => ["vault", "thumbnail-studio", "video-editor"].includes(id))) identities.add("asset")
  if (chain.id === "comment-to-content") {
    identities.add("project")
    identities.add("video")
  }
  return [...identities]
}

const approvalForChain = (chain: ViewTubeSuggestedToolChain): ViewTubeWorkflowApprovalBoundary => {
  const toolIds = chain.steps.map((step) => step.toolId)
  if (toolIds.some((id) => ["video-publisher", "video-manager"].includes(id))) {
    return "creator-approval-before-external-write"
  }
  return "creator-review"
}

const stepFromCapability = (step: ViewTubeToolChainStep): ViewTubeWorkflowRecipeStep => {
  const payloads = capabilityPayloads(step.toolId)
  return {
    toolId: step.toolId,
    purpose: step.purpose,
    optional: step.optional,
    accepts: payloads?.accepts || [],
    produces: payloads?.produces || [],
  }
}

const recipeFromSuggestedChain = (chain: ViewTubeSuggestedToolChain): ViewTubeWorkflowRecipe => ({
  id: chain.id,
  title: chain.title,
  description: chain.description,
  purpose: chain.description,
  startsWith: [...chain.startsWith],
  steps: chain.steps.map(stepFromCapability),
  outcome: chain.outcome,
  promptIntent: chain.description,
  approvalBoundary: approvalForChain(chain),
  survivingIdentities: identitiesForChain(chain),
  source: "suggested-chain",
})

const PILOT_RECIPES: ViewTubeWorkflowRecipe[] = [
  {
    id: "thumbnail-refresh-experiment",
    title: "Thumbnail Refresh Experiment",
    description: "Run a traceable packaging experiment on an existing video.",
    purpose: "Run a traceable packaging experiment on an existing video.",
    startsWith: ["video-manager"],
    steps: [
      { toolId: "video-manager", purpose: "Choose the source video and preserve the current thumbnail baseline", accepts: ["video", "thumbnail", "metadata", "asset"], produces: ["video", "metadata"] },
      { toolId: "thumbnail-studio", purpose: "Create materially different visual hypotheses", accepts: ["video", "image", "metadata", "analysis", "hook"], produces: ["thumbnail", "image", "asset"] },
      { toolId: "variant-comparator", purpose: "Compare distinct thumbnail concepts against the original variant", accepts: ["thumbnail", "image", "metadata", "analysis"], produces: ["analysis", "thumbnail"] },
      { toolId: "video-manager", purpose: "Associate the selected variant with the canonical video after creator approval", accepts: ["video", "thumbnail", "metadata", "asset"], produces: ["video", "metadata"] },
      { toolId: "analytics", purpose: "Evaluate the experiment against the declared window and metric", accepts: ["video", "metadata", "analysis", "evidence"], produces: ["analysis", "evidence"] },
    ],
    outcome: "Experiment with selected/used variant lineage.",
    promptIntent: "Create materially different visual hypotheses, not cosmetic copies of the current thumbnail.",
    approvalBoundary: "creator-approval-before-external-write",
    survivingIdentities: ["project", "contentBuild", "video", "evidence", "asset", "channel"],
    source: "pilot",
    specRecipeNumber: 4,
  },
  {
    id: "comment-to-new-video",
    title: "Comment to New Video",
    description: "Convert repeated audience demand into a planned content opportunity.",
    purpose: "Convert repeated audience demand into a planned content opportunity.",
    startsWith: ["comment-responder"],
    steps: [
      { toolId: "comment-responder", purpose: "Collect source comments and preserve originating evidence IDs", accepts: ["comment", "video", "metadata", "analysis"], produces: ["comment", "analysis", "video"] },
      { toolId: "ai-brain", purpose: "Cluster repeated requests and assess channel fit", accepts: ["analysis", "evidence", "video", "script", "metadata", "comment", "project", "asset", "json"], produces: ["analysis", "tactic", "hook", "project", "json"] },
      { toolId: "opportunity-radar", purpose: "Turn supported demand into ranked opportunity evidence", accepts: ["video", "analysis", "evidence"], produces: ["evidence"] },
      { toolId: "project-calendar", purpose: "Create project candidates only after creator review", accepts: ["script", "storyboard", "project", "calendar-item", "tactic", "asset", "evidence"], produces: ["project", "calendar-item"] },
      { toolId: "research-lab", purpose: "Research the accepted project candidate without mutating external state", accepts: ["project", "evidence", "analysis", "video"], produces: ["evidence", "analysis", "script"] },
    ],
    outcome: "Evidence-linked Project candidates.",
    promptIntent: "Cluster repeated audience requests and turn only supported demand into project candidates.",
    approvalBoundary: "creator-review",
    survivingIdentities: ["project", "contentBuild", "video", "evidence", "channel"],
    source: "pilot",
    specRecipeNumber: 7,
  },
  {
    id: "editor-missing-shot-recovery",
    title: "Editor Missing-Shot Recovery",
    description: "Fill a concrete timeline gap without losing project continuity.",
    purpose: "Fill a concrete timeline gap without losing project continuity.",
    startsWith: ["video-editor"],
    steps: [
      { toolId: "video-editor", purpose: "Select the missing timeline range and send continuity context", accepts: ["video", "script", "storyboard", "image", "thumbnail", "asset", "timeline"], produces: ["timeline", "video", "asset"] },
      { toolId: "ai-brain", purpose: "Describe the missing visual against established project style", accepts: ["analysis", "evidence", "video", "script", "metadata", "comment", "project", "asset", "json"], produces: ["analysis", "tactic", "json"] },
      { toolId: "video-director", purpose: "Generate only the missing visual after a cheap preview", accepts: ["timeline", "script", "image", "asset", "analysis"], produces: ["asset", "image", "video"] },
      { toolId: "asset-engine", purpose: "Register the selected candidate with lineage before timeline insertion", accepts: ["asset", "project", "image", "video", "json"], produces: ["asset", "json"] },
      { toolId: "video-editor", purpose: "Insert only the creator-selected variant", accepts: ["video", "script", "storyboard", "image", "thumbnail", "asset", "timeline"], produces: ["timeline", "video", "asset"] },
    ],
    outcome: "Canonical candidate asset ready for timeline insertion.",
    promptIntent: "Generate only the missing visual required for the selected timeline range and match established project style and continuity.",
    approvalBoundary: "creator-review",
    survivingIdentities: ["project", "contentBuild", "video", "evidence", "asset"],
    source: "pilot",
    specRecipeNumber: 13,
  },
  {
    id: "launch-72h-review",
    title: "72-Hour Launch Review",
    description: "Review early performance without panic edits.",
    purpose: "Review early performance without panic edits.",
    startsWith: ["video-publisher"],
    steps: [
      { toolId: "video-publisher", purpose: "Preserve the approved publish snapshot and used variants", accepts: ["video", "thumbnail", "metadata", "script", "asset"], produces: ["metadata", "asset"] },
      { toolId: "analytics", purpose: "Compare the first seventy-two hours with a compatible baseline", accepts: ["video", "metadata", "analysis", "evidence"], produces: ["analysis", "evidence"] },
      { toolId: "daily-oracle", purpose: "Surface only actionable deviations", accepts: ["analysis", "evidence", "video", "project"], produces: ["tactic", "evidence", "analysis"] },
      { toolId: "video-autopsy", purpose: "Diagnose the strongest evidence-backed issue", accepts: ["video", "analysis", "evidence", "metadata"], produces: ["analysis", "evidence", "tactic", "video"] },
      { toolId: "video-manager", purpose: "Propose a live-video change only after creator approval", accepts: ["video", "thumbnail", "metadata", "asset"], produces: ["video", "metadata"] },
    ],
    outcome: "Evidence-based change/no-change decision.",
    promptIntent: "Compare the first seventy-two hours with an appropriate baseline and surface only actionable deviations.",
    approvalBoundary: "creator-approval-before-external-write",
    survivingIdentities: ["project", "contentBuild", "video", "evidence", "channel"],
    source: "pilot",
    specRecipeNumber: 30,
  },
  {
    id: "missing-asset-finder-loop",
    title: "Missing Asset Finder Loop",
    description: "Resolve package gaps through the cheapest valid source.",
    purpose: "Resolve package gaps through the cheapest valid source.",
    startsWith: ["asset-engine", "vault"],
    steps: [
      { toolId: "asset-engine", purpose: "Identify empty required package slots and blockers", accepts: ["asset", "project", "image", "video", "json"], produces: ["asset", "json", "analysis"] },
      { toolId: "vault", purpose: "Reuse existing assets before any new generation", accepts: ["thumbnail", "image", "script", "storyboard", "metadata", "asset", "json"], produces: ["asset"] },
      { toolId: "thumbnail-studio", purpose: "Generate only unresolved visual slots", optional: true, accepts: ["video", "image", "metadata", "analysis", "hook"], produces: ["thumbnail", "image", "asset"] },
      { toolId: "research-lab", purpose: "Source unresolved reference material when generation is the wrong owner", optional: true, accepts: ["project", "evidence", "analysis", "video"], produces: ["evidence", "analysis"] },
      { toolId: "asset-engine", purpose: "Update package readiness with provenance for each filled slot", accepts: ["asset", "project", "image", "video", "json"], produces: ["asset", "json", "analysis"] },
      { toolId: "project-calendar", purpose: "Reflect readiness on the surviving Project/ContentBuild identity", accepts: ["script", "storyboard", "project", "calendar-item", "tactic", "asset", "evidence"], produces: ["project", "calendar-item"] },
    ],
    outcome: "Updated package readiness.",
    promptIntent: "Resolve each empty required slot using existing assets first and new generation only when necessary.",
    approvalBoundary: "creator-review",
    survivingIdentities: ["project", "contentBuild", "video", "evidence", "asset"],
    source: "pilot",
    specRecipeNumber: 17,
  },
]

export const VIEWTUBE_WORKFLOW_RECIPES: ViewTubeWorkflowRecipe[] = [
  ...VIEWTUBE_SUGGESTED_TOOL_CHAINS.map(recipeFromSuggestedChain),
  ...PILOT_RECIPES,
]

const isPayloadKind = (value: string): value is ViewTubePayloadKind =>
  (PAYLOAD_KINDS as readonly string[]).includes(value)

const intersects = (left: readonly string[], right: readonly string[]) =>
  left.some((item) => right.includes(item))

export const validateViewTubeWorkflowRecipe = (
  recipe: ViewTubeWorkflowRecipe,
): ViewTubeWorkflowRecipeValidation => {
  const errors: string[] = []
  const unregisteredTools: string[] = []

  if (!recipe.id.trim()) errors.push("Recipe id is required.")
  if (!recipe.title.trim()) errors.push(`${recipe.id}: title is required.`)
  if (!recipe.purpose.trim()) errors.push(`${recipe.id}: purpose is required.`)
  if (!recipe.steps.length) errors.push(`${recipe.id}: at least one step is required.`)
  if (!recipe.approvalBoundary) errors.push(`${recipe.id}: approval boundary is required.`)
  if (!recipe.survivingIdentities.length) errors.push(`${recipe.id}: surviving identities are required.`)
  for (const identity of ["project", "contentBuild", "video", "evidence"] as const) {
    if (recipe.source === "pilot" && !recipe.survivingIdentities.includes(identity)) {
      errors.push(`${recipe.id}: pilot recipes must preserve ${identity} identity.`)
    }
  }

  recipe.steps.forEach((step, index) => {
    if (!step.toolId.trim()) errors.push(`${recipe.id}: step ${index + 1} is missing a tool id.`)
    if (!step.accepts.length) errors.push(`${recipe.id}: ${step.toolId} must declare accepts.`)
    if (!step.produces.length) errors.push(`${recipe.id}: ${step.toolId} must declare produces.`)
    for (const kind of [...step.accepts, ...step.produces]) {
      if (!isPayloadKind(kind)) errors.push(`${recipe.id}: ${step.toolId} uses unknown payload kind ${kind}.`)
    }

    const live = getViewTubeToolCapability(step.toolId)
    const planned = plannedToolById.get(step.toolId)
    if (!live && !planned) {
      errors.push(`${recipe.id}: ${step.toolId} is neither a live capability nor a declared planned tool.`)
    }
    if (!live) unregisteredTools.push(step.toolId)
    if (live) {
      const extraAccepts = step.accepts.filter((kind) => !live.accepts.includes(kind))
      const extraProduces = step.produces.filter((kind) => !live.produces.includes(kind))
      if (extraAccepts.length) errors.push(`${recipe.id}: ${step.toolId} accepts ${extraAccepts.join(", ")} outside the live capability.`)
      if (extraProduces.length) errors.push(`${recipe.id}: ${step.toolId} produces ${extraProduces.join(", ")} outside the live capability.`)
    }
  })

  for (let index = 0; index < recipe.steps.length - 1; index += 1) {
    const current = recipe.steps[index]
    const next = recipe.steps[index + 1]
    if (current.optional) continue
    if (!intersects(current.produces, next.accepts) && !next.optional) {
      errors.push(`${recipe.id}: ${current.toolId} produces [${current.produces.join(", ")}] which ${next.toolId} cannot accept.`)
    }
  }

  return { ok: errors.length === 0, errors, unregisteredTools: [...new Set(unregisteredTools)] }
}

export const validateViewTubeWorkflowRecipeRegistry = (
  recipes: readonly ViewTubeWorkflowRecipe[] = VIEWTUBE_WORKFLOW_RECIPES,
): ViewTubeWorkflowRecipeValidation => {
  const errors: string[] = []
  const unregisteredTools = new Set<string>()
  const ids = recipes.map((recipe) => recipe.id)
  if (new Set(ids).size !== ids.length) errors.push("Recipe ids must be unique.")

  const suggestedIds = VIEWTUBE_SUGGESTED_TOOL_CHAINS.map((chain) => chain.id)
  for (const id of suggestedIds) {
    if (!ids.includes(id)) errors.push(`Missing generalized suggested chain ${id}.`)
  }
  for (const id of PILOT_RECIPES.map((recipe) => recipe.id)) {
    if (!ids.includes(id)) errors.push(`Missing pilot recipe ${id}.`)
  }

  for (const recipe of recipes) {
    const result = validateViewTubeWorkflowRecipe(recipe)
    errors.push(...result.errors)
    result.unregisteredTools.forEach((toolId) => unregisteredTools.add(toolId))
  }

  return { ok: errors.length === 0, errors, unregisteredTools: [...unregisteredTools] }
}

export const getViewTubeWorkflowRecipe = (id: string): ViewTubeWorkflowRecipe | null =>
  VIEWTUBE_WORKFLOW_RECIPES.find((recipe) => recipe.id === id) || null

export const listViewTubeWorkflowRecipes = (): ViewTubeWorkflowRecipe[] => [...VIEWTUBE_WORKFLOW_RECIPES]

export const getWorkflowRecipesForTool = (toolId: string): ViewTubeWorkflowRecipe[] =>
  VIEWTUBE_WORKFLOW_RECIPES.filter((recipe) => recipe.startsWith.includes(toolId) || recipe.steps.some((step) => step.toolId === toolId))

export const recipeToSuggestedToolChain = (recipe: ViewTubeWorkflowRecipe): ViewTubeSuggestedToolChain => ({
  id: recipe.id,
  title: recipe.title,
  description: recipe.description,
  startsWith: [...recipe.startsWith],
  steps: recipe.steps.map((step) => ({ toolId: step.toolId, purpose: step.purpose, optional: step.optional })),
  outcome: recipe.outcome,
})

export const recipePreservesPacketIdentities = (
  recipe: ViewTubeWorkflowRecipe,
  packet: {
    projectId?: string | null
    contentBuildId?: string | null
    videoId?: string | null
    evidence?: string[]
  },
): boolean => {
  if (recipe.survivingIdentities.includes("project") && packet.projectId === undefined) return false
  if (recipe.survivingIdentities.includes("contentBuild") && packet.contentBuildId === undefined) return false
  if (recipe.survivingIdentities.includes("video") && packet.videoId === undefined) return false
  if (recipe.survivingIdentities.includes("evidence") && !Array.isArray(packet.evidence)) return false
  return true
}

export const listRegisteredRecipeToolIds = (): string[] =>
  VIEWTUBE_TOOL_CAPABILITIES.map((tool) => tool.id)
