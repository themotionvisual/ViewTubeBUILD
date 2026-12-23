import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import test from "node:test";

const root = await mkdtemp(path.join(os.tmpdir(), "viewtube-byok-grants-"));
process.env.ACCOUNT_STORE_DIR = root;
delete process.env.DATABASE_URL;
const store = await import(`./account-store.mjs?byok-grants=${Date.now()}`);

test.after(async () => { await rm(root, { recursive: true, force: true }); });

test("BYOK grants are bound to an account and verified email and can be revoked", async () => {
  const userId = await store.resolveGoogleAccount({
    googleSubject: "google-byok-subject",
    email: "Creator@Example.com",
    displayName: "Creator",
    intent: "sign_up",
  });
  const granted = await store.grantByokPermission({
    userId,
    email: "creator@example.com",
    grantedBy: "owner@example.com",
    source: "owner_allowlist",
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
  });
  assert.equal(granted.permission, "byok");
  assert.equal(granted.email, "creator@example.com");
  assert.equal(granted.revokedAt, null);

  const found = await store.findActiveByokGrant({ userId, verifiedGoogleEmail: "CREATOR@example.com" });
  assert.equal(found.userId, userId);
  assert.equal(found.permission, "byok");

  const revoked = await store.revokeByokPermission({
    userId,
    revokedBy: "owner@example.com",
    reason: "access review",
  });
  assert.ok(revoked.revokedAt);
  assert.equal(await store.findActiveByokGrant({ userId, verifiedGoogleEmail: "creator@example.com" }), null);
});

test("BYOK grant rejects an email that does not match the account identity", async () => {
  const userId = await store.resolveGoogleAccount({
    googleSubject: "google-byok-other",
    email: "actual@example.com",
    displayName: "Creator",
    intent: "sign_up",
  });
  await assert.rejects(
    store.grantByokPermission({ userId, email: "attacker@example.com", grantedBy: "owner@example.com" }),
    /does not match/i,
  );
});

test("expired BYOK grants are not returned as active", async () => {
  const userId = await store.resolveGoogleAccount({
    googleSubject: "google-byok-expired",
    email: "expired@example.com",
    displayName: "Creator",
    intent: "sign_up",
  });
  await store.grantByokPermission({
    userId,
    email: "expired@example.com",
    grantedBy: "owner@example.com",
    expiresAt: new Date(Date.now() - 1000).toISOString(),
  });
  assert.equal(await store.findActiveByokGrant({ userId, verifiedGoogleEmail: "expired@example.com" }), null);
});
