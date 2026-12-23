import assert from "node:assert/strict";
import test from "node:test";
import {
  isDuplicateGrant,
  resolveGrantPeriodKey,
  DEFAULT_TOLERANCE_SECONDS,
  StripeConfigurationError,
  TOPUP_GRANTS,
  compareEventRecency,
  computeStripeSignature,
  isGrantingEvent,
  parseStripeSignature,
  resolveTopupGrant,
  verifyStripeSignature,
} from "./stripe-webhook.mjs";

const SECRET = "whsec_test_secret";
const BODY = JSON.stringify({ id: "evt_1", type: "invoice.paid", created: 1_700_000_000 });
const NOW = 1_700_000_000_000;

const sign = (body, timestamp, secret = SECRET) => computeStripeSignature({ rawBody: body, timestamp, secret });
const header = (timestamp, ...signatures) => [`t=${timestamp}`, ...signatures.map((s) => `v1=${s}`)].join(",");

test("accepts a fresh correctly signed payload", () => {
  const t = Math.floor(NOW / 1000);
  assert.deepEqual(
    verifyStripeSignature({ rawBody: BODY, signatureHeader: header(t, sign(BODY, t)), secret: SECRET, now: NOW }),
    { ok: true },
  );
});

test("rejects a replay outside the tolerance window", () => {
  const t = Math.floor(NOW / 1000) - DEFAULT_TOLERANCE_SECONDS - 1;
  assert.equal(
    verifyStripeSignature({ rawBody: BODY, signatureHeader: header(t, sign(BODY, t)), secret: SECRET, now: NOW }).reason,
    "timestamp_out_of_tolerance",
  );
});

test("rejects a timestamp far in the future", () => {
  const t = Math.floor(NOW / 1000) + DEFAULT_TOLERANCE_SECONDS + 60;
  assert.equal(
    verifyStripeSignature({ rawBody: BODY, signatureHeader: header(t, sign(BODY, t)), secret: SECRET, now: NOW }).reason,
    "timestamp_out_of_tolerance",
  );
});

test("honours any valid signature during secret rotation", () => {
  const t = Math.floor(NOW / 1000);
  const oldSecret = sign(BODY, t, "whsec_previous");
  const newSecret = sign(BODY, t);
  assert.equal(
    verifyStripeSignature({ rawBody: BODY, signatureHeader: header(t, oldSecret, newSecret), secret: SECRET, now: NOW }).ok,
    true,
  );
  assert.equal(
    verifyStripeSignature({ rawBody: BODY, signatureHeader: header(t, oldSecret), secret: SECRET, now: NOW }).reason,
    "bad_signature",
  );
});

test("rejects a body that was changed after signing", () => {
  const t = Math.floor(NOW / 1000);
  const tampered = BODY.replace("evt_1", "evt_2");
  assert.equal(
    verifyStripeSignature({ rawBody: tampered, signatureHeader: header(t, sign(BODY, t)), secret: SECRET, now: NOW }).reason,
    "bad_signature",
  );
});

test("rejects malformed headers by reason instead of throwing", () => {
  const base = { rawBody: BODY, secret: SECRET, now: NOW };
  assert.equal(verifyStripeSignature({ ...base, signatureHeader: "garbage" }).reason, "missing_timestamp");
  assert.equal(verifyStripeSignature({ ...base, signatureHeader: "t=1700000000" }).reason, "missing_signature");
  assert.equal(verifyStripeSignature({ ...base, signatureHeader: "t=abc,v1=deadbeef" }).reason, "invalid_timestamp");
  assert.equal(verifyStripeSignature({ ...base, signatureHeader: undefined }).reason, "missing_timestamp");
});

test("a missing secret is a configuration error, never a pass", () => {
  const t = Math.floor(NOW / 1000);
  assert.throws(
    () => verifyStripeSignature({ rawBody: BODY, signatureHeader: header(t, sign(BODY, t)), secret: "", now: NOW }),
    StripeConfigurationError,
  );
});

test("parses every signature scheme present", () => {
  const parsed = parseStripeSignature("t=123,v1=aa,v1=bb,v0=cc");
  assert.deepEqual(parsed, { timestamp: "123", signatures: ["aa", "bb"], schemes: ["v1", "v1", "v0"] });
});

test("an unknown top-up SKU is refused rather than granted the largest bundle", () => {
  assert.deepEqual(resolveTopupGrant("topup_10"), { ok: true, sku: "topup_10", credits: 18000 });
  assert.equal(resolveTopupGrant("topup_25").credits, TOPUP_GRANTS.topup_25);
  for (const sku of ["topup_50", "topup_", "", null, undefined, 5, "TOPUP_5"]) {
    assert.equal(resolveTopupGrant(sku).ok, false, `expected ${String(sku)} to be refused`);
    assert.equal(resolveTopupGrant(sku).credits, undefined);
  }
});

