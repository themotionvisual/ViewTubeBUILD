import React from "react"
import { Link } from "react-router-dom"
import {
  Activity,
  Brain,
  Database,
  FileText,
  Gauge,
  Network,
  MessageSquareText,
  Search,
  Settings2,
  ShieldCheck,
  Wrench,
} from "lucide-react"
import { BRAIN_CAPABILITY_REGISTRY } from "../../services/brain/BrainCapabilityRegistry"
import { buildCreatorBrainPromptCards } from "../../services/aiBrainCommandInterface"
import * as LegacyPromptSource from "../../services/prompts"
import { listPrompts } from "../../services/ai/promptRegistry"
import { CAPABILITIES } from "../../features/capabilities/registry"
import { SUPER_TOOLS } from "../../services/superToolRegistry"
import { ORACLE_AGENT_PROFILES } from "../../services/oracle/agents"
import { ORACLE_SKILL_SPECS } from "../../services/oracle/registry"
import { ORACLE_TOOL_CONTRACTS } from "../../services/oracle/tools"
import { ORACLE_PROMPT_TEMPLATES } from "../../services/oracle/prompts"
import { API_CAPABILITY_REGISTRY } from "../../services/youtube/apiCapabilityRegistry"
import { BRAIN_PROMPT_FAMILIES } from "../../services/brain/BrainPromptGovernance"
import { GEMINI_CANDIDATE_MODELS, GEMINI_MODEL_REGISTRY } from "../../services/geminiModelGovernance"
import { DEFAULT_BRAIN_USER_CONTROLS, getActiveBrainControlChannel, readBrainUserControls } from "../../services/brain/BrainUserControls"
import { DEFAULT_BRAIN_ENGINE_CONTROLS, readBrainEngineControls } from "../../services/brain/BrainEngineControls"
import { EVIDENCE_OWNER_COVERAGE } from "../../services/brain/EvidenceProducerRegistry"
import { BRAIN_TRACE_EVENT, listBrainTraces, type BrainTrace } from "../../services/brain/BrainTrace"
import { EVIDENCE_EPISTEMIC_STATES } from "../../services/brain/EvidenceRecord"
import { getCurrentCanonicalIntelligenceEvidence, type CanonicalIntelligenceEvidenceBundle } from "../../services/analytics-canon"
import { VT_SYNC_SNAPSHOT_UPDATED_EVENT } from "../../features/vt-sync-local"
import { listAIBrainConversationTurns, AIBRAIN_CONVERSATION_TURN_UPDATED_EVENT } from "../../services/aiBrainConversationStore"
import type { AIBrainConversationTurn } from "../../types"
import { useBrain } from "../../context/useBrain"
import { BrainEvidenceExplorer } from "../../components/brain/BrainEvidenceExplorer"
import { BrainTurnEvidenceInspector } from "../../components/brain/BrainTurnEvidenceInspector"
import { BrainDatasetHealthExplorer } from "../../components/brain/BrainDatasetHealthExplorer"
import { BRAIN_TASK_PROFILE_IDS } from "../../services/brain/BrainTaskProfileRegistry"
import { SUBTOOLBOX_RECIPES, TOOLBOX_COMPONENT_REGISTRY } from "../../components/subtoolbox/registry"
import { StudioInterModule, StudioTextInput, StudioTopSplitModule } from "../../studio-ui"

type InventoryMetric = {
  label: string
  value: number
  detail: string
}

const partialRoadmapCount = CAPABILITIES.filter((entry) => entry.classification === "C").length
const unverifiedRoadmapCount = CAPABILITIES.filter((entry) => entry.classification === "unverified").length
const selectableModels = Object.values(GEMINI_MODEL_REGISTRY).filter((entry) => entry.selectable)
const candidateModels = Object.values(GEMINI_CANDIDATE_MODELS)
const unverifiedModels = [...Object.values(GEMINI_MODEL_REGISTRY), ...candidateModels]
  .filter((entry) => entry.availability === "unverified").length
const engineValues = Object.values(DEFAULT_BRAIN_ENGINE_CONTROLS)
const engineSwitchCount = engineValues.filter((value) => typeof value === "boolean").length
const engineThresholdCount = engineValues.filter((value) => typeof value === "number").length
const evidenceOwners = Object.entries(EVIDENCE_OWNER_COVERAGE)
const liveEvidenceOwners = evidenceOwners.filter(([, entry]) => entry.status === "live")
const deferredEvidenceOwners = evidenceOwners.filter(([, entry]) => entry.status === "deferred")
const adapterReadyEvidenceOwners = evidenceOwners.filter(([, entry]) => entry.status === "adapter-ready")
const CREATOR_PROMPT_CARDS = buildCreatorBrainPromptCards()
export const LEGACY_PROMPT_EXPORTS = Object.entries(LegacyPromptSource)
  .filter(([name, value]) => typeof value === "string" && (name.endsWith("_PROMPT") || name.endsWith("_INSTRUCTIONS")))
  .map(([id, content]) => ({ id, content: String(content) }))
const RUNTIME_PROMPT_REGISTRY_ENTRIES = listPrompts()

export const filterLegacyPromptExports = (query: string = "") => {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return LEGACY_PROMPT_EXPORTS
  return LEGACY_PROMPT_EXPORTS.filter((entry) =>
    entry.id.toLowerCase().includes(normalizedQuery) || entry.content.toLowerCase().includes(normalizedQuery),
  )
}

type CapabilityInventoryEntry = {
  id: string
  title: string
  kind: "Runtime capability" | "Roadmap candidate"
  summary: string
  status: string
  details: string
  route?: string
}

export const BRAIN_CAPABILITY_INVENTORY: CapabilityInventoryEntry[] = [
  ...BRAIN_CAPABILITY_REGISTRY.map((entry) => ({
    id: entry.id,
    title: entry.label,
    kind: "Runtime capability" as const,
    summary: entry.description,
    status: `RUNTIME · MAX ${entry.maximumInvocationsPerTurn} INVOCATION(S)`,
    details: `Intents: ${entry.intents.join(", ")} · Channel data: ${entry.requiresChannelData ? "required" : "not required"} · Current research: ${entry.requiresCurrentResearch ? "required" : "not required"}`,
  })),
  ...CAPABILITIES.map((entry) => ({
    id: entry.id,
    title: entry.title,
    kind: "Roadmap candidate" as const,
    summary: entry.userValue,
    status: `ROADMAP · ${entry.classification}`,
    details: `Audit gate: ${entry.auditGate} · Data fields: ${entry.dataFields.join(", ")}`,
    route: entry.route,
  })),
]

export const filterBrainCapabilityInventory = (query: string = ""): CapabilityInventoryEntry[] => {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return BRAIN_CAPABILITY_INVENTORY
  return BRAIN_CAPABILITY_INVENTORY.filter((entry) =>
    [entry.id, entry.title, entry.kind, entry.summary, entry.status, entry.details, entry.route || ""]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  )
}

