import React from "react"
import { Routes, Route, Navigate, useSearchParams } from "react-router-dom"

import { lazyRoute, RouteSuspense } from "./lazyRoute"
import { isMountableSuperTool, superToolRoute } from "./superToolViewRegistry"
import { CAPABILITY_ROUTES } from "./capabilitiesRoutes"
import { BrainRouteErrorBoundary } from "./BrainRouteErrorBoundary"
import { BetaRouteGate } from "./BetaRouteGate"

// `lazyRoute` = `React.lazy` + one retry on chunk-load failure + a single
// hard-reload backstop when the retry also fails (usually a stale
// cached index.html after a Vercel deploy). This keeps the app from
// hanging on the Suspense spinner when the JS chunks the browser expects
// are no longer on the CDN.
const lazy = lazyRoute

// Dashboard was the only eagerly-imported route — pulling DashboardRebuild,
// WidgetRenderer (1292 lines), and all widget deps into the entry chunk.
// Lazy-loading it keeps ~200KB+ out of the critical path on mobile.
const Dashboard = lazy(() => import("../views/Dashboard"))
const DevelopmentPage = lazy(() => import("../views/DevelopmentPage"))
const BrainUserToolbox = lazy(() => import("../views/BrainUserToolbox"))
const BrainCapabilityWorkspace = lazy(() => import("../views/BrainCapabilityWorkspace"))
const BrainKnowledgeMemoryWorkspace = lazy(() => import("../views/BrainKnowledgeMemoryWorkspace"))

// Route-level code splitting: every top-level view is loaded on demand so the
// initial bundle only contains the shell + the first route the user lands on.
// This keeps the multi-thousand-line views (ResearchLab, PerformanceHub,
// GraphsPageCharts, ToolboxUISystem, ...) and their heavy chart/AI deps out of
// the critical path until they are actually navigated to.
const DashboardLegacy = lazy(() => import("../views/DashboardLegacy"))
const CreatorCommandCenter = lazy(() => import("../views/CreatorCommandCenter"))
const ContentPipelineVisualizer = lazy(() => import("../views/ContentPipelineVisualizer"))
const OpportunityRadarWorkspace = lazy(() => import("../views/OpportunityRadarWorkspace"))
const StudioHub = lazy(() => import("../views/StudioHub"))
const PerformanceHub = lazy(() => import("../views/PerformanceHub"))
const Channelytics = lazy(() => import("../views/Channelytics"))
const ResearchLab = lazy(() => import("../views/ResearchLab"))
const DataVisualizations = lazy(() => import("../views/DataVizualizations"))
const Settings = lazy(() => import("../views/Settings"))
const ReferenceStudio = lazy(() => import("../views/ReferenceStudio"))
const ResearchLabToolbox = lazy(() => import("../views/ResearchLabToolbox"))
const BenchExplorer = lazy(() => import("../views/bench/BenchExplorer"))
const StandaloneBench = lazy(() => import("../views/bench/StandaloneBench"))
const DataVisualMobileAudit = lazy(() => import("../views/bench/DataVisualMobileAudit"))
const EditorV1Page = lazy(() => import("../views/EditorV1Page"))
const ProjectCalendarPage = lazy(() => import("../views/ProjectCalendarPage"))
const DataTransparencyCenter = lazy(() => import("../views/DataTransparencyCenter"))
const InternalAnalyticsPanel = lazy(() => import("../views/InternalAnalyticsPanel"))
const SimpleAnalytics = lazy(() => import("../views/SimpleAnalytics"))
const MediaAnalyzer = lazy(() => import("../views/MediaAnalyzer"))
const SeoGenerator = lazy(() => import("../views/SeoGenerator"))
const VideoPublisher = lazy(() => import("../views/VideoPublisher"))
const HookGenerator = lazy(() => import("../views/HookGenerator"))
const ScriptArchitect = lazy(() =>
 import("../views/ScriptArchitect").then((module) => ({ default: module.ScriptArchitectRoute })),
)
const PackagingLabPro = lazy(() => import("../views/PackagingLabPro").then(module => ({ default: module.PackagingLabProRoute })))
const StoryboardStudio = lazy(() => import("../views/StoryboardStudio"))
const ComponentGridLab = lazy(() =>
 import("../components/ComponentGridLab").then((m) => ({ default: m.ComponentGridLab })),
)
const GraphsPage = lazy(() => import("../views/GraphsPage"))
const GraphsShortsRetentionPage = lazy(() => import("../views/GraphsShortsRetentionPage"))
const UserGuide = lazy(() => import("../views/UserGuide"))
const About = lazy(() => import("../views/About"))
const ComponentAudit = lazy(() => import("../views/debug/ComponentAudit"))
const Subscribe = lazy(() => import("../views/Subscribe"))
const VtSyncLocalAnalyticsPage = lazy(
 () => import("../features/vt-sync-local/shell/VtSyncLocalAnalyticsPage"),
)
const AIBrainCommandInterface = lazy(() => import("../views/AIBrainCommandInterface"))
const BrainControlsPage = lazy(() => import("../views/BrainControlsPage"))
const CrownControlRoom = lazy(() => import("../views/CrownControlRoom"))
const AccountConnectPage = lazy(() => import("../views/AccountConnectPage"))
const SuperToolIndex = lazy(() => import("../views/SuperToolIndex"))
const SuperToolRoute = lazy(() => import("../views/SuperToolRoute"))
const CreatorVaultOS = lazy(() => import("../views/CreatorVaultOS"))
const ResourceLibrary = lazy(() => import("../features/resource-library/ResourceLibrary"))

