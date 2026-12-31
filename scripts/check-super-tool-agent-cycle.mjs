import fs from "node:fs"
import path from "node:path"
import process from "node:process"

const repoRoot = process.cwd()
const canonicalPlan = path.join(
  repoRoot,
  "docs/plans/STUDIO_HUB_PLANNED_TOOLS_INTEGRATION_RECONCILIATION_2026-10-17.md",
)
const promptPackDir = path.join(repoRoot, "docs/plans/studio-hub-tool-prompts")
const capabilityMapDoc = path.join(promptPackDir, "CAPABILITY_RUNTIME_MAP.md")
const runtimeRegistry = path.join(repoRoot, "src/services/superToolRuntimePlanRegistry.ts")
const superToolRegistry = path.join(repoRoot, "src/services/superToolRegistry.ts")
const superToolViewRegistry = path.join(repoRoot, "src/app/superToolViewRegistry.ts")
const smokeScript = path.join(repoRoot, "scripts/smoke-super-tools.mjs")
const typesFile = path.join(repoRoot, "src/types.ts")
const toolChains = path.join(repoRoot, "src/services/viewTubeToolChains.ts")

const agentSlugs = [
  "agent-01-creator-canvas-os",
  "agent-02-audience-loop-studio",
  "agent-03-packaging-lab-pro",
  "agent-04-project-command-kanban",
  "agent-05-series-and-theme-generator",
  "agent-06-publishing-schedule-architect",
  "agent-07-motion-scene-builder",
  "agent-08-timeline-asset-vault-dock",
  "agent-09-template-and-foley-forge",
  "agent-10-caption-and-fx-pipeline",
  "agent-11-shorts-extraction-studio",
  "agent-12-cinematic-analytics-lab",
  "agent-13-retention-autopsy-experiment-engine",
  "agent-14-brain-command-center",
  "agent-15-workflow-chain-builder",
]

const promptPackFiles = [
  "README.md",
  "01-opportunity-radar.md",
  "02-content-architect.md",
  "03-video-genome.md",
  "04-story-engine.md",
  "05-asset-forge.md",
  "06-audience-pulse.md",
  "07-content-autopilot.md",
  "08-experiment-lab.md",
  "09-causal-intelligence.md",
  "10-channel-simulator.md",
  "11-revenue-architect.md",
  "12-channel-flywheel.md",
  "13-creator-strategy-engine.md",
]

const requiredContracts = [
  "GenerationRecord",
  "VaultAsset",
  "WorkflowChain",
  "BrainSignalEnvelope",
  "ToolContextPack",
  "VT_E1",
]

const canonicalCapabilities = [
  "Opportunity Radar",
  "Content Architect",
  "Video Genome",
  "Story Engine",
  "Asset Forge",
  "Audience Pulse",
  "Content Autopilot",
  "Experiment Lab",
  "Causal Intelligence",
  "Channel Simulator",
  "Revenue Architect",
  "Channel Flywheel",
  "Creator Strategy Engine",
]

const read = (file) => fs.readFileSync(file, "utf8")

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message)
  }
}

assert(fs.existsSync(canonicalPlan), `Missing canonical Super Tool plan: ${canonicalPlan}`)
assert(fs.existsSync(capabilityMapDoc), `Missing capability runtime map: ${capabilityMapDoc}`)
for (const file of promptPackFiles) {
  const promptFile = path.join(promptPackDir, file)
  assert(fs.existsSync(promptFile), `Missing Studio Hub prompt pack file: ${file}`)
}

const report = read(canonicalPlan)
const registry = read(runtimeRegistry)
const canonicalRegistry = read(superToolRegistry)
const superToolViewRegistryText = read(superToolViewRegistry)
const smoke = read(smokeScript)
const typesText = read(typesFile)
const toolChainsText = read(toolChains)
const sharedContractCorpus = `${typesText}\n${toolChainsText}\n${registry}\n${canonicalRegistry}`

