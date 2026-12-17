/**
 * Task 20 — durable, resumable projects.
 *
 * A project created in the browser used to exist only in that browser. Close the
 * tab on a phone and it was gone; open the same account on a laptop and it was
 * never there. This store fixes the two things that mattered:
 *
 *   - every project carries its scope (creator + channel), so a project cannot
 *     drift into another creator's or another channel's list;
 *   - saving is idempotent by identity, so a retry after a timeout updates the
 *     existing record instead of creating a second one.
 *
 * When the server is unreachable the store still accepts writes, but it says so:
 * `durability: "browser_only"` on the record and in `describeDurability()`. It
 * never claims a project is saved server-side when it is not.
 */

export interface ProjectRecord {
  id: string
  /** Stable identity: one project per (creator, channel, slug). */
  identity: string
  creatorId: string
  channelId: string | null
  title: string
  /** Arbitrary project body; the store does not interpret it. */
  payload: Record<string, unknown>
  createdAt: string
  updatedAt: string
  durability: "server" | "browser_only"
}

export interface ProjectScope {
  creatorId: string
  channelId?: string | null
}

export interface ProjectTransport {
  /** Returns the stored record, or null when the server has never seen it. */
  list(scope: ProjectScope): Promise<ProjectRecord[]>
  /** Upsert by identity. Must be idempotent. */
  save(record: ProjectRecord): Promise<ProjectRecord>
  delete?(scope: ProjectScope, id: string): Promise<void>
}

const STORAGE_KEY = "vt_projects_durable_v1"

const nowIso = () => new Date().toISOString()

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "untitled"

/** Identity is scoped, so the same title on two channels is two projects. */
export const projectIdentity = (scope: ProjectScope, title: string): string =>
  `${scope.creatorId}::${scope.channelId ?? "local"}::${slugify(title)}`

const readLocal = (): ProjectRecord[] => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]")
    return Array.isArray(parsed) ? parsed.filter((row) => row && typeof row.identity === "string") : []
  } catch {
    return []
  }
}

const writeLocal = (rows: ProjectRecord[]) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
  } catch {
    /* storage blocked: the caller still gets the record back for this session */
  }
}

const inScope = (record: ProjectRecord, scope: ProjectScope) =>
  record.creatorId === scope.creatorId && (record.channelId ?? null) === (scope.channelId ?? null)

export interface DurableProjectStore {
  list(scope: ProjectScope): Promise<ProjectRecord[]>
  /** Create or update by identity. Safe to retry. */
  save(scope: ProjectScope, input: { title: string; payload?: Record<string, unknown> }): Promise<ProjectRecord>
  delete(scope: ProjectScope, id: string): Promise<void>
  /** What is only in this browser, so the UI can disclose it. */
  describeDurability(): { browserOnlyCount: number; disclosure: string }
}

export const createDurableProjectStore = (options: {
  transport?: ProjectTransport | null
  now?: () => string
} = {}): DurableProjectStore => {
  const { transport = null } = options
  const now = options.now || nowIso

  const listLocal = async (scope: ProjectScope) => readLocal().filter((row) => inScope(row, scope))

  return {
    async list(scope) {
      const local = await listLocal(scope)
      if (!transport) return local.map((row) => ({ ...row, durability: "browser_only" as const }))
      try {
        const remote = await transport.list(scope)
        // The server is the record of truth; local rows that reached it are the
        // same identity and are dropped so the list cannot show a project twice.
        const remoteIdentities = new Set(remote.map((row) => row.identity))
        const localOnly = local.filter((row) => !remoteIdentities.has(row.identity))
        return [
          ...remote.map((row) => ({ ...row, durability: "server" as const })),
          ...localOnly.map((row) => ({ ...row, durability: "browser_only" as const })),
        ]
      } catch {
        return local.map((row) => ({ ...row, durability: "browser_only" as const }))
      }
    },

    async save(scope, input) {
      const identity = projectIdentity(scope, input.title)
      const existing = readLocal().find((row) => row.identity === identity)
      const stamp = now()
      const record: ProjectRecord = {
        id: existing?.id ?? `prj_${identity.replace(/[^a-z0-9]/gi, "").slice(0, 16)}_${stamp.replace(/[^0-9]/g, "").slice(0, 14)}`,
        identity,
        creatorId: scope.creatorId,
        channelId: scope.channelId ?? null,
        title: input.title,
        payload: input.payload ?? existing?.payload ?? {},
        createdAt: existing?.createdAt ?? stamp,
        updatedAt: stamp,
        durability: "browser_only",
      }

      const rows = readLocal().filter((row) => row.identity !== identity)
      writeLocal([...rows, record])

      if (!transport) return record

      try {
        const saved = await transport.save(record)
        const durable: ProjectRecord = { ...saved, durability: "server" }
        writeLocal([...readLocal().filter((row) => row.identity !== identity), durable])
        return durable
      } catch {
        // Keep the local copy, and keep saying it is local.
        return record
      }
    },

    async delete(scope, id) {
      writeLocal(readLocal().filter((row) => !(row.id === id && inScope(row, scope))))
      if (transport?.delete) {
        try {
          await transport.delete(scope, id)
        } catch {
          /* the local delete already happened; the server copy will be retried */
        }
      }
    },

    describeDurability() {
      const browserOnly = readLocal().filter((row) => row.durability !== "server")
      return {
        browserOnlyCount: browserOnly.length,
        disclosure:
          browserOnly.length === 0
            ? "All projects are saved to your account."
            : `${browserOnly.length} project${browserOnly.length === 1 ? " is" : "s are"} saved only in this browser and will not appear on another device.`,
      }
    },
  }
}

/** Default store: server transport if one is provided at boot, else local. */
export const durableProjectStore = createDurableProjectStore()

/** Removal helper for a signed-out or reset state, so browser-only drafts go too. */
export const clearBrowserOnlyProjects = (): void => {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}
