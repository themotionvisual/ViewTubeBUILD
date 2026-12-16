import assert from "node:assert/strict";
import test from "node:test";

import {
  BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
  createBrainChannelProfileEnvelope,
  parseBrainChannelProfileWrite,
} from "./brain-channel-profile-contract.mjs";

const profile = {
  identity: { name: "History Channel" },
  goals: {},
  audience: {},
  content: {},
  brand: {},
  intelligence: {},
};

test("profile write contract requires the supported schema version and exact query channel", () => {
  assert.throws(
    () => parseBrainChannelProfileWrite({
      channelId: "UC-1",
      profileVersion: 1,
      expectedRevision: 0,
      profile,
    }, "UC-1"),
    (error) => error?.code === "BRAIN_PROFILE_SCHEMA_VERSION_REQUIRED" && error?.statusCode === 400,
  );

  assert.throws(
    () => parseBrainChannelProfileWrite({
      schemaVersion: 99,
      channelId: "UC-1",
      profileVersion: 1,
      expectedRevision: 0,
      profile,
    }, "UC-1"),
    (error) => error?.code === "UNSUPPORTED_BRAIN_PROFILE_SCHEMA_VERSION" && error?.statusCode === 400,
  );

  assert.throws(
    () => parseBrainChannelProfileWrite({
      schemaVersion: BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
      channelId: "UC-OTHER",
      profileVersion: 1,
      expectedRevision: 0,
      profile,
    }, "UC-1"),
    (error) => error?.code === "PROFILE_CHANNEL_ID_MISMATCH" && error?.statusCode === 400,
  );
});

test("profile write contract rejects client-supplied user identity and invalid revisions", () => {
  const base = {
    schemaVersion: BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
    channelId: "UC-1",
    profileVersion: 1,
    expectedRevision: 0,
    profile,
  };

  assert.throws(
    () => parseBrainChannelProfileWrite({ ...base, userId: "spoofed-user" }, "UC-1"),
    (error) => error?.code === "PROFILE_USER_ID_NOT_ACCEPTED" && error?.statusCode === 400,
  );
  assert.throws(
    () => parseBrainChannelProfileWrite({ ...base, expectedRevision: -1 }, "UC-1"),
    (error) => error?.code === "INVALID_BRAIN_PROFILE_REVISION" && error?.statusCode === 400,
  );
  assert.throws(
    () => parseBrainChannelProfileWrite({ ...base, profileVersion: 0 }, "UC-1"),
    (error) => error?.code === "INVALID_BRAIN_PROFILE_VERSION" && error?.statusCode === 400,
  );
});

test("profile write contract returns only the versioned, channel-bound write fields", () => {
  const result = parseBrainChannelProfileWrite({
    schemaVersion: BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
    channelId: " UC-1 ",
    profileVersion: 1,
    expectedRevision: 3,
    profile,
    updatedAt: "client-controlled",
  }, "UC-1");

  assert.deepEqual(result, {
    channelId: "UC-1",
    profileVersion: 1,
    expectedRevision: 3,
    profile,
  });
});

test("creator profile response envelope has a stable schema version and null-safe shape", () => {
  assert.deepEqual(createBrainChannelProfileEnvelope(null, "UC-1"), {
    channelId: "UC-1",
    schemaVersion: BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
    profile: null,
    profileVersion: 1,
    revision: 0,
    updatedAt: null,
    durable: false,
  });

  const saved = {
    channelId: "UC-1",
    profile,
    profileVersion: 1,
    revision: 4,
    updatedAt: "2026-12-16T00:00:00.000Z",
    durable: true,
  };
  assert.deepEqual(createBrainChannelProfileEnvelope(saved, "UC-1"), {
    ...saved,
    schemaVersion: BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
  });
});

test("profile write contract carries a bounded client mutation ID for exact acknowledgement", () => {
  const result = parseBrainChannelProfileWrite({
    schemaVersion: BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
    channelId: "UC-1",
    profileVersion: 1,
    expectedRevision: 3,
    clientMutationId: "mutation-123",
    profile,
  }, "UC-1");
  assert.equal(result.clientMutationId, "mutation-123");

  assert.throws(
    () => parseBrainChannelProfileWrite({
      schemaVersion: BRAIN_CHANNEL_PROFILE_SCHEMA_VERSION,
      channelId: "UC-1",
      profileVersion: 1,
      expectedRevision: 3,
      clientMutationId: " ",
      profile,
    }, "UC-1"),
    (error) => error?.code === "INVALID_PROFILE_MUTATION_ID" && error?.statusCode === 400,
  );
});
