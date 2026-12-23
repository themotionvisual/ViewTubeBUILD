import assert from "node:assert/strict";
import test from "node:test";

import { createByokPermissionGuard } from "./ai-byok-permission.mjs";

const activeGrant = {
  userId: "user-1",
  email: "creator@example.com",
  permission: "byok",
  source: "owner_allowlist",
  grantedBy: "owner",
  grantedAt: "2026-12-10T12:00:00.000Z",
  expiresAt: null,
  revokedAt: null,
};

test("permits only an active owner grant for the verified account email", async () => {
  const audits = [];
  const guard = createByokPermissionGuard({
    findGrant: async () => activeGrant,
    audit: async (event) => audits.push(event),
  });
  const permission = await guard.authorize({
    userId: "user-1",
    verifiedGoogleEmail: "Creator@Example.com",
    emailVerified: true,
  });
  assert.equal(permission.allowed, true);
  assert.equal(permission.permission, "byok");
  assert.equal(audits[0].outcome, "allowed");
});

test("rejects missing, unverified, mismatched, revoked and expired grants", async () => {
  const cases = [
    { grant: activeGrant, input: { userId: "user-1", verifiedGoogleEmail: "creator@example.com", emailVerified: false } },
    { grant: { ...activeGrant, userId: "user-2" }, input: { userId: "user-1", verifiedGoogleEmail: "creator@example.com", emailVerified: true } },
    { grant: { ...activeGrant, revokedAt: "2026-12-10T13:00:00.000Z" }, input: { userId: "user-1", verifiedGoogleEmail: "creator@example.com", emailVerified: true } },
    { grant: { ...activeGrant, expiresAt: "2026-12-10T12:00:00.000Z" }, input: { userId: "user-1", verifiedGoogleEmail: "creator@example.com", emailVerified: true, now: Date.parse("2026-12-11T00:00:00.000Z") } },
    { grant: null, input: { userId: "user-1", verifiedGoogleEmail: "creator@example.com", emailVerified: true } },
  ];
  for (const item of cases) {
    const guard = createByokPermissionGuard({
      findGrant: async () => item.grant,
      audit: async () => {},
    });
    await assert.rejects(guard.authorize(item.input), (error) => error.code === "byok_permission_required");
  }
});

test("does not treat a client-supplied byok flag as permission", async () => {
  let lookupCalled = false;
  const guard = createByokPermissionGuard({
    findGrant: async () => { lookupCalled = true; return null; },
    audit: async () => {},
  });
  await assert.rejects(
    guard.authorize({ userId: "user-1", verifiedGoogleEmail: "creator@example.com", emailVerified: true, byok: true }),
    (error) => error.code === "byok_permission_required",
  );
  assert.equal(lookupCalled, true);
});
