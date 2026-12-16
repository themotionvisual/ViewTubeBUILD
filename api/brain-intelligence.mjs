import { getAccountSnapshotData, getSessionUserId } from "../server/account-store.mjs";
import {
  createBrainChannelProfileEnvelope,
  parseBrainChannelProfileWrite,
} from "../server/brain-channel-profile-contract.mjs";
import {
  listPersistedBrainEvents,
  listPersistedLifecycleObservations,
  listPersistedBrainLearningRecords,
  upsertPersistedBrainEvents,
  upsertPersistedLifecycleObservations,
  upsertPersistedBrainLearningRecords,
  getPersistedBrainChannelProfile,
  savePersistedBrainChannelProfile,
} from "../server/brain-intelligence-store.mjs";

const SESSION_COOKIE = "vt_session";
const parseCookies = (req) => Object.fromEntries(
  String(req.headers.cookie || "").split(";").map((part) => {
    const index = part.indexOf("=");
    return index < 0 ? [part.trim(), ""] : [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1))];
  }).filter(([key]) => key),
);

const requireUser = async (req) => {
  const userId = await getSessionUserId(parseCookies(req)[SESSION_COOKIE] || "");
  if (!userId) {
    const error = new Error("ViewTube sign-in required.");
    error.statusCode = 401;
    throw error;
  }
  return userId;
};

const requireConnectedChannel = async (userId, channelId) => {
  const account = await getAccountSnapshotData(userId);
  const connectedChannelId = String(account?.channelId || "").trim();
  if (!connectedChannelId || connectedChannelId !== channelId) {
    const error = new Error("The requested channel is not connected to this ViewTube account.");
    error.statusCode = 403;
    throw error;
  }
};

const readJson = async (req) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  const raw = Buffer.concat(chunks).toString("utf8");
  if (raw.length > 4_000_000) {
    const error = new Error("Brain intelligence payload is too large.");
    error.statusCode = 413;
    throw error;
  }
  return JSON.parse(raw);
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  let authenticatedUserId = null;
  let requestedChannelId = null;
  let requestedMutationId = null;
  try {
    const userId = await requireUser(req);
    authenticatedUserId = userId;
    const method = String(req.method || "GET").toUpperCase();
    const url = new URL(req.url || "/api/brain-intelligence", `http://${req.headers.host || "localhost"}`);
    const channelId = String(url.searchParams.get("channelId") || "").trim();
    requestedChannelId = channelId;
    if (!channelId) return res.status(400).json({ error: "CHANNEL_ID_REQUIRED" });
    await requireConnectedChannel(userId, channelId);

    if (method === "GET") {
      const [events, observations, learningRecords, profile] = await Promise.all([
        listPersistedBrainEvents({ userId, channelId }),
        listPersistedLifecycleObservations({ userId, channelId }),
        listPersistedBrainLearningRecords({ userId, channelId }),
        getPersistedBrainChannelProfile({ userId, channelId }),
      ]);
      return res.status(200).json({
        channelId,
        events,
        observations,
        learningRecords,
        creatorProfile: createBrainChannelProfileEnvelope(profile, channelId),
        // Keep the original field during the client migration window.
        profile,
      });
    }

    if (method === "PUT") {
      const body = await readJson(req);
      if (body.profile !== undefined || body.schemaVersion !== undefined || body.profileVersion !== undefined || body.expectedRevision !== undefined) {
        const write = parseBrainChannelProfileWrite(body, channelId);
        requestedMutationId = write.clientMutationId || null;
        const stored = await savePersistedBrainChannelProfile({
          userId,
          channelId,
          profile: write.profile,
          profileVersion: write.profileVersion,
          expectedRevision: write.expectedRevision,
        });
        return res.status(200).json({
          ok: true,
          channelId,
          creatorProfile: createBrainChannelProfileEnvelope(stored, channelId),
          // Keep the original field during the client migration window.
          profile: stored,
          ...(write.clientMutationId ? { clientMutationId: write.clientMutationId } : {}),
        });
      }
      const [eventCount, observationCount, learningRecordCount] = await Promise.all([
        upsertPersistedBrainEvents({ userId, channelId, events: body.events || [] }),
        upsertPersistedLifecycleObservations({ userId, channelId, observations: body.observations || [] }),
        upsertPersistedBrainLearningRecords({ userId, channelId, records: body.learningRecords || [] }),
      ]);
      return res.status(200).json({ ok: true, channelId, eventCount, observationCount, learningRecordCount });
    }

    res.setHeader("Allow", "GET, PUT");
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  } catch (error) {
    const payload = {
      ...(requestedMutationId ? { clientMutationId: requestedMutationId } : {}),
      error: error instanceof Error ? error.message : "Brain intelligence persistence failed.",
      ...(error?.code ? { code: error.code } : {}),
      ...(error?.expectedRevision !== undefined ? { expectedRevision: error.expectedRevision } : {}),
      ...(error?.actualRevision !== undefined ? { actualRevision: error.actualRevision } : {}),
    };
    if (error?.code === "PROFILE_REVISION_CONFLICT" && authenticatedUserId && requestedChannelId) {
      try {
        const latest = await getPersistedBrainChannelProfile({
          userId: authenticatedUserId,
          channelId: requestedChannelId,
        });
        payload.creatorProfile = createBrainChannelProfileEnvelope(latest, requestedChannelId);
      } catch {
        // Preserve the original conflict response if the follow-up read is unavailable.
      }
    }
    return res.status(Number(error?.statusCode) || 500).json(payload);
  }
}