/**
 * Honors the legacy "/data-transparency?internalTool=<id>" address.
 *
 * Brain command actions persisted before this route existed still carry that
 * URL in localStorage, so it has to keep resolving; without the parameter this
 * is just the Data Transparency Center.
 */
const InternalToolRedirect: React.FC = () => {
 const [params] = useSearchParams()
 const requestedTool = params.get("internalTool")
 if (isMountableSuperTool(requestedTool)) {
  const commandActionId = params.get("commandActionId")
  const suffix = commandActionId ? `?commandActionId=${encodeURIComponent(commandActionId)}` : ""
  return <Navigate to={`${superToolRoute(requestedTool)}${suffix}`} replace />
 }
 return <DataTransparencyCenter />
}

export const AppRoutes: React.FC = () => {
 return (
  <RouteSuspense>
   <BetaRouteGate>
    <Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/dashboard-legacy" element={<DashboardLegacy />} />
    <Route path="/creator-command-center" element={<CreatorCommandCenter />} />
    <Route path="/content-pipeline" element={<ContentPipelineVisualizer />} />
    <Route path="/opportunity-radar" element={<OpportunityRadarWorkspace />} />
    <Route path="/studio" element={<StudioHub />} />
    <Route path="/development" element={<DevelopmentPage />} />
    <Route path="/brain/toolbox" element={<BrainRouteErrorBoundary><BrainUserToolbox /></BrainRouteErrorBoundary>} />
    <Route path="/brain/toolbox/capabilities" element={<BrainRouteErrorBoundary><BrainCapabilityWorkspace /></BrainRouteErrorBoundary>} />
    <Route path="/brain/toolbox/knowledge" element={<BrainRouteErrorBoundary><BrainKnowledgeMemoryWorkspace /></BrainRouteErrorBoundary>} />
    <Route path="/performance" element={<PerformanceHub />} />
    <Route path="/legacy/channelytics" element={<Channelytics />} />
    <Route path="/legacy/research-lab" element={<ResearchLab />} />
    <Route path="/research-lab" element={<ResearchLabToolbox />} />
    <Route path="/graphs" element={<GraphsPage />} />
    <Route path="/graphs/shorts-retention" element={<GraphsShortsRetentionPage />} />
    <Route path="/legacy/data-vizualizations" element={<DataVisualizations />} />
    <Route path="/studio/internal-analytics" element={<InternalAnalyticsPanel />} />
    <Route path="/account" element={<Settings />} />
    <Route path="/account/connect" element={<AccountConnectPage />} />
    <Route path="/settings" element={<Settings />} />
    <Route path="/subscribe" element={<Subscribe />} />
    {/* Internal super-tools. The runtime plan has always documented an address
        for these ("/data-transparency?internalTool=<id>") but nothing read the
        parameter, so every prototype was unreachable. This is that reader. */}
    <Route path="/tools" element={<SuperToolIndex />} />
    <Route path="/tools/:toolId" element={<SuperToolRoute />} />
    <Route path="/data-transparency" element={<InternalToolRedirect />} />
    <Route path="/ai-brain" element={<BrainRouteErrorBoundary><AIBrainCommandInterface /></BrainRouteErrorBoundary>} />
    <Route path="/brain-controls" element={<BrainControlsPage />} />
    <Route path="/crown" element={<CrownControlRoom />} />
    <Route path="/local-analytics" element={<VtSyncLocalAnalyticsPage />} />
    <Route path="/analytics" element={<VtSyncLocalAnalyticsPage />} />
    <Route path="/vt-sync-local" element={<VtSyncLocalAnalyticsPage />} />
    {/* Phase 3a — Intelligence Hub gets its own top-level destination so
        bookmarks / nav links / AI-suggested URLs can jump straight to
        the toolbox instead of buried in /analytics. Redirects to the
        hash anchor VtSyncIntelligenceHubGate already listens on, which
        opens the toolbox and scrolls it into view. */}
    <Route path="/intelligence" element={<Navigate to="/analytics#intelligence" replace />} />

    <Route path="/shorts" element={<Navigate to="/editor" replace />} />
    <Route path="/editor" element={<EditorV1Page />} />
    <Route path="/editor-v1" element={<Navigate to="/editor" replace />} />
    <Route path="/internal/editor-v1-legacy" element={<Navigate to="/editor" replace />} />
    <Route path="/internal/editor-dev" element={<Navigate to="/editor" replace />} />
    <Route path="/projects" element={<ProjectCalendarPage />} />
    <Route path="/project-calendar" element={<ProjectCalendarPage />} />
    <Route
     path="/reference-studio"
     element={<Navigate to="/reference-studio/toolbox-system" replace />}
    />
    <Route path="/reference-studio/:tabId" element={<ReferenceStudio />} />
    <Route path="/reference-studio-v2" element={<Navigate to="/reference-studio/charts-gallery" replace />} />
    <Route path="/stuff" element={<Navigate to="/reference-studio/stuff" replace />} />
    <Route path="/stuff/:tabId" element={<Navigate to="/reference-studio/stuff" replace />} />
    <Route path="/sources-lab" element={<Navigate to="/reference-studio/stuff" replace />} />
    <Route path="/component-catalog" element={<Navigate to="/reference-studio/component-catalog" replace />} />
    <Route path="/component-grid" element={<Navigate to="/reference-studio/component-grid" replace />} />
    <Route path="/bench/:benchId" element={<BenchExplorer />} />
    <Route
     path="/render-bench/reference-studio"
     element={<Navigate to="/render-bench/reference-studio/toolbox-system" replace />}
    />
    <Route path="/render-bench/reference-studio/:tabId" element={<ReferenceStudio />} />
    {/* Bare, deterministic Data Visual canvas audit bench. Declared before the
        catch-all bench route so it resolves to its own view. */}
    <Route path="/render-bench/data-visual-audit" element={<DataVisualMobileAudit />} />
    <Route path="/render-bench/:benchId" element={<StandaloneBench />} />
    <Route path="/user-guide" element={<UserGuide />} />
    <Route path="/about" element={<About />} />

    {/* Charts Gallery aliases -> Reference Studio */}
    <Route path="/charts-gallery" element={<Navigate to="/reference-studio/charts-gallery" replace />} />
    <Route path="/charts-gallery/master-graphs" element={<Navigate to="/reference-studio/charts-master" replace />} />
    <Route path="/charts-gallery/toolbox-preview" element={<Navigate to="/reference-studio/charts-toolbox-preview" replace />} />
    <Route
     path="/charts-gallery/research-lab"
     element={<Navigate to="/legacy/research-lab" replace />}
    />
    <Route
     path="/charts-gallery/performance-hub"
     element={<Navigate to="/performance" replace />}
    />
    <Route
     path="/charts-gallery/channelytics"
     element={<Navigate to="/legacy/channelytics" replace />}
    />
    <Route
     path="/charts-gallery/data-viz"
     element={<Navigate to="/legacy/data-vizualizations" replace />}
    />
    <Route
     path="/charts-gallery/kpi"
     element={<Navigate to="/studio/internal-analytics" replace />}
    />

    <Route path="/video-manager" element={<Navigate to="/studio" replace />} />
    <Route path="/strategy" element={<Navigate to="/studio" replace />} />
    <Route path="/vault" element={<CreatorVaultOS />} />
    <Route path="/resources" element={<ResourceLibrary />} />

    {/* Hidden Routes - Access by typing URL directly */}
    <Route path="/simple-analytics" element={<SimpleAnalytics />} />
    <Route path="/media-analyzer" element={<MediaAnalyzer />} />
    <Route path="/seo-generator" element={<SeoGenerator />} />
    <Route path="/video-publisher" element={<VideoPublisher />} />
    <Route path="/hook-generator" element={<HookGenerator />} />
    <Route path="/script-architect" element={<ScriptArchitect />} />
    <Route path="/packaging-lab-pro" element={<PackagingLabPro />} />
    <Route path="/thumbnail-studio" element={<Navigate to="/reference-studio/thumbnail-studio" replace />} />
    {/* Algorithm Architect is now an evidence-backed mode of the Brain, not a
        separate page. The component still exists for Reference Studio / bench. */}
    <Route path="/algorithm-architect" element={<Navigate to="/ai-brain?ask=algorithm-diagnosis" replace />} />
    <Route path="/storyboard-studio" element={<StoryboardStudio />} />
    <Route path="/component-grid-lab" element={<ComponentGridLab />} />
    <Route path="/audit" element={<ComponentAudit />} />

    {CAPABILITY_ROUTES}
    <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
   </BetaRouteGate>
  </RouteSuspense>
 )
}
