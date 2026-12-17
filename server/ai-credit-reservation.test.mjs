// Task 10 follow-up — the reservation is a ceiling, not a formality.
//
// The quote path is unit-tested in ai-credit-pricing.test.mjs and the HTTP shape
// in ai-credit-routes.test.mjs. This file exercises the store directly to prove
// the ledger behaviour: a reservation debits on creation, settlement can only
// refund the unused part, settlement above the reservation is refused, and a
// release returns the whole hold.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "vt-ai-reservation-"));
process.env.ACCOUNT_STORE_DIR = storeDir;
delete process.env.DATABASE_URL;

const {
  appendAiCreditLedgerEntry,
  releaseAiCreditReservation,
  reserveAiCredits,
  settleAiCreditReservation,
} = await import("./account-store.mjs");

// The balance is the ledger sum, which is exactly what the reservation path
// reads. Going through the store's own file keeps the assertion independent of
// any snapshot-shaping logic above it.
const available = async () => {
  const raw = fs.readFileSync(path.join(storeDir, "account-store.json"), "utf8");
  const db = JSON.parse(raw);
  return (db.aiLedger || [])
    .filter((entry) => entry.viewtubeUserId === USER)
    .reduce((sum, entry) => sum + Number(entry.deltaCredits || 0), 0);
};

test.after(() => fs.rmSync(storeDir, { recursive: true, force: true }));

const USER = "vt-reservation-user";

const fund = async (credits) => {
  await appendAiCreditLedgerEntry(USER, {
    entryType: "purchase",
    deltaCredits: credits,
    idempotencyKey: `fund-${credits}-${Math.random().toString(36).slice(2, 8)}`,
  });
};

test("a reservation holds the ceiling before the call runs", async () => {
  await fund(1000);
  const before = await available();
  const reserved = await reserveAiCredits(USER, { credits: 200, idempotencyKey: "resv-hold-1" });
  assert.equal(reserved.allowed, true);
  assert.equal(await available(), before - 200);
  assert.ok(reserved.reservationId);
});

test("settlement below the ceiling refunds the difference", async () => {
  const reserved = await reserveAiCredits(USER, { credits: 300, idempotencyKey: "resv-settle-1" });
  const before = await available();
  const settled = await settleAiCreditReservation(USER, {
    reservationId: reserved.reservationId,
    actualCredits: 120,
    idempotencyKey: "settle-1",
  });
  assert.equal(settled.settled, true);
  assert.equal(await available(), before + 180);
});

test("settlement above the reserved ceiling is refused", async () => {
  const reserved = await reserveAiCredits(USER, { credits: 50, idempotencyKey: "resv-ceiling-1" });
  await assert.rejects(
    () => settleAiCreditReservation(USER, {
      reservationId: reserved.reservationId,
      actualCredits: 500,
      idempotencyKey: "settle-over",
    }),
    /reserved ceiling/,
  );
  // The hold is still intact, so the caller can retry with a truthful figure.
  const afterRefusal = await settleAiCreditReservation(USER, {
    reservationId: reserved.reservationId,
    actualCredits: 40,
    idempotencyKey: "settle-clamped",
  });
  assert.equal(afterRefusal.settled, true);
});

test("release returns the whole hold exactly once", async () => {
  const before = await available();
  const reserved = await reserveAiCredits(USER, { credits: 75, idempotencyKey: "resv-release-1" });
  assert.equal(await available(), before - 75);
  await releaseAiCreditReservation(USER, { reservationId: reserved.reservationId, idempotencyKey: "release-1" });
  assert.equal(await available(), before);
  const again = await releaseAiCreditReservation(USER, {
    reservationId: reserved.reservationId,
    idempotencyKey: "release-1",
  });
  assert.equal(await available(), before, "a repeated release must not credit twice");
  assert.ok(again !== null);
});

test("a reservation larger than the balance is refused without debiting", async () => {
  const before = await available();
  const refused = await reserveAiCredits(USER, { credits: before + 10_000, idempotencyKey: "resv-too-big" });
  assert.equal(refused.allowed, false);
  assert.equal(await available(), before);
});
