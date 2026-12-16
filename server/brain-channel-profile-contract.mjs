export const BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION = 1;

const contractError = (code, message) => {
  const error = new Error(message);
  error.code = code;
  error.statusCode = 400;
  return error;
};

/**
 * Validate the public write envelope before passing its profile aggregate to
 * the persistence owner. Authentication identity is deliberately not accepted
 * from the request body.
 */
export const parseBrainChannelProfileWrite = (body, queryChannelId) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw contractError("INVALID_BRAIN_PROFILE_ENVELOPE", "A creator profile write envelope is required.");
  }
  if (Object.prototype.hasOwnProperty.call(body, "userId")
    || Object.prototype.hasOwnProperty.call(body, "viewtubeUserId")) {
    throw contractError("PROFILE_USER_ID_NOT_ACCEPTED", "The authenticated user is derived from the ViewTube session.");
  }
  if (!Number.isInteger(body.schemaVersion)) {
    throw contractError("BRAIN_PROFILE_SCHEMA_VERSION_REQUIRED", "A supported creator profile schema version is required.");
  }
  if (body.schemaVersion !== BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION) {
    throw contractError("UNSUPPORTED_BRAIN_PROFILE_SCHEMA_VERSION", "The creator profile schema version is not supported.");
  }

  const channelId = String(body.channelId || "").trim();
  const expectedChannelId = String(queryChannelId || "").trim();
  if (!channelId || channelId !== expectedChannelId) {
    throw contractError("PROFILE_CHANNEL_ID_MISMATCH", "The profile channel must exactly match the requested connected channel.");
  }
  if (!Number.isInteger(body.profileVersion) || body.profileVersion < 1) {
    throw contractError("INVALID_BRAIN_PROFILE_VERSION", "A supported positive profile version is required.");
  }
  if (body.clientMutationId !== undefined && (typeof body.clientMutationId !== "string" || !body.clientMutationId.trim() || body.clientMutationId.length > 128)) {
    throw contractError("INVALID_PROFILE_MUTATION_ID", "A profile mutation ID must be a non-empty string of at most 128 characters.");
  }
  if (!Number.isInteger(body.expectedRevision) || body.expectedRevision < 0) {
    throw contractError("INVALID_BRAIN_PROFILE_REVISION", "A non-negative expected profile revision is required.");
  }
  if (!body.profile || typeof body.profile !== "object" || Array.isArray(body.profile)) {
    throw contractError("INVALID_BRAIN_PROFILE_ENVELOPE", "A canonical creator profile object is required.");
  }

  return {
    channelId,
    profileVersion: body.profileVersion,
    expectedRevision: body.expectedRevision,
    ...(body.clientMutationId ? { clientMutationId: body.clientMutationId.trim() } : {}),
    profile: body.profile,
  };
};

/** Convert the persistence result to the versioned public API response shape. */
export const createBrainChannelProfileEnvelope = (stored, channelId) => ({
  channelId,
  schemaVersion: BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
  profile: stored?.profile || null,
  profileVersion: Number(stored?.profileVersion || 1),
  revision: Number(stored?.revision || 0),
  updatedAt: stored?.updatedAt || null,
  durable: stored?.durable === true,
});
