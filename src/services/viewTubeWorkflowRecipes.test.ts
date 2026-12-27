import { describe, expect, it } from "vitest"
import { VIEWTUBE_SUGGESTED_TOOL_CHAINS, createViewTubeActionPacket } from "./viewTubeToolChains"
import {
  VIEWTUBE_WORKFLOW_RECIPES,
  getViewTubeWorkflowRecipe,
  getWorkflowRecipesForTool,
  listViewTubeWorkflowRecipes,
  recipePreservesPacketIdentities,
  recipeToSuggestedToolChain,
  validateViewTubeWorkflowRecipe,
  validateViewTubeWorkflowRecipeRegistry,
  type ViewTubeWorkflowRecipe,
} from "./viewTubeWorkflowRecipes"

const PILOT_IDS = [
  "thumbnail-refresh-experiment",
  "comment-to-new-video",
  "editor-missing-shot-recovery",
  "launch-72h-review",
  "missing-asset-finder-loop",
] as const

describe("ViewTube workflow recipe registry", () => {
  it("generalizes all 10 suggested tool chains plus the five pilot chains", () => {
    expect(VIEWTUBE_SUGGESTED_TOOL_CHAINS).toHaveLength(10)
    expect(listViewTubeWorkflowRecipes()).toHaveLength(15)
    for (const chain of VIEWTUBE_SUGGESTED_TOOL_CHAINS) {
      const recipe = getViewTubeWorkflowRecipe(chain.id)
      expect(recipe?.source).toBe("suggested-chain")
      expect(recipe?.steps.map((step) => step.toolId)).toEqual(chain.steps.map((step) => step.toolId))
    }
    for (const id of PILOT_IDS) {
      expect(getViewTubeWorkflowRecipe(id)?.source).toBe("pilot")
    }
  })

  it("validates every recipe, including declared accepts/produces and approval boundaries", () => {
    const registry = validateViewTubeWorkflowRecipeRegistry()
    expect(registry.errors).toEqual([])
    expect(registry.ok).toBe(true)

    for (const recipe of VIEWTUBE_WORKFLOW_RECIPES) {
      expect(recipe.approvalBoundary).toBeTruthy()
      expect(recipe.survivingIdentities.length).toBeGreaterThan(0)
      for (const step of recipe.steps) {
        expect(step.accepts.length).toBeGreaterThan(0)
        expect(step.produces.length).toBeGreaterThan(0)
      }
      expect(validateViewTubeWorkflowRecipe(recipe).ok).toBe(true)
    }
  })

  it("requires pilot recipes to preserve project, ContentBuild, video, and evidence identities", () => {
    for (const id of PILOT_IDS) {
      const recipe = getViewTubeWorkflowRecipe(id)
      expect(recipe?.survivingIdentities).toEqual(expect.arrayContaining(["project", "contentBuild", "video", "evidence"]))
    }
  })

  it("keeps Comment to New Video and Missing Asset Finder Loop as review-gated pilots", () => {
    const comments = getViewTubeWorkflowRecipe("comment-to-new-video")
    const assets = getViewTubeWorkflowRecipe("missing-asset-finder-loop")
    expect(comments?.approvalBoundary).toBe("creator-review")
    expect(comments?.steps.map((step) => step.toolId)).toEqual([
      "comment-responder",
      "ai-brain",
      "opportunity-radar",
      "project-calendar",
      "research-lab",
    ])
    expect(assets?.steps[0]?.toolId).toBe("asset-engine")
    expect(assets?.steps.some((step) => step.toolId === "vault")).toBe(true)
    expect(assets?.approvalBoundary).toBe("creator-review")
  })

  it("projects recipes back into suggested-chain shape for Send To menus", () => {
    const recipe = getViewTubeWorkflowRecipe("comment-to-content")
    expect(recipe).toBeTruthy()
    const chain = recipeToSuggestedToolChain(recipe!)
    expect(chain.id).toBe("comment-to-content")
    expect(chain.steps[0]?.toolId).toBe("comment-responder")
    expect(getWorkflowRecipesForTool("comment-responder").map((item) => item.id)).toEqual(
      expect.arrayContaining(["comment-to-content", "comment-to-new-video"]),
    )
    expect(getWorkflowRecipesForTool("metadata-master").map((item) => item.id)).toEqual(
      expect.arrayContaining(["metadata-to-publish", "analysis-to-packaging"]),
    )
  })

  it("checks that a packet can carry the identities a recipe says must survive", () => {
    const recipe = getViewTubeWorkflowRecipe("comment-to-new-video")!
    const packet = createViewTubeActionPacket({
      sourceToolId: "comment-responder",
      sourceKind: "studio-tool",
      payloadKind: "comment",
      title: "Audience request",
      summary: "Viewer asked for a follow-up video.",
      payload: { commentId: "c1" },
      projectId: "project-1",
      contentBuildId: "build-1",
      videoId: "video-1",
      evidence: ["comment:c1"],
      provenance: ["comment-responder"],
    })
    expect(recipePreservesPacketIdentities(recipe, packet)).toBe(true)
    expect(recipePreservesPacketIdentities(recipe, { evidence: ["comment:c1"] })).toBe(false)
  })

  it("rejects a recipe whose consecutive required steps cannot hand off payload kinds", () => {
    const broken: ViewTubeWorkflowRecipe = {
      ...getViewTubeWorkflowRecipe("asset-to-editor")!,
      steps: [
        { toolId: "vault", purpose: "Select asset", accepts: ["asset"], produces: ["asset"] },
        { toolId: "comment-responder", purpose: "Impossible next step", accepts: ["comment"], produces: ["comment"] },
      ],
    }
    const result = validateViewTubeWorkflowRecipe(broken)
    expect(result.ok).toBe(false)
    expect(result.errors.some((error) => error.includes("cannot accept"))).toBe(true)
  })
})
