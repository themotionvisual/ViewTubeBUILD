import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { VIEWTUBE_TOOL_CAPABILITIES } from "./viewTubeToolChains"
import {
  VIEWTUBE_MOUNTED_HANDOFF_RECEIVERS,
  checkHandoffReceiverCoverage,
  getHandoffReceiverContract,
  listMissingHandoffReceivers,
  listRegisteredHandoffReceiverIds,
  resolveHandoffReceiverId,
} from "./viewTubeHandoffReceivers"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

describe("ViewTube handoff receiver coverage", () => {
  it("registers the production mounts added for comment-responder, ai-brain, and vault", () => {
    const mounted = listRegisteredHandoffReceiverIds()
    expect(mounted).toEqual(expect.arrayContaining(["comment-responder", "ai-brain", "vault"]))
    expect(read("src/components/CommentResponder.tsx")).toContain('targetToolId="comment-responder"')
    expect(read("src/views/AIBrainCommandInterface.tsx")).toContain('targetToolId="ai-brain"')
    expect(read("src/views/CreatorVaultOS.tsx")).toContain('targetToolId="vault"')
  })

  it("keeps the registry aligned with the files that actually mount receivers", () => {
    for (const mount of VIEWTUBE_MOUNTED_HANDOFF_RECEIVERS) {
      const source = read(mount.mountedIn)
      expect(source).toContain("ViewTubeHandoffReceiver")
      if (mount.toolId === "packaging-lab-pro") {
        expect(source).toContain("targetToolId={config.toolId}")
        expect(read("src/views/PackagingLabPro.tsx")).toContain('toolId: "packaging-lab-pro"')
      } else {
        expect(source).toContain(`targetToolId="${mount.toolId}"`)
      }
    }
  })

  it("passes while explicitly reporting any remaining unmounted receivers", () => {
    const coverage = checkHandoffReceiverCoverage()
    const missing = listMissingHandoffReceivers()
    const capabilityIds = VIEWTUBE_TOOL_CAPABILITIES.map((capability) => capability.id)

    expect(coverage.missing).toEqual(missing)
    expect(coverage.report, coverage.report).toContain("Remaining unmounted receivers:")
    expect(coverage.mounted.every((id) => capabilityIds.includes(id) || coverage.extra.includes(id))).toBe(true)
    expect(missing).not.toContain("comment-responder")
    expect(missing).not.toContain("ai-brain")
    expect(missing).not.toContain("vault")

    if (missing.length) {
      expect(coverage.complete).toBe(false)
      expect(coverage.report).toContain(missing.join(", "))
      for (const id of missing) {
        expect(capabilityIds).toContain(id)
        expect(coverage.report).toContain(id)
      }
    } else {
      expect(coverage.complete).toBe(true)
      expect(coverage.report).toContain("none")
    }
  })

  it("resolves Brain recipe Super Tool destinations onto existing tool-chain receiver contracts", () => {
    expect(resolveHandoffReceiverId("creator-canvas-os")).toBe("hook-generator")
    expect(resolveHandoffReceiverId("packaging-lab-pro")).toBe("packaging-lab-pro")
    expect(resolveHandoffReceiverId("project-command-kanban")).toBe("project-calendar")
    expect(resolveHandoffReceiverId("timeline-asset-vault-dock")).toBe("vault")
    expect(resolveHandoffReceiverId("motion-scene-builder")).toBe("video-editor")
    expect(getHandoffReceiverContract("packaging-lab-pro")?.mounted).toBe(true)
    expect(getHandoffReceiverContract("timeline-asset-vault-dock")?.capability.accepts).toContain("asset")
    expect(getHandoffReceiverContract("not-a-destination")).toBeNull()
  })
})
