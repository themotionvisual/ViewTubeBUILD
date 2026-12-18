import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

describe("adaptive navigation ViewTube wordmark", () => {
  it("stacks View and Tube on separate lines with compact top-bar side margins", () => {
    const shell = readFileSync(resolve(process.cwd(), "src/components/navigation/AdaptiveNavigationShell.tsx"), "utf8")
    const css = readFileSync(resolve(process.cwd(), "src/components/navigation/adaptive-navigation.css"), "utf8")
    const mobileCss = readFileSync(resolve(process.cwd(), "src/components/navigation/mobile-snap-navigation.css"), "utf8")
    expect(shell).toContain('<span>View</span><span>Tube</span>')
    expect(css).toContain('.vt-adaptive-shell[data-layout="top"] .vt-adaptive-nav__logo')
    expect(css).toContain('flex-direction: column')
    expect(css).toContain('padding: 2px 4px')
    expect(css).toContain('grid-template-columns: 92px minmax(0, 1fr) auto')
    expect(mobileCss).toContain('flex-direction: column')
    expect(mobileCss).toContain('padding: 0 4px')
  })
})
