import React, { useId, useRef, useState } from "react"
import {
  getVaultCapabilitiesForMode,
  VAULT_WORKBENCH_MODES,
  type VaultMediaCapability,
  type VaultWorkbenchMode,
} from "./capabilities"
import { resolveVaultWorkbenchActionState, type VaultWorkbenchActionHandlers } from "./workbenchActions"

export interface VaultAdaptiveWorkbenchHostProps {
  capabilities: VaultMediaCapability[]
  selectionCount?: number
  initialMode?: VaultWorkbenchMode
  /** A capability is only rendered as an executable button when it is available AND has a handler (RH-CAP201). */
  actions?: VaultWorkbenchActionHandlers
}

/** Shared adaptive host; availability is a UI hint, not an authorization boundary. */
export const VaultAdaptiveWorkbenchHost: React.FC<VaultAdaptiveWorkbenchHostProps> = ({
  capabilities, selectionCount = 0, initialMode = "inspect", actions = {},
}) => {
  const [mode, setMode] = useState<VaultWorkbenchMode>(initialMode)
  const baseId = useId()
  const panelId = `${baseId}-capability-panel`
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const modeCapabilities = getVaultCapabilitiesForMode(capabilities, mode)
  const availableModes = new Set(capabilities.map((item) => item.mode))
  const isModeEnabled = (id: VaultWorkbenchMode) => id === "browse" || availableModes.has(id)
  const enabledModes = VAULT_WORKBENCH_MODES.filter((item) => isModeEnabled(item.id))

  const focusMode = (id: VaultWorkbenchMode) => {
    setMode(id)
    const index = VAULT_WORKBENCH_MODES.findIndex((item) => item.id === id)
    tabRefs.current[index]?.focus()
  }

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const position = enabledModes.findIndex((item) => item.id === mode)
    if (position < 0 || !enabledModes.length) return
    let next: VaultWorkbenchMode | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = enabledModes[(position + 1) % enabledModes.length].id
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = enabledModes[(position - 1 + enabledModes.length) % enabledModes.length].id
    else if (event.key === "Home") next = enabledModes[0].id
    else if (event.key === "End") next = enabledModes[enabledModes.length - 1].id
    if (!next) return
    event.preventDefault()
    focusMode(next)
  }

  return (
    <section className="flex min-w-0 flex-col gap-2 rounded-md border-2 border-current p-2"
      aria-label="Adaptive Vault Workbench" data-vault-adaptive-workbench data-mode={mode}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-black uppercase">Adaptive Workbench</div>
          <div className="text-[10px] font-bold opacity-60">{selectionCount ? `${selectionCount} selected` : "No selection"}</div>
        </div>
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Workbench modes">
          {VAULT_WORKBENCH_MODES.map((item, index) => {
            const selected = mode === item.id
            return (
              <button key={item.id} type="button" role="tab" aria-selected={selected}
                ref={(node) => { tabRefs.current[index] = node }}
                id={`${baseId}-tab-${item.id}`}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                disabled={!isModeEnabled(item.id)}
                onClick={() => setMode(item.id)}
                onKeyDown={onTabKeyDown}
                className="min-h-8 border-2 border-current px-2 py-1 text-[10px] font-black uppercase disabled:cursor-not-allowed disabled:opacity-40">
                {item.label}
              </button>
            )
          })}
        </div>
      </div>
      <div id={panelId} role="tabpanel" aria-labelledby={`${baseId}-tab-${mode}`} className="flex flex-wrap gap-2">
        {modeCapabilities.length ? modeCapabilities.map((capability) => {
          const state = resolveVaultWorkbenchActionState(capability, actions)
          if (state.executable) {
            return (
              <button key={capability.id} type="button"
                onClick={() => actions[capability.id]?.()}
                className="min-h-8 rounded border-2 border-current px-2 py-1 text-[10px] font-black uppercase hover:bg-black/10 focus-visible:outline focus-visible:outline-2"
                data-capability={capability.id} data-available="true" data-executable="true">
                {capability.label}
              </button>
            )
          }
          return (
            <span key={capability.id} title={state.reason}
              aria-label={`${capability.label} unavailable: ${state.reason}`}
              className="rounded border-2 border-dashed border-current px-2 py-1 text-[10px] font-black uppercase opacity-60"
              data-capability={capability.id} data-available={capability.available ? "true" : "false"} data-executable="false">
              {capability.label} · unavailable
            </span>
          )
        }) : <span className="text-xs font-bold opacity-60">No capabilities are registered for this mode and selection.</span>}
      </div>
    </section>
  )
}
export default VaultAdaptiveWorkbenchHost