const unique = (items) => Array.from(new Set(items))
const quotedValues = (text) => unique([...text.matchAll(/"([^"]+)"/g)].map((match) => match[1]))
const objectKeys = (text, objectName) => {
  const marker = `${objectName}:`
  if (!text.includes(marker)) return []
  const start = text.indexOf(marker)
  const rest = text.slice(start)
  return unique([...rest.matchAll(/^\s*"([^"]+)":\s*\{/gm)].map((match) => match[1]))
}
const arrayValues = (text, arrayName) => {
  const match = text.match(new RegExp(`export const ${arrayName} = new Set<SuperToolId>\\(\\[([\\s\\S]*?)\\]\\)`))
  return match ? quotedValues(match[1]) : []
}

const canonicalToolIds = unique([...canonicalRegistry.matchAll(/^\s*id:\s*"([^"]+)"/gm)].map((match) => match[1]))
const runtimeRecordIds = objectKeys(registry, "SUPER_TOOL_RUNTIME_PLAN_RECORDS")
const mountedIds = arrayValues(registry, "MOUNTED_INTERNAL_TOOL_IDS")
const editorBoundIds = arrayValues(registry, "EDITOR_BOUND_TOOL_IDS")
const supportingIds = arrayValues(registry, "SUPPORTING_TOOL_IDS")

const sameMembers = (label, left, right) => {
  const missing = left.filter((item) => !right.includes(item))
  const extra = right.filter((item) => !left.includes(item))
  assert(!missing.length && !extra.length, `${label} mismatch. Missing=${missing.join(", ") || "none"} Extra=${extra.join(", ") || "none"}`)
}

sameMembers("Canonical SUPER_TOOLS vs runtime records", canonicalToolIds, runtimeRecordIds)
assert(supportingIds.includes("creator-vault-os"), "Creator Vault OS must be represented as a supporting runtime record")
assert(!mountedIds.includes("creator-vault-os"), "Creator Vault OS must not be a mounted Data Transparency prototype")
for (const id of mountedIds) assert(runtimeRecordIds.includes(id), `Mounted id missing runtime record: ${id}`)
for (const id of editorBoundIds) assert(runtimeRecordIds.includes(id), `Editor-bound id missing runtime record: ${id}`)
for (const id of supportingIds) assert(runtimeRecordIds.includes(id), `Supporting id missing runtime record: ${id}`)
for (const id of editorBoundIds) assert(!mountedIds.includes(id), `Editor-bound tool is incorrectly mounted: ${id}`)
for (const id of supportingIds) assert(!editorBoundIds.includes(id), `Supporting tool is incorrectly editor-bound: ${id}`)
for (const id of supportingIds) assert(!mountedIds.includes(id), `Supporting tool is incorrectly mounted: ${id}`)

assert(
  registry.includes("docs/plans/STUDIO_HUB_PLANNED_TOOLS_INTEGRATION_RECONCILIATION_2026-10-17.md"),
  "Runtime registry must point Super Tool documentation at the canonical reconciliation plan",
)
assert(!registry.includes("docs/VT Brain"), "Runtime registry still references missing docs/VT Brain")
assert(!registry.includes("docs/VT%20Brain"), "Runtime registry still references missing docs/VT Brain")
assert(!registry.includes("/Users/cwb/Downloads/"), "Runtime registry still contains a machine-specific documentation path")

for (const slug of agentSlugs) {
  assert(registry.includes(slug), `Missing runtime registry record: ${slug}`)
}

for (const capability of canonicalCapabilities) {
  assert(report.includes(capability), `Canonical plan does not mention capability: ${capability}`)
}

for (const contract of requiredContracts) {
  assert(
    sharedContractCorpus.includes(contract),
    `Shared runtime sources do not mention required shared contract: ${contract}`,
  )
}

assert(canonicalRegistry.includes("Creator Vault OS"), "Super Tool registry must include Creator Vault OS as supporting utility")
assert(smoke.includes("forbiddenPrototypeCopy"), "Smoke test must enforce prototype-purity forbidden copy")
assert(smoke.includes("forbiddenPrototypePatterns"), "Smoke test must enforce broad prototype-purity patterns")
assert(editorBoundIds.length === 4, "Editor-bound Tools 07-10 boundary must remain four VT_E1 tools")
assert(
  superToolViewRegistryText.includes("superToolRuntimePlanRegistry"),
  "Super-tool view registry must use runtime plan registry",
)
assert(
  superToolViewRegistryText.includes("Array.from(MOUNTED_INTERNAL_TOOL_IDS)"),
  "Mounted super-tool gallery must derive from MOUNTED_INTERNAL_TOOL_IDS",
)

console.log("PASS super-tool agent optimization cycle checks")
