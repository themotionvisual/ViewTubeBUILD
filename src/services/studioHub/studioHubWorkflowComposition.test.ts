import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { SUPER_TOOLS } from "../superToolRegistry"
import { VIEWTUBE_TOOL_CAPABILITIES } from "../viewTubeToolChains"
import { STUDIO_HUB_CAPABILITY_MAP } from "./studioHubCapabilityMap"
import {
  EXISTING_STUDIO_HUB_COMPOSITION_ROUTES,
  buildAudiencePulseFollowUpRoutes,
  buildContentArchitectRoute,
  buildStoryEngineRoute,
  listOpportunityToStoryWorkflow,
  normalizeOpportunityWorkflowKind,
  opportunityWorkflowLimitations,
  parseOpportunityWorkflowSearch,
  seedTextIfEmpty,
} from "./studioHubWorkflowComposition"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

const candidate = {
  videoId: "video-1",
  title: "Cavalry Explained",
  kind: "performance_candidate" as const,
  score: 81,
  views: 1200,
}

describe("Studio Hub workflow composition", () => {
  it("keeps Super Tool and tool-chain registries separate while mapping the story workflow", () => {
    const superToolSource = read("src/services/superToolRegistry.ts")
    const toolChainSource = read("src/services/viewTubeToolChains.ts")
    expect(superToolSource).not.toContain("VIEWTUBE_TOOL_CAPABILITIES")
    expect(toolChainSource).not.toContain("SUPER_TOOLS")

    const workflow = listOpportunityToStoryWorkflow()
    expect(workflow.map((step) => step.capabilityId)).toEqual([
      "opportunity-radar",
      "content-architect",
      "story-engine",
    ])
    expect(workflow[1].superToolIds).toContain("creator-canvas-os")
    expect(workflow[2].toolChainIds).toContain("storyboard-studio")
    expect(SUPER_TOOLS.some((tool) => tool.id === "creator-canvas-os")).toBe(true)
    expect(VIEWTUBE_TOOL_CAPABILITIES.some((tool) => tool.id === "storyboard-studio")).toBe(true)
  })

  it("builds continuation routes on existing owners only", () => {
    const architect = buildContentArchitectRoute(candidate)
    const story = buildStoryEngineRoute(candidate)
    expect(architect.startsWith("/studio?")).toBe(true)
    expect(architect).toContain("workflow=opportunity-to-story")
    expect(architect).toContain("#concept-scene-studio")
    expect(story.startsWith("/script-architect?")).toBe(true)
    expect(parseOpportunityWorkflowSearch(architect.split("#")[0].slice("/studio".length))).toMatchObject({
      videoId: "video-1",
      title: "Cavalry Explained",
      kind: "performance_candidate",
    })

    const appRoutes = read("src/app/AppRoutes.tsx")
    for (const route of EXISTING_STUDIO_HUB_COMPOSITION_ROUTES) {
      const pathname = route.split("#")[0]
      if (pathname.startsWith("/tools/")) {
        expect(appRoutes).toContain('path="/tools/:toolId"')
      } else {
        expect(appRoutes).toContain(`path="${pathname}"`)
      }
    }
  })

  it("preserves catalog_gap compatibility and keeps newly derived rows as performance_candidate", () => {
    expect(normalizeOpportunityWorkflowKind("catalog_gap")).toBe("catalog_gap")
    expect(normalizeOpportunityWorkflowKind("performance_candidate")).toBe("performance_candidate")
    expect(normalizeOpportunityWorkflowKind("unknown")).toBe("performance_candidate")
    expect(normalizeOpportunityWorkflowKind("audience_signal")).toBe("audience_signal")
    expect(opportunityWorkflowLimitations("catalog_gap").join(" ")).toContain("stay catalog_gap")
    expect(opportunityWorkflowLimitations("performance_candidate").join(" ")).toContain("stay performance_candidate")
    expect(parseOpportunityWorkflowSearch("?workflow=opportunity-to-story&videoId=video-1&title=Legacy&kind=catalog_gap")?.kind).toBe("catalog_gap")
  })

  it("does not overwrite creator-authored concept or script text", () => {
    expect(seedTextIfEmpty("Already written", "Incoming title")).toBe("Already written")
    expect(seedTextIfEmpty("", "Incoming title")).toBe("Incoming title")
  })

  it("routes Audience Pulse follow-up through Brain and existing Studio Hub owners", () => {
    const routes = buildAudiencePulseFollowUpRoutes({
      intent: "request",
      videoId: "video-9",
      interpretation: "Request signal from 2 distinct source record(s).",
    }, "audience-pulse-proposal:abc")
    expect(routes.brain).toBe("/ai-brain?handoff=audience-pulse-proposal%3Aabc")
    expect(routes.contentArchitect).toContain("kind=audience_signal")
    expect(routes.contentArchitect).not.toContain("kind=performance_candidate")
    expect(routes.opportunityRadar).toBe("/opportunity-radar")
    expect(routes.commentResponder).toBe("/studio#comment-responder")
    expect(routes.contentArchitect).toContain("/studio?")
    expect(routes.storyEngine).toContain("/script-architect?")
    expect(STUDIO_HUB_CAPABILITY_MAP.find((entry) => entry.id === "audience-pulse")?.routes).toContain("/studio#comment-responder")
  })
})
