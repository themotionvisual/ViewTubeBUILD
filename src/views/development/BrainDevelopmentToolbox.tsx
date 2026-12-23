import React from "react"
import { Link } from "react-router-dom"
import {
  Activity,
  Brain,
  Database,
  FileText,
  Gauge,
  Network,
  Search,
  Settings2,
  ShieldCheck,
  Wrench,
} from "lucide-react"
import { BRAIN_CAPABILITY_REGISTRY } from "../../services/brain/BrainCapabilityRegistry"
import { CAPABILITIES } from "../../features/capabilities/registry"
import { SUPER_TOOLS } from "../../services/superToolRegistry"
import { ORACLE_AGENT_PROFILES } from "../../services/oracle/agents"
import { ORACLE_SKILL_SPECS } from "../../services/oracle/registry"
import { ORACLE_TOOL_CONTRACTS } from "../../services/oracle/tools"
import { ORACLE_PROMPT_TEMPLATES } from "../../services/oracle/prompts"
import { API_CAPABILITY_REGISTRY } from "../../services/youtube/apiCapabilityRegistry"
import { BRAIN_PROMPT_FAMILIES } from "../../services/brain/BrainPromptGovernance"
import {
  GEMINI_CANDIDATE_MODELS,
  GEMINI_MODEL_REGISTRY,
} from "../../services/geminiModelGovernance"
import {
  DEFAULT_BRAIN_USER_CONTROLS,
} from "../../services/brain/BrainUserControls"
import { DEFAULT_BRAIN_ENGINE_CONTROLS } from "../../services/brain/BrainEngineControls"
import {
  SUBTOOLBOX_RECIPES,
  TOOLBOX_COMPONENT_REGISTRY,
} from "../../components/subtoolbox/registry"
import {
  StudioCollapsingTwoLineModule,
  StudioTopSplitModule,
} from "../../studio-ui"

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

const INVENTORY_METRICS: InventoryMetric[] = [
  {
    label: "Runtime capabilities",
    value: BRAIN_CAPABILITY_REGISTRY.length,
    detail: "Canonical reasoning capabilities selected by Brain turns.",
  },
  {
    label: "Roadmap candidates",
    value: CAPABILITIES.length,
    detail: `${partialRoadmapCount} partial review previews · ${unverifiedRoadmapCount} unverified candidates.`,
  },
  {
    label: "Super Tools",
    value: SUPER_TOOLS.length,
    detail: "Product/workbench destinations, not reasoning capabilities.",
  },
  {
    label: "Oracle contracts",
    value: ORACLE_TOOL_CONTRACTS.length,
    detail: `${ORACLE_AGENT_PROFILES.length} agents · ${ORACLE_SKILL_SPECS.length} skills.`,
  },
  {
    label: "YouTube API capabilities",
    value: API_CAPABILITY_REGISTRY.capabilities.length,
    detail: "Data API, Analytics API and Reporting API adapter contracts.",
  },
  {
    label: "Prompt families",
    value: Object.keys(BRAIN_PROMPT_FAMILIES).length,
    detail: `${ORACLE_PROMPT_TEMPLATES.length} separate Oracle templates.`,
  },
  {
    label: "Model catalogue",
    value: selectableModels.length + candidateModels.length,
    detail: `${selectableModels.length} selectable · ${candidateModels.length} candidate · ${unverifiedModels} unverified.`,
  },
  {
    label: "UI component families",
    value: TOOLBOX_COMPONENT_REGISTRY.length,
    detail: `${Object.keys(SUBTOOLBOX_RECIPES).length} reusable SubToolbox recipes.`,
  },
]

const MetricCard: React.FC<{ metric: InventoryMetric }> = ({ metric }) => (
  <StudioTopSplitModule
    as="section"
    sizeVariant="standard"
    title={<span>{metric.label}</span>}
    className="min-w-0"
  >
    <div className="grid min-w-0 gap-1 p-2">
      <p className="text-2xl font-[1000] leading-none tabular-nums">{metric.value}</p>
      <p className="text-[10px] font-bold leading-4 text-black/65">{metric.detail}</p>
    </div>
  </StudioTopSplitModule>
)

const WorkbenchLink: React.FC<{
  to: string
  title: string
  description: string
}> = ({ to, title, description }) => (
  <Link
    to={to}
    className="flex min-w-0 flex-col gap-1 border-2 border-black bg-white px-3 py-2 text-black outline-none transition-colors hover:bg-[#EAF5FF] focus-visible:ring-4 focus-visible:ring-black focus-visible:ring-offset-2"
  >
    <span className="text-[11px] font-[1000] uppercase">{title}</span>
    <span className="text-[10px] font-semibold leading-4 text-black/65">{description}</span>
  </Link>
)

