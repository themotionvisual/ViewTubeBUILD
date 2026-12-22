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


describe("ChannelContextSettingsSection server profile synchronization", () => {
  let storage: ReturnType<typeof createStorage>
  let host: HTMLDivElement
  let root: Root

  const serverProfile = (name: string): import("../../context/ChannelContextProfile").ChannelContextProfile => ({
    identity: { name, niche: "History" },
    goals: { primaryGoal: "Grow a loyal audience" },
    audience: { idealViewer: "Curious history viewers" },
    content: { types: ["Long-form"] },
    brand: { voice: "Clear and analytical" },
    intelligence: { sources: ["YouTube Analytics"] },
  })

  const serverEnvelope = (channelId: string, name: string, revision: number) => ({
    channelId,
    schemaVersion: 1,
    profile: serverProfile(name),
    profileVersion: 1,
    revision,
    updatedAt: "2026-12-16T00:00:00.000Z",
    durable: true,
  })

  beforeEach(() => {
    storage = createStorage()
    vi.stubGlobal("localStorage", storage)
    host = document.createElement("div")
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  })

  it("hydrates an empty local profile from the authenticated server for the active channel", async () => {
    const request = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ creatorProfile: serverEnvelope("channel-a", "Server History", 6) }),
    })
    vi.stubGlobal("fetch", request)

    await act(async () => {
      root.render(<ChannelContextSettingsSection channelId="channel-a" />)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    expect(host.textContent).not.toContain("Stale")
    const nameField = Array.from(host.querySelectorAll("label"))
      .find((item) => item.textContent?.includes("What is your channel name?"))
      ?.querySelector("input") as HTMLInputElement | null
    expect(nameField?.value).toBe("Server History")
    expect(request).toHaveBeenCalledWith(
      expect.stringContaining("channelId=channel-a"),
      expect.objectContaining({ method: "GET", credentials: "include" }),
    )
  })



  it("requires creator confirmation before copying an unscoped legacy profile into the connected channel", async () => {
    storage.setItem("vt_ai_brain_context_v1", JSON.stringify({
      version: 2,
      channelContext: serverProfile("Unassigned legacy profile"),
    }))
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        creatorProfile: {
          channelId: "channel-a",
          schemaVersion: 1,
          profile: { identity: {}, goals: {}, audience: {}, content: {}, brand: {}, intelligence: {} },
          profileVersion: 1,
          revision: 0,
          updatedAt: null,
          durable: true,
        },
      }),
    }))

    await act(async () => {
      root.render(<ChannelContextSettingsSection channelId="channel-a" />)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    const nameField = Array.from(host.querySelectorAll("label"))
      .find((item) => item.textContent?.includes("What is your channel name?"))
      ?.querySelector("input") as HTMLInputElement | null
    expect(nameField?.value).toBe("")
    expect(host.textContent).toContain("A matching display name is not enough to assign it automatically")
    expect(storage.getItem("vt_ai_brain_context_v1:channel:channel-a")).toBeNull()

    const reviewButton = Array.from(host.querySelectorAll("button"))
      .find((button) => button.textContent?.includes("Review saved profile assignment"))
    expect(reviewButton).toBeTruthy()
    await act(async () => { reviewButton?.click() })

    const confirmButton = Array.from(host.querySelectorAll("button"))
      .find((button) => button.textContent?.includes("Confirm copy to this channel"))
    expect(confirmButton).toBeTruthy()
    await act(async () => { confirmButton?.click() })

    const copied = JSON.parse(storage.getItem("vt_ai_brain_context_v1:channel:channel-a") || "{}")
    expect(copied.channelContext.identity.name).toBe("Unassigned legacy profile")
    expect(storage.getItem("vt_ai_brain_context_v1")).not.toBeNull()
  })

  it("offers explicit confirmation before promoting a handle-scoped profile to the connected channel", async () => {
    storage.setItem("vt_ai_brain_context_v1:channel:%40history", JSON.stringify({
      version: 2,
      channelContext: serverProfile("Handle-scoped legacy profile"),
    }))
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        creatorProfile: {
          channelId: "channel-a",
          schemaVersion: 1,
          profile: { identity: {}, goals: {}, audience: {}, content: {}, brand: {}, intelligence: {} },
          profileVersion: 1,
          revision: 0,
          updatedAt: null,
          durable: true,
        },
      }),
    }))

    await act(async () => {
      root.render(<ChannelContextSettingsSection channelId="channel-a" legacySourceChannelIds={["@history"]} />)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    expect(host.textContent).toContain("profile saved under @history")
    expect(storage.getItem("vt_ai_brain_context_v1:channel:channel-a")).toBeNull()
    const reviewButton = Array.from(host.querySelectorAll("button"))
      .find((button) => button.textContent?.includes("Review saved profile assignment"))
    await act(async () => { reviewButton?.click() })
    const confirmButton = Array.from(host.querySelectorAll("button"))
      .find((button) => button.textContent?.includes("Confirm copy to this channel"))
    await act(async () => { confirmButton?.click() })

    const copied = JSON.parse(storage.getItem("vt_ai_brain_context_v1:channel:channel-a") || "{}")
    expect(copied.channelContext.identity.name).toBe("Handle-scoped legacy profile")
    expect(storage.getItem("vt_ai_brain_context_v1:channel:%40history")).not.toBeNull()
  })

  it("requires an explicit choice when local and server creator profiles differ", async () => {
    storage.setItem("vt_ai_brain_context_v1:channel:channel-a", JSON.stringify({
      version: 2,
      updatedAt: null,
      channelContext: serverProfile("Local correction"),
    }))
    const request = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ creatorProfile: serverEnvelope("channel-a", "Server version", 8) }),
    })
    vi.stubGlobal("fetch", request)

    await act(async () => {
      root.render(<ChannelContextSettingsSection channelId="channel-a" />)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    const nameField = Array.from(host.querySelectorAll("label"))
      .find((item) => item.textContent?.includes("What is your channel name?"))
      ?.querySelector("input") as HTMLInputElement | null
    expect(nameField?.value).toBe("Local correction")
    expect(host.textContent).toMatch(/neither copy was overwritten/i)
    expect(host.textContent).toContain("Keep my edits")
    expect(host.textContent).toContain("Use server version")
    expect(request).toHaveBeenCalledTimes(1)
  })

  it("queues a local edit when the server requires sign-in", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({}),
    }))

    await act(async () => {
      root.render(<ChannelContextSettingsSection channelId="channel-a" />)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    const label = Array.from(host.querySelectorAll("label"))
      .find((item) => item.textContent?.includes("What is your channel name?"))
    const field = label?.querySelector("input") as HTMLInputElement | null
    if (!field) throw new Error("Could not find the channel name field.")
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set
    setter?.call(field, "Local while signed out")
    await act(async () => {
      field.dispatchEvent(new Event("input", { bubbles: true }))
      field.dispatchEvent(new Event("change", { bubbles: true }))
    })

    const queued = JSON.parse(storage.getItem("vt_brain_creator_profile_sync_queue_v1") || "{}")
    expect(queued["channel-a"]?.profile.identity.name).toBe("Local while signed out")
    expect(host.textContent).toMatch(/queued until the server profile can be checked/i)
  })

  it("ignores a late hydration response after the active channel changes", async () => {
    let resolveA: ((value: Response | PromiseLike<Response>) => void) | undefined
    const request = vi.fn((input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes("channel-a")) {
        return new Promise<Response>((resolve) => { resolveA = resolve })
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({ creatorProfile: serverEnvelope("channel-b", "Channel B Server", 2) }),
      } as Response)
    })
    vi.stubGlobal("fetch", request)

    await act(async () => {
      root.render(<ChannelContextSettingsSection channelId="channel-a" />)
    })
    await act(async () => {
      root.render(<ChannelContextSettingsSection channelId="channel-b" />)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    await act(async () => {
      resolveA?.({
        ok: true,
        status: 200,
        json: async () => ({ creatorProfile: serverEnvelope("channel-a", "Stale Channel A", 1) }),
      } as Response)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    const nameField = Array.from(host.querySelectorAll("label"))
      .find((item) => item.textContent?.includes("What is your channel name?"))
      ?.querySelector("input") as HTMLInputElement | null
    expect(nameField?.value).toBe("Channel B Server")
  })

  it("keeps an offline edit queued and durably syncs it after retry", async () => {
    const request = vi.fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockImplementation(async (_input: RequestInfo | URL, init?: RequestInit) => {
        if (init?.method === "GET") {
          return {
            ok: true,
            status: 200,
            json: async () => ({ creatorProfile: serverEnvelope("channel-a", "", 0) }),
          } as Response
        }
        const mutation = JSON.parse(String(init?.body || "{}")) as { clientMutationId?: string }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            clientMutationId: mutation.clientMutationId,
            creatorProfile: serverEnvelope("channel-a", "Recovered local profile", 1),
          }),
        } as Response
      })
    vi.stubGlobal("fetch", request)

    await act(async () => {
      root.render(<ChannelContextSettingsSection channelId="channel-a" />)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(host.textContent).toMatch(/offline/i)

    const field = Array.from(host.querySelectorAll("label"))
      .find((item) => item.textContent?.includes("What is your channel name?"))
      ?.querySelector("input") as HTMLInputElement | null
    if (!field) throw new Error("Could not find the channel name field.")
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set
    setter?.call(field, "Recovered local profile")
    await act(async () => {
      field.dispatchEvent(new Event("input", { bubbles: true }))
      field.dispatchEvent(new Event("change", { bubbles: true }))
    })

    const queued = JSON.parse(storage.getItem("vt_brain_creator_profile_sync_queue_v1") || "{}")
    expect(queued["channel-a"]?.profile.identity.name).toBe("Recovered local profile")

    const retry = Array.from(host.querySelectorAll("button"))
      .find((button) => button.textContent?.includes("Retry sync"))
    expect(retry).toBeTruthy()
    await act(async () => {
      retry?.click()
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    expect(request).toHaveBeenCalledTimes(3)
    expect(JSON.parse(storage.getItem("vt_brain_creator_profile_sync_queue_v1") || "{}")["channel-a"]).toBeUndefined()
    expect(host.textContent).toContain("Synced with your Creator Brain profile.")
  })

})
