import {
  VIEWTUBE_TOOL_CAPABILITIES,
  getViewTubeToolCapability,
  type ViewTubeToolCapability,
} from "./viewTubeToolChains"

/**
 * Super Tool work-surface IDs are not tool-chain receiver IDs. Brain workflow
 * recipes name Super Tools; live ActionPackets must land on an existing
 * operational receiver without merging the two registries.
 */
export const SUPER_TOOL_HANDOFF_RECEIVER_ALIASES: Readonly<Record<string, string>> = {
  "audience-loop-studio": "comment-responder",
  "creator-canvas-os": "hook-generator",
  "packaging-lab-pro": "packaging-lab-pro",
  "project-command-kanban": "project-calendar",
  "timeline-asset-vault-dock": "vault",
  "motion-scene-builder": "video-editor",
  "creator-vault-os": "vault",
  "shorts-extraction-studio": "video-manager",
  "retention-autopsy-experiment-engine": "content-analysis",
}

export const resolveHandoffReceiverId = (destinationId: string): string | null => {
  const trimmed = destinationId.trim()
  if (!trimmed) return null
  if (getViewTubeToolCapability(trimmed)) return trimmed
  const alias = SUPER_TOOL_HANDOFF_RECEIVER_ALIASES[trimmed]
  return alias && getViewTubeToolCapability(alias) ? alias : null
}

export interface ViewTubeHandoffReceiverContract {
  destinationId: string
  receiverId: string
  capability: ViewTubeToolCapability
  mounted: boolean
}

export const getHandoffReceiverContract = (
  destinationId: string,
  mounts: readonly ViewTubeHandoffReceiverMount[] = VIEWTUBE_MOUNTED_HANDOFF_RECEIVERS,
): ViewTubeHandoffReceiverContract | null => {
  const receiverId = resolveHandoffReceiverId(destinationId)
  if (!receiverId) return null
  const capability = getViewTubeToolCapability(receiverId)
  if (!capability) return null
  return {
    destinationId,
    receiverId,
    capability,
    mounted: mounts.some((mount) => mount.toolId === receiverId),
  }
}

export interface ViewTubeHandoffReceiverMount {
  toolId: string
  mountedIn: string
}

/**
 * Production surfaces that currently mount ViewTubeHandoffReceiver.
 * Coverage is measured against VIEWTUBE_TOOL_CAPABILITIES; remaining gaps stay
 * listed rather than treated as a second capability registry.
 */
export const VIEWTUBE_MOUNTED_HANDOFF_RECEIVERS: ViewTubeHandoffReceiverMount[] = [
  { toolId: "video-manager", mountedIn: "src/views/VideoManager.tsx" },
  { toolId: "video-publisher", mountedIn: "src/views/VideoPublisher.tsx" },
  { toolId: "thumbnail-studio", mountedIn: "src/views/ThumbnailStudio.tsx" },
  { toolId: "packaging-lab-pro", mountedIn: "src/views/supertools/InternalSuperToolWorkbench.tsx" },
  { toolId: "tactics-engine", mountedIn: "src/views/ActionableTactics.tsx" },
  { toolId: "comment-responder", mountedIn: "src/components/CommentResponder.tsx" },
  { toolId: "ai-brain", mountedIn: "src/views/AIBrainCommandInterface.tsx" },
  { toolId: "vault", mountedIn: "src/views/CreatorVaultOS.tsx" },
]

const currentlyMountedReceiverCounts = new Map<string, number>()

export const registerMountedHandoffReceiver = (toolId: string) => {
  currentlyMountedReceiverCounts.set(toolId, (currentlyMountedReceiverCounts.get(toolId) || 0) + 1)
}

export const unregisterMountedHandoffReceiver = (toolId: string) => {
  const next = (currentlyMountedReceiverCounts.get(toolId) || 0) - 1
  if (next <= 0) currentlyMountedReceiverCounts.delete(toolId)
  else currentlyMountedReceiverCounts.set(toolId, next)
}

export const listCurrentlyMountedHandoffReceivers = (): string[] =>
  [...currentlyMountedReceiverCounts.keys()].sort()

export const listRegisteredHandoffReceiverIds = (
  mounts: readonly ViewTubeHandoffReceiverMount[] = VIEWTUBE_MOUNTED_HANDOFF_RECEIVERS,
): string[] => [...new Set(mounts.map((mount) => mount.toolId))].sort()

export interface ViewTubeHandoffReceiverCoverage {
  mounted: string[]
  missing: string[]
  extra: string[]
  complete: boolean
  report: string
}

export const checkHandoffReceiverCoverage = (
  capabilities: readonly ViewTubeToolCapability[] = VIEWTUBE_TOOL_CAPABILITIES,
  mounts: readonly ViewTubeHandoffReceiverMount[] = VIEWTUBE_MOUNTED_HANDOFF_RECEIVERS,
): ViewTubeHandoffReceiverCoverage => {
  const mounted = listRegisteredHandoffReceiverIds(mounts)
  const mountedSet = new Set(mounted)
  const capabilityIds = capabilities.map((capability) => capability.id)
  const missing = capabilityIds.filter((id) => !mountedSet.has(id))
  const capabilitySet = new Set(capabilityIds)
  const extra = mounted.filter((id) => !capabilitySet.has(id))
  const report = missing.length
    ? `Handoff receiver coverage: ${mounted.length}/${capabilityIds.length} mounted. Remaining unmounted receivers: ${missing.join(", ")}.`
    : `Handoff receiver coverage: ${mounted.length}/${capabilityIds.length} mounted. Remaining unmounted receivers: none.`
  return { mounted, missing, extra, complete: missing.length === 0, report }
}

export const listMissingHandoffReceivers = (
  capabilities: readonly ViewTubeToolCapability[] = VIEWTUBE_TOOL_CAPABILITIES,
  mounts: readonly ViewTubeHandoffReceiverMount[] = VIEWTUBE_MOUNTED_HANDOFF_RECEIVERS,
): string[] => checkHandoffReceiverCoverage(capabilities, mounts).missing
