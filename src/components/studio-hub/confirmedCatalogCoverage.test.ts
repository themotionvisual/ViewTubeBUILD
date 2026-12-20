import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import {
  CONFIRMED_CATALOG_MODULE_INVENTORY,
  CONFIRMED_CATALOG_COMPOSITION_EXPORTS,
  CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS,
  CONFIRMED_CATALOG_REQUIRED_EXPORTS,
  classifyConfirmedCatalogTitle,
} from "./confirmedCatalogTaxonomy"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

const catalog = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx")
const newDesignSpecimens = read("src/components/studio-hub/StudioConfirmedNewDesignSpecimens.tsx")
const newDesignImplementations = {
  StudioLabeledDoubleSideToggle: read("src/studio-ui/primitives/StudioLabeledDoubleSideToggle.tsx"),
  StudioBarToggleTooltip: read("src/studio-ui/primitives/StudioBarToggleTooltip.tsx"),
  StudioTagEditorBox: read("src/studio-ui/primitives/StudioTagEditorBox.tsx"),
}
const newDesignImplementationMarkers = {
  StudioLabeledDoubleSideToggle: 'data-vt-library-component="StudioLabeledDoubleSideToggle"',
  StudioBarToggleTooltip: 'data-vt-library-component="StudioBarToggleTooltip"',
  StudioTagEditorBox: 'libraryComponentName ?? "StudioTagEditorBox"',
}
const specimenSources = [
  catalog,
  newDesignSpecimens,
  read("src/components/studio-hub/StudioSplitAccordionCatalogSpecimens.tsx"),
  read("src/components/studio-hub/StudioMultiSectionModuleCatalogSpecimen.tsx"),
  read("src/components/studio-hub/ConfirmedSpecimenGrid.tsx"),
].join("\n")

/** Value exports from the public Studio barrel — the real primitive imports. */
const publicValueExports = (() => {
  const index = read("src/studio-ui/index.ts")
  const names = new Set<string>()
  for (const match of index.matchAll(/export\s+(type\s+)?\{([^}]*)\}/g)) {
    if (match[1]) continue
    for (const raw of match[2].split(",")) {
      const name = raw.trim().split(/\s+as\s+/).pop()?.trim()
      if (name && /^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) names.add(name)
    }
  }
  return [...names].sort()
})()

const taggedComponents = new Set(
  [...specimenSources.matchAll(/data-vt-library-(?:component|module|specimen)="([A-Za-z0-9_]+)"/g)].map((match) => match[1]),
)