type ToolInventoryEntry = {
  id: string
  title: string
  kind: string
  summary: string
  status: string
  details: string
}

export const BRAIN_TOOL_INVENTORY: ToolInventoryEntry[] = [
  ...SUPER_TOOLS.map((entry) => ({
    id: entry.id,
    title: entry.title,
    kind: "Super Tool",
    summary: entry.summary,
    status: `${entry.status} · ${entry.visibility}`,
    details: `${entry.category} · ${entry.surface} · ${entry.routes.join(" · ")}`,
  })),
  ...ORACLE_AGENT_PROFILES.map((entry) => ({
    id: entry.agentId,
    title: entry.name,
    kind: "Oracle agent",
    summary: entry.responsibility,
    status: "PROFILE · NOT A LIVE EXECUTION CLAIM",
    details: `Tools: ${entry.allowedToolIds.join(", ")} · Output: ${entry.outputContractRef}`,
  })),
  ...ORACLE_SKILL_SPECS.map((entry) => ({
    id: entry.skillId,
    title: entry.skillId,
    kind: "Oracle skill",
    summary: entry.intent,
    status: `SKILL · ${entry.toolPermissions.join(", ")}`,
    details: `Triggers: ${entry.triggerConditions.join(", ")} · Required: ${entry.requiredInputs.join(", ")}`,
  })),
  ...ORACLE_TOOL_CONTRACTS.map((entry) => ({
    id: entry.toolId,
    title: entry.name,
    kind: "Oracle tool",
    summary: entry.description,
    status: `CONTRACT · ${entry.permission}`,
    details: `Category: ${entry.category} · Input: ${entry.inputSchemaRef} · Output: ${entry.outputSchemaRef}`,
  })),
  ...ORACLE_PROMPT_TEMPLATES.map((entry) => ({
    id: entry.templateId,
    title: entry.templateId,
    kind: "Oracle prompt",
    summary: entry.systemCore,
    status: "TEMPLATE · READ ONLY",
    details: `Agent: ${entry.agentId} · Output contract: ${entry.outputPack}`,
  })),
  ...API_CAPABILITY_REGISTRY.capabilities.map((entry) => ({
    id: entry.key,
    title: entry.key,
    kind: "YouTube API",
    summary: `${entry.sampleAction} · ${entry.endpointPattern}`,
    status: `${entry.enabled ? "ENABLED IN REGISTRY" : "DISABLED"} · ${entry.family}`,
    details: `Scopes: ${entry.requiredScopes.join(", ")} · Accounts: ${entry.supportedAccountContexts.join(", ")} · Fallback: ${entry.fallbackBehavior}`,
  })),
]

export const filterBrainToolInventory = (query: string = ""): ToolInventoryEntry[] => {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return BRAIN_TOOL_INVENTORY
  return BRAIN_TOOL_INVENTORY.filter((entry) =>
    [entry.id, entry.title, entry.kind, entry.summary, entry.status, entry.details]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  )
}

const INVENTORY_METRICS: InventoryMetric[] = [
  { label: "RUNTIME", value: BRAIN_CAPABILITY_REGISTRY.length, detail: "Canonical reasoning capabilities selected by Brain turns." },
  { label: "ROADMAP", value: CAPABILITIES.length, detail: `${partialRoadmapCount} PARTIAL PREVIEWS · ${unverifiedRoadmapCount} UNVERIFIED candidates.` },
  { label: "SUPER TOOLS", value: SUPER_TOOLS.length, detail: "Product/workbench destinations, not reasoning capabilities." },
  { label: "ORACLE", value: ORACLE_TOOL_CONTRACTS.length, detail: `${ORACLE_AGENT_PROFILES.length} agents · ${ORACLE_SKILL_SPECS.length} skills.` },
  { label: "YOUTUBE API", value: API_CAPABILITY_REGISTRY.capabilities.length, detail: "Data API, Analytics API and Reporting API adapter contracts." },
  { label: "PROMPTS", value: Object.keys(BRAIN_PROMPT_FAMILIES).length, detail: `${ORACLE_PROMPT_TEMPLATES.length} Oracle templates · {CREATOR_PROMPT_CARDS.length} creator prompt cards.` },
  { label: "MODELS", value: Object.keys(GEMINI_MODEL_REGISTRY).length + candidateModels.length, detail: `${Object.keys(GEMINI_MODEL_REGISTRY).length} registered · ${selectableModels.length} selectable · ${candidateModels.length} candidate · ${unverifiedModels} unverified.` },
  { label: "UI FAMILIES", value: TOOLBOX_COMPONENT_REGISTRY.length, detail: `${Object.keys(SUBTOOLBOX_RECIPES).length} reusable SubToolbox recipes.` },
]

const MetricCard: React.FC<{ metric: InventoryMetric }> = ({ metric }) => (
  <StudioTopSplitModule as="section" sizeVariant="compact" title={<span>{metric.label}</span>} className="min-w-0">
    <div className="grid min-w-0 gap-1 p-2">
      <p className="text-2xl font-[1000] leading-none tabular-nums">{metric.value}</p>
      <p className="text-[10px] font-bold leading-4 text-black/65">{metric.detail}</p>
    </div>
  </StudioTopSplitModule>
)




const ToolInventorySearch: React.FC<{
  query: string
  onQueryChange: (query: string) => void
  matchCount: number
  totalCount: number
}> = ({ query, onQueryChange, matchCount, totalCount }) => (
  <div data-vt-brain-tool-inventory="true" className="grid w-full min-w-0 gap-2">
    <StudioTopSplitModule
      as="section"
      sizeVariant="compact"
      split="none"
      title="SEARCH ALL TOOL CONTRACTS"
      className="w-full min-w-0"
    />
    <label className="text-[10px] font-[1000] uppercase tracking-[0.08em]" htmlFor="brain-tool-inventory-search">
      SEARCH TOOLS, AGENTS, SKILLS, PROMPTS OR API CAPABILITIES
    </label>
    <StudioTextInput
      id="brain-tool-inventory-search"
      sizeVariant="compact"
      value={query}
      onChange={(event) => onQueryChange(event.target.value)}
      placeholder="SEARCH TOOLS, AGENTS, SKILLS, PROMPTS OR API CAPABILITIES"
      aria-label="Search tools, agents, skills, prompts or API capabilities"
      className="w-full min-w-0"
    />
    <p className="text-[10px] font-bold leading-4 text-black/65">
      Read-only index across {SUPER_TOOLS.length} Super Tool records, {ORACLE_AGENT_PROFILES.length} Oracle agent profiles, {ORACLE_SKILL_SPECS.length} Oracle skills, {ORACLE_TOOL_CONTRACTS.length} Oracle tool contracts, {ORACLE_PROMPT_TEMPLATES.length} Oracle prompts and {API_CAPABILITY_REGISTRY.capabilities.length} YouTube API capabilities. {matchCount} matches of {totalCount}; open Tool Library to inspect records.
    </p>
  </div>
)

