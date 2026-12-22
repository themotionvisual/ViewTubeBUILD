import type { ChannelContextProfile } from "../../context/ChannelContextProfile";

export type PendingCreatorProfileMutation = {
  mutationId: string;
  channelId: string;
  profileVersion: number;
  expectedRevision: number;
  profile: ChannelContextProfile;
  queuedAt: string;
};

export type CreatorProfileEnvelope = {
  channelId: string;
  schemaVersion: number;
  profile: ChannelContextProfile | null;
  profileVersion: number;
  revision: number;
  updatedAt: string | null;
  durable: boolean;
};

export type CreatorProfileSyncResult = {
  status: "idle" | "synced" | "queued" | "pending" | "offline" | "sign-in-required" | "channel-unavailable" | "conflict" | "error";
  revision?: number;
  localProfile?: ChannelContextProfile;
  serverProfile?: ChannelContextProfile | null;
  envelope?: CreatorProfileEnvelope;
  message?: string;
};

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

type ClientOptions = {
  storage?: StorageLike;
  request?: FetchLike;
  makeMutationId?: () => string;
  now?: () => string;
};

const QUEUE_KEY = "vt_brain_creator_profile_sync_queue_v1";
const PROFILE_VERSION = 1;

const defaultStorage = (): StorageLike | null => {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
};

