// Task 13 — Stripe webhook verification and grant resolution.
//
// The inline verifier this replaces had three defects that matter for money:
//
//   1. no timestamp tolerance, so a captured body and signature stayed valid
//      forever — a replay was only stopped by the event-id dedup table, which
//      does not help an attacker who never got a successful first delivery;
//   2. only one `v1` signature was read, so the documented secret-rotation
//      window (Stripe sends several during rotation) broke verification;
//   3. an unknown top-up SKU fell through a ternary to 50,000 credits, so a
//      typo or a removed product granted the largest bundle for free.
//
// Everything here is pure and injected, so each of those is testable without a
// network or a server.

import crypto from "node:crypto";
import { resolvePackGrant } from "./ai-credit-charge.mjs";

export const DEFAULT_TOLERANCE_SECONDS = 300;

export class StripeConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "StripeConfigurationError";
  }
}

/**
 * Stripe's header is `t=<unix>,v1=<hex>,v1=<hex>,v0=...`. The previous parser
 * kept one value per key, silently discarding the rest of a rotation.
 */
export const parseStripeSignature = (headerValue) => {
  const result = { timestamp: null, signatures: [], schemes: [] };
  for (const part of String(headerValue ?? "").split(",")) {
    const index = part.indexOf("=");
    if (index <= 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!key || !value) continue;
    if (key === "t") {
      if (result.timestamp === null) result.timestamp = value;
      continue;
    }
    result.schemes.push(key);
    if (key === "v1") result.signatures.push(value);
  }
  return result;
};

const constantTimeEquals = (expectedHex, candidateHex) => {
  const expected = Buffer.from(expectedHex, "utf8");
  const candidate = Buffer.from(String(candidateHex), "utf8");
  if (expected.length !== candidate.length) return false;
  return crypto.timingSafeEqual(expected, candidate);
};

export const computeStripeSignature = ({ rawBody, timestamp, secret }) =>
  crypto.createHmac("sha256", secret).update(`${timestamp}.${rawBody}`, "utf8").digest("hex");

/**
 * @returns {{ ok: true } | { ok: false, reason: string }}
 */
export const verifyStripeSignature = ({
  rawBody,
  signatureHeader,
  secret,
  toleranceSeconds = DEFAULT_TOLERANCE_SECONDS,
  now = Date.now(),
} = {}) => {
  if (!secret) throw new StripeConfigurationError("Missing STRIPE_WEBHOOK_SECRET.");
  if (!rawBody) return { ok: false, reason: "missing_body" };

  const { timestamp, signatures } = parseStripeSignature(signatureHeader);
  if (!timestamp) return { ok: false, reason: "missing_timestamp" };
  if (signatures.length === 0) return { ok: false, reason: "missing_signature" };

  const seconds = Number(timestamp);
  if (!Number.isFinite(seconds)) return { ok: false, reason: "invalid_timestamp" };

  const ageSeconds = Math.abs(now / 1000 - seconds);
  if (ageSeconds > toleranceSeconds) return { ok: false, reason: "timestamp_out_of_tolerance" };

  const body = Buffer.isBuffer(rawBody) ? rawBody.toString("utf8") : String(rawBody);
  const expected = computeStripeSignature({ rawBody: body, timestamp, secret });
  // Any valid candidate passes: during rotation Stripe signs with both secrets.
  if (!signatures.some((candidate) => constantTimeEquals(expected, candidate))) {
    return { ok: false, reason: "bad_signature" };
  }
  return { ok: true };
};

// --- Top-up grants -------------------------------------------------------------

/**
 * The only bundles that exist. Adding a product means adding a row here, and an
 * unknown SKU is a refusal rather than the largest bundle by accident.
 */
export const TOPUP_GRANTS = Object.freeze({
  topup_5: 8000,
  topup_10: 18000,
  topup_25: 50000,
});

/**
 * @returns {{ ok: true, sku: string, credits: number } | { ok: false, reason: string, sku: string }}
 */
