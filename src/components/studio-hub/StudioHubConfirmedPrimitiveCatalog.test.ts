import { describe, expect, it } from "vitest"
import fs from "node:fs"
import path from "node:path"

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
const readStudioControlCss = () => [
  "studio-control-system.css", "studio-control-core.css", "studio-control-split.css", "studio-control-fields.css",
].map((file) => read("src/styles/" + file)).join("\n")

describe("confirmed Studio button primitive library", () => {
  it("imports the production barrel instead of re-declaring button markup", () => {
    const catalog = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx")
    expect(catalog).toContain('from "../../studio-ui"')
    expect(catalog).toContain("<StudioButton")
    expect(catalog).toContain("<StudioSplitLeftButton")
    expect(catalog).toContain('data-vt-library-component="StudioButton"')
    expect(catalog).not.toContain('heightVariant="')
  })

  it("uses the canonical five-tier lattice for button and badge geometry", () => {
    const tokens = read("src/studio-ui/tokens.ts")
    const catalog = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx")
    for (const tier of ["supreme", "standard", "compact", "mini", "micro"]) {
      expect(tokens).toContain(`${tier}: { height:`)
    }
    expect(tokens).toContain("height: 60")
    expect(tokens).toContain("height: 44")
    expect(tokens).toContain("height: 28")
    expect(tokens).toContain("height: 20")
    expect(tokens).toContain("height: 12")
    expect(catalog).toContain("STUDIO_COMPONENT_SIZE_DEFAULTS")
    expect(catalog).toContain("StudioSplitLeftBadge")
  })

  it("mounts a third confirmed-primitives toolbox without changing the other tracks", () => {
    const library = read("src/components/ToolboxUIReferenceLibrary.tsx")
    expect(library).toContain('track="hardcoded"')
    expect(library).toContain('track="primitive"')
    expect(library).toContain('track="confirmed"')
    expect(library).toContain("StudioHubConfirmedPrimitiveCatalog")
  })

  it("places split-left badge specimens in the confirmed primitive library", () => {
    const catalog = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx")
    expect(catalog).toContain("StudioSplitLeftBadge")
    expect(catalog).toContain("STANDARD · QUARTER ROW · 4×1")
    expect(catalog).toContain("COMPACT · QUARTER ROW · 4×1")
    expect(catalog).toContain("MICRO · LEFT HALF ONLY · 1×1 / 2×1 / 4×1")
    expect(catalog).toContain('tsx="src/studio-ui/primitives/StudioControls.tsx"')
    expect(catalog).toContain('css="src/styles/studio-control-system.css"')
  })

  it("documents provenance against files that exist on disk", () => {
    const catalog = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx")
    const provenancePaths = new Set([...catalog.matchAll(/(?:tsx|css)="([^"]+)"/g)].flatMap((match) => match[1].split(" + ")))
    expect(provenancePaths.size).toBeGreaterThan(0)
    for (const file of provenancePaths) {
      expect(fs.existsSync(path.resolve(process.cwd(), file)), `missing provenance file ${file}`).toBe(true)
    }
  })

  it("enforces the global size, palette, and field-focus contract", () => {
    const controls = read("src/studio-ui/primitives/StudioControls.tsx")
    const tokens = read("src/studio-ui/tokens.ts")
    const css = readStudioControlCss()
    expect(controls).toContain("STUDIO_COMPONENT_GLOBAL_DEFAULTS")
    expect(controls).toContain("globalSizeLattice")
    expect(tokens).toContain('textAlign: "left"')
    expect(tokens).toContain('focusOutlineWidth: "65% of border width"')
    expect(css).toContain('height: var(--vt-studio-control-height, 44px)')
    expect(css).toContain('border-radius: var(--vt-studio-control-radius, 6px)')
    expect(css).toContain("text-align: left")
    expect(css).toContain("box-shadow: none !important")
  })

  it("documents fixed-ratio control defaults and the shadow-free policy", () => {
    const controls = read("src/studio-ui/primitives/StudioControls.tsx")
    const css = readStudioControlCss()
    for (const rule of ["fixedRatioDefaults:", "radioButtons:", "squareIconButtons:", "circleIconButtons:", "splitIconRailColor:", "badgeTypography:", "shadowPolicy:"]) {
      expect(controls).toContain(rule)
    }
    expect(css).toContain("aspect-ratio: 1 / 1")
    expect(css).toContain("place-items: center")
    expect(css).toContain("justify-content: center")
  })
})

describe("confirmed specimen tier contract", () => {
  it("keeps all five canonical size tiers available to the specimen grid", () => {
    const grid = read("src/components/studio-hub/ConfirmedSpecimenGrid.tsx")
    const tokens = read("src/studio-ui/tokens.ts")
    expect(grid).toContain('export type SpecimenTier = "supreme" | "standard" | "compact" | "mini" | "micro"')
    expect(grid).toContain('const SPECIMEN_TIERS = ["supreme", "standard", "compact", "mini", "micro"] as const')
    for (const tier of ["supreme", "standard", "compact", "mini", "micro"]) {
      expect(tokens).toContain(tier)
      expect(grid).toContain(tier)
    }
  })
})
