// @vitest-environment jsdom

import React, { act } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createRoot, type Root } from "react-dom/client"
import { ChannelContextSettingsSection } from "./ChannelContextSettingsSection"

const createStorage = () => {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
    clear: () => { values.clear() },
  }
}

describe("ChannelContextSettingsSection local persistence", () => {
  let storage: ReturnType<typeof createStorage>
  let host: HTMLDivElement
  let root: Root

  beforeEach(() => {
    storage = createStorage()
    vi.stubGlobal("localStorage", storage)
    host = document.createElement("div")
    document.body.appendChild(host)
    root = createRoot(host)
    act(() => root.render(<ChannelContextSettingsSection />))
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  })

  const editField = async (question: string, value: string) => {
    const label = Array.from(host.querySelectorAll("label")).find((item) => item.textContent?.includes(question))
    const field = label?.querySelector("input, textarea") as HTMLInputElement | HTMLTextAreaElement | null
    if (!field) throw new Error(`Could not find field for question: ${question}`)
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set
    if (!setter) throw new Error("Could not set the native form value.")
    setter.call(field, value)
    await act(async () => {
      field.dispatchEvent(new Event("input", { bubbles: true }))
      field.dispatchEvent(new Event("change", { bubbles: true }))
    })
    return field
  }

  it("persists each answer locally as it is edited and restores it after remount", async () => {
    await editField("What is your channel name?", "History Lab")
    const saved = JSON.parse(storage.getItem("vt_ai_brain_context_v1") || "{}")
    expect(saved.channelContext.identity.name).toBe("History Lab")
    expect(saved.updatedAt).toBeTruthy()
    expect(host.textContent).toMatch(/saved locally/i)

    act(() => root.render(null))
    await act(async () => root.render(<ChannelContextSettingsSection />))
    const restored = Array.from(host.querySelectorAll("label"))
      .find((item) => item.textContent?.includes("What is your channel name?"))
      ?.querySelector("input, textarea") as HTMLInputElement | HTMLTextAreaElement | null
    expect(restored?.value).toBe("History Lab")
  })

  it("stores answers under the explicit channel key and does not write the global profile", async () => {
    act(() => root.render(<ChannelContextSettingsSection channelId="channel-a" />))
    await editField("What is your channel name?", "Channel A")
    const saved = JSON.parse(storage.getItem("vt_ai_brain_context_v1:channel:channel-a") || "{}")
    expect(saved.channelContext.identity.name).toBe("Channel A")
    expect(storage.getItem("vt_ai_brain_context_v1")).toBeNull()
  })

  it("reloads the matching channel profile when the active channel changes", async () => {
    act(() => root.render(<ChannelContextSettingsSection channelId="channel-a" />))
    await editField("What is your channel name?", "Channel A")
    await act(async () => root.render(<ChannelContextSettingsSection channelId="channel-b" />))
    const channelNameField = Array.from(host.querySelectorAll("label"))
      .find((item) => item.textContent?.includes("What is your channel name?"))
      ?.querySelector("input") as HTMLInputElement | null
    expect(channelNameField?.value).not.toBe("Channel A")
  })

  it("persists textarea answers and array answers through the same Creator Brain profile", async () => {
    await editField("Describe your channel in one sentence.", "Research-led history explainers for curious viewers.")
    await editField("Which themes should AI prioritize?", "primary sources, overlooked campaigns")
    const saved = JSON.parse(storage.getItem("vt_ai_brain_context_v1") || "{}")
    expect(saved.channelContext.identity.description).toBe("Research-led history explainers for curious viewers.")
    expect(saved.channelContext.content.priorityThemes).toEqual(["primary sources", "overlooked campaigns"])
    expect(saved.channelDescription).toBe("Research-led history explainers for curious viewers.")
  })
})