const WorkbenchLink: React.FC<{ to: string; title: string; description: string }> = ({ to, title, description }) => (
  <Link
    to={to}
    className="flex min-w-0 flex-col gap-1 border-2 border-black bg-white px-3 py-2 text-black outline-none transition-colors hover:bg-[#EAF5FF] focus-visible:ring-4 focus-visible:ring-black focus-visible:ring-offset-2"
  >
    <span className="text-[11px] font-[1000] uppercase">{title}</span>
    <span className="text-[10px] font-semibold leading-4 text-black/65">{description}</span>
  </Link>
)

const StandardModule: React.FC<{
  title: string
  description: string
  children: React.ReactNode
  defaultOpen?: boolean
}> = ({ title, description, children, defaultOpen = false }) => (
  <StudioInterModule
    title={title}
    description={description}
    sizeVariant="standard"
    defaultOpen={defaultOpen}
    collapsible
    className="w-full min-w-0"
  >
    <div className="grid min-w-0 gap-3 p-3">{children}</div>
  </StudioInterModule>
)

const SupremeModule: React.FC<{
  title: string
  description: string
  icon: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
}> = ({ title, description, icon, children, defaultOpen = false }) => (
  <StudioInterModule
    title={title}
    description={description}
    startIcon={icon}
    sizeVariant="supreme"
    defaultOpen={defaultOpen}
    collapsible
    className="w-full min-w-0"
  >
    <div className="grid w-full min-w-0 gap-3 p-2 sm:p-3">{children}</div>
  </StudioInterModule>
)

/**
 * Developer-facing discovery shell. Every count is projected from its owning
 * registry; it intentionally does not execute tools or create a second Brain runtime.
 */
const readControlSnapshot = () => {
  const activeChannel = getActiveBrainControlChannel()
  return {
    activeChannelScoped: Boolean(activeChannel),
    user: readBrainUserControls(activeChannel),
    engine: readBrainEngineControls(activeChannel),
  }
}

