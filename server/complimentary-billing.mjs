export const COMPLIMENTARY_BILLING_PLAN_ID = "executive";

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

export const isComplimentaryBillingAccount = (verifiedAccountEmail, configuredAllowlist) => {
  const email = normalizeEmail(verifiedAccountEmail);
  if (!email) return false;
  const allowed = new Set(
    String(configuredAllowlist || "")
      .split(",")
      .map(normalizeEmail)
      .filter(Boolean),
  );
  return allowed.has(email);
};

export const shouldCancelExistingStripeSubscription = (subscription) => {
  const status = String(subscription?.status || "").trim().toLowerCase();
  const subscriptionId = String(subscription?.stripeSubscriptionId || "").trim();
  return Boolean(subscriptionId && ["active", "trialing", "past_due"].includes(status));
};