const defaultMutationId = (): string => {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && "randomUUID" in cryptoApi) return cryptoApi.randomUUID();
  return `mutation-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
};

const readQueue = (storage: StorageLike | null): Record<string, PendingCreatorProfileMutation> => {
  if (!storage) return {};
  try {
    const raw = storage.getItem(QUEUE_KEY);
    const parsed = raw ? JSON.parse(raw) as Record<string, PendingCreatorProfileMutation> : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const writeQueue = (storage: StorageLike | null, queue: Record<string, PendingCreatorProfileMutation>): void => {
  if (!storage) throw new Error("Browser storage is unavailable; the profile edit cannot be queued safely.");
  storage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

const parseEnvelope = (body: unknown, channelId: string): CreatorProfileEnvelope | null => {
  if (!body || typeof body !== "object") return null;
  const candidate = body as { creatorProfile?: CreatorProfileEnvelope; profile?: CreatorProfileEnvelope };
  const envelope = candidate.creatorProfile || candidate.profile;
  if (!envelope || envelope.channelId !== channelId || !Number.isInteger(envelope.revision)) return null;
  return envelope;
};

const sameProfile = (left: ChannelContextProfile, right: ChannelContextProfile): boolean =>
  JSON.stringify(left) === JSON.stringify(right);

export const createCreatorProfileSyncClient = (options: ClientOptions = {}) => {
  const storage = options.storage ?? defaultStorage();
  const request: FetchLike = options.request ?? ((input, init) => fetch(input, init));
  const makeMutationId = options.makeMutationId ?? defaultMutationId;
  const now = options.now ?? (() => new Date().toISOString());

  const getPending = (channelId: string): PendingCreatorProfileMutation | null =>
    readQueue(storage)[channelId] || null;

  const queueProfile = (
    channelIdInput: string,
    profile: ChannelContextProfile,
    expectedRevision: number,
  ): PendingCreatorProfileMutation => {
    const channelId = String(channelIdInput || "").trim();
    if (!channelId) throw new Error("A connected channel ID is required to queue a creator profile.");
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
      throw new Error("A non-negative server revision is required to queue a creator profile.");
    }
    const queue = readQueue(storage);
    const previous = queue[channelId];
    const pending: PendingCreatorProfileMutation = {
      mutationId: makeMutationId(),
      channelId,
      profileVersion: PROFILE_VERSION,
      expectedRevision: previous?.expectedRevision ?? expectedRevision,
      profile,
      queuedAt: now(),
    };
    queue[channelId] = pending;
    writeQueue(storage, queue);
    return pending;
  };

  const hydrate = async (channelIdInput: string): Promise<CreatorProfileSyncResult> => {
    const channelId = String(channelIdInput || "").trim();
    if (!channelId) return { status: "error", message: "A connected channel ID is required." };
    try {
      const response = await request(`/api/brain-intelligence?channelId=${encodeURIComponent(channelId)}`, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (response.status === 401) return { status: "sign-in-required" };
      if (response.status === 403) return { status: "channel-unavailable" };
      if (!response.ok) return { status: "error", message: `Profile hydration failed (${response.status}).` };
      const body = await response.json();
      const envelope = parseEnvelope(body, channelId);
      if (!envelope) return { status: "error", message: "The server returned an invalid or mismatched creator profile envelope." };
      const pending = getPending(channelId);
      return {
        status: pending ? "pending" : "synced",
        revision: envelope.revision,
        localProfile: pending?.profile,
        serverProfile: envelope.profile,
        envelope,
      };
    } catch (error) {
      return { status: "offline", message: error instanceof Error ? error.message : "Profile hydration is unavailable offline." };
    }
  };

  const sync = async (channelIdInput: string): Promise<CreatorProfileSyncResult> => {
    const channelId = String(channelIdInput || "").trim();
    if (!channelId) return { status: "error", message: "A connected channel ID is required." };
    const pending = getPending(channelId);
    if (!pending) return { status: "idle" };

    try {
      const response = await request(`/api/brain-intelligence?channelId=${encodeURIComponent(channelId)}`, {
        method: "PUT",
        credentials: "include",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          schemaVersion: 1,
          channelId,
          profileVersion: pending.profileVersion,
          expectedRevision: pending.expectedRevision,
          clientMutationId: pending.mutationId,
          profile: pending.profile,
        }),
      });
      const body = await response.json().catch(() => ({})) as Record<string, unknown>;
      if (response.status === 401) return { status: "sign-in-required", localProfile: pending.profile };
      if (response.status === 403) return { status: "channel-unavailable", localProfile: pending.profile };

      const envelope = parseEnvelope(body, channelId);
      if (response.status === 409) {
        if (envelope?.profile && envelope.revision > pending.expectedRevision && sameProfile(envelope.profile, pending.profile)) {
          if (envelope.durable !== true) {
            return {
              status: "queued",
              revision: envelope.revision,
              localProfile: pending.profile,
              serverProfile: envelope.profile,
              envelope,
              message: "The server acknowledged this profile in non-durable memory only; the local mutation remains queued.",
            };
          }
          const queue = readQueue(storage);
          if (queue[channelId]?.mutationId === pending.mutationId) {
            delete queue[channelId];
            writeQueue(storage, queue);
            return { status: "synced", revision: envelope.revision, serverProfile: envelope.profile, envelope };
          }
          if (queue[channelId]) {
            queue[channelId] = { ...queue[channelId], expectedRevision: envelope.revision };
            writeQueue(storage, queue);
          }
          return { status: "queued", revision: envelope.revision, localProfile: queue[channelId]?.profile, serverProfile: envelope.profile, envelope };
        }
        return { status: "conflict", revision: envelope?.revision, localProfile: pending.profile, serverProfile: envelope?.profile, envelope: envelope || undefined };
      }
      if (!response.ok) return { status: "error", localProfile: pending.profile, message: String(body.error || `Profile sync failed (${response.status}).`) };
      if (!envelope || body.clientMutationId !== pending.mutationId) {
        return { status: "error", localProfile: pending.profile, message: "The server did not acknowledge the exact creator profile mutation." };
      }
      if (envelope.durable !== true) {
        return {
          status: "queued",
          revision: envelope.revision,
          localProfile: pending.profile,
          serverProfile: envelope.profile,
          envelope,
          message: "The server acknowledged this profile in non-durable memory only; the local mutation remains queued.",
        };
      }

      const queue = readQueue(storage);
      if (queue[channelId]?.mutationId === pending.mutationId) {
        delete queue[channelId];
        writeQueue(storage, queue);
        return { status: "synced", revision: envelope.revision, serverProfile: envelope.profile, envelope };
      }
      if (queue[channelId]) {
        queue[channelId] = { ...queue[channelId], expectedRevision: envelope.revision };
        writeQueue(storage, queue);
      }
      return {
        status: "queued",
        revision: envelope.revision,
        localProfile: queue[channelId]?.profile,
        serverProfile: envelope.profile,
        envelope,
      };
    } catch (error) {
      return { status: "offline", localProfile: pending.profile, message: error instanceof Error ? error.message : "Profile sync is unavailable offline." };
    }
  };

  const resolveConflict = (
    channelIdInput: string,
    resolution: "keep-local" | "use-server",
    server: CreatorProfileEnvelope,
  ): PendingCreatorProfileMutation | ChannelContextProfile | null => {
    const channelId = String(channelIdInput || "").trim();
    if (server.channelId !== channelId) throw new Error("The conflict profile belongs to a different channel.");
    const queue = readQueue(storage);
    const pending = queue[channelId];
    if (!pending) return server.profile;
    if (resolution === "use-server") {
      delete queue[channelId];
      writeQueue(storage, queue);
      return server.profile;
    }
    const next: PendingCreatorProfileMutation = {
      ...pending,
      mutationId: makeMutationId(),
      expectedRevision: server.revision,
      queuedAt: now(),
    };
    queue[channelId] = next;
    writeQueue(storage, queue);
    return next;
  };

  return { getPending, queueProfile, hydrate, sync, resolveConflict };
};