export const BrainDevelopmentToolbox: React.FC = () => {
  const { authState } = useBrain()
  const savedTurnsRequestRef = React.useRef(0)
  const [savedTurns, setSavedTurns] = React.useState<AIBrainConversationTurn[]>([])
  const [savedTurnsLoadState, setSavedTurnsLoadState] = React.useState<"loading" | "ready" | "error">("loading")
  const [datasetHealthBundle, setDatasetHealthBundle] = React.useState<CanonicalIntelligenceEvidenceBundle | null>(null)
  const [toolQuery, setToolQuery] = React.useState("")
  const filteredToolInventory = filterBrainToolInventory(toolQuery)
  const [capabilityQuery, setCapabilityQuery] = React.useState("")
  const filteredCapabilityInventory = filterBrainCapabilityInventory(capabilityQuery)
  const [legacyPromptQuery, setLegacyPromptQuery] = React.useState("")
  const filteredLegacyPromptExports = filterLegacyPromptExports(legacyPromptQuery)
  const [controlSnapshot, setControlSnapshot] = React.useState(readControlSnapshot)
  const [traces, setTraces] = React.useState<BrainTrace[]>(() => {
    const activeChannel = getActiveBrainControlChannel()
    return activeChannel ? listBrainTraces(activeChannel) : []
  })

  React.useEffect(() => {
    const refreshTraces = () => {
      const activeChannel = getActiveBrainControlChannel()
      setTraces(activeChannel ? listBrainTraces(activeChannel) : [])
    }
    window.addEventListener(BRAIN_TRACE_EVENT, refreshTraces)
    window.addEventListener("vt_brain_active_control_channel_changed", refreshTraces)
    refreshTraces()
    return () => {
      window.removeEventListener(BRAIN_TRACE_EVENT, refreshTraces)
      window.removeEventListener("vt_brain_active_control_channel_changed", refreshTraces)
    }
  }, [])

  React.useEffect(() => {
    let disposed = false
    const refreshTurns = async () => {
      const requestId = ++savedTurnsRequestRef.current
      const channelId = getActiveBrainControlChannel()
      if (!channelId) {
        setSavedTurns([])
        setSavedTurnsLoadState("ready")
        return
      }
      setSavedTurnsLoadState("loading")
      try {
        const turns = await listAIBrainConversationTurns({ channelId, limit: 20 })
        if (disposed || requestId !== savedTurnsRequestRef.current || getActiveBrainControlChannel() !== channelId) return
        setSavedTurns(turns.filter((turn) => turn.channelId === channelId))
        setSavedTurnsLoadState("ready")
      } catch {
        if (disposed || requestId !== savedTurnsRequestRef.current || getActiveBrainControlChannel() !== channelId) return
        setSavedTurns([])
        setSavedTurnsLoadState("error")
      }
    }
    const onTurnUpdated = (event: Event) => {
      const turn = (event as CustomEvent<AIBrainConversationTurn>).detail
      const activeChannel = getActiveBrainControlChannel()
      if (!turn?.channelId || turn.channelId === activeChannel) void refreshTurns()
    }
    window.addEventListener(AIBRAIN_CONVERSATION_TURN_UPDATED_EVENT, onTurnUpdated)
    window.addEventListener("vt_brain_active_control_channel_changed", refreshTurns)
    void refreshTurns()
    return () => {
      disposed = true
      savedTurnsRequestRef.current += 1
      window.removeEventListener(AIBRAIN_CONVERSATION_TURN_UPDATED_EVENT, onTurnUpdated)
      window.removeEventListener("vt_brain_active_control_channel_changed", refreshTurns)
    }
  }, [])

  React.useEffect(() => {
    const refreshDatasetHealth = () => {
      try { setDatasetHealthBundle(getCurrentCanonicalIntelligenceEvidence()) }
      catch { setDatasetHealthBundle(null) }
    }
    window.addEventListener(VT_SYNC_SNAPSHOT_UPDATED_EVENT, refreshDatasetHealth)
    window.addEventListener("vt_brain_active_control_channel_changed", refreshDatasetHealth)
    refreshDatasetHealth()
    return () => {
      window.removeEventListener(VT_SYNC_SNAPSHOT_UPDATED_EVENT, refreshDatasetHealth)
      window.removeEventListener("vt_brain_active_control_channel_changed", refreshDatasetHealth)
    }
  }, [])

  React.useEffect(() => {
    const refresh = () => setControlSnapshot(readControlSnapshot())
    window.addEventListener("vt_brain_user_controls_changed", refresh)
    window.addEventListener("vt_brain_engine_controls_changed", refresh)
    window.addEventListener("vt_brain_active_control_channel_changed", refresh)
    return () => {
      window.removeEventListener("vt_brain_user_controls_changed", refresh)
      window.removeEventListener("vt_brain_engine_controls_changed", refresh)
      window.removeEventListener("vt_brain_active_control_channel_changed", refresh)
    }
  }, [])
  return (
  <section
    aria-label="Brain Development Toolbox"
    data-vt-brain-development-toolbox="true"
    className="w-full min-w-0"
  >
    <header className="mb-3 grid min-w-0 gap-1">
      <h2 id="development-brain-toolbox" className="text-xl font-[1000] uppercase tracking-tight">BRAIN DEVELOPMENT TOOLBOX</h2>
      <p className="text-[10px] font-black uppercase tracking-[0.12em] text-black/60">
        System discovery · capability radar · tools · prompts · evidence · traces · models · controls
      </p>
    </header>

    <ToolInventorySearch
      query={toolQuery}
      onQueryChange={setToolQuery}
      matchCount={filteredToolInventory.length}
      totalCount={BRAIN_TOOL_INVENTORY.length}
    />

    <div className="grid w-full min-w-0 grid-cols-1 gap-3">
      <SupremeModule
        title="BRAIN OVERVIEW"
        description="Live registry inventory and current operational limitations."
        icon={<Brain aria-hidden="true" />}
        defaultOpen
      >
        <StandardModule
          title="SYSTEM INVENTORY"
          description="Source-backed counts from the owning registries."
          defaultOpen
        >
          <p className="text-xs font-bold leading-5 text-black/70">
            A registered item is not automatically an operational feature. Each count below comes from its owning registry.
          </p>
          <div className="grid min-w-0 grid-cols-1 gap-2 xl:grid-cols-4">
            {INVENTORY_METRICS.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
          </div>
        </StandardModule>
        <StandardModule title="EXISTING CANONICAL DESTINATIONS" description="Reuse the creator workspace and existing controls instead of creating duplicate destinations." defaultOpen>
          <div className="grid min-w-0 grid-cols-1 gap-2">
            <WorkbenchLink to="/ai-brain" title="CREATOR BRAIN" description="Canonical chat, profile, learning and access workspace." />
            <WorkbenchLink to="/brain-controls" title="BRAIN CONTROLS" description="Creator policy, data access and engine settings." />
            <WorkbenchLink to="/capabilities" title="CAPABILITY HUB" description="Roadmap capability candidates and hidden lab pages." />
          </div>
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="FRONTEND CONTROL SYSTEM"
        description="The Development page reuses the canonical Studio Controls and component reference libraries."
        icon={<Settings2 aria-hidden="true" />}
      >
        <StandardModule title="STUDIO CONTROL CONTRACT" description="Use the shared size ladder, split geometry and global primitive defaults." defaultOpen>
          <div className="grid min-w-0 gap-1">
            {[
              ["SIZE LADDER", "Supreme 60 · Standard 44 · Compact 28 · Mini 20 · Micro 12"],
              ["CANONICAL MODULES", "Supreme full-width intermodules · Standard inner collapsible modules"],
              ["INPUTS", "StudioTextInput · StudioTextArea · StudioNumberInput · StudioSliderInput"],
              ["ACTIONS", "StudioButton · StudioSquareIconButton · StudioSplitTwoLineButton · StudioWordToggle"],
              ["BINARY + CHOICE", "Studiotoggle · Studioswitch · StudioChoice · StudioRadio · StudioCheckbox"],
              ["STATE + FEEDBACK", "StudioBrainStatusBadge · StudioCloseableBadge · StudioSpectrumTag"],
            ].map(([title, detail]) => (
              <article key={title} className="grid min-w-0 gap-1 border border-black p-2">
                <p className="text-[10px] font-[1000] uppercase">{title}</p>
                <p className="break-words text-[9px] font-semibold leading-4 text-black/65">{detail}</p>
              </article>
            ))}
          </div>
          <WorkbenchLink to="/development#development-component-libraries" title="OPEN COMPONENT LIBRARIES" description="Jump to the existing Toolbox UI Reference Library and Studio Controls Reconstruction Library below." />
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="CHAT INTERFACE"
        description="Developer inspection of the existing creator-facing conversation surface; no duplicate chat runtime."
        icon={<MessageSquareText aria-hidden="true" />}
      >
        <StandardModule title="CANONICAL CREATOR CHAT" description="The /ai-brain workspace owns conversation, context, response and creator handoff." defaultOpen>
          <p className="text-xs font-bold leading-5 text-black/70">
            The existing AIBrainCommandInterface uses runBrainTask and the canonical Brain conversation store. The Development Toolbox inspects this surface and links to it; it does not create another chat session store or model entry point.
          </p>
          <div className="grid min-w-0 gap-2">
            {[
              ["CONVERSATION + COMPOSER", "BrainComposerDock · BrainChatShell · BrainComposerBar · BrainChatMessageShell · ChatConversationViewport"],
              ["CONTEXT + NAVIGATION", "BrainWorkspaceNavigation · BrainContextRail · BrainPageTabs · BrainProfileCoverageChecklist"],
              ["PROMPTS + CAPABILITIES", "BrainPromptLibrary · BrainCapabilityBrowser · BrainQuestionPrompt"],
              ["EVIDENCE + ANSWER", "BrainTurnEvidenceRibbon · BrainClaimEvidence · BrainAnswerModuleGrid · BrainConfidenceChip"],
              ["RUNTIME + HANDOFF", "BrainRuntimePanel · BrainWorkflowRunPanel · workflow recommendation handoff"],
              ["LEARNING + CORRECTION", "BrainJournalDialog · BrainContextCorrectionDialog · answer usefulness and interaction feedback"],
              ["RESPONSIVE INPUT", "Visual viewport sizing · persisted composer draft · mobile-aware conversation scrolling"],
            ].map(([title, detail]) => (
              <article key={title} className="grid min-w-0 gap-1 border border-black p-2">
                <p className="text-[10px] font-[1000] uppercase">{title}</p>
                <p className="break-words text-[9px] font-semibold leading-4 text-black/65">{detail}</p>
              </article>
            ))}
          </div>
          <WorkbenchLink to="/ai-brain" title="OPEN CANONICAL BRAIN CHAT" description="Launch the existing creator conversation interface and its integrated controls." />
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="BRAIN SYSTEM MAP"
        description="Follow the canonical request, context, evidence, execution and learning path."
        icon={<Network aria-hidden="true" />}
      >
        <StandardModule title="TURN LIFECYCLE" description="One reasoning runtime, with canonical domain owners and evidence receipts.">
          <ol className="grid min-w-0 gap-2">
            {[
              ["01 / CREATOR INTERFACE", "Chat, profile, learning and access remain in the existing /ai-brain workspace."],
              ["02 / ORCHESTRATION", "BrainOrchestrator coordinates task profile, capability selection, context and model routing."],
              ["03 / CONTEXT + EVIDENCE", "BrainContextBroker and CreatorContextResolver assemble scoped context and typed evidence."],
              ["04 / PROMPT + MODEL", "Prompt family, task instructions and model gateway produce the governed request."],
              ["05 / TOOLS + HANDOFFS", "Super Tools, Oracle contracts and YouTube API adapters remain distinct tool surfaces."],
              ["06 / RECEIPTS + LEARNING", "Trace, ToolReceipt, outcomes, evaluation and reviewed learning retain provenance."],
            ].map(([title, detail]) => (
              <li key={title} className="grid min-w-0 gap-1 border-l-[3px] border-black pl-3">
                <span className="text-[10px] font-[1000] uppercase">{title}</span>
                <span className="text-[10px] font-semibold leading-4 text-black/65">{detail}</span>
              </li>
            ))}
          </ol>
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="CAPABILITY RADAR"
        description="Runtime reasoning capabilities are not the same thing as roadmap page candidates."
        icon={<Search aria-hidden="true" />}
      >
        <StandardModule title="RUNTIME VS ROADMAP" description="Two registries with different jobs and different lifecycle states." defaultOpen>
          <p className="text-sm font-[1000] tabular-nums">{BRAIN_CAPABILITY_REGISTRY.length} runtime capabilities</p>
          <p className="text-xs font-bold leading-5 text-black/70">
            {CAPABILITIES.length} roadmap candidates · {partialRoadmapCount} PARTIAL PREVIEWS · {unverifiedRoadmapCount} UNVERIFIED. The roadmap scaffold is not the canonical runtime capability registry.
          </p>
          <WorkbenchLink to="/capabilities" title="OPEN CAPABILITY HUB" description="Inspect the 25 roadmap candidates, their route pages and rollout flags." />
          <StandardModule title="SEARCH CAPABILITIES" description="Inspect the canonical runtime capability registry and the separate roadmap scaffold." defaultOpen>
            <StudioTextInput
              aria-label="Search capability inventory"
              placeholder="SEARCH RUNTIME OR ROADMAP CAPABILITIES"
              value={capabilityQuery}
              onChange={(event) => setCapabilityQuery(event.target.value)}
              sizeVariant="standard"
              className="w-full min-w-0"
            />
            <div data-vt-brain-capability-inventory="true" className="grid min-w-0 gap-2">
              <p className="text-[9px] font-black uppercase">{filteredCapabilityInventory.length} / {BRAIN_CAPABILITY_INVENTORY.length} SOURCE RECORDS</p>
              {filteredCapabilityInventory.length === 0 ? (
                <p className="border-2 border-black p-3 text-xs font-bold">No capability records match this search.</p>
              ) : filteredCapabilityInventory.map((entry) => (
                <article key={`${entry.kind}:${entry.id}`} className="grid min-w-0 gap-1 border-2 border-black p-2">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-[1000] uppercase">{entry.title}</span>
                    <span className="text-[9px] font-black uppercase">{entry.kind}</span>
                  </div>
                  <p className="text-[10px] font-semibold leading-4 text-black/70">{entry.summary}</p>
                  <p className="text-[9px] font-black">{entry.status}</p>
                  <p className="break-words text-[9px] font-semibold text-black/60">{entry.details}</p>
                  {entry.route ? <Link to={entry.route} className="text-[9px] font-black underline">OPEN CANDIDATE PAGE · {entry.route}</Link> : null}
                  <p className="break-all text-[8px] font-bold text-black/50">SOURCE ID: {entry.id}</p>
                </article>
              ))}
            </div>
          </StandardModule>
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="TOOL LIBRARY"
        description="Separate product tools, editor agents, API adapters and UI composition recipes."
        icon={<Wrench aria-hidden="true" />}
      >
        <StandardModule title="PRODUCT TOOLS + ORACLE" description="Super Tools and Oracle have distinct registries and execution contracts." defaultOpen>
          <p className="text-xs font-bold leading-5">
            {SUPER_TOOLS.length} Super Tool definitions · {ORACLE_AGENT_PROFILES.length} Oracle agents · {ORACLE_SKILL_SPECS.length} Oracle skills · {ORACLE_TOOL_CONTRACTS.length} Oracle tool contracts · {API_CAPABILITY_REGISTRY.capabilities.length} YouTube API capabilities.
          </p>
          <p className="text-xs font-bold leading-5 text-black/70">
            Oracle's current manual job runner is a DETERMINISTIC SIMULATION, not a live model-backed multi-agent executor. UI composition recipes and component families are not executable Brain tools.
          </p>
          <WorkbenchLink to="/tools" title="OPEN SUPER TOOL INDEX" description="Browse mounted product tools and workbench destinations." />
        </StandardModule>
        <StandardModule title="TOOL CONTRACT RESULTS" description="Filtered read-only records. Search from the global field above." defaultOpen>
          <div data-vt-brain-tool-inventory-results="true" className="grid min-w-0 gap-2">
            <p className="text-[10px] font-black uppercase tracking-wide">{filteredToolInventory.length} / {BRAIN_TOOL_INVENTORY.length} SOURCE RECORDS</p>
            {filteredToolInventory.length === 0 ? (
              <p className="border-2 border-black p-3 text-xs font-bold">No source records match this search.</p>
            ) : filteredToolInventory.map((entry) => (
              <article key={`${entry.kind}:${entry.id}`} className="grid min-w-0 gap-1 border-2 border-black p-3">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <h4 className="min-w-0 text-[11px] font-[1000] uppercase">{entry.title}</h4>
                  <span className="text-[9px] font-black uppercase">{entry.kind}</span>
                </div>
                <p className="text-[10px] font-bold leading-4 text-black/70">{entry.summary}</p>
                <p className="text-[9px] font-black uppercase">{entry.status}</p>
                <p className="break-words text-[9px] font-semibold leading-4 text-black/60">{entry.details}</p>
                <p className="break-all text-[8px] font-bold text-black/50">SOURCE ID: {entry.id}</p>
              </article>
            ))}
          </div>
        </StandardModule>
        <StandardModule title="UI COMPOSITION LIBRARY" description="SubToolbox recipes and component families describe interface composition, not AI execution.">
          <p className="text-xs font-bold leading-5">
            {TOOLBOX_COMPONENT_REGISTRY.length} component families · {Object.keys(SUBTOOLBOX_RECIPES).length} recipes.
          </p>
          <p className="text-xs font-bold leading-5 text-black/70">
            Recipe states currently include ready, prototype and migrating. These entries must not appear as Brain-executable tools.
          </p>
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="PROMPT STUDIO"
        description="Source-aware prompt inventory; editing stays disabled until a governed write path exists."
        icon={<FileText aria-hidden="true" />}
      >
        <StandardModule title="PROMPT SOURCES" description="Different prompt registries and compilers remain separately identifiable." defaultOpen>
          <p className="text-xs font-bold leading-5">
            {Object.keys(BRAIN_PROMPT_FAMILIES).length} Brain prompt families · {ORACLE_PROMPT_TEMPLATES.length} Oracle templates.
          </p>
          <p className="text-xs font-bold leading-5 text-black/70">
            Task profiles, creator prompt cards, legacy Gemini exports and the Video Director compiler are separate sources. This overview does not treat them as one editable prompt database.
          </p>
          <StandardModule title="PROMPT FAMILY DIRECTORY" description="Governed Brain family metadata from BrainPromptGovernance." defaultOpen>
            <p className="text-[9px] font-black uppercase">READ ONLY · EDITING NOT ENABLED · SOURCE: BrainPromptGovernance</p>
            <div className="grid min-w-0 gap-2">
              {Object.values(BRAIN_PROMPT_FAMILIES).map((family) => (
                <article key={family.id} className="grid min-w-0 gap-1 border-2 border-black p-2">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-[1000] uppercase">{family.id}</span>
                    <span className="text-[9px] font-black">{family.version}</span>
                  </div>
                  <p className="text-[10px] font-semibold leading-4 text-black/70">{family.purpose}</p>
                  <p className="break-words text-[9px] font-bold"><span className="font-[1000]">REQUIRED CONTEXT:</span> {family.requiredContext.join(" · ")}</p>
                  <p className="break-words text-[9px] font-bold"><span className="font-[1000]">USEFUL CONTEXT:</span> {family.usefulContext.join(" · ")}</p>
                  <p className="break-words text-[9px] font-bold"><span className="font-[1000]">FORBIDDEN CONTEXT:</span> {family.forbiddenContext.join(" · ")}</p>
                  <p className="break-words text-[9px] font-bold"><span className="font-[1000]">OUTPUT CONTRACT:</span> {family.outputContract}</p>
                  <p className="break-words text-[9px] font-semibold text-black/60"><span className="font-[1000]">VALIDATION:</span> {family.validation.join(" · ")}</p>
                </article>
              ))}
            </div>
          </StandardModule>
          <StandardModule title="CREATOR PROMPT CARDS" description="The current creator-facing launcher cards from aiBrainCommandInterface." defaultOpen>
            <p className="text-[9px] font-black uppercase">READ ONLY · {CREATOR_PROMPT_CARDS.length} SOURCE CARDS · HAND OFF THROUGH /AI-BRAIN</p>
            <div className="grid min-w-0 gap-2">
              {CREATOR_PROMPT_CARDS.map((card) => (
                <article key={card.id} className="grid min-w-0 gap-1 border-2 border-black p-2">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-[1000] uppercase">{card.label}</span>
                    <span className="text-[9px] font-black uppercase">{card.category}</span>
                  </div>
                  <p className="text-[10px] font-semibold leading-4 text-black/70">{card.prompt}</p>
                  <p className="break-all text-[8px] font-bold text-black/50">SOURCE ID: {card.id}</p>
                </article>
              ))}
            </div>
            <WorkbenchLink to="/ai-brain" title="OPEN CREATOR PROMPT LAUNCHER" description="Select a prompt and send it through the canonical Brain chat." />
          </StandardModule>
          <StandardModule title="TASK PROFILE ROUTER" description="The resolver's canonical profile IDs are exported from BrainTaskProfileRegistry.">
            <p className="text-[9px] font-black uppercase">RESOLVED BY THE EXISTING TASK PROFILE ROUTER · NOT A SECOND PROMPT REGISTRY</p>
            <div className="grid min-w-0 gap-1">
              {BRAIN_TASK_PROFILE_IDS.map((profileId) => (
                <p key={profileId} className="break-words border border-black px-2 py-1 text-[9px] font-black">{profileId}</p>
              ))}
            </div>
          </StandardModule>
          <StandardModule title="RUNTIME PROMPT REGISTRY" description="The versioned prompt registry API is distinct from the prompt-family governance map.">
            <p className="text-xs font-bold leading-5">{RUNTIME_PROMPT_REGISTRY_ENTRIES.length} registered runtime prompt entries.</p>
            {RUNTIME_PROMPT_REGISTRY_ENTRIES.length === 0 ? (
              <p className="text-[10px] font-semibold leading-4 text-black/65">The registry API supports versioned registration and variable-checked rendering, but its current runtime listing is empty. No production registration caller was found in the audited source search; this is not yet the active unified prompt store.</p>
            ) : RUNTIME_PROMPT_REGISTRY_ENTRIES.map((entry) => (
              <article key={`${entry.id}:v${entry.version}`} className="grid min-w-0 gap-1 border border-black p-2">
                <p className="text-[10px] font-black uppercase">{entry.id} · VERSION {entry.version}</p>
                <p className="text-[9px] font-semibold">{entry.description || "No description registered."}</p>
                <p className="break-words text-[9px] font-semibold text-black/60">REQUIRED VARIABLES: {entry.requiredVariables?.join(" · ") || "none declared"}</p>
              </article>
            ))}
          </StandardModule>
          <StandardModule title="LEGACY PROMPT EXPORTS" description="Compatibility prompt constants and aliases from src/services/prompts.ts. Read-only source view; reachability is not implied." defaultOpen>
            <StudioTextInput
              aria-label="Search legacy prompt exports"
              placeholder="SEARCH LEGACY PROMPT NAME OR CONTENT"
              value={legacyPromptQuery}
              onChange={(event) => setLegacyPromptQuery(event.target.value)}
              sizeVariant="standard"
              className="w-full min-w-0"
            />
            <p className="text-[9px] font-black uppercase">{filteredLegacyPromptExports.length} / {LEGACY_PROMPT_EXPORTS.length} LEGACY EXPORTS</p>
            <div className="grid min-w-0 gap-1">
              {filteredLegacyPromptExports.length === 0 ? (
                <p className="border-2 border-black p-3 text-xs font-bold">No legacy prompt exports match this search.</p>
              ) : filteredLegacyPromptExports.map((legacyPrompt) => (
                <StudioInterModule
                  key={legacyPrompt.id}
                  title={`${legacyPrompt.id} · ${legacyPrompt.content.length} CHARS`}
                  description="LEGACY SOURCE EXPORT · READ ONLY"
                  sizeVariant="compact"
                  defaultOpen={false}
                  collapsible
                  className="w-full min-w-0"
                >
                  <pre className="whitespace-pre-wrap break-words p-2 text-[9px] font-semibold leading-4">{legacyPrompt.content}</pre>
                </StudioInterModule>
              ))}
            </div>
          </StandardModule>
          <StandardModule title="PROMPT TEMPLATE SOURCES" description="Oracle templates are separate records with system, domain, channel, task and output packs.">
            <div className="grid min-w-0 gap-2">
              {ORACLE_PROMPT_TEMPLATES.map((template) => (
                <article key={template.templateId} className="grid min-w-0 gap-1 border border-black p-2">
                  <p className="text-[10px] font-black uppercase">{template.templateId} · {template.agentId}</p>
                  <p className="text-[9px] font-semibold leading-4"><span className="font-[1000]">SYSTEM CORE:</span> {template.systemCore}</p>
                  <p className="text-[9px] font-semibold leading-4"><span className="font-[1000]">DOMAIN PACK:</span> {template.domainPack}</p>
                  <p className="text-[9px] font-semibold leading-4"><span className="font-[1000]">CHANNEL PACK:</span> {template.channelPackTemplate}</p>
                  <p className="text-[9px] font-semibold leading-4"><span className="font-[1000]">TASK PACK:</span> {template.taskPackTemplate}</p>
                  <p className="text-[9px] font-semibold leading-4 text-black/60"><span className="font-[1000]">OUTPUT PACK:</span> {template.outputPack}</p>
                </article>
              ))}
            </div>
          </StandardModule>
          <WorkbenchLink to="/ai-brain" title="OPEN CREATOR PROMPT LAUNCHER" description="Use the existing prompt launcher and hand off into the canonical Brain conversation." />
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="EVIDENCE CENTER"
        description="Inspect source coverage, evidence readiness, provenance and missing inputs."
        icon={<Database aria-hidden="true" />}
      >
        <StandardModule title="EVIDENCE COVERAGE" description="The evidence architecture distinguishes live producers from deferred owners." defaultOpen>
          <p className="text-xs font-bold leading-5">
            {evidenceOwners.length} canonical owners · {liveEvidenceOwners.length} live producers · {deferredEvidenceOwners.length} deferred owners · {adapterReadyEvidenceOwners.length} adapter-ready.
          </p>
          <p className="text-xs font-bold leading-5 text-black/70">
            Evidence records retain source, scope, canonical IDs and limitations. Missing evidence remains unknown; this toolbox must not synthesize it or promote learning.
          </p>
          <StandardModule title="EVIDENCE OWNER COVERAGE" description="Current source-level coverage decisions from EvidenceProducerRegistry." defaultOpen>
            <div className="grid min-w-0 gap-2">
              {evidenceOwners.map(([owner, entry]) => (
                <article key={owner} className="grid min-w-0 gap-1 border-2 border-black p-2">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-[1000] uppercase">{owner}</span>
                    <span className="text-[9px] font-black uppercase">{entry.status === "live" ? "LIVE PRODUCER" : entry.status === "deferred" ? "DEFERRED OWNER" : "ADAPTER READY"}</span>
                  </div>
                  <p className="text-[9px] font-black">REGISTRY {entry.registryId}</p>
                  <p className="text-[10px] font-semibold leading-4 text-black/70">{entry.reason}</p>
                  {entry.producerFile ? <p className="break-all text-[8px] font-bold text-black/50">PRODUCER: {entry.producerFile}</p> : null}
                  {entry.testFile ? <p className="break-all text-[8px] font-bold text-black/50">TEST: {entry.testFile}</p> : null}
                </article>
              ))}
            </div>
          </StandardModule>
          <StandardModule title="EPISTEMIC STATES" description="The canonical record vocabulary must remain visible wherever evidence is inspected.">
            <div className="grid min-w-0 grid-cols-1 gap-1">
              {EVIDENCE_EPISTEMIC_STATES.map((state) => (
                <p key={state} className="border border-black px-2 py-1 text-[9px] font-black">{state}</p>
              ))}
            </div>
            <p className="text-[10px] font-semibold leading-4 text-black/65">Missing is never zero. Stale, missing and conflicting records cannot be presented as usable current evidence. Inferred, hypothesis and estimate are not measured facts.</p>
          </StandardModule>
          <StandardModule title="TRACE-BOUND EVIDENCE EXPLORER" description="Inspect typed records, provenance and scope on existing operation traces." defaultOpen>
            <BrainEvidenceExplorer activeChannelId={getActiveBrainControlChannel()} traces={traces} />
          </StandardModule>
          <StandardModule title="SAVED TURN EVIDENCE INSPECTOR" description="Inspect the exact saved model-input receipt, source reads and question plan." defaultOpen>
            <BrainTurnEvidenceInspector activeChannelId={getActiveBrainControlChannel()} turns={savedTurns} loadState={savedTurnsLoadState} />
          </StandardModule>
          <StandardModule title="VT-SYNC DATASET HEALTH EXPLORER" description="Inspect the canonical dataset manifest and its channel-bound snapshot health." defaultOpen>
            <BrainDatasetHealthExplorer activeChannelId={getActiveBrainControlChannel()} bundle={datasetHealthBundle} authenticatedChannel={{ channelId: authState.channelId, channelHandle: authState.channelHandle }} />
          </StandardModule>
          <WorkbenchLink to="/ai-brain?tab=chat" title="OPEN EVIDENCE-AWARE BRAIN" description="Inspect evidence-backed answers in the existing creator workspace." />
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="TRACE INSPECTOR"
        description="Trace the request, selected capability, prompt, model, evidence and output receipt."
        icon={<Activity aria-hidden="true" />}
      >
        <StandardModule title="TRACE STORAGE + PROVENANCE" description="Trace durability is limited until a server-backed sink is installed." defaultOpen>
          <p className="text-xs font-bold leading-5">Current trace history is BROWSER-LOCAL with a 200-RECORD CAP.</p>
          <p className="text-xs font-bold leading-5 text-black/70">
            No production server-backed trace sink installation was found. The inspector must show local retention and unresolved provenance joins rather than claiming a durable audit history.
          </p>
          <StandardModule title="TRACE HISTORY" description="Recent trace receipts for the active channel only." defaultOpen>
          <div data-vt-brain-trace-inspector="true" className="grid min-w-0 gap-2">
            <p className="text-[9px] font-black uppercase">CHANNEL-SCOPED TRACE VIEW · {traces.length} RECORDS</p>
            {!getActiveBrainControlChannel() ? (
              <p className="border-2 border-black p-3 text-[10px] font-bold">Select an active Brain channel to inspect its traces. Cross-channel trace listing is intentionally disabled.</p>
            ) : traces.length === 0 ? (
              <p className="border-2 border-black p-3 text-[10px] font-bold">No trace records are available for the active channel on this device.</p>
            ) : traces.slice(0, 10).map((trace) => (
              <article key={trace.id} className="grid min-w-0 gap-1 border-2 border-black p-2">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-[1000] uppercase">{trace.kind} · {trace.status}</span>
                  <span className="text-[9px] font-black">{new Date(trace.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-[10px] font-semibold leading-4">{trace.intent || "No intent recorded"}</p>
                <p className="break-words text-[9px] font-semibold text-black/70">CAPABILITIES: {trace.capabilitiesInvoked.join(" · ") || "none recorded"}</p>
                <p className="text-[9px] font-semibold text-black/70">EVIDENCE: {trace.evidence.returned.length} returned · {trace.evidence.missing.length} missing · CONTEXT: {trace.context.tokensEstimated} estimated tokens</p>
                <p className="break-words text-[9px] font-semibold text-black/70">MODEL: requested {trace.modelRequested || "unknown"} · served {trace.modelServed || "unknown"} · {trace.modelIdentityStatus || "identity status unknown"}</p>
                {trace.outputRef ? <p className="break-all text-[9px] font-bold">OUTPUT REF: {trace.outputRef}</p> : null}
                {trace.failureReason ? <p className="break-words text-[9px] font-bold">FAILURE: {trace.failureReason}</p> : null}
                <p className="break-all text-[8px] font-bold text-black/50">TRACE ID: {trace.id}</p>
              </article>
            ))}
          </div>
          </StandardModule>
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="MODEL & PROVIDER"
        description="Inspect model catalogue, routing, credential state and requested-versus-served identity."
        icon={<Gauge aria-hidden="true" />}
      >
        <StandardModule title="MODEL AVAILABILITY" description="Selectable models, candidates and provider verification are different states." defaultOpen>
          <p className="text-xs font-bold leading-5">
            {selectableModels.length} selectable models · {candidateModels.length} candidate models · {unverifiedModels} unverified availability records.
          </p>
          <p className="text-xs font-bold leading-5 text-black/70">
            Legacy application pricing values are estimates, not provider-verified prices. Credential secrets are never rendered in this overview.
          </p>
          <StandardModule title="MODEL CATALOGUE" description="Read-only model metadata from the canonical model governance registry." defaultOpen>
            <div className="grid min-w-0 gap-2">
              {Object.values(GEMINI_MODEL_REGISTRY).map((model) => (
                <article key={model.id} className="grid min-w-0 gap-1 border-2 border-black p-2">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-[1000] uppercase">{model.displayName}</span>
                    <span className="text-[9px] font-black">{model.availability.toUpperCase()}</span>
                  </div>
                  <p className="break-all text-[9px] font-bold">{model.id}</p>
                  <p className="text-[9px] font-semibold text-black/70">SELECTABLE: {model.selectable ? "YES" : "NO"} · LIFECYCLE: {model.lifecycle} · FAMILY: {model.family} · TIER: {model.tier}</p>
                  <p className="break-words text-[9px] font-semibold text-black/70">CAPABILITIES: {model.capabilities.join(" · ")}</p>
                  {model.pricing ? <p className="text-[9px] font-black">PRICING: {model.pricing.source === "legacy-app-estimate" ? "legacy-app-estimate" : model.pricing.source} · UNVERIFIED · INPUT {model.pricing.inputUsdPer1k}/1K · OUTPUT {model.pricing.outputUsdPer1k}/1K</p> : null}
                </article>
              ))}
              {candidateModels.map((model) => (
                <article key={model.id} className="grid min-w-0 gap-1 border-2 border-dashed border-black p-2">
                  <span className="text-[10px] font-[1000] uppercase">{model.displayName}</span>
                  <p className="break-all text-[9px] font-bold">{model.id}</p>
                  <p className="text-[9px] font-black uppercase">CANDIDATE MODEL · NOT SELECTABLE · AVAILABILITY {model.availability}</p>
                  <p className="text-[9px] font-semibold text-black/70">CAPABILITIES: {model.capabilities.join(" · ")}</p>
                </article>
              ))}
            </div>
          </StandardModule>
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="SETTINGS & PERMISSIONS"
        description="Expose current scope, local persistence owner, approvals and unsaved changes."
        icon={<Settings2 aria-hidden="true" />}
      >
        <StandardModule title="CURRENT CONTROL SURFACE" description="Creator policy and engine settings retain their existing persistence owner." defaultOpen>
          <p className="text-xs font-bold leading-5">
            {Object.keys(DEFAULT_BRAIN_USER_CONTROLS).length} creator policy fields · {engineSwitchCount} engine switches · {engineThresholdCount} numeric thresholds.
          </p>
          <p className="text-xs font-bold leading-5 text-black/70">
            Current controls use CHANNEL-SCOPED LOCALSTORAGE. The server settings store is not routed; this toolbox does not imply server persistence.
          </p>
          <div data-vt-brain-settings-inspector="true" className="grid min-w-0 gap-2">
            <p className="text-[9px] font-black uppercase">EFFECTIVE LOCAL SNAPSHOT · {controlSnapshot.activeChannelScoped ? "CHANNEL-SCOPED OVERRIDE + GLOBAL FALLBACK" : "GLOBAL DEFAULT / OVERRIDE"}</p>
            <p className="text-[9px] font-black uppercase">READ ONLY · CHANGE SETTINGS IN BRAIN CONTROLS</p>
            <div className="grid min-w-0 gap-1">
              <p className="text-[10px] font-[1000] uppercase">Creator policy</p>
              {Object.entries(controlSnapshot.user).map(([key, value]) => (
                <div key={key} className="flex min-w-0 items-center justify-between gap-2 border border-black px-2 py-1">
                  <span className="break-words text-[9px] font-bold">{key}</span>
                  <span className="shrink-0 text-[9px] font-black uppercase">{value ? "ON" : "OFF"}</span>
                </div>
              ))}
            </div>
            <div className="grid min-w-0 gap-1">
              <p className="text-[10px] font-[1000] uppercase">Engine controls</p>
              {Object.entries(controlSnapshot.engine).map(([key, value]) => (
                <div key={key} className="flex min-w-0 items-center justify-between gap-2 border border-black px-2 py-1">
                  <span className="break-words text-[9px] font-bold">{key}</span>
                  <span className="shrink-0 text-[9px] font-black uppercase">{typeof value === "boolean" ? (value ? "ON" : "OFF") : String(value)}</span>
                </div>
              ))}
            </div>
          </div>
          <WorkbenchLink to="/brain-controls" title="OPEN BRAIN CONTROLS" description="Review creator policy, access permissions, engine switches and thresholds." />
        </StandardModule>
      </SupremeModule>

      <SupremeModule
        title="DIAGNOSTICS & GOVERNANCE"
        description="Find hidden routes, disconnected modules, stale tests and ownership gaps."
        icon={<ShieldCheck aria-hidden="true" />}
      >
        <StandardModule title="ROUTE + REACHABILITY STATUS" description="Discoverability and operational status require separate evidence." defaultOpen>
          <p className="text-xs font-bold leading-5">
            Capability detail routes now resolve from canonical registry file paths. The 25 roadmap candidates remain lab/hidden or unverified unless their own evidence says otherwise.
          </p>
          <p className="text-xs font-bold leading-5 text-black/70">
            BrainHealthSnapshot and BrainHealthPanel exist but have no production caller. Orphan candidates and test-only modules require explicit disposition, not automatic deletion or exposure.
          </p>
          <WorkbenchLink to="/development" title="RETURN TO DEVELOPMENT INDEX" description="Open the existing route directory and component reference libraries." />
        </StandardModule>
      </SupremeModule>
    </div>
  </section>
  )
}

export default BrainDevelopmentToolbox
