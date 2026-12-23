// @vitest-environment jsdom
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { resolveVaultMediaCapabilities } from "./capabilities"
import { VaultAdaptiveWorkbenchHost } from "./VaultAdaptiveWorkbenchHost"
import { resolveVaultWorkbenchActionState, VAULT_WORKBENCH_UNWIRED_REASON } from "./workbenchActions"

describe("VaultAdaptiveWorkbenchHost", () => {
  it("renders a shared mode host with selection context and contextual actions", () => {
    const html = renderToStaticMarkup(
      <VaultAdaptiveWorkbenchHost capabilities={resolveVaultMediaCapabilities({ kinds: ["image"] })} selectionCount={1} />,
    )
    expect(html).toContain('aria-label="Adaptive Vault Workbench"')
    expect(html).toContain("1 selected")
    expect(html).toContain('role="tablist"')
    expect(html).toContain("Lineage")
    expect(html).toContain("Inspect")
  })

  it("exposes all seven adaptive modes through the canonical registry", () => {
    const html = renderToStaticMarkup(
      <VaultAdaptiveWorkbenchHost capabilities={resolveVaultMediaCapabilities({ kinds: ["image"] })} selectionCount={1} />,
    )
    for (const mode of ["Browse", "Inspect", "Compare", "Edit", "Process", "Organize", "Workflow"]) {
      expect(html).toContain(mode)
    }
  })

  it("renders processing as unavailable until a processor is explicitly connected", () => {
    const html = renderToStaticMarkup(
      <VaultAdaptiveWorkbenchHost capabilities={resolveVaultMediaCapabilities({ kinds: ["video"] })} selectionCount={1} initialMode="process" />,
    )
    expect(html).toContain('data-capability="video-process"')
    expect(html).toContain('data-available="false"')
    expect(html).toContain("verified durable video processor")
  })
})

describe("VaultAdaptiveWorkbenchHost action handlers (RH-CAP201)", () => {
  it("renders available capabilities without handlers as non-interactive chips with a truthful reason", () => {
    const html = renderToStaticMarkup(
      <VaultAdaptiveWorkbenchHost capabilities={resolveVaultMediaCapabilities({ kinds: ["image"] })} selectionCount={1} />,
    )
    expect(html).toContain('data-capability="inspect"')
    expect(html).toContain('data-executable="false"')
    expect(html).toContain(VAULT_WORKBENCH_UNWIRED_REASON)
  })

  it("renders available capabilities with handlers as executable buttons", () => {
    const html = renderToStaticMarkup(
      <VaultAdaptiveWorkbenchHost capabilities={resolveVaultMediaCapabilities({ kinds: ["image"] })} selectionCount={1} actions={{ inspect: () => undefined }} />,
    )
    expect(html).toMatch(/<button[^>]*data-capability="inspect"[^>]*data-executable="true"/)
  })

  it("never makes an unavailable capability executable even when a handler exists", () => {
    const capability = resolveVaultMediaCapabilities({ kinds: ["video"] }).find((item) => item.id === "video-process")!
    expect(resolveVaultWorkbenchActionState(capability, { "video-process": () => undefined })).toEqual({ executable: false, reason: capability.reason })
  })

  it("uses a unique panel id and a roving tabindex", () => {
    const html = renderToStaticMarkup(
      <>
        <VaultAdaptiveWorkbenchHost capabilities={resolveVaultMediaCapabilities({ kinds: ["image"] })} />
        <VaultAdaptiveWorkbenchHost capabilities={resolveVaultMediaCapabilities({ kinds: ["image"] })} />
      </>,
    )
    const ids = [...html.matchAll(/role="tabpanel"[^>]*?|id="([^"]+-capability-panel)"/g)].map((match) => match[1]).filter(Boolean)
    expect(new Set(ids).size).toBe(2)
    expect((html.match(/tabindex="0"/g) || []).length).toBe(2)
  })
})

describe("VaultAdaptiveWorkbenchHost keyboard navigation", () => {
  it("moves between enabled modes with arrow keys and invokes handlers on click", async () => {
    const globals = globalThis as unknown as Record<string, unknown>
    globals.IS_REACT_ACT_ENVIRONMENT = true
    const dom = { window }
    const { createRoot } = await import("react-dom/client")
    const { act } = await import("react")
    let inspected = 0
    const container = document.createElement("div")
    document.body.appendChild(container)
    const root = createRoot(container)
    await act(async () => {
      root.render(<VaultAdaptiveWorkbenchHost capabilities={resolveVaultMediaCapabilities({ kinds: ["image"] })} selectionCount={1} actions={{ inspect: () => { inspected += 1 } }} />)
    })
    const inspectTab = [...container.querySelectorAll('[role="tab"]')].find((node) => node.textContent === "Inspect") as HTMLButtonElement
    expect(inspectTab.getAttribute("tabindex")).toBe("0")
    await act(async () => {
      inspectTab.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }))
    })
    const selected = container.querySelector('[role="tab"][aria-selected="true"]')
    expect(selected?.textContent).not.toBe("Inspect")
    expect(selected?.getAttribute("tabindex")).toBe("0")
    await act(async () => {
      inspectTab.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }))
    })
    const inspectAction = container.querySelector('button[data-capability="inspect"]') as HTMLButtonElement
    await act(async () => { inspectAction.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })) })
    expect(inspected).toBe(1)
    await act(async () => root.unmount())
    container.remove()
  })
})