/** Resolve the new, namespaced AI credit packs without changing legacy topup_* grants. */
export const resolveCreditPackGrant = (sku) => {
  const result = resolvePackGrant(sku);
  if (!result.ok) return { ok: false, reason: result.reason, sku: result.sku };
  return {
    ok: true,
    sku: result.sku,
    credits: result.totalCredits,
    baseCredits: result.baseCredits,
    bonusCredits: result.bonusCredits,
    priceUsd: result.priceUsd,
  };
};

export const resolveTopupGrant = (sku) => {
  const key = String(sku ?? "").trim();
  if (!key) return { ok: false, reason: "missing_sku", sku: "" };
  const credits = TOPUP_GRANTS[key];
  if (!Number.isSafeInteger(credits) || credits <= 0) return { ok: false, reason: "unknown_sku", sku: key };
  return { ok: true, sku: key, credits };
};

// --- Ordering ------------------------------------------------------------------

/**
 * Stripe does not promise delivery order. Applying an older `created` on top of
 * a newer one can resurrect a cancelled subscription, so an event older than the
 * newest already applied for the same object is skipped rather than replayed.
 */
export const compareEventRecency = ({ eventCreated, lastAppliedCreated }) => {
  const created = Number(eventCreated);
  const last = Number(lastAppliedCreated);
  if (!Number.isFinite(created)) return "unknown";
  if (!Number.isFinite(last) || last <= 0) return "current";
  if (created < last) return "stale";
  if (created === last) return "equal";
  return "current";
};

/**
 * Events that must never be applied a second time even if the dedup record was
 * lost, because each grants credits.
 */
export const GRANTING_EVENT_TYPES = Object.freeze([
  "checkout.session.completed",
  "invoice.paid",
]);

export const isGrantingEvent = (type) => GRANTING_EVENT_TYPES.includes(String(type ?? ""));

// --- Grant identity ------------------------------------------------------------

/**
 * Event ids are unique per delivery, so event-level idempotency cannot stop two
 * different events from granting the same month. A subscription cycle produces
 * `checkout.session.completed` and then `invoice.paid`, each with its own id, and
 * both carry the same entitlement.
 *
 * The grant key is therefore scoped to what is being paid for:
 *
 *   - a top-up      -> the checkout session that bought it
 *   - a subscription -> the paid invoice's billing period (or the subscription's
 *                       period start when the invoice omits it)
 *
 * Two events that describe the same purchase or the same billing period collapse
 * onto one key, and the caller grants once per key.
 */
export const resolveGrantPeriodKey = (event) => {
  const type = String(event?.type ?? "");
  const object = event?.data?.object ?? {};
  const metadata = { ...(object.subscription_details?.metadata || {}), ...(object.metadata || {}) };

  if (type === "checkout.session.completed") {
    // `mode` lives on the session itself; older flows also mirrored it into
    // metadata, so both are honoured.
    if (String(object.mode || metadata.mode || "subscription") === "topup") {
      return object.id ? `topup:${object.id}` : null;
    }
    // A subscription checkout and its first invoice are the same purchase.
    const subscriptionId = String(object.subscription || metadata.subscriptionId || "").trim();
    if (subscriptionId) return `subscription:${subscriptionId}:first`;
    return object.id ? `checkout:${object.id}` : null;
  }

  if (type === "invoice.paid") {
    const subscriptionId = String(
      object.subscription || object.lines?.data?.[0]?.parent?.subscription_item_details?.subscription || "",
    ).trim();
    const periodStart = Number(
      object.period_start
        ?? object.lines?.data?.[0]?.period?.start
        ?? object.lines?.data?.[0]?.parent?.subscription_item_details?.subscription?.current_period_start
        ?? 0,
    );
    if (subscriptionId && Number.isFinite(periodStart) && periodStart > 0) {
      return `subscription:${subscriptionId}:${periodStart}`;
    }
    if (object.id) return `invoice:${object.id}`;
    return null;
  }

  return null;
};

/**
 * True when this grant key has already been applied for the account. Keys are
 * stored per user because one Stripe customer can own several subscriptions.
 */
export const isDuplicateGrant = ({ lastGrantPeriodKey, grantPeriodKey }) => {
  const next = String(grantPeriodKey ?? "").trim();
  if (!next) return false;
  return String(lastGrantPeriodKey ?? "").trim() === next;
};
