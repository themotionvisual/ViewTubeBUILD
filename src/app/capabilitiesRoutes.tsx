import React from "react"
import { Route } from "react-router-dom"
import { lazyRoute } from "./lazyRoute"
import { CAPABILITIES } from "../features/capabilities/registry"

/**
 * Drop-in routes for the 25 roadmap capability pages.
 *
 * Page module identity comes from the capability registry's canonical
 * `files.page` field. Do not derive filenames from slugs: the real page files
 * intentionally use descriptive PascalCase filenames.
 */
const hubPages = import.meta.glob("../features/capabilities/**/*Page.tsx")

// Declared before CAPABILITY_ROUTES — const declarations are not hoisted (TDZ).
const CapabilityHubLazy = lazyRoute(() => import("../features/capabilities/CapabilityHub"))

export const CAPABILITY_ROUTES = (
  <>
    <Route path="/capabilities" element={<CapabilityHubLazy />} />
    {CAPABILITIES.map((c) => (
      <Route key={c.slug} path={`/capabilities/${c.slug}`} element={<CapabilityPageLazy slug={c.slug} />} />
    ))}
  </>
)

const CAPABILITY_SOURCE_ROOT = "src/features/capabilities/"

/**
 * Resolve a registered capability to the exact path used by Vite's glob map.
 * The registry is the source of truth; slugs are route identity, not filenames.
 */
export function resolveCapabilityPageModulePath(slug: string): string {
  const capability = CAPABILITIES.find((candidate) => candidate.slug === slug)
  if (!capability) {
    throw new Error(`Unknown capability slug: ${slug}`)
  }

  const declaredPath = capability.files.page
  if (!declaredPath.startsWith(CAPABILITY_SOURCE_ROOT)) {
    throw new Error(
      `Capability page path for ${slug} must be inside ${CAPABILITY_SOURCE_ROOT} (received ${declaredPath})`,
    )
  }

  return `../features/capabilities/${declaredPath.slice(CAPABILITY_SOURCE_ROOT.length)}`
}

export function pageLoader(slug: string) {
  const path = resolveCapabilityPageModulePath(slug)
  const loader = hubPages[path]
  if (!loader) {
    throw new Error(`Capability page module not found for ${slug} (declared ${path})`)
  }
  return loader as unknown as () => Promise<{ default: React.ComponentType }>
}

function CapabilityPageLazy({ slug }: { slug: string }) {
  // useMemo keeps one lazy component instance per slug — recreating it every
  // render would remount the page on each state change.
  const Lazy = React.useMemo(() => lazyRoute(pageLoader(slug)), [slug])
  return <Lazy />
}
