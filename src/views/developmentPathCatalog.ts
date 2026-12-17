import { PAGE_REGISTRY } from "../app/pageRegistry"

export interface DevelopmentPathEntry { path: string; title: string; section: string; lifecycle: string; visibility: string; href: string; kind: "page" | "api"; description?: string }

const DYNAMIC_ROUTE_TARGETS: Record<string, string> = {
  "/tools/:toolId": "/tools/creator-canvas-os",
  "/reference-studio/:tabId": "/reference-studio/toolbox-system",
  "/bench/:benchId": "/bench/ui-system",
  "/render-bench/reference-studio/:tabId": "/render-bench/reference-studio/toolbox-system",
  "/render-bench/:benchId": "/render-bench/data-visual-audit",
}

export const DEVELOPMENT_API_PATHS = [
  {
    "path": "/api/auth-start",
    "title": "Auth start rewrite",
    "kind": "Vercel API rewrite"
  },
  {
    "path": "/api/auth/google/start",
    "title": "Google auth start rewrite",
    "kind": "Vercel API rewrite"
  },
  {
    "path": "/api/auth-callback",
    "title": "Auth callback rewrite",
    "kind": "Vercel API rewrite"
  },
  {
    "path": "/api/auth/google/callback",
    "title": "Google auth callback rewrite",
    "kind": "Vercel API rewrite"
  },
  {
    "path": "/api/auth-session",
    "title": "Auth session rewrite",
    "kind": "Vercel API rewrite"
  },
  {
    "path": "/api/auth/session",
    "title": "Auth session alias",
    "kind": "Vercel API rewrite"
  },
  {
    "path": "/api/auth-logout",
    "title": "Auth logout rewrite",
    "kind": "Vercel API rewrite"
  },
  {
    "path": "/api/auth/logout",
    "title": "Auth logout alias",
    "kind": "Vercel API rewrite"
  },
  {
    "path": "/api/youtube/:path*",
    "title": "YouTube API proxy wildcard",
    "kind": "Vercel API rewrite",
    "href": "/api/youtube/"
  },
  {
    "path": "/api/*",
    "title": "Development API proxy",
    "kind": "Vite development proxy",
    "href": "/api/"
  },
  {
    "path": "/billing/*",
    "title": "Development billing proxy",
    "kind": "Vite development proxy",
    "href": "/billing/"
  },
  {
    "path": "/api/vt-e1/render*",
    "title": "VT_E1 render proxy",
    "kind": "Vite development proxy",
    "href": "/api/vt-e1/render"
  },
  {
    "path": "/api/vt-e1/ai",
    "title": "VT_E1 AI proxy",
    "kind": "Vite development proxy"
  },
  {
    "path": "/api/vt-e1/render-svg-frames",
    "title": "VT_E1 SVG frame proxy",
    "kind": "Vite development proxy"
  }
] as const


export const DEVELOPMENT_INTERNAL_TOOL_PATHS = [
  ["creator-canvas-os", "Creator Canvas OS"],
  ["audience-loop-studio", "Audience Loop Studio"],
  ["packaging-lab-pro", "Packaging Lab Pro"],
  ["series-and-theme-generator", "Series and Theme Generator"],
  ["project-command-kanban", "Project Command Kanban"],
  ["publishing-schedule-architect", "Publishing Schedule Architect"],
  ["cinematic-analytics-lab", "Cinematic Analytics Lab"],
  ["retention-autopsy-experiment-engine", "Retention Autopsy Experiment Engine"],
  ["brain-command-center", "Brain Command Center"],
  ["workflow-chain-builder", "Workflow Chain Builder"],
  ["shorts-extraction-studio", "Shorts Extraction Studio"],
  ["creator-vault-os", "Creator Vault OS"],
] as const

export const getDevelopmentPathEntries = (): DevelopmentPathEntry[] => {
  const pages: DevelopmentPathEntry[] = PAGE_REGISTRY.map((entry) => ({
    path: entry.path, title: entry.title, section: entry.section, lifecycle: entry.lifecycle,
    visibility: entry.navigationVisibility, href: DYNAMIC_ROUTE_TARGETS[entry.path] || entry.path,
    kind: "page", description: entry.description,
  }))
  if (!pages.some((entry) => entry.path === "/capabilities")) pages.push({ path: "/capabilities", title: "Capability Hub", section: "studio", lifecycle: "lab", visibility: "hidden", href: "/capabilities", kind: "page" })
  for (const [toolId, title] of DEVELOPMENT_INTERNAL_TOOL_PATHS) pages.push({ path: "/tools/" + toolId, title, section: "system", lifecycle: "lab", visibility: "hidden", href: "/tools/" + toolId, kind: "page" })
  const infrastructure: DevelopmentPathEntry[] = DEVELOPMENT_API_PATHS.map((entry) => ({
    path: entry.path, title: entry.title, section: entry.kind, lifecycle: "infrastructure",
    visibility: "not a page", href: ("href" in entry ? entry.href : undefined) || entry.path, kind: "api",
  }))
  return [...pages, ...infrastructure]
}
