// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  createDurableProjectStore,
  clearBrowserOnlyProjects,
  projectIdentity,
  type ProjectRecord,
  type ProjectTransport,
} from "./durableProjectStore"

const scope = { creatorId: "creator-1", channelId: "UC_one" }

beforeEach(() => {
  window.localStorage.clear()
})

const serverTransport = (): ProjectTransport => {
  const rows = new Map<string, ProjectRecord>()
  return {
    async list(input) {
      return [...rows.values()].filter(
        (row) => row.creatorId === input.creatorId && (row.channelId ?? null) === (input.channelId ?? null),
      )
    },
    async save(record) {
      rows.set(record.identity, record)
      return record
    },
    async delete(_input, id) {
      for (const [key, row] of rows) if (row.id === id) rows.delete(key)
    },
  }
}

describe("project identity", () => {
  it("is scoped to creator and channel", () => {
    expect(projectIdentity(scope, "Launch Video")).toBe("creator-1::UC_one::launch-video")
    expect(projectIdentity({ creatorId: "creator-1", channelId: "UC_two" }, "Launch Video")).not.toBe(
      projectIdentity(scope, "Launch Video"),
    )
  })

  it("normalises punctuation and casing but not meaning", () => {
    expect(projectIdentity(scope, "  My  Great Video!  ")).toBe(projectIdentity(scope, "my great video"))
  })
})

describe("durability", () => {
  it("saves to the server when a transport is present", async () => {
    const store = createDurableProjectStore({ transport: serverTransport() })
    const saved = await store.save(scope, { title: "Episode 1", payload: { scenes: 3 } })
    expect(saved.durability).toBe("server")
    const rows = await store.list(scope)
    expect(rows).toHaveLength(1)
    expect(rows[0].durability).toBe("server")
  })

  it("keeps a local copy and says so when the server fails", async () => {
    const failing: ProjectTransport = {
      list: async () => [],
      save: async () => {
        throw new Error("offline")
      },
    }
    const store = createDurableProjectStore({ transport: failing })
    const saved = await store.save(scope, { title: "Offline draft" })
    expect(saved.durability).toBe("browser_only")
    const rows = await store.list(scope)
    expect(rows).toHaveLength(1)
    expect(rows[0].durability).toBe("browser_only")
  })

  it("discloses browser-only projects rather than implying they are synced", async () => {
    const store = createDurableProjectStore()
    await store.save(scope, { title: "Local only" })
    const durability = store.describeDurability()
    expect(durability.browserOnlyCount).toBe(1)
    expect(durability.disclosure).toMatch(/only in this browser/)
  })

  it("clears browser-only projects on request", async () => {
    const store = createDurableProjectStore()
    await store.save(scope, { title: "Local only" })
    clearBrowserOnlyProjects()
    expect(await store.list(scope)).toEqual([])
  })
})

describe("idempotency and scoping", () => {
  it("retrying a save updates the same record instead of duplicating it", async () => {
    const store = createDurableProjectStore({ transport: serverTransport() })
    const first = await store.save(scope, { title: "Retry me", payload: { step: 1 } })
    const second = await store.save(scope, { title: "Retry me", payload: { step: 2 } })
    expect(second.id).toBe(first.id)
    expect(second.identity).toBe(first.identity)
    const rows = await store.list(scope)
    expect(rows).toHaveLength(1)
    expect(rows[0].payload).toEqual({ step: 2 })
  })

  it("concurrent duplicate submissions converge on one record", async () => {
    const store = createDurableProjectStore()
    const results = await Promise.all([
      store.save(scope, { title: "Double click" }),
      store.save(scope, { title: "Double click" }),
    ])
    expect(results[0].identity).toBe(results[1].identity)
    expect(await store.list(scope)).toHaveLength(1)
  })

  it("never returns another channel's project", async () => {
    const store = createDurableProjectStore({ transport: serverTransport() })
    await store.save(scope, { title: "Channel one project" })
    await store.save({ creatorId: "creator-1", channelId: "UC_two" }, { title: "Channel two project" })
    const first = await store.list(scope)
    expect(first.map((row) => row.title)).toEqual(["Channel one project"])
  })

  it("never returns another creator's project", async () => {
    const store = createDurableProjectStore()
    await store.save({ creatorId: "someone-else", channelId: "UC_one" }, { title: "Not mine" })
    expect(await store.list(scope)).toEqual([])
  })

  it("resumes across a reload because the local copy persists", async () => {
    const store = createDurableProjectStore()
    await store.save(scope, { title: "Resume me" })
    const afterReload = createDurableProjectStore()
    expect((await afterReload.list(scope)).map((row) => row.title)).toEqual(["Resume me"])
  })

  it("deletes only inside the caller's scope", async () => {
    const store = createDurableProjectStore()
    const mine = await store.save(scope, { title: "Mine" })
    const theirs = await store.save({ creatorId: "creator-1", channelId: "UC_two" }, { title: "Theirs" })
    await store.delete(scope, theirs.id)
    expect((await store.list({ creatorId: "creator-1", channelId: "UC_two" })).map((row) => row.title)).toEqual([
      "Theirs",
    ])
    await store.delete(scope, mine.id)
    expect(await store.list(scope)).toEqual([])
  })
})
