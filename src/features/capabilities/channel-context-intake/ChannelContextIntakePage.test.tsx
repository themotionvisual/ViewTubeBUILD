import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

describe("Channel Context Intake scaffold retirement", () => {
  it("does not execute the placeholder scaffold API from its registered page", () => {
    const page = fs.readFileSync(path.resolve(process.cwd(), "src/features/capabilities/channel-context-intake/ChannelContextIntakePage.tsx"), "utf8")
    expect(page).not.toContain("useChannelContextIntake")
    expect(page).not.toContain("scaffold://channel-context-intake")
    expect(page).toContain("Channel Context Settings")
  })
})
