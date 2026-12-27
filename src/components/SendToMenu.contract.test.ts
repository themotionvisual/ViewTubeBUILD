// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { routeWithPacket } from "../services/viewTubeToolChains"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

describe("SendToMenu producer contract", () => {
  it("renders the destination menu through a body portal so SubToolbox overflow cannot clip it", () => {
    const source = read("src/components/SendToMenu.tsx")
    expect(source).toContain("createPortal")
    expect(source).toContain("document.body")
    expect(source).toContain('data-vt-send-to-menu="portal"')
    expect(source).toContain("getWorkflowRecipesForTool")
  })

  it("puts handoff query params before a hash route so receivers can read location.search", () => {
    expect(routeWithPacket("/studio#comment-responder", "pkt-1", "metadata-master")).toBe(
      "/studio?handoff=pkt-1&handoffSource=metadata-master#comment-responder",
    )
    expect(routeWithPacket("/vault", "pkt-2", "comment-responder")).toBe(
      "/vault?handoff=pkt-2&handoffSource=comment-responder",
    )
  })
})