describe("Confirmed Primitive Library coverage of the real Studio barrel", () => {
  it("reads a non-trivial public export barrel", () => {
    expect(publicValueExports.length).toBeGreaterThan(100)
  })

  it("registers the newest building-block exports as required specimens", () => {
    expect(CONFIRMED_CATALOG_REQUIRED_EXPORTS).toEqual(expect.arrayContaining([
      "StudioLabeledDoubleSideToggle",
      "StudioBarToggleTooltip",
      "StudioTagEditorBox",
    ]))
  })

  it("mounts the new-design specimen component inside Direct Representatives", () => {
    const start = catalog.indexOf('data-vt-confirmed-representatives="true"')
    const end = catalog.indexOf("</Family>", start)
    const representatives = catalog.slice(start, end)
    expect(representatives).toContain("<ConfirmedNewDesignSpecimens")
    for (const name of ["StudioLabeledDoubleSideToggle", "StudioBarToggleTooltip", "StudioTagEditorBox"]) {
      expect(newDesignSpecimens).toContain(`data-vt-library-specimen="${name}"`)
      expect(newDesignImplementations[name as keyof typeof newDesignImplementations]).toContain(newDesignImplementationMarkers[name as keyof typeof newDesignImplementationMarkers])
    }
  })

  it("renders a catalog specimen for every public export that is not explicitly excluded", () => {
    const covered = new Set(Object.keys(CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS))
    const missing = publicValueExports.filter((name) => !covered.has(name) && !taggedComponents.has(name))
    expect(missing, `Public exports with no catalog specimen: ${missing.join(", ")}`).toEqual([])
  })

  it("provides eight additional rows to every dropdown design and keeps long menus scrollable", () => {
    const catalogSource = catalog
    const countObjectRows = (arrayName: string, fromIndex = 0) => {
      const declaration = catalogSource.indexOf(arrayName, fromIndex)
      const open = catalogSource.indexOf("[", declaration)
      const close = catalogSource.indexOf("]", open)
      return [...catalogSource.slice(open, close).matchAll(/\{\s*(?:value|id):/g)].length
    }
    const familyStart = catalogSource.indexOf("const ConfirmedStudioDropdownFamily")
    const directLegendStart = catalogSource.indexOf('<StudioLegendMultiDropdown label="VIDEOS"')
    const directLegendEnd = catalogSource.indexOf("/>", directLegendStart)
    expect(countObjectRows("const dropdownOptions =")).toBe(11)
    expect(countObjectRows("const options =", familyStart)).toBe(11)
    expect(countObjectRows("const multiOptions =", familyStart)).toBe(11)
    expect(countObjectRows("const CHEVRON_DROPDOWN_OPTIONS =")).toBe(11)
    expect([...catalogSource.slice(directLegendStart, directLegendEnd).matchAll(/\{\s*value:/g)]).toHaveLength(10)
    expect(countObjectRows("const CATALOG_DROPDOWN_VIDEOS =")).toBe(12)
    expect(catalogSource).toContain('duration: "18:42"')
    expect(catalogSource).toContain('status: "FEATURED"')
    const controlStyles = read("src/styles/studio-control-system.css")
    expect(controlStyles).toMatch(/\.vt-studio-dropdown-menu\s*\{[^}]*max-height:\s*min\(280px,\s*45vh\)[^}]*overflow-y:\s*auto/s)
    expect(controlStyles).toMatch(/\.vt-studio-legend-menu\s*\{[^}]*overflow:\s*auto/s)
    expect(controlStyles).toContain("max-height: min(280px, 45vh)")
    const videoStyles = read("src/styles/studio-video-catalog-dropdown.css")
    expect(videoStyles).toMatch(/\.vt-studio-video-catalog-menu__list\s*\{[^}]*overflow-y:\s*auto/s)
  })

  it("mounts all three chevron dropdown layouts in Direct Representatives and the dropdown family", () => {
    const start = catalog.indexOf('data-vt-confirmed-representatives="true"')
    const representatives = catalog.slice(start, catalog.indexOf("</Family>", start))
    for (const name of ["StudioChevronLeftDropdown", "StudioChevronRightDropdown", "StudioIconChevronDropdown"]) {
      expect(representatives).toContain(`data-vt-library-component="${name}"`)
    }
    const dropdownFamilyStart = catalog.indexOf("const ConfirmedStudioDropdownFamily")
    const dropdownFamilyEnd = catalog.indexOf("const ConfirmedCatalogFamilyGroups", dropdownFamilyStart)
    const dropdownFamily = catalog.slice(dropdownFamilyStart, dropdownFamilyEnd)
    for (const name of ["StudioChevronLeftDropdown", "StudioChevronRightDropdown", "StudioIconChevronDropdown"]) {
      expect(dropdownFamily).toContain(`<${name} `)
    }
  })

  it("shows the four-skin switch and choice rows in Direct Representatives", () => {
    const start = catalog.indexOf('data-vt-confirmed-representatives="true"')
    const representatives = catalog.slice(start, catalog.indexOf("</Family>", start))
    expect(representatives).toContain("<ConfirmedSwitchVariantRows />")
    expect(representatives).toContain("<ConfirmedChoiceVariantRows />")
    expect(read("src/components/studio-hub/ConfirmedSwitchVariantRows.tsx")).toContain('label: "WHITE"')
    expect(read("src/components/studio-hub/ConfirmedChoiceVariantRows.tsx")).toContain('label: "COLOR SWAP"')
  })

  it("does not tag specimens for exports that no longer exist", () => {
    const known = new Set(publicValueExports)
    // Catalog-only composition ids are local chrome, not barrel exports.
    const localCompositionIds = new Set(["StudioConfirmedModuleLayoutBuilder", "ResourceLibrarySplitButton"])
    const orphans = [...taggedComponents].filter((name) => !known.has(name) && !localCompositionIds.has(name))
    expect(orphans, `Specimens referencing removed exports: ${orphans.join(", ")}`).toEqual([])
  })

  it("omits the retired VideoSelectorRecipe from the catalog and taxonomy", () => {
    expect(catalog).not.toContain("VideoSelectorRecipe")
    expect(CONFIRMED_CATALOG_REQUIRED_EXPORTS).not.toContain("VideoSelectorRecipe")
    expect(CONFIRMED_CATALOG_MODULE_INVENTORY.some(({ title }) => title.includes("Video Selector"))).toBe(false)
  })

  it("keeps every exclusion reason explicit and non-empty", () => {
    for (const [name, reason] of Object.entries(CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS)) {
      expect(name.length, name).toBeGreaterThan(0)
      expect(reason.trim().length, name).toBeGreaterThan(4)
    }
  })

  it("declares an inventory module for every rendered family title", () => {
    const titles = [...catalog.matchAll(/<Family\s+(?:[^>]*?\s)?title="([^"]+)"/g)].map((match) => match[1])
    const inventory = CONFIRMED_CATALOG_MODULE_INVENTORY.map((item) => item.title)
    expect(inventory.slice().sort()).toEqual([...new Set(titles)].sort())
  })

  it("places every inventory module in the family its title classifies to", () => {
    for (const item of CONFIRMED_CATALOG_MODULE_INVENTORY) {
      expect(classifyConfirmedCatalogTitle(item.title), item.title).toBe(item.family)
    }
  })

  it("keeps the required representatives complete and inside the representatives module", () => {
    const start = catalog.indexOf('data-vt-confirmed-representatives="true"')
    const representatives = catalog.slice(start, catalog.indexOf("</Family>", start))
    for (const name of CONFIRMED_CATALOG_REQUIRED_EXPORTS) {
      if (CONFIRMED_CATALOG_COMPOSITION_EXPORTS.includes(name)) continue
      const isNestedNewDesign = ["StudioLabeledDoubleSideToggle", "StudioBarToggleTooltip", "StudioTagEditorBox"].includes(name)
      if (isNestedNewDesign) {
        expect(representatives, "new building-block specimen module").toContain("<ConfirmedNewDesignSpecimens")
        expect(newDesignSpecimens, name).toContain(`data-vt-library-specimen="${name}"`)
        expect(newDesignImplementations[name as keyof typeof newDesignImplementations], name).toContain(newDesignImplementationMarkers[name as keyof typeof newDesignImplementationMarkers])
      } else {
        expect(representatives, name).toContain(`data-vt-library-component="${name}"`)
      }
    }
  })

  it("renders each explicitly classified composition export outside the direct representative ledger", () => {
    for (const name of CONFIRMED_CATALOG_COMPOSITION_EXPORTS) {
      expect(catalog, name).toContain(`data-vt-library-component="${name}"`)
      expect(catalog, name).toContain(`<${name}`)
    }
  })

  it("does not repeat an identical representative row", () => {
    const start = catalog.indexOf('data-vt-confirmed-representatives="true"')
    const representatives = catalog.slice(start, catalog.indexOf("</Family>", start))
    // Each representative is one row-div. Repeated primitives are allowed only when the
    // row differs by a documented state/layout attribute (e.g. slider left/right/double).
    const rows = [...representatives.matchAll(/<div className="vt-confirmed-variant[^"]*"[^>]*>/g)].map((match) => match[0])
    const duplicated = rows.filter((row, index) => rows.indexOf(row) !== index)
    expect(duplicated, `Identical representative rows: ${duplicated.length}`).toEqual([])
  })
  it("registers all eight PR 257 Vault specimens as direct primitive representatives", () => {
    const start = catalog.indexOf('data-vt-confirmed-representatives="true"')
    const end = catalog.indexOf("</Family>", start)
    const representatives = catalog.slice(start, end)
    for (const name of [
      "StudioSplitSwitchRow", "StudioProgressBar", "StudioMeterRow", "StudioSettingsPanel",
      "StudioAssetModule", "StudioStoryboardReel", "StudioAdjustmentSliders", "StudioSubToolboxMaker",
    ]) {
      expect(representatives, name).toContain(`data-vt-library-component="${name}"`)
      expect(representatives, name).toContain(`only={["${name}"]}`)
    }
  })

  it("places all eight PR 257 Vault specimens in the correct classified family modules", () => {
    const placements = [
      ["StudioSplitSwitchRow", "Studio Split Switch Row · Left / Right Rail"],
      ["StudioProgressBar", "Progress & Health · Progress Bar + Meter Row"],
      ["StudioMeterRow", "Progress & Health · Progress Bar + Meter Row"],
      ["StudioAdjustmentSliders", "Studio Adjustment Sliders · Image Controls"],
      ["StudioSettingsPanel", "Studio Settings Panel · Vault Settings"],
      ["StudioAssetModule", "Studio Asset Module · Media / Square / Tall / Half"],
      ["StudioStoryboardReel", "Studio Storyboard Reel · Story Sequence"],
      ["StudioSubToolboxMaker", "Studio Sub-Toolbox Maker · Palette Builder"],
    ] as const
    for (const [name, title] of placements) {
      expect(catalog, name + " family placement").toContain(`title="${title.replace("&", "&amp;")}"`)
      expect(CONFIRMED_CATALOG_MODULE_INVENTORY.some((item) => item.title === title), title).toBe(true)
    }
  })

})
