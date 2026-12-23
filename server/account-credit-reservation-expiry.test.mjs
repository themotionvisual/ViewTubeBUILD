import assert from "node:assert/strict";
import crypto from "node:crypto";
import os from "node:os";
import path from "node:path";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import test from "node:test";

const tempRoot = await mkdtemp(path.join(os.tmpdir(), "viewtube-ai-credit-expiry-"));
process.env.NODE_ENV = "test";
delete process.env.DATABASE_URL;
process.env.ACCOUNT_STORE_DIR = tempRoot;

const store = await import(`./account-store.mjs?credit-expiry=${Date.now()}`);

test.after(async () => {
  await rm(tempRoot, { recursive: true, force: true });
});

const createFundedCreator = async () => {
  const userId = await store.resolveGoogleAccount({
    googleSubject: `google-${crypto.randomUUID()}`,
    email: `creator-${crypto.randomUUID()}@example.test`,
    displayName: "Credit Expiry Test",
    intent: "sign_up",
  });
  await store.setServerSubscription(userId, { status: "active", planId: "creator" });
  await store.appendAiCreditLedgerEntry(userId, {
    entryType: "grant", deltaCredits: 1_000, idempotencyKey: `grant:${userId}`,
  });
  return userId;
};

test("expired reservations are released exactly once and restore held credits", async () => {
  const userId = await createFundedCreator();
  const reservation = await store.reserveAiCredits(userId, {
    credits: 250,
    idempotencyKey: "generation:expires",
    expiresAt: new Date(Date.now() - 1).toISOString(),
  });
  assert.equal(reservation.allowed, true);
  assert.equal(reservation.availableCredits, 750);

  const expired = await store.expireStaleAiCreditReservations();
  assert.equal(expired.expiredCount, 1);
  assert.equal(expired.releasedCredits, 250);

  const duplicateSweep = await store.expireStaleAiCreditReservations();
  assert.equal(duplicateSweep.expiredCount, 0);
  const snapshot = await store.getAccountSnapshotData(userId);
  assert.equal(snapshot.availableCredits, 1_000);

  const persisted = JSON.parse(await readFile(path.join(tempRoot, "account-store.json"), "utf8"));
  assert.equal(persisted.aiReservations[reservation.reservationId].status, "released");
});

test("an idempotent retry cannot revive an expired reservation", async () => {
  const userId = await createFundedCreator();
  const reservation = await store.reserveAiCredits(userId, {
    credits: 150,
    idempotencyKey: "generation:retry-after-expiry",
    expiresAt: new Date(Date.now() - 1).toISOString(),
  });
  const retry = await store.reserveAiCredits(userId, {
    credits: 150,
    idempotencyKey: "generation:retry-after-expiry",
  });
  assert.equal(retry.allowed, false);
  assert.equal(retry.status, "released");
  assert.equal(retry.reservationId, reservation.reservationId);
  assert.equal(retry.availableCredits, 1_000);
});

test("an expired reservation cannot be settled even before the background reaper runs", async () => {
  const userId = await createFundedCreator();
  const reservation = await store.reserveAiCredits(userId, {
    credits: 200,
    idempotencyKey: "generation:settle-after-expiry",
    expiresAt: new Date(Date.now() - 1).toISOString(),
  });

  const settlement = await store.settleAiCreditReservation(userId, {
    reservationId: reservation.reservationId,
    actualCredits: 100,
    idempotencyKey: "generation:settle-after-expiry:settle",
  });
  assert.equal(settlement.settled, false);
  assert.equal(settlement.reason, "reservation_expired");
  assert.equal(settlement.availableCredits, 1_000);
});