const InnerModule: React.FC<{
  title: string
  description: string
  icon: React.ReactNode
  children: React.ReactNode
}> = ({ title, description, icon, children }) => (
  <StudioCollapsingTwoLineModule
    title={title}
    description={description}
    startIcon={icon}
    sizeVariant="standard"
    split="double"
    defaultOpen={false}
    className="w-full min-w-0"
  >
    <div className="grid min-w-0 gap-3 p-3">{children}</div>
  </StudioCollapsingTwoLineModule>
)

/**
 * Developer-facing discovery shell. Every count is projected from its owning
 * registry; it intentionally does not execute tools or create a second Brain runtime.
 */
export const BrainDevelopmentToolbox: React.FC = () => {
  return (
    <section
      aria-label="Brain Development Toolbox"
      data-vt-brain-development-toolbox="true"
      className="w-full min-w-0"
    >
      <StudioCollapsingTwoLineModule
        title="BRAIN DEVELOPMENT TOOLBOX"
        description="System discovery · capability radar · tools · prompts · evidence · traces · models · controls"
        startIcon={<Brain aria-hidden="true" />}
        sizeVariant="supreme"
        split="double"
        defaultOpen
        className="w-full min-w-0"
      >
        <div className="grid w-full min-w-0 gap-4 p-2 sm:p-3">
          <header className="grid min-w-0 gap-1 border-b-2 border-black/20 pb-3">
            <p className="text-[10px] font-[1000] uppercase tracking-[0.14em]">Brain system inventory</p>
            <p className="text-xs font-bold leading-5 text-black/70">
              A live projection of existing registries and verified source contracts. A registered item is not automatically an operational feature.
            </p>
          </header>

          <div className="grid min-w-0 grid-cols-1 gap-2 xl:grid-cols-4">
            {INVENTORY_METRICS.map((metric) => (
              <MetricCard key={metric.label} metric={metric} />
            ))}
          </div>

          <InnerModule
            title="BRAIN SYSTEM MAP"
            description="Follow the canonical request, context, evidence, execution and learning path."
            icon={<Network aria-hidden="true" />}
          >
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
          </InnerModule>

          <InnerModule
            title="CAPABILITY RADAR"
            description="Runtime reasoning capabilities are not the same thing as roadmap page candidates."
            icon={<Search aria-hidden="true" />}
          >
            <div className="grid min-w-0 gap-2">
              <p className="text-sm font-[1000] tabular-nums">
                {BRAIN_CAPABILITY_REGISTRY.length} runtime capabilities
              </p>
              <p className="text-xs font-bold leading-5 text-black/70">
                {CAPABILITIES.length} roadmap candidates: {partialRoadmapCount} partial review previews and {unverifiedRoadmapCount} unverified. The roadmap scaffold is not the canonical runtime capability registry.
              </p>
              <WorkbenchLink
                to="/capabilities"
                title="OPEN CAPABILITY HUB"
                description="Inspect the 25 roadmap candidates, their route pages and rollout flags."
              />
            </div>
          </InnerModule>

          <InnerModule
            title="TOOL LIBRARY"
            description="Separate product tools, editor agents, API adapters and UI composition recipes."
            icon={<Wrench aria-hidden="true" />}
          >
            <div className="grid min-w-0 gap-2">
              <p className="text-xs font-bold leading-5">
                {SUPER_TOOLS.length} Super Tool definitions · {ORACLE_AGENT_PROFILES.length} Oracle agents · {ORACLE_SKILL_SPECS.length} Oracle skills · {ORACLE_TOOL_CONTRACTS.length} Oracle tool contracts · {API_CAPABILITY_REGISTRY.capabilities.length} YouTube API capabilities.
              </p>
              <p className="text-xs font-bold leading-5 text-black/70">
                Oracle's current manual job runner is a deterministic simulation, not a live model-backed multi-agent executor. UI composition recipes and component families are not executable Brain tools.
              </p>
              <WorkbenchLink to="/tools" title="OPEN SUPER TOOL INDEX" description="Browse mounted product tools and workbench destinations." />
            </div>
          </InnerModule>

          <InnerModule
            title="PROMPT STUDIO"
            description="Source-aware prompt inventory; editing stays disabled until a governed write path exists."
            icon={<FileText aria-hidden="true" />}
          >
            <p className="text-xs font-bold leading-5">
              {Object.keys(BRAIN_PROMPT_FAMILIES).length} Brain prompt families · {ORACLE_PROMPT_TEMPLATES.length} Oracle templates.
            </p>
            <p className="text-xs font-bold leading-5 text-black/70">
              Task profiles, creator prompt cards, legacy Gemini exports and the Video Director compiler are separate sources. This overview does not treat them as one editable prompt database.
            </p>
            <WorkbenchLink to="/ai-brain" title="OPEN CREATOR PROMPT LAUNCHER" description="Use the existing prompt launcher and hand off into the canonical Brain conversation." />
          </InnerModule>

          <InnerModule
            title="EVIDENCE CENTER"
            description="Inspect source coverage, evidence readiness, provenance and missing inputs."
            icon={<Database aria-hidden="true" />}
          >
            <p className="text-xs font-bold leading-5">
              The evidence system has 11 inventoried owners: 7 live producers and 4 deferred owners.
            </p>
            <p className="text-xs font-bold leading-5 text-black/70">
              Evidence records retain source, scope, canonical IDs and limitations. Missing evidence remains unknown; this toolbox must not synthesize it or promote learning.
            </p>
            <WorkbenchLink to="/ai-brain?tab=chat" title="OPEN EVIDENCE-AWARE BRAIN" description="Inspect evidence-backed answers in the existing creator workspace." />
          </InnerModule>

          <InnerModule
            title="TRACE INSPECTOR"
            description="Trace the request, selected capability, prompt, model, evidence and output receipt."
            icon={<Activity aria-hidden="true" />}
          >
            <p className="text-xs font-bold leading-5">
              Current trace history is BROWSER-LOCAL with a 200-RECORD CAP.
            </p>
            <p className="text-xs font-bold leading-5 text-black/70">
              No production server-backed trace sink installation was found. The UI must show local retention and unresolved provenance joins rather than claiming a durable audit history.
            </p>
          </InnerModule>

          <InnerModule
            title="MODEL & PROVIDER"
            description="Inspect model catalogue, routing, credential state and requested-versus-served identity."
            icon={<Gauge aria-hidden="true" />}
          >
            <p className="text-xs font-bold leading-5">
              {selectableModels.length} selectable models · {candidateModels.length} candidate model · {unverifiedModels} unverified availability records.
            </p>
            <p className="text-xs font-bold leading-5 text-black/70">
              Legacy application pricing values are estimates, not provider-verified prices. Credential secrets are never rendered in this overview.
            </p>
          </InnerModule>

          <InnerModule
            title="SETTINGS & PERMISSIONS"
            description="Expose the current scope, local persistence owner, approvals and unsaved changes."
            icon={<Settings2 aria-hidden="true" />}
          >
            <p className="text-xs font-bold leading-5">
              {Object.keys(DEFAULT_BRAIN_USER_CONTROLS).length} creator policy fields · {engineSwitchCount} engine switches · {engineThresholdCount} numeric thresholds.
            </p>
            <p className="text-xs font-bold leading-5 text-black/70">
              Current controls use CHANNEL-SCOPED LOCALSTORAGE. The server settings store is not routed; the overview must not imply server persistence.
            </p>
            <WorkbenchLink to="/brain-controls" title="OPEN BRAIN CONTROLS" description="Review creator policy, access permissions, engine switches and thresholds." />
          </InnerModule>

          <InnerModule
            title="DIAGNOSTICS & GOVERNANCE"
            description="Find hidden routes, disconnected modules, stale tests and ownership gaps."
            icon={<ShieldCheck aria-hidden="true" />}
          >
            <div className="grid min-w-0 gap-2">
              <p className="text-xs font-bold leading-5">
                Capability detail routes now resolve from canonical registry file paths. The 25 roadmap candidates remain lab/hidden or unverified unless their own evidence says otherwise.
              </p>
              <p className="text-xs font-bold leading-5 text-black/70">
                BrainHealthSnapshot and BrainHealthPanel exist but have no production caller. Orphan candidates and test-only modules require explicit disposition, not automatic deletion or exposure.
              </p>
              <WorkbenchLink to="/development" title="RETURN TO DEVELOPMENT INDEX" description="Open the existing route directory and component reference libraries." />
            </div>
          </InnerModule>

          <footer className="grid min-w-0 gap-2 border-t-2 border-black/20 pt-3">
            <p className="text-[10px] font-[1000] uppercase tracking-[0.12em]">Existing canonical destinations</p>
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:flex sm:flex-wrap">
              <WorkbenchLink to="/ai-brain" title="CREATOR BRAIN" description="Canonical chat and creator conversation." />
              <WorkbenchLink to="/brain-controls" title="BRAIN CONTROLS" description="Creator access and engine settings." />
              <WorkbenchLink to="/capabilities" title="CAPABILITY HUB" description="Hidden and lab capability candidates." />
            </div>
          </footer>
        </div>
      </StudioCollapsingTwoLineModule>
    </section>
  )
}

export default BrainDevelopmentToolbox
