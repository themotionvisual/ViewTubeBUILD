// Task 13 — the billing server must actually use the hardened verifier.
//
// billing-server.mjs starts listening on import, so it cannot be imported by a
// test. These assertions read the source instead: they fail if the inline
// verifier comes back, if a top-up amount regains a numeric fallthrough, or if
// the ordering guard is dropped from the webhook path.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(HERE, "billing-server.mjs"), "utf8");

test("webhook verification is delegated, not reimplemented inline", () => {
  assert.match(source, /import \{[^}]*verifyStripeSignature[^}]*\} from "\.\/stripe-webhook\.mjs"/s);
  assert.doesNotMatch(source, /createHmac\(/, "billing-server must not compute signatures itself");
  assert.doesNotMatch(source, /const verifyStripeSignature =/, "the inline verifier must not return");
  assert.doesNotMatch(source, /const parseStripeSignature =/, "the inline parser must not return");
});

test("verification has a configuration failure mode and a rejection reason", () => {
  assert.match(source, /StripeConfigurationError/);
  assert.match(source, /verification\.reason/);
  assert.doesNotMatch(source, /if \(!STRIPE_WEBHOOK_SECRET\)[\s\S]{0,120}return true/, "a missing secret must never pass");
});

test("top-up credits come from the strict table only", () => {
  assert.match(source, /resolveTopupGrant\(metadata\.topupSku\)/);
  assert.match(source, /if \(!grant\.ok\) throw new Error/);
  // The old ternary granted 50,000 credits to any unrecognised SKU.
  assert.doesNotMatch(source, /topupSku === "topup_10" \? 18000 : 50000/);
});

test("stale events are dropped before entitlement mutation", () => {
  const claimIndex = source.indexOf("claimWebhookEvent(event.id");
  const recencyIndex = source.indexOf("checkEventRecency(event)");
  const upsertIndex = source.indexOf("await upsertEntitlementFromEvent(event)");
  assert.ok(claimIndex > 0 && recencyIndex > claimIndex, "recency must be checked after the dedup claim");
  assert.ok(upsertIndex > recencyIndex, "recency must be checked before the entitlement is mutated");
  assert.match(source, /lastStripeEventCreated/);
});

test("subscription grants are deduplicated by billing period, not event id", () => {
  assert.match(source, /resolveGrantPeriodKey\(event\)/);
  assert.match(source, /isDuplicateGrant\(/);
  assert.match(source, /if \(duplicateGrant\) return;/);
  assert.match(source, /!duplicateGrant && planCredits\.monthly > 0/);
  assert.match(source, /idempotencyKey: grantPeriodKey \? `grant:\$\{grantPeriodKey\}` : event\.id/);
});

test("cancellation withdraws the allowance without erasing the wallet", () => {
  const cancelBlock = source.slice(
    source.indexOf('event.type === "customer.subscription.deleted"'),
    source.indexOf('event.type === "customer.subscription.deleted"') + 900,
  );
  assert.ok(cancelBlock.length > 100, "cancellation branch not found");
  assert.doesNotMatch(cancelBlock, /creditBalance: 0/, "cancellation must not wipe purchased credits");
  assert.match(cancelBlock, /creditBalance: Math\.max\(0, Number\(current\.creditBalance \|\| 0\)\)/);
  assert.match(cancelBlock, /monthlyCreditGrant: 0/);
  assert.match(cancelBlock, /rolloverCap: 0/);
  assert.match(cancelBlock, /subscriptionGrantRevokedAtIso/);
});


test("new governed pack SKUs have explicit Stripe price environment entries", () => {
  for (const sku of ["pack_10", "pack_25", "pack_50", "pack_100"]) {
    assert.match(source, new RegExp(`${sku}: process\\.env\\.STRIPE_PRICE_${sku.toUpperCase()}\\s*\\|\\|\\s*""`));
  }
});

test("new credit pack grants use the governed pack resolver", () => {
  assert.match(source, /resolveCreditPackGrant\(metadata\.topupSku\)/);
  assert.match(source, /String\(metadata\.topupSku\)\.startsWith\("pack_"\)/);
  assert.match(source, /packBaseCredits: grant\.baseCredits/);
  assert.match(source, /packBonusCredits: grant\.bonusCredits/);
});


test("complimentary billing is authorized from the authenticated account email", () => {
  assert.match(source, /getAccountSnapshotData\(userId\)/);
  assert.match(source, /isComplimentaryBillingAccount\(account\?\.email, process\.env\.VT_COMPLIMENTARY_BILLING_EMAILS\)/);
  assert.match(source, /COMPLIMENTARY_BILLING_PLAN_ID/);
});

test("complimentary checkout and portal actions never create Stripe sessions", () => {
  assert.match(source, /if \(await applyComplimentaryBillingEntitlement\(userId\)\) \{[\s\S]{0,220}provider: "complimentary"/);
  assert.match(source, /if \(await applyComplimentaryBillingEntitlement\(userId\)\) \{[\s\S]{0,140}portalUrl: payload\.returnUrl, complimentary: true/);
});

test("complimentary accounts schedule existing paid subscriptions to stop renewing", () => {
  assert.match(source, /shouldCancelExistingStripeSubscription\(subscription\)/);
  assert.match(source, /cancel_at_period_end: "true"/);
  assert.match(source, /complimentaryStripeCancelRequestedAt/);
});

test("Stripe webhooks cannot overwrite a complimentary account entitlement", () => {
  const boundary = source.indexOf("if (await applyComplimentaryBillingEntitlement(userId)) return;");
  const mutation = source.indexOf("const entitlements = await readJson(ENTITLEMENTS_FILE);", boundary);
  assert.ok(boundary > 0 && mutation > boundary, "complimentary guard must precede webhook entitlement mutation");
});