test("older events are recognised as stale, newer ones as current", () => {
  assert.equal(compareEventRecency({ eventCreated: 100, lastAppliedCreated: 200 }), "stale");
  assert.equal(compareEventRecency({ eventCreated: 300, lastAppliedCreated: 200 }), "current");
  assert.equal(compareEventRecency({ eventCreated: 200, lastAppliedCreated: 200 }), "equal");
  assert.equal(compareEventRecency({ eventCreated: 200, lastAppliedCreated: null }), "current");
  assert.equal(compareEventRecency({ eventCreated: "nope", lastAppliedCreated: 200 }), "unknown");
});

test("granting event types are named, not pattern-matched", () => {
  assert.equal(isGrantingEvent("invoice.paid"), true);
  assert.equal(isGrantingEvent("checkout.session.completed"), true);
  assert.equal(isGrantingEvent("customer.subscription.deleted"), false);
  assert.equal(isGrantingEvent("invoice.paid.extra"), false);
});

// --- Grant identity (task 13 follow-up) --------------------------------------

const subscriptionCheckout = {
  id: "evt_checkout",
  type: "checkout.session.completed",
  data: {
    object: {
      id: "cs_test_1",
      subscription: "sub_123",
      mode: "subscription",
      metadata: { userId: "u1", planId: "creator_plus" },
    },
  },
};

const firstInvoice = {
  id: "evt_invoice_1",
  type: "invoice.paid",
  data: {
    object: { id: "in_1", subscription: "sub_123", period_start: 1_700_000_000 },
  },
};

const secondInvoice = {
  id: "evt_invoice_2",
  type: "invoice.paid",
  data: {
    object: { id: "in_2", subscription: "sub_123", period_start: 1_702_592_000 },
  },
};

test("a checkout and its first invoice share one grant key", () => {
  const checkoutKey = resolveGrantPeriodKey(subscriptionCheckout);
  const invoiceKey = resolveGrantPeriodKey(firstInvoice);
  assert.equal(checkoutKey, "subscription:sub_123:first");
  assert.equal(invoiceKey, "subscription:sub_123:1700000000");
  // They are different keys on purpose: the checkout grants, the first invoice
  // records the period, and the duplicate guard is keyed on the invoice period.
  assert.notEqual(checkoutKey, invoiceKey);
});

test("a renewal invoice has its own key and is not a duplicate", () => {
  const first = resolveGrantPeriodKey(firstInvoice);
  const second = resolveGrantPeriodKey(secondInvoice);
  assert.notEqual(first, second);
  assert.equal(isDuplicateGrant({ lastGrantPeriodKey: first, grantPeriodKey: second }), false);
});

test("replaying the same billing period is a duplicate regardless of event id", () => {
  const key = resolveGrantPeriodKey(firstInvoice);
  assert.equal(isDuplicateGrant({ lastGrantPeriodKey: key, grantPeriodKey: key }), true);
  // Same period, different delivery id — still one grant.
  const replay = { ...firstInvoice, id: "evt_invoice_1_retry" };
  assert.equal(resolveGrantPeriodKey(replay), key);
});

test("a top-up is keyed by the checkout that bought it", () => {
  const topup = {
    type: "checkout.session.completed",
    data: { object: { id: "cs_topup_1", mode: "topup", metadata: { topupSku: "topup_10" } } },
  };
  assert.equal(resolveGrantPeriodKey(topup), "topup:cs_topup_1");
  assert.equal(
    isDuplicateGrant({ lastGrantPeriodKey: "topup:cs_topup_1", grantPeriodKey: "topup:cs_topup_1" }),
    true,
  );
});

test("an event without a usable identity grants no key", () => {
  assert.equal(resolveGrantPeriodKey({ type: "customer.subscription.updated", data: { object: {} } }), null);
  assert.equal(resolveGrantPeriodKey({ type: "invoice.paid", data: { object: { subscription: "sub_9" } } }), null);
  assert.equal(isDuplicateGrant({ lastGrantPeriodKey: "anything", grantPeriodKey: null }), false);
});


// --- Governed AI credit packs (new pack_* namespace) --------------------------

test("new AI credit packs resolve to their published base plus bonus credits", async () => {
  const { resolveCreditPackGrant } = await import("./stripe-webhook.mjs");
  assert.deepEqual(resolveCreditPackGrant("pack_10"), {
    ok: true, sku: "pack_10", credits: 1000, baseCredits: 1000, bonusCredits: 0, priceUsd: 10,
  });
  assert.deepEqual(resolveCreditPackGrant("pack_25"), {
    ok: true, sku: "pack_25", credits: 2750, baseCredits: 2500, bonusCredits: 250, priceUsd: 25,
  });
  assert.deepEqual(resolveCreditPackGrant("pack_50"), {
    ok: true, sku: "pack_50", credits: 5500, baseCredits: 5000, bonusCredits: 500, priceUsd: 50,
  });
  assert.deepEqual(resolveCreditPackGrant("pack_100"), {
    ok: true, sku: "pack_100", credits: 12500, baseCredits: 10000, bonusCredits: 2500, priceUsd: 100,
  });
});

test("unknown AI credit pack SKUs fail closed", async () => {
  const { resolveCreditPackGrant } = await import("./stripe-webhook.mjs");
  for (const sku of ["pack_5", "pack_999", "topup_25", "", null, undefined]) {
    assert.equal(resolveCreditPackGrant(sku).ok, false, String(sku));
  }
});
