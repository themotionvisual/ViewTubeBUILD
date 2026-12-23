import React from "react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { BRAIN_CAPABILITY_REGISTRY } from "../../services/brain/BrainCapabilityRegistry"
import { CAPABILITIES } from "../../features/capabilities/registry"
import { SUPER_TOOLS } from "../../services/superToolRegistry"
import { ORACLE_AGENT_PROFILES } from "../../services/oracle/agents"
import { ORACLE_SKILL_SPECS } from "../../services/oracle/registry"
import { ORACLE_TOOL_CONTRACTS } from "../../services/oracle/tools"
import { ORACLE_PROMPT_TEMPLATES } from "../../services/oracle/prompts"
import { API_CAPABILITY_REGISTRY } from "../../services/youtube/apiCapabilityRegistry"
import { BRAIN_PROMPT_FAMILIES } from "../../services/brain/BrainPromptGovernance"
import { EVIDENCE_OWNER_COVERAGE } from "../../services/brain/EvidenceProducerRegistry"
import { GEMINI_CANDIDATE_MODELS, GEMINI_MODEL_REGISTRY } from "../../services/geminiModelGovernance"
import { SUBTOOLBOX_RECIPES, TOOLBOX_COMPONENT_REGISTRY } from "../../components/subtoolbox/registry"
import { BrainDevelopmentToolbox, filterBrainCapabilityInventory, filterBrainToolInventory, filterLegacyPromptExports } from "./BrainDevelopmentToolbox"

const renderToolbox = () => renderToStaticMarkup(
  <MemoryRouter>
    <BrainDevelopmentToolbox />
  </MemoryRouter>,
)

