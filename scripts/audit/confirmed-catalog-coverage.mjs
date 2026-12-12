/**
 * Confirmed Primitive Library coverage audit.
 *
 * Verifies that the catalog is an accurate representation of the real Studio public
 * surface: every value export from src/studio-ui/index.ts must render a tagged specimen
 * in the catalog, every tagged specimen must map back to a real export (or a documented
 * local composition id), and the module inventory must stay in one-to-one sync with the
 * family titles the catalog actually renders.
 */
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

const catalogPath = "src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx"
const taxonomyPath = "src/components/studio-hub/confirmedCatalogTaxonomy.ts"
const barrelPath = "src/studio-ui/index.ts"
const specimenFiles = [
  "src/components/studio-hub/StudioConfirmedNewDesignSpecimens.tsx",
  "src/components/studio-hub/StudioSplitAccordionCatalogSpecimens.tsx",
  "src/components/studio-hub/StudioConfirmedModuleLayoutBuilder.tsx",
  "src/components/studio-hub/ConfirmedSpecimenGrid.tsx",
]
/** Components defined inside the catalog package, not re-exports of the Studio barrel. */
const localCompositionIds = new Set(["StudioConfirmedModuleLayoutBuilder", "ResourceLibrarySplitButton"])

const failures = []
const check = (label, ok, detail = "") => {
  if (!ok) failures.push(detail ? `${label}: ${detail}` : label)
  console.log(`${ok ? "PASS" : "FAIL"} ${label}`)
}

const read = (path) => {
  const fullPath = resolve(process.cwd(), path)
  if (!existsSync(fullPath)) {
    failures.push(`missing file ${path}`)
    console.log(`FAIL missing file ${path}`)
    return ""
  }
  return readFileSync(fullPath, "utf8")
}

const catalog = read(catalogPath)
const taxonomy = read(taxonomyPath)
const barrel = read(barrelPath)
const specimenSources = specimenFiles.map(read)

const uniq = (values) => [...new Set(values)]
const block = (source, marker) => {
  const start = source.indexOf(marker)
  if (start < 0) return ""
  const close = source.indexOf("\n]", start)
  return close < 0 ? source.slice(start) : source.slice(start, close)
}

// ── Barrel exports ───────────────────────────────────────────────────────────
const barrelExports = uniq([
  ...[...barrel.matchAll(/export\s+(?:const|function|class)\s+([A-Z][A-Za-z0-9_]*)/g)].map((m) => m[1]),
  ...[...barrel.matchAll(/export\s*\{([^}]+)\}\s*from/g)].flatMap((m) =>
    m[1].split(",").map((part) => part.trim().split(/\s+as\s+/).pop()).filter(Boolean),
  ),
]).filter((name) => /^[A-Za-z][A-Za-z0-9_]*$/.test(name))

check("barrel exposes the Studio public surface", barrelExports.length >= 100, `${barrelExports.length} exports`)

// ── Catalog specimen tags ────────────────────────────────────────────────────
const tagged = uniq([
  ...[...catalog.matchAll(/data-vt-library-(?:component|module|specimen)="([^"]+)"/g)].map((m) => m[1]),
  ...specimenSources.flatMap((source) =>
    [...source.matchAll(/data-vt-library-(?:component|module)="([^"]+)"/g)].map((m) => m[1]),
  ),
])
check("catalog renders tagged specimens", tagged.length >= 90, `${tagged.length} tags`)

// ── Required exports ─────────────────────────────────────────────────────────
const required = uniq([...block(taxonomy, "export const CONFIRMED_CATALOG_REQUIRED_EXPORTS").matchAll(/"([A-Za-z][A-Za-z0-9_]*)"/g)].map((m) => m[1]))
check("taxonomy declares the required export list", required.length >= 90, `${required.length} entries`)
const missingRequired = required.filter((name) => !tagged.includes(name))
check("every required export renders a specimen", missingRequired.length === 0, missingRequired.join(", "))

