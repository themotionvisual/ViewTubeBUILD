import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { PAGE_REGISTRY } from "../../app/pageRegistry"
import { SUPER_TOOLS } from "../superToolRegistry"
import {
  VIEWTUBE_SUGGESTED_TOOL_CHAINS,
  VIEWTUBE_TOOL_CAPABILITIES,
} from "../viewTubeToolChains"
import {
  STUDIO_HUB_CANONICAL_CAPABILITY_IDS,
  STUDIO_HUB_CAPABILITY_MAP,
  STUDIO_HUB_CAPABILITY_STATUSES,
  getStudioHubCapability,
} from "./studioHubCapabilityMap"

const repoRoot = process.cwd()
const appRoutesSource = readFileSync(join(repoRoot, "src/app/AppRoutes.tsx"), "utf8")
const registeredRoutePaths = new Set<string>([
  ...PAGE_REGISTRY.map((entry) => entry.path),
  ...[...appRoutesSource.matchAll(/path="([^"]+)"/g)].map((match) => match[1]),
])
const superToolIds = new Set(SUPER_TOOLS.map((tool) => tool.id))
const toolChainIds = new Set([
  ...VIEWTUBE_TOOL_CAPABILITIES.map((tool) => tool.id),
  ...VIEWTUBE_SUGGESTED_TOOL_CHAINS.map((chain) => chain.id),
])

const routeExists = (route: string): boolean => {
  const pathname = route.split("#")[0]?.split("?")[0] ?? route
  if (registeredRoutePaths.has(pathname) || registeredRoutePaths.has(route)) return true
  if (pathname.startsWith("/tools/")) {
    const toolId = pathname.slice("/tools/".length)
    return registeredRoutePaths.has("/tools/:toolId") && superToolIds.has(toolId as never)
  }
  return false
}

const fileExists = (relativePath: string): boolean =>
  existsSync(join(repoRoot, relativePath))

describe("Studio Hub capability runtime map", () => {
  it("covers all 13 canonical capabilities exactly once", () => {
    expect(STUDIO_HUB_CAPABILITY_MAP.map((entry) => entry.id)).toEqual([
      ...STUDIO_HUB_CANONICAL_CAPABILITY_IDS,
    ])
    expect(new Set(STUDIO_HUB_CAPABILITY_MAP.map((entry) => entry.name)).size).toBe(13)
    expect(STUDIO_HUB_CAPABILITY_MAP.map((entry) => entry.name)).toEqual([
      "Opportunity Radar",
      "Content Architect",
      "Video Genome",
      "Story Engine",
      "Asset Forge",
      "Audience Pulse",
      "Content Autopilot",
      "Experiment Lab",
      "Causal Intelligence",
      "Channel Simulator",
      "Revenue Architect",
      "Channel Flywheel",
      "Creator Strategy Engine",
    ])
  })

  it("records a legal status and the required mapping fields on every entry", () => {
    for (const entry of STUDIO_HUB_CAPABILITY_MAP) {
      expect(STUDIO_HUB_CAPABILITY_STATUSES).toContain(entry.status)
      expect(entry.disposition.length).toBeGreaterThan(0)
      expect(entry.persistenceOwner.length).toBeGreaterThan(0)
      expect(entry.evidence.length).toBeGreaterThan(0)
      expect(getStudioHubCapability(entry.id)).toBe(entry)
    }
  })

  it("fails when a referenced route does not exist", () => {
    const missing = STUDIO_HUB_CAPABILITY_MAP.flatMap((entry) =>
      entry.routes
        .filter((route) => !routeExists(route))
        .map((route) => `${entry.id}:${route}`),
    )
    expect(missing).toEqual([])
  })

  it("fails when a referenced Super Tool ID does not exist", () => {
    const missing = STUDIO_HUB_CAPABILITY_MAP.flatMap((entry) =>
      entry.superToolIds
        .filter((id) => !superToolIds.has(id))
        .map((id) => `${entry.id}:${id}`),
    )
    expect(missing).toEqual([])
  })

  it("fails when a referenced tool-chain ID does not exist", () => {
    const missing = STUDIO_HUB_CAPABILITY_MAP.flatMap((entry) =>
      entry.toolChainIds
        .filter((id) => !toolChainIds.has(id))
        .map((id) => `${entry.id}:${id}`),
    )
    expect(missing).toEqual([])
  })

  it("fails when a referenced service file path does not exist", () => {
    const missing = STUDIO_HUB_CAPABILITY_MAP.flatMap((entry) => {
      const paths = [
        ...entry.serviceOwners,
        ...entry.evidence.map((item) => item.path),
        ...(entry.persistenceOwner.startsWith("src/") ? [entry.persistenceOwner] : []),
      ]
      return paths
        .filter((path) => !fileExists(path))
        .map((path) => `${entry.id}:${path}`)
    })
    expect(missing).toEqual([])
  })
})
