import assert from "node:assert/strict";
import test from "node:test";

process.env.NODE_ENV = "production";
delete process.env.DATABASE_URL;

const {
  getPersistedBrainChannelProfile,
  savePersistedBrainChannelProfile,
} = await import("./brain-intelligence-store.mjs");

const profile = (name) => ({
  identity: { name, description: "A channel profile", niche: "history" },
  goals: { primaryGoal: "retention" },
  audience: { idealViewer: "History enthusiasts" },
  content: { types: ["long-form"], frequency: "weekly" },
  brand: { voice: "cinematic" },
  intelligence: { sources: ["creator-confirmed"] },
});

test("channel profiles are isolated by authenticated user and channel", async () => {
  const first = await savePersistedBrainChannelProfile({
    userId: "profile-user-a", channelId: "UC-A", profile: profile("A"),
    profileVersion: 1, expectedRevision: 0,
  });
  await savePersistedBrainChannelProfile({
    userId: "profile-user-b", channelId: "UC-A", profile: profile("B"),
    profileVersion: 1, expectedRevision: 0,
  });
  await savePersistedBrainChannelProfile({
    userId: "profile-user-a", channelId: "UC-B", profile: profile("Other channel"),
    profileVersion: 1, expectedRevision: 0,
  });

  const own = await getPersistedBrainChannelProfile({ userId: "profile-user-a", channelId: "UC-A" });
  const otherUser = await getPersistedBrainChannelProfile({ userId: "profile-user-b", channelId: "UC-A" });
  const otherChannel = await getPersistedBrainChannelProfile({ userId: "profile-user-a", channelId: "UC-B" });

  assert.equal(first.revision, 1);
  assert.equal(own.profile.identity.name, "A");
  assert.equal(otherUser.profile.identity.name, "B");
  assert.equal(otherChannel.profile.identity.name, "Other channel");
});

test("profile updates require the current revision and increment it once", async () => {
  const first = await savePersistedBrainChannelProfile({
    userId: "profile-revision-user", channelId: "UC-REV", profile: profile("Initial"),
    profileVersion: 1, expectedRevision: 0,
  });
  const second = await savePersistedBrainChannelProfile({
    userId: "profile-revision-user", channelId: "UC-REV", profile: profile("Updated"),
    profileVersion: 1, expectedRevision: first.revision,
  });

  assert.equal(second.revision, 2);
  assert.equal(second.profile.identity.name, "Updated");
  await assert.rejects(
    savePersistedBrainChannelProfile({
      userId: "profile-revision-user", channelId: "UC-REV", profile: profile("Stale"),
      profileVersion: 1, expectedRevision: 1,
    }),
    (error) => error?.code === "PROFILE_REVISION_CONFLICT" && error?.statusCode === 409,
  );
});

test("concurrent first writes with the same expected revision cannot silently overwrite", async () => {
  const input = {
    userId: "profile-race-user", channelId: "UC-RACE",
    profileVersion: 1, expectedRevision: 0,
  };
  const results = await Promise.allSettled([
    savePersistedBrainChannelProfile({ ...input, profile: profile("Writer one") }),
    savePersistedBrainChannelProfile({ ...input, profile: profile("Writer two") }),
  ]);

  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  const rejected = results.find((result) => result.status === "rejected");
  assert.equal(rejected.reason.code, "PROFILE_REVISION_CONFLICT");
  const saved = await getPersistedBrainChannelProfile({ userId: input.userId, channelId: input.channelId });
  assert.equal(saved.revision, 1);
});

test("profile writes reject malformed or oversized profile aggregates", async () => {
  await assert.rejects(
    savePersistedBrainChannelProfile({
      userId: "profile-invalid-user", channelId: "UC-INVALID",
      profile: { identity: {} }, profileVersion: 1, expectedRevision: 0,
    }),
    (error) => error?.code === "INVALID_BRAIN_CHANNEL_PROFILE",
  );
  await assert.rejects(
    savePersistedBrainChannelProfile({
      userId: "profile-invalid-user", channelId: "UC-OVERSIZE",
      profile: {
        identity: { name: "x".repeat(300_000) }, goals: {}, audience: {},
        content: {}, brand: {}, intelligence: {},
      },
      profileVersion: 1, expectedRevision: 0,
    }),
    (error) => error?.code === "INVALID_BRAIN_CHANNEL_PROFILE",
  );
});

test("profile reads expose non-durable fallback explicitly and return an empty revision-zero envelope", async () => {
  const result = await getPersistedBrainChannelProfile({
    userId: "profile-empty-user", channelId: "UC-EMPTY",
  });

  assert.equal(result.channelId, "UC-EMPTY");
  assert.equal(result.profile, null);
  assert.equal(result.profileVersion, 1);
  assert.equal(result.revision, 0);
  assert.equal(result.durable, false);
});