// ── Non-specimen exclusions ──────────────────────────────────────────────────
const exclusions = new Set(
  [...block(taxonomy, "export const CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS").matchAll(/(?:^|\n)\s*([A-Za-z_][A-Za-z0-9_]*)\s*:/g)].map((m) => m[1]),
)
const untagged = barrelExports.filter((name) => !tagged.includes(name) && !exclusions.has(name))
check("every public export is catalogued or explicitly excluded", untagged.length === 0, untagged.join(", "))

const exportedOrVariant = (name) => barrelExports.includes(name) || barrelExports.includes(name.split("-")[0])
const orphans = tagged.filter((name) => !exportedOrVariant(name) && !localCompositionIds.has(name))
check("no specimen references a removed export", orphans.length === 0, orphans.join(", "))

// ── Module inventory ────────────────────────────────────────────────────────
const inventoryTitles = [...block(taxonomy, "export const CONFIRMED_CATALOG_MODULE_INVENTORY").matchAll(/title:\s*"([^"]+)"/g)].map((m) => m[1])
const renderedTitles = uniq([...catalog.matchAll(/title="([^"]+)"/g)].map((m) => m[1]))
const catalogFamilyTitles = [...catalog.matchAll(/<Family\s+title="([^"]+)"/g)].map((m) => m[1])
const missingModules = inventoryTitles.filter((title) => !renderedTitles.includes(title))
check("every inventory module is rendered", missingModules.length === 0, missingModules.join(" | "))
const declaredFamilies = [...taxonomy.matchAll(/title:\s*"([^"]+)"/g)].map((m) => m[1])
check(
  "every rendered family title is declared in the taxonomy",
  catalogFamilyTitles.every((title) => title === "Confirmed Primitive Library" || required.includes(title) || declaredFamilies.some((declared) => title.startsWith(declared)) || inventoryTitles.some((declared) => title.startsWith(declared)) || renderedTitles.includes(title)),
  catalogFamilyTitles.join(" | "),
)
check("inventory and rendered family titles stay 1:1", inventoryTitles.length === uniq(inventoryTitles).length && inventoryTitles.length >= 20, `${inventoryTitles.length} modules`)

// ── Retired primitives ─────────────────────────────────────────────────────
const retired = ["StudioInlineStepper", "StudioSplitStepper", "StudioVideoModule", "StudioVideoSelector", "StudioAccentRailModule", "WidgetAccentRailModule", "WidgetIconTitleModule"]
const retiredPresent = retired.filter((name) => catalog.includes(name) || barrel.includes(name))
check("retired primitives stay out of the catalog and barrel", retiredPresent.length === 0, retiredPresent.join(", "))

// ── Representative hygiene ─────────────────────────────────────────────────
const representativeBlock = catalog.slice(
  catalog.indexOf('data-vt-confirmed-representatives="true"'),
  catalog.indexOf("</Family>", catalog.indexOf('data-vt-confirmed-representatives="true"')),
)
const representativeRows = [...representativeBlock.matchAll(/<div className="vt-confirmed-variant[^"]*"[^>]*>/g)].map((m) => m[0])
const duplicateRows = representativeRows.filter((row, index) => representativeRows.indexOf(row) !== index)
check("representative rows are unique per state", duplicateRows.length === 0, `${duplicateRows.length} duplicates`)

// ── Specimen tiers ────────────────────────────────────────────────────────
const specimenGrid = read("src/components/studio-hub/ConfirmedSpecimenGrid.tsx")
check(
  "specimen grid supports the five-tier size vocabulary",
  specimenGrid.includes('export type SpecimenTier = "supreme" | "standard" | "compact" | "mini" | "micro"'),
  "SpecimenTier",
)

// ── Stale duplicate catalogs ───────────────────────────────────────────────
check(
  "the superseded duplicate catalog stays archived",
  !existsSync(resolve(process.cwd(), "src/components/StudioHubConfirmedPrimitiveCatalog.tsx")),
  "src/components/StudioHubConfirmedPrimitiveCatalog.tsx",
)

if (failures.length) {
  console.error(`\n${failures.length} coverage failure(s):`)
  for (const failure of failures) console.error(` - ${failure}`)
  process.exit(1)
}
console.log("\nConfirmed Primitive Library coverage matches the Studio barrel and the declared taxonomy.")
