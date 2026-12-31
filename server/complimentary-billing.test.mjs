import test from "node:test";
import assert from "node:assert/strict";
import {
  COMPLIMENTARY_BILLING_PLAN_ID,
  isComplimentaryBillingAccount,
  shouldCancelExistingStripeSubscription,
} from "./complimentary-billing.mjs";

test("complimentary billing matches only verified account emails, case-insensitively", () => {
  assert.equal(
    isComplimentaryBillingAccount("TheEveryday.Fun@gmail.com", "owner@example.com, theeveryday.fun@gmail.com"),
    true,
  );
  assert.equal(
    isComplimentaryBillingAccount("someone-else@example.com", "owner@example.com, theeveryday.fun@gmail.com"),
    false,
  );
  assert.equal(isComplimentaryBillingAccount("", "theeveryday.fun@gmail.com"), false);
});

test("complimentary billing never grants access from an empty allowlist", () => {
  assert.equal(isComplimentaryBillingAccount("theeveryday.fun@gmail.com", ""), false);
  assert.equal(isComplimentaryBillingAccount("theeveryday.fun@gmail.com", undefined), false);
});

test("complimentary access uses the executive unlimited plan", () => {
  assert.equal(COMPLIMENTARY_BILLING_PLAN_ID, "executive");
});

test("only a live Stripe subscription needs cancellation scheduled", () => {
  assert.equal(shouldCancelExistingStripeSubscription({ status: "active", stripeSubscriptionId: "sub_123" }), true);
  assert.equal(shouldCancelExistingStripeSubscription({ status: "trialing", stripeSubscriptionId: "sub_123" }), true);
  assert.equal(shouldCancelExistingStripeSubscription({ status: "past_due", stripeSubscriptionId: "sub_123" }), true);
  assert.equal(shouldCancelExistingStripeSubscription({ status: "canceled", stripeSubscriptionId: "sub_123" }), false);
  assert.equal(shouldCancelExistingStripeSubscription({ status: "active", stripeSubscriptionId: null }), false);
});