describe("BrainDevelopmentToolbox", () => {
  it("renders the source-backed system inventory without merging distinct registries", () => {
    const html = renderToolbox()

    expect(html).toContain('data-vt-brain-development-toolbox="true"')
    expect(html).toContain("BRAIN DEVELOPMENT TOOLBOX")
    expect(html).toContain(String(BRAIN_CAPABILITY_REGISTRY.length))
    expect(html).toContain(String(CAPABILITIES.length))
    expect(html).toContain(String(SUPER_TOOLS.length))
    expect(html).toContain(String(ORACLE_AGENT_PROFILES.length))
    expect(html).toContain(String(ORACLE_SKILL_SPECS.length))
    expect(html).toContain(String(ORACLE_TOOL_CONTRACTS.length))
    expect(html).toContain(String(ORACLE_PROMPT_TEMPLATES.length))
    expect(html).toContain(String(API_CAPABILITY_REGISTRY.capabilities.length))
    expect(html).toContain(String(Object.keys(BRAIN_PROMPT_FAMILIES).length))
    expect(html).toContain(String(Object.keys(GEMINI_MODEL_REGISTRY).length))
    expect(html).toContain(String(Object.keys(GEMINI_CANDIDATE_MODELS).length))
    expect(html).toContain(String(TOOLBOX_COMPONENT_REGISTRY.length))
    expect(html).toContain(String(Object.keys(SUBTOOLBOX_RECIPES).length))
  })

  it("keeps partial roadmap previews separate from unverified candidates", () => {
    const partial = CAPABILITIES.filter((capability) => capability.classification === "C").length
    const unverified = CAPABILITIES.filter((capability) => capability.classification === "unverified").length
    const html = renderToolbox()

    expect(html).toContain(`${partial} PARTIAL PREVIEWS`)
    expect(html).toContain(`${unverified} UNVERIFIED`)
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")
    expect(source).toContain("not the canonical runtime capability registry")
  })

  it("links the canonical Studio Controls and component reference libraries", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")
    const developmentSource = readFileSync(resolve(process.cwd(), "src/views/DevelopmentPage.tsx"), "utf8")

    expect(source).toContain('title="FRONTEND CONTROL SYSTEM"')
    expect(source).toContain("/development#development-component-libraries")
    expect(developmentSource).toContain('id="development-component-libraries"')
    expect(developmentSource).toContain("StudioControlsReconstructionLibrary")
  })

  it("maps the existing creator chat interface and its reusable controls", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain('title="CHAT INTERFACE"')
    expect(source).toContain("BrainComposerDock")
    expect(source).toContain("BrainTurnEvidenceRibbon")
    expect(source).toContain("BrainContextRail")
    expect(source).toContain("BrainWorkflowRunPanel")
    expect(source).toContain("BrainJournalDialog")
    expect(source).toContain("runBrainTask")
  })

  it("filters runtime capabilities separately from roadmap candidates", () => {
    expect(filterBrainCapabilityInventory("channel-profile").some((entry) => entry.kind === "Runtime capability")).toBe(true)
    expect(filterBrainCapabilityInventory("Evidence-Connected AI Brain").some((entry) => entry.kind === "Roadmap candidate")).toBe(true)
    expect(filterBrainCapabilityInventory("no-such-capability")).toHaveLength(0)
  })

  it("reads the existing trace sink in the active channel scope only", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain("data-vt-brain-trace-inspector")
    expect(source).toContain("listBrainTraces")
    expect(source).toContain("BRAIN_TRACE_EVENT")
    expect(source).toContain("activeChannel ? listBrainTraces(activeChannel) : []")
    expect(source).toContain('title="TRACE HISTORY"')
  })

  it("inspects the effective Brain controls without adding a second settings store", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain("data-vt-brain-settings-inspector")
    expect(source).toContain("readBrainUserControls")
    expect(source).toContain("readBrainEngineControls")
    expect(source).toContain("vt_brain_user_controls_changed")
    expect(source).toContain("vt_brain_engine_controls_changed")
    expect(source).toContain("READ ONLY · CHANGE SETTINGS IN BRAIN CONTROLS")
  })

  it("shows selectable and candidate model metadata without treating registration as availability", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain('title="MODEL CATALOGUE"')
    expect(source).toContain("AVAILABILITY")
    expect(source).toContain("SELECTABLE")
    expect(source).toContain("CANDIDATE MODEL")
    expect(source).toContain("model.pricing.source")
  })

  it("exposes the canonical task profile identifiers in Prompt Studio", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain("BRAIN_TASK_PROFILE_IDS")
    expect(source).toContain('title="TASK PROFILE ROUTER"')
    expect(source).toContain("RESOLVED BY THE EXISTING TASK PROFILE ROUTER")
  })

  it("surfaces legacy prompt exports and their full source text without merging aliases", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain("LEGACY_PROMPT_EXPORTS")
    expect(source).toContain("filterLegacyPromptExports")
    expect(source).toContain("legacyPrompt.content")
    expect(source).toContain("LEGACY PROMPT EXPORTS")
  })

  it("searches legacy prompt exports by source id and full prompt text", () => {
    expect(filterLegacyPromptExports("SCULPTING_ENGINE").some((entry) => entry.id === "SCULPTING_ENGINE_SYSTEM_PROMPT")).toBe(true)
    expect(filterLegacyPromptExports("no-such-legacy-prompt")).toHaveLength(0)
  })

  it("reports the actual runtime prompt registry population", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain("listPrompts")
    expect(source).toContain("RUNTIME PROMPT REGISTRY")
    expect(source).toContain("RUNTIME_PROMPT_REGISTRY_ENTRIES.length")
  })

  it("surfaces the existing creator prompt cards as a distinct prompt source", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain("buildCreatorBrainPromptCards")
    expect(source).toContain("CREATOR PROMPT CARDS")
    expect(source).toContain("card.prompt")
    expect(source).toContain("card.category")
  })

  it("exposes prompt family contracts without claiming prompt editing is wired", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain('title="PROMPT FAMILY DIRECTORY"')
    expect(source).toContain("REQUIRED CONTEXT")
    expect(source).toContain("FORBIDDEN CONTEXT")
    expect(source).toContain("OUTPUT CONTRACT")
    expect(source).toContain("EDITING NOT ENABLED")
    expect(source).toContain("template.domainPack")
    expect(source).toContain("template.channelPackTemplate")
    expect(source).toContain("template.taskPackTemplate")
  })

  it("shows the canonical evidence owner coverage and epistemic state contract", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain('title="EVIDENCE OWNER COVERAGE"')
    expect(source).toContain("LIVE PRODUCER")
    expect(source).toContain("DEFERRED OWNER")
    expect(source).toContain('title="EPISTEMIC STATES"')
    expect(source).toContain("EVIDENCE_EPISTEMIC_STATES")
    expect(EVIDENCE_OWNER_COVERAGE).toHaveProperty("creator-confirmed")
    expect(EVIDENCE_OWNER_COVERAGE).toHaveProperty("youtube-read")
  })

  it("exposes a searchable read-only directory across distinct tool contracts", () => {
    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain('title="SEARCH ALL TOOL CONTRACTS"')
    expect(source).toContain('placeholder="SEARCH TOOLS, AGENTS, SKILLS, PROMPTS OR API CAPABILITIES"')
    expect(source).toContain("data-vt-brain-tool-inventory")
    expect(source).toContain('kind: "Super Tool"')
    expect(source).toContain('kind: "Oracle agent"')
    expect(source).toContain('kind: "YouTube API"')
  })

  it("returns the full canonical tool inventory when the search query is empty", () => {
    const expectedCount =
      SUPER_TOOLS.length +
      ORACLE_AGENT_PROFILES.length +
      ORACLE_SKILL_SPECS.length +
      ORACLE_TOOL_CONTRACTS.length +
      ORACLE_PROMPT_TEMPLATES.length +
      API_CAPABILITY_REGISTRY.capabilities.length

    expect(filterBrainToolInventory()).toHaveLength(expectedCount)
  })

  it("filters the read-only tool directory across Super Tool, Oracle and YouTube API registries", () => {
    expect(filterBrainToolInventory("Creator Canvas OS").some((entry) => entry.kind === "Super Tool")).toBe(true)
    expect(filterBrainToolInventory("hook-strategist").some((entry) => entry.kind === "Oracle agent")).toBe(true)
    expect(filterBrainToolInventory("timeline-sequence-mapper").some((entry) => entry.kind === "Oracle tool")).toBe(true)
    expect(filterBrainToolInventory("data.comments.manage").some((entry) => entry.kind === "YouTube API")).toBe(true)
    expect(filterBrainToolInventory("no-such-tool-contract")).toHaveLength(0)
  })

  it("discloses simulated Oracle execution, browser-local trace retention and local settings persistence", () => {
    const html = renderToolbox()

    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")

    expect(source).toContain("DETERMINISTIC SIMULATION")
    expect(source).toContain("BROWSER-LOCAL")
    expect(source).toContain("200-RECORD CAP")
    expect(source).toContain("CHANNEL-SCOPED LOCALSTORAGE")
    expect(source).toContain("server settings store is not routed")
  })

  it("links to the existing creator Brain, controls and capability hub instead of creating duplicate destinations", () => {
    const html = renderToolbox()

    expect(html).toContain('href="/ai-brain"')
    expect(html).toContain('href="/brain-controls"')
    expect(html).toContain('href="/capabilities"')
  })

  it("is mounted in the existing Development page rather than creating another route", () => {
    const html = renderToolbox()
    const source = readFileSync(resolve(process.cwd(), "src/views/DevelopmentPage.tsx"), "utf8")

    expect(source).toContain('import { BrainDevelopmentToolbox } from "./development/BrainDevelopmentToolbox"')
    expect(source).toContain("<BrainDevelopmentToolbox />")
    expect(html).toContain('id="development-brain-toolbox"')
  })

  it("uses canonical Studio collapsing modules and remains a full-width single-column workbench", () => {
    const html = renderToolbox()

    expect(html).toContain('data-vt-studio-inter-module="true"')
    expect(html.match(/data-size="supreme"/g)).toHaveLength(12)
    expect(html.match(/data-size="standard"/g)).toHaveLength(5)
    expect(html.match(/data-vt-studio-inter-module="true"/g)).toHaveLength(17)
    expect(html).toContain('role="button"')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain("CHAT INTERFACE")
    expect(html).toContain("FRONTEND CONTROL SYSTEM")
    expect(html).toContain("BRAIN SYSTEM MAP")
    expect(html).toContain("TOOL LIBRARY")
    expect(html).toContain("PROMPT STUDIO")
    expect(html).toContain("EVIDENCE CENTER")
    expect(html).toContain("TRACE-BOUND EVIDENCE EXPLORER")
    expect(html).toContain("SAVED TURN EVIDENCE INSPECTOR")
    expect(html).toContain("VT-SYNC DATASET HEALTH EXPLORER")
    expect(html).toContain("TRACE INSPECTOR")
    expect(html).toContain("MODEL & PROVIDER")
    expect(html).toContain("SETTINGS & PERMISSIONS")
    expect(html).toContain("DIAGNOSTICS & GOVERNANCE")

    const source = readFileSync(resolve(process.cwd(), "src/views/development/BrainDevelopmentToolbox.tsx"), "utf8")
    expect(source).toContain('title="TRACE-BOUND EVIDENCE EXPLORER"')
    expect(source).toContain("AIBRAIN_CONVERSATION_TURN_UPDATED_EVENT")
    expect(source).toContain("getCurrentCanonicalIntelligenceEvidence")
    expect(source).toContain("savedTurnsRequestRef.current")
    expect(source).toContain('title="EVIDENCE COVERAGE"')
    expect(source).toContain('title="TRACE STORAGE + PROVENANCE"')
    expect(source).toContain('title="MODEL AVAILABILITY"')
    expect(source).toContain('title="CURRENT CONTROL SURFACE"')
    expect(source).toContain('title="ROUTE + REACHABILITY STATUS"')
    expect(source).not.toContain("grid-cols-2")
  })
})
