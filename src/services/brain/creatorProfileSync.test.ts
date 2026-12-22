import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChannelContextProfile } from "../../context/ChannelContextProfile";
import { createCreatorProfileSyncClient } from "./creatorProfileSync";

const profile = (name: string): ChannelContextProfile => ({
  identity: { name, niche: "History" },
  goals: {},
  audience: {},
  content: {},
  brand: {},
  intelligence: {},
});

const envelope = (channelId: string, value: ChannelContextProfile, revision: number) => ({
  channelId,
  schemaVersion: 1,
  profile: value,
  profileVersion: 1,
  revision,
  updatedAt: "2026-12-16T00:00:00.000Z",
  durable: true,
});

const response = (body: unknown, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
}) as Response;

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("Creator Brain profile synchronization", () => {
  it("keeps queued edits isolated by channel", () => {
    const client = createCreatorProfileSyncClient({ storage: localStorage, makeMutationId: () => "mutation-1" });
    client.queueProfile("UC-HISTORY", profile("History"), 4);
    client.queueProfile("UC-COOKING", profile("Cooking"), 2);

    expect(client.getPending("UC-HISTORY")?.profile.identity.name).toBe("History");
    expect(client.getPending("UC-HISTORY")?.expectedRevision).toBe(4);
    expect(client.getPending("UC-COOKING")?.profile.identity.name).toBe("Cooking");
    expect(client.getPending("UC-OTHER")).toBeNull();
  });

  it("preserves the original server revision while coalescing unsent local edits", () => {
    let id = 0;
    const client = createCreatorProfileSyncClient({ storage: localStorage, makeMutationId: () => `mutation-${++id}` });
    client.queueProfile("UC-HISTORY", profile("First"), 7);
    client.queueProfile("UC-HISTORY", profile("Second"), 7);

    expect(client.getPending("UC-HISTORY")).toMatchObject({
      mutationId: "mutation-2",
      expectedRevision: 7,
      profile: profile("Second"),
    });
  });

  it("hydrates from the server without overwriting a pending local correction", async () => {
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request: vi.fn().mockResolvedValue(response({ creatorProfile: envelope("UC-HISTORY", profile("Server"), 8) })),
    });
    client.queueProfile("UC-HISTORY", profile("Local correction"), 7);

    const result = await client.hydrate("UC-HISTORY");

    expect(result.status).toBe("pending");
    expect(result.localProfile?.identity.name).toBe("Local correction");
    expect(result.serverProfile?.identity.name).toBe("Server");
    expect(client.getPending("UC-HISTORY")?.profile.identity.name).toBe("Local correction");
  });

  it("acknowledges only the exact queued mutation after a successful PUT", async () => {
    const request = vi.fn()
      .mockResolvedValueOnce(response({ creatorProfile: envelope("UC-HISTORY", profile("Server"), 3) }));
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request,
      makeMutationId: () => "mutation-exact",
    });
    client.queueProfile("UC-HISTORY", profile("Server"), 2);

    const result = await client.sync("UC-HISTORY");

    expect(result.status).toBe("synced");
    expect(result.revision).toBe(3);
    expect(client.getPending("UC-HISTORY")).toBeNull();
    expect(request).toHaveBeenCalledWith(
      expect.stringContaining("channelId=UC-HISTORY"),
      expect.objectContaining({
        method: "PUT",
        credentials: "include",
        body: expect.stringContaining("\"clientMutationId\":\"mutation-exact\""),
      }),
    );
  });

  it("retains queued edits when the request is offline", async () => {
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request: vi.fn().mockRejectedValue(new Error("offline")),
      makeMutationId: () => "mutation-offline",
    });
    client.queueProfile("UC-HISTORY", profile("Local"), 0);

    const result = await client.sync("UC-HISTORY");

    expect(result.status).toBe("offline");
    expect(client.getPending("UC-HISTORY")?.profile.identity.name).toBe("Local");
  });

  it("preserves local edits and exposes the latest server profile on revision conflict", async () => {
    const latest = envelope("UC-HISTORY", profile("Server latest"), 9);
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request: vi.fn().mockResolvedValue(response({ code: "PROFILE_REVISION_CONFLICT", creatorProfile: latest }, 409)),
      makeMutationId: () => "mutation-conflict",
    });
    client.queueProfile("UC-HISTORY", profile("Local correction"), 8);

    const result = await client.sync("UC-HISTORY");

    expect(result.status).toBe("conflict");
    expect(result.serverProfile?.identity.name).toBe("Server latest");
    expect(client.getPending("UC-HISTORY")?.profile.identity.name).toBe("Local correction");
  });

  it("distinguishes sign-in and channel authorization failures without dropping pending data", async () => {
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request: vi.fn()
        .mockResolvedValueOnce(response({}, 401))
        .mockResolvedValueOnce(response({}, 403)),
      makeMutationId: () => "mutation-auth",
    });
    client.queueProfile("UC-HISTORY", profile("Local"), 0);

    expect((await client.sync("UC-HISTORY")).status).toBe("sign-in-required");
    expect(client.getPending("UC-HISTORY")).not.toBeNull();
    expect((await client.sync("UC-HISTORY")).status).toBe("channel-unavailable");
    expect(client.getPending("UC-HISTORY")).not.toBeNull();
  });

  it("supports explicit conflict resolution without silently discarding the local profile", async () => {
    const latest = envelope("UC-HISTORY", profile("Server"), 11);
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request: vi.fn(),
      makeMutationId: () => "mutation-resolution",
    });
    client.queueProfile("UC-HISTORY", profile("Local correction"), 10);

    const kept = client.resolveConflict("UC-HISTORY", "keep-local", latest);
    expect(kept && "expectedRevision" in kept ? kept.expectedRevision : null).toBe(11);
    expect(kept && "profile" in kept ? kept.profile.identity.name : null).toBe("Local correction");
    expect(client.getPending("UC-HISTORY")?.mutationId).toBe("mutation-resolution");

    const discarded = client.resolveConflict("UC-HISTORY", "use-server", latest);
    expect(discarded && "identity" in discarded ? discarded.identity.name : null).toBe("Server");
    expect(client.getPending("UC-HISTORY")).toBeNull();
  });

  it("does not clear a newer edit queued while an earlier save is in flight", async () => {
    let resolveRequest: ((value: unknown) => void) | undefined;
    const request = vi.fn().mockReturnValue(new Promise((resolve) => { resolveRequest = resolve; }));
    let id = 0;
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request,
      makeMutationId: () => `mutation-${++id}`,
    });
    client.queueProfile("UC-HISTORY", profile("First"), 1);
    const syncing = client.sync("UC-HISTORY");
    client.queueProfile("UC-HISTORY", profile("Newer local edit"), 1);
    resolveRequest?.(response({ creatorProfile: envelope("UC-HISTORY", profile("First"), 2) }));

    const result = await syncing;

    expect(result.status).toBe("queued");
    expect(client.getPending("UC-HISTORY")?.profile.identity.name).toBe("Newer local edit");
    expect(client.getPending("UC-HISTORY")?.expectedRevision).toBe(2);
  });

  it("does not treat a non-durable server acknowledgement as a completed sync", async () => {
    const nonDurable = { ...envelope("UC-HISTORY", profile("Local"), 1), durable: false };
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request: vi.fn().mockResolvedValue(response({ ok: true, clientMutationId: "mutation-memory", creatorProfile: nonDurable })),
      makeMutationId: () => "mutation-memory",
    });
    client.queueProfile("UC-HISTORY", profile("Local"), 0);

    const result = await client.sync("UC-HISTORY");

    expect(result.status).toBe("queued");
    expect(result.envelope?.durable).toBe(false);
    expect(client.getPending("UC-HISTORY")?.mutationId).toBe("mutation-memory");
  });

  it("does not clear a non-durable exact-profile 409 reconciliation", async () => {
    const nonDurable = { ...envelope("UC-HISTORY", profile("Local"), 1), durable: false };
    const client = createCreatorProfileSyncClient({
      storage: localStorage,
      request: vi.fn().mockResolvedValue(response({ code: "PROFILE_REVISION_CONFLICT", creatorProfile: nonDurable }, 409)),
      makeMutationId: () => "mutation-memory-conflict",
    });
    client.queueProfile("UC-HISTORY", profile("Local"), 0);

    const result = await client.sync("UC-HISTORY");

    expect(result.status).toBe("queued");
    expect(result.envelope?.durable).toBe(false);
    expect(client.getPending("UC-HISTORY")?.mutationId).toBe("mutation-memory-conflict");
  });

});
