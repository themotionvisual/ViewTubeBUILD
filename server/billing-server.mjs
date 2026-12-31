import { StripeConfigurationError, compareEventRecency, isDuplicateGrant, resolveGrantPeriodKey, resolveTopupGrant, resolveCreditPackGrant, verifyStripeSignature } from "./stripe-webhook.mjs";
import http from "node:http";
import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleCompressAnalysisRoute } from "./media-compression.mjs";
import { handleVaultMediaBinaryGetRoute, handleVaultMediaBinaryUploadRoute } from "./vault-media-storage.mjs";
import { handleVaultOperationStore } from "./vault-operation-store.mjs";
import { handleVaultCapabilitiesRoute, handleVaultSuggestTagsRoute, handleVaultTranscribeRoute } from "./vault-intelligence.mjs";
import { handleYouTubeAcquireRoute } from "./youtube-acquisition.mjs";
import { routeVideoDirector } from "../api/video-director/_route.mjs";
import { startVideoDirectorWorkerLoop } from "./video-director-worker-host.mjs";
import { getReleaseMetadata } from "./release-metadata.mjs";
import { checkBillingKillSwitches } from "./ai-spend-guard.mjs";
import { COMPLIMENTARY_BILLING_PLAN_ID, isComplimentaryBillingAccount, shouldCancelExistingStripeSubscription } from "./complimentary-billing.mjs";
import { getAuthenticatedViewtubeUserId, handleAccountRoute } from "./account-auth.mjs";
import { routeSimpleAuth } from "./simple-auth-route.mjs";
import publicChannelHandler from "../api/public-channel.mjs";
import {
  appendAiCreditLedgerEntry,
  expireStaleAiCreditReservations,
  claimWebhookEvent,
  completeWebhookEvent,
  failWebhookEvent,
  findServerSubscriptionByStripeCustomerId,
  getServerSubscription,
  getAccountSnapshotData,
  initAccountStore,
  setServerSubscription,
} from "./account-store.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, ".billing");
const ENTITLEMENTS_FILE = path.join(DATA_DIR, "entitlements.json");
const REFERRALS_FILE = path.join(DATA_DIR, "referrals.json");
const PROJECTS_FILE = path.join(DATA_DIR, "projects.json");

const PORT = Number(process.env.BILLING_PORT || 3000);
const BILLING_ORIGIN = process.env.BILLING_ORIGIN || "http://localhost:5173";
const STRIPE_API_BASE = process.env.STRIPE_API_BASE || "https://api.stripe.com/v1";
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";
const STRIPE_TRIAL_HOURS = Number(process.env.STRIPE_TRIAL_HOURS || 48);
const ALLOW_LEGACY_BILLING_IDENTITY = process.env.ALLOW_LEGACY_BILLING_IDENTITY === "true";

const PRICE_MAP = {
  creator: process.env.STRIPE_PRICE_CREATOR || "",
  creator_plus: process.env.STRIPE_PRICE_CREATOR_PLUS || "",
  creator_pro: process.env.STRIPE_PRICE_CREATOR_PRO || "",
  executive: process.env.STRIPE_PRICE_EXECUTIVE || "",
};
const TOPUP_PRICE_MAP = {
  topup_5: process.env.STRIPE_PRICE_TOPUP_5 || "",
  topup_10: process.env.STRIPE_PRICE_TOPUP_10 || "",
  topup_25: process.env.STRIPE_PRICE_TOPUP_25 || "",
  pack_10: process.env.STRIPE_PRICE_PACK_10 || "",
  pack_25: process.env.STRIPE_PRICE_PACK_25 || "",
  pack_50: process.env.STRIPE_PRICE_PACK_50 || "",
  pack_100: process.env.STRIPE_PRICE_PACK_100 || "",
};
const PLAN_CREDITS = {
  basic: { monthly: 0, cap: 0, tier: "free" },
  creator: { monthly: 1000, cap: 2000, tier: "medium" },
  creator_plus: { monthly: 2000, cap: 4000, tier: "medium" },
  creator_pro: { monthly: 4000, cap: 8000, tier: "medium" },
  executive: { monthly: Number.POSITIVE_INFINITY, cap: Number.POSITIVE_INFINITY, tier: "large" },
};

const json = (res, status, payload) => {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": BILLING_ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type, Stripe-Signature",
    "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
    "Access-Control-Allow-Credentials": "true",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
};

const ensureDataFiles = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  for (const target of [ENTITLEMENTS_FILE, REFERRALS_FILE, PROJECTS_FILE]) {
    try {
      await fs.access(target);
    } catch {
      await fs.writeFile(target, "{}", "utf8");
    }
  }
};

const readJson = async (file) => {
  await ensureDataFiles();
  const raw = await fs.readFile(file, "utf8");
  try {
    return JSON.parse(raw || "{}");
  } catch {
    return {};
  }
};

const writeJson = async (file, payload) => {
  await ensureDataFiles();
  await fs.writeFile(file, JSON.stringify(payload, null, 2), "utf8");
};

const readBody = async (req, maxBytes = Number.POSITIVE_INFINITY) => {
  return new Promise((resolve, reject) => {
    const contentLength = Number(req.headers["content-length"] || 0);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      const error = new Error("Request body is too large.");
      error.statusCode = 413;
      reject(error);
      return;
    }
    const chunks = [];
    let size = 0;
    let rejected = false;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes && !rejected) {
        rejected = true;
        const error = new Error("Request body is too large.");
        error.statusCode = 413;
        reject(error);
        return;
      }
      if (!rejected) chunks.push(chunk);
    });
    req.on("error", reject);
    req.on("end", () => { if (!rejected) resolve(Buffer.concat(chunks)); });
  });
};

const parseJsonBody = async (req, res) => {
  const raw = await readBody(req);
  try {
    return JSON.parse(raw.toString("utf8") || "{}");
  } catch {
    json(res, 400, { error: "Invalid JSON body." });
    return null;
  }
};

const nowIso = () => new Date().toISOString();

const normalizeOwnerId = (value) => {
  const userId = String(value || "").trim().toLowerCase();
  return userId;
};

const readProjectsDb = async () => {
  const db = await readJson(PROJECTS_FILE);
  if (!db || typeof db !== "object") return { records: {} };
  if (!db.records || typeof db.records !== "object") return { records: {} };
  return { ...db, records: { ...db.records } };
};

const writeProjectsDb = async (db) => writeJson(PROJECTS_FILE, db);

const validateProjectPayload = (projectData) => {
  const errors = [];
  const warnings = [];
  const compositionMeta = projectData?.compositionMeta || {};
  const fps = Number(compositionMeta.fps);
  const width = Number(compositionMeta.compositionWidth ?? compositionMeta.width);
  const height = Number(compositionMeta.compositionHeight ?? compositionMeta.height);
  const durationInFrames = Number(compositionMeta.durationInFrames);
  const durationInSeconds = Number(compositionMeta.durationInSeconds);

  if (!projectData || typeof projectData !== "object") {
    errors.push("projectData is required.");
  }
  if (!Number.isFinite(fps) || fps <= 0) errors.push("compositionMeta.fps must be > 0.");
  if (!Number.isFinite(width) || width <= 0) errors.push("compositionMeta.width/compositionWidth must be > 0.");
  if (!Number.isFinite(height) || height <= 0) errors.push("compositionMeta.height/compositionHeight must be > 0.");
  if (!Number.isFinite(durationInFrames) || durationInFrames <= 0) errors.push("compositionMeta.durationInFrames must be > 0.");
  if (!Number.isFinite(durationInSeconds) || durationInSeconds <= 0) warnings.push("compositionMeta.durationInSeconds should be > 0.");

  return { valid: errors.length === 0, errors, warnings };
};

const sanitizeSummary = (record) => ({
  projectId: record.projectId,
  ownerUserId: record.ownerUserId,
  name: record.name,
  status: record.status,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
  lastOpenedAt: record.lastOpenedAt || null,
  schemaVersion: record.schemaVersion,
  sourceEditor: record.sourceEditor,
  revision: record.revision || 1,
});

const createProjectRecord = ({
  ownerUserId,
  name,
  sourceEditor = "VT_E1",
  schemaVersion = "EditorProjectV3",
  editorVersion = "VT_E1",
  projectData,
  status = "draft",
}) => {
  const projectId = `proj_${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}`;
  const ts = nowIso();
  return {
    projectId,
    ownerUserId,
    name: String(name || "Untitled Project").slice(0, 120),
    status,
    createdAt: ts,
    updatedAt: ts,
    lastOpenedAt: ts,
    editorVersion,
    schemaVersion,
    sourceEditor,
    revision: 1,
    etag: crypto.createHash("sha1").update(`${projectId}:${ts}`).digest("hex"),
    projectData,
  };
};

const handleCreateProject = async (req, res, authenticatedUserId) => {
  const payload = await parseJsonBody(req, res);
  if (!payload) return;
  const ownerUserId = normalizeOwnerId(authenticatedUserId);
  if (!ownerUserId) return json(res, 401, { error: "Authentication required." });
  const projectData = payload.projectData;
  const validation = validateProjectPayload(projectData);
  if (!validation.valid) {
    return json(res, 400, { error: "PROJECT_VALIDATION_FAILED", validation });
  }
  const db = await readProjectsDb();
  const record = createProjectRecord({
    ownerUserId,
    name: payload.name,
    sourceEditor: payload.sourceEditor || "VT_E1",
    schemaVersion: payload.schemaVersion || "EditorProjectV3",
    editorVersion: payload.editorVersion || "VT_E1",
    projectData,
    status: payload.status || "draft",
  });
  db.records[record.projectId] = record;
  await writeProjectsDb(db);
  return json(res, 200, { project: record, validation });
};

const handleListProjects = async (req, res, userId) => {
  const ownerUserId = normalizeOwnerId(userId);
  const db = await readProjectsDb();
  const projects = Object.values(db.records || {})
    .filter((record) => normalizeOwnerId(record.ownerUserId) === ownerUserId)
    .sort((a, b) => Date.parse(b.updatedAt || 0) - Date.parse(a.updatedAt || 0))
    .map(sanitizeSummary);
  return json(res, 200, { ownerUserId, projects });
};

const handleGetProject = async (req, res, projectId, userId) => {
  const ownerUserId = normalizeOwnerId(userId);
  const db = await readProjectsDb();
  const record = db.records?.[projectId];
  if (!record) return json(res, 404, { error: "PROJECT_NOT_FOUND" });
  if (normalizeOwnerId(record.ownerUserId) !== ownerUserId) return json(res, 403, { error: "PROJECT_FORBIDDEN" });
  record.lastOpenedAt = nowIso();
  db.records[projectId] = record;
  await writeProjectsDb(db);
  return json(res, 200, { project: record });
};

const handleUpdateProject = async (req, res, projectId, userId) => {
  const ownerUserId = normalizeOwnerId(userId);
  const payload = await parseJsonBody(req, res);
  if (!payload) return;
  const db = await readProjectsDb();
  const record = db.records?.[projectId];
  if (!record) return json(res, 404, { error: "PROJECT_NOT_FOUND" });
  if (normalizeOwnerId(record.ownerUserId) !== ownerUserId) return json(res, 403, { error: "PROJECT_FORBIDDEN" });

  const nextProjectData = payload.projectData || record.projectData;
  const validation = validateProjectPayload(nextProjectData);
  if (!validation.valid) {
    return json(res, 400, { error: "PROJECT_VALIDATION_FAILED", validation });
  }

  const ifMatch = String(req.headers["if-match"] || "").trim();
  if (ifMatch && String(record.etag || "") !== ifMatch) {
    return json(res, 409, {
      error: "PROJECT_CONFLICT",
      message: "Record revision differs from server copy.",
      server: sanitizeSummary(record),
    });
  }

  const updatedAt = nowIso();
  const revision = Number(record.revision || 1) + 1;
  const etag = crypto
    .createHash("sha1")
    .update(`${record.projectId}:${revision}:${updatedAt}`)
    .digest("hex");

  const next = {
    ...record,
    name: String(payload.name || record.name || "Untitled Project").slice(0, 120),
    status: payload.status || record.status || "saved",
    schemaVersion: payload.schemaVersion || record.schemaVersion || "EditorProjectV3",
    sourceEditor: payload.sourceEditor || record.sourceEditor || "VT_E1",
    editorVersion: payload.editorVersion || record.editorVersion || "VT_E1",
    updatedAt,
    revision,
    etag,
    projectData: nextProjectData,
  };

  db.records[projectId] = next;
  await writeProjectsDb(db);
  return json(res, 200, { project: next, validation });
};

const handleDuplicateProject = async (req, res, projectId, userId) => {
  const ownerUserId = normalizeOwnerId(userId);
  const payload = await parseJsonBody(req, res);
  if (!payload) return;
  const db = await readProjectsDb();
  const source = db.records?.[projectId];
  if (!source) return json(res, 404, { error: "PROJECT_NOT_FOUND" });
  if (normalizeOwnerId(source.ownerUserId) !== ownerUserId) return json(res, 403, { error: "PROJECT_FORBIDDEN" });

  const cloneData = JSON.parse(JSON.stringify(source.projectData || {}));
  const validation = validateProjectPayload(cloneData);
  if (!validation.valid) return json(res, 400, { error: "PROJECT_VALIDATION_FAILED", validation });

  const record = createProjectRecord({
    ownerUserId,
    name: payload.name || `${source.name || "Untitled Project"} (Copy)`,
    sourceEditor: source.sourceEditor || "VT_E1",
    schemaVersion: source.schemaVersion || "EditorProjectV3",
    editorVersion: source.editorVersion || "VT_E1",
    projectData: cloneData,
    status: "saved",
  });
  db.records[record.projectId] = record;
  await writeProjectsDb(db);
  return json(res, 200, { project: record, validation });
};

const normalizePlanId = (input) => {
  const planId = String(input || "creator_plus");
  if (Object.prototype.hasOwnProperty.call(PRICE_MAP, planId)) return planId;
  return "creator_plus";
};

const buildStripeFormBody = (entries) => {
  const form = new URLSearchParams();
  for (const [k, v] of entries) {
    if (v === undefined || v === null || v === "") continue;
    form.append(k, String(v));
  }
  return form.toString();
};

const createCheckoutSession = async ({
  planId,
  userId,
  successUrl,
  cancelUrl,
  referralCode,
  mode = "subscription",
  topupSku = "",
}) => {
  if (!STRIPE_SECRET_KEY) {
    throw new Error("Missing STRIPE_SECRET_KEY.");
  }

  const normalizedPlan = normalizePlanId(planId);
  const isTopup = mode === "topup";
  const packGrant = isTopup && String(topupSku).startsWith("pack_") ? resolveCreditPackGrant(topupSku) : null;
  if (isTopup && String(topupSku).startsWith("pack_") && !packGrant?.ok) {
    throw new Error(`Unknown AI credit pack SKU: ${String(topupSku)}.`);
  }
  const stripePrice = isTopup ? TOPUP_PRICE_MAP[topupSku] : PRICE_MAP[normalizedPlan];
  if (!stripePrice) {
    throw new Error(
      isTopup
        ? `Missing Stripe price env for top-up sku '${topupSku}'.`
        : `Missing Stripe price env for plan '${normalizedPlan}'.`,
    );
  }

  const shouldApplyTrial = !isTopup && normalizedPlan !== "starter" && STRIPE_TRIAL_HOURS > 0;
  // Stripe can reject an exact 48h boundary; keep trial_end safely beyond 2 days.
  const trialHours = Math.max(49, STRIPE_TRIAL_HOURS);
  const trialEndUnix = Math.floor(Date.now() / 1000) + trialHours * 60 * 60;

  const body = buildStripeFormBody([
    ["mode", isTopup ? "payment" : "subscription"],
    ["line_items[0][price]", stripePrice],
    ["line_items[0][quantity]", 1],
    ["success_url", successUrl],
    ["cancel_url", cancelUrl],
    ["allow_promotion_codes", true],
    ["automatic_tax[enabled]", true],
    ["subscription_data[trial_end]", shouldApplyTrial ? trialEndUnix : ""],
    ["subscription_data[metadata][userId]", isTopup ? "" : userId],
    ["subscription_data[metadata][planId]", isTopup ? "" : normalizedPlan],
    ["subscription_data[metadata][referralCode]", isTopup ? "" : referralCode || ""],
    ["client_reference_id", userId],
    ["metadata[mode]", isTopup ? "topup" : "subscription"],
    ["metadata[planId]", normalizedPlan],
    ["metadata[topupSku]", isTopup ? topupSku : ""],
    ["metadata[userId]", userId],
    ["metadata[referralCode]", referralCode || ""],
  ]);

  const response = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Stripe checkout session failed (${response.status}).`);
  }

  return {
    sessionId: data.id,
    checkoutUrl: data.url,
    provider: "stripe",
  };
};

const createBillingPortalSession = async ({ userId, returnUrl }) => {
  if (!STRIPE_SECRET_KEY) throw new Error("Missing STRIPE_SECRET_KEY.");
  const subscription = await getServerSubscription(userId);
  const customerId = subscription?.stripeCustomerId;
  if (!customerId) throw new Error("No Stripe customer is linked to this account.");
  const response = await fetch(`${STRIPE_API_BASE}/billing_portal/sessions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ customer: customerId, return_url: returnUrl }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || `Stripe portal session failed (${response.status}).`);
  return { portalUrl: data.url };
};


const applyComplimentaryBillingEntitlement = async (userId) => {
  const account = await getAccountSnapshotData(userId);
  if (!isComplimentaryBillingAccount(account?.email, process.env.VT_COMPLIMENTARY_BILLING_EMAILS)) return false;

  const entitlements = await readJson(ENTITLEMENTS_FILE);
  const current = entitlements[userId] || {};
  const subscription = await getServerSubscription(userId);

  // Stop any existing recurring Stripe charge at the end of the already-paid
  // period. Do not issue refunds or create/pretend to create payment events.
  const cancellationAlreadyRequested =
    current.complimentaryStripeCancelRequestedSubscriptionId === subscription?.stripeSubscriptionId;
  if (shouldCancelExistingStripeSubscription(subscription) && !cancellationAlreadyRequested) {
    if (!STRIPE_SECRET_KEY) throw new Error("Complimentary billing cannot be activated until the existing Stripe subscription can be safely cancelled.");
    const response = await fetch(STRIPE_API_BASE + "/subscriptions/" + encodeURIComponent(subscription.stripeSubscriptionId), {
      method: "POST",
      headers: {
        Authorization: "Bearer " + STRIPE_SECRET_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ cancel_at_period_end: "true" }),
    });
    if (!response.ok) {
      throw new Error("Could not schedule the existing Stripe subscription to stop renewing; complimentary billing was not activated.");
    }
    current.complimentaryStripeCancelRequestedAt = nowIso();
    current.complimentaryStripeCancelRequestedSubscriptionId = subscription.stripeSubscriptionId;
  }

  await setServerSubscription(userId, {
    status: "active",
    planId: COMPLIMENTARY_BILLING_PLAN_ID,
  });

  entitlements[userId] = {
    ...current,
    userId,
    status: "active",
    planId: COMPLIMENTARY_BILLING_PLAN_ID,
    tier: "large",
    creditBalance: Math.max(0, Number(current.creditBalance ?? account?.availableCredits ?? 0)),
    monthlyCreditGrant: null,
    rolloverCap: null,
    complimentary: true,
    updatedAtIso: nowIso(),
  };
  await writeJson(ENTITLEMENTS_FILE, entitlements);
  return true;
};

const upsertEntitlementFromEvent = async (event) => {
  const object = event?.data?.object || {};
  const metadata = { ...(object.subscription_details?.metadata || {}), ...(object.metadata || {}) };
  const linkedSubscription = object.customer
    ? await findServerSubscriptionByStripeCustomerId(object.customer)
    : null;
  const userId = normalizeOwnerId(metadata.userId || object.client_reference_id || linkedSubscription?.viewtubeUserId);
  if (!userId) throw new Error("Stripe event is missing its ViewTube user id.");
  if (await applyComplimentaryBillingEntitlement(userId)) return;

  const entitlements = await readJson(ENTITLEMENTS_FILE);
  const current = entitlements[userId] || {
    userId,
    status: "inactive",
    planId: "starter",
    tier: "free",
    referralsConverted: 0,
    freeMonthsEarned: 0,
  };

  const resolveTier = (planId) => PLAN_CREDITS[planId]?.tier || "free";

  // Grant identity. Two events (checkout, then the first invoice) describe one
  // purchase; two invoices describe two billing periods. Only the pair that
  // shares a key is deduplicated, so monthly renewals still grant.
  const grantPeriodKey = resolveGrantPeriodKey(event);
  const duplicateGrant = isDuplicateGrant({
    lastGrantPeriodKey: current.lastGrantPeriodKey,
    grantPeriodKey,
  });

  if (event.type === "checkout.session.completed" || event.type === "invoice.paid") {
    if ((object.mode || metadata.mode || "subscription") === "topup" && metadata.topupSku) {
      if (duplicateGrant) return;
      // An unknown SKU fails the event loudly. The previous ternary granted
      // 50,000 credits to any product it did not recognise.
      const grant = String(metadata.topupSku).startsWith("pack_")
        ? resolveCreditPackGrant(metadata.topupSku)
        : resolveTopupGrant(metadata.topupSku);
      if (!grant.ok) throw new Error(`Stripe top-up SKU could not be resolved (${grant.reason}): ${grant.sku || "missing"}`);
      const topupCredits = grant.credits;
      entitlements[userId] = {
        ...current,
        creditBalance: Number(current.creditBalance || 0) + topupCredits,
        updatedAtIso: new Date().toISOString(),
      };
      await writeJson(ENTITLEMENTS_FILE, entitlements);
      await appendAiCreditLedgerEntry(userId, {
        entryType: "purchase",
        deltaCredits: topupCredits,
        idempotencyKey: event.id,
        metadata: { stripeEventType: event.type, topupSku: metadata.topupSku, ...(String(metadata.topupSku).startsWith("pack_") ? { packBaseCredits: grant.baseCredits, packBonusCredits: grant.bonusCredits } : {}) },
      });
      return;
    }
    const planId = normalizePlanId(metadata.planId || current.planId || "creator_plus");
    const planCredits = PLAN_CREDITS[planId] || PLAN_CREDITS.creator_plus;
    const prevBalance = Number(current.creditBalance || 0);
    // A duplicate grant refreshes the plan without touching the balance: the
    // billing period was already paid for and credited.
    const nextBalance = duplicateGrant
      ? prevBalance
      : planCredits.monthly > 0 ? Math.min(planCredits.cap, prevBalance + planCredits.monthly) : 0;
    entitlements[userId] = {
      ...current,
      userId,
      status: "active",
      planId,
      tier: resolveTier(planId),
      creditBalance: nextBalance,
      monthlyCreditGrant: planCredits.monthly,
      rolloverCap: planCredits.cap,
      stripeCustomerId: object.customer || current.stripeCustomerId || null,
      stripeSubscriptionId: object.subscription || current.stripeSubscriptionId || null,
      updatedAtIso: new Date().toISOString(),
    };
    await setServerSubscription(userId, {
      status: "active",
      planId,
      stripeCustomerId: object.customer || current.stripeCustomerId || null,
      stripeSubscriptionId: object.subscription || current.stripeSubscriptionId || null,
    });
    if (!duplicateGrant && planCredits.monthly > 0 && Number.isFinite(planCredits.monthly)) {
      await appendAiCreditLedgerEntry(userId, {
        entryType: "grant",
        deltaCredits: planCredits.monthly,
        idempotencyKey: grantPeriodKey ? `grant:${grantPeriodKey}` : event.id,
        metadata: { stripeEventType: event.type, planId, grantPeriodKey },
      });
    }
  } else if (event.type === "invoice.payment_failed") {
    entitlements[userId] = {
      ...current,
      userId,
      status: "past_due",
      updatedAtIso: new Date().toISOString(),
    };
    await setServerSubscription(userId, {
      status: "past_due",
      planId: current.planId || "basic",
      stripeCustomerId: object.customer || current.stripeCustomerId || null,
      stripeSubscriptionId: object.subscription || current.stripeSubscriptionId || null,
    });
  } else if (event.type === "customer.subscription.deleted") {
    // Cancellation ends the subscription allowance, not the wallet. Purchased
    // top-ups and settled purchases stay spendable; only the recurring grant and
    // its rollover cap are withdrawn. Wiping the balance here silently destroyed
    // credits the customer had paid for.
    entitlements[userId] = {
      ...current,
      userId,
      status: "inactive",
      planId: "starter",
      tier: "free",
      creditBalance: Math.max(0, Number(current.creditBalance || 0)),
      monthlyCreditGrant: 0,
      rolloverCap: 0,
      subscriptionGrantRevokedAtIso: new Date().toISOString(),
      updatedAtIso: new Date().toISOString(),
    };
    await setServerSubscription(userId, {
      status: "inactive",
      planId: "basic",
      stripeCustomerId: object.customer || current.stripeCustomerId || null,
      stripeSubscriptionId: object.subscription || current.stripeSubscriptionId || null,
    });
  }

  // Remember how far forward this account has been advanced. Anything older is
  // treated as stale on arrival rather than replayed.
  if (entitlements[userId]) {
    entitlements[userId] = {
      ...entitlements[userId],
      lastStripeEventCreated: Number(event.created) || 0,
      ...(grantPeriodKey && !duplicateGrant ? { lastGrantPeriodKey: grantPeriodKey } : {}),
    };
  }
  await writeJson(ENTITLEMENTS_FILE, entitlements);

  if (event.type === "invoice.paid") {
    const referralCode = metadata.referralCode;
    if (referralCode) {
      const referrals = await readJson(REFERRALS_FILE);
      const currentRef = referrals[referralCode] || {
        referralCode,
        conversions: 0,
        freeMonthsEarned: 0,
      };
      referrals[referralCode] = {
        ...currentRef,
        conversions: Number(currentRef.conversions || 0) + 1,
        freeMonthsEarned: Number(currentRef.freeMonthsEarned || 0) + 1,
        updatedAtIso: new Date().toISOString(),
      };
      await writeJson(REFERRALS_FILE, referrals);
    }
  }
};

const resolveEventUserId = async (event) => {
  const object = event?.data?.object || {};
  const metadata = { ...(object.subscription_details?.metadata || {}), ...(object.metadata || {}) };
  const linkedSubscription = object.customer
    ? await findServerSubscriptionByStripeCustomerId(object.customer)
    : null;
  return normalizeOwnerId(metadata.userId || object.client_reference_id || linkedSubscription?.viewtubeUserId);
};

/**
 * Task 13 — ordering guard. Returns "stale" when this event is older than the
 * newest one already applied for the same account, so an out-of-order delivery
 * cannot undo a cancellation or double-grant a month.
 */
const checkEventRecency = async (event) => {
  const userId = await resolveEventUserId(event);
  if (!userId) return "current";
  const entitlements = await readJson(ENTITLEMENTS_FILE);
  const lastApplied = Number(entitlements[userId]?.lastStripeEventCreated || 0);
  return compareEventRecency({ eventCreated: event?.created, lastAppliedCreated: lastApplied });
};

const handleWebhook = async (req, res) => {
  const bodyBuffer = await readBody(req);
  const signature = req.headers["stripe-signature"];

  let verification;
  try {
    verification = verifyStripeSignature({ rawBody: bodyBuffer, signatureHeader: signature, secret: STRIPE_WEBHOOK_SECRET });
  } catch (error) {
    if (error instanceof StripeConfigurationError) {
      console.error("[billing] Stripe webhook verification is not configured.");
      return json(res, 500, { error: "Billing webhook is not configured." });
    }
    throw error;
  }
  if (!verification.ok) {
    console.warn(`[billing] Rejected Stripe webhook: ${verification.reason}`);
    return json(res, 400, { error: "Invalid Stripe signature." });
  }

  let event;
  try {
    event = JSON.parse(bodyBuffer.toString("utf8"));
  } catch {
    return json(res, 400, { error: "Invalid JSON payload." });
  }

  if (!event?.id) {
    return json(res, 400, { error: "Missing Stripe event id." });
  }

  if (!(await claimWebhookEvent(event.id, event.type || "unknown"))) {
    return json(res, 200, { received: true, duplicate: true });
  }

  // Stripe does not guarantee delivery order. Applying an older event on top of
  // a newer one can resurrect a cancelled subscription or re-grant a month, so a
  // stale event is acknowledged and dropped.
  const ordering = await checkEventRecency(event);
  if (ordering === "stale") {
    await completeWebhookEvent(event.id);
    return json(res, 200, { received: true, stale: true });
  }

  try {
    await upsertEntitlementFromEvent(event);
    await completeWebhookEvent(event.id);
  } catch (error) {
    await failWebhookEvent(event.id, error instanceof Error ? error.message : String(error));
    throw error;
  }

  return json(res, 200, { received: true, eventType: event.type });
};

const handleCheckout = async (req, res) => {
  const requestOrigin = String(req.headers.origin || "").trim();
  if (requestOrigin && requestOrigin !== BILLING_ORIGIN) {
    return json(res, 403, { error: "Request origin is not allowed." });
  }
  const raw = await readBody(req);
  let payload;
  try {
    payload = JSON.parse(raw.toString("utf8") || "{}");
  } catch {
    return json(res, 400, { error: "Invalid JSON body." });
  }

  const { planId, successUrl, cancelUrl, referralCode, mode, topupSku } = payload || {};
  if (!planId || !successUrl || !cancelUrl) {
    return json(res, 400, { error: "Missing required fields: planId, successUrl, cancelUrl." });
  }

  const userId = await getAuthenticatedViewtubeUserId(req);
  if (!userId) return json(res, 401, { error: "Authentication required for billing." });

  const allowedOrigin = BILLING_ORIGIN === "*" ? String(process.env.ACCOUNT_PUBLIC_ORIGIN || "http://localhost:5173") : BILLING_ORIGIN;
  for (const candidate of [successUrl, cancelUrl]) {
    try {
      if (new URL(candidate).origin !== new URL(allowedOrigin).origin) {
        return json(res, 400, { error: "Checkout return URL is not allowed." });
      }
    } catch {
      return json(res, 400, { error: "Checkout return URL is invalid." });
    }
  }

  try {
    if (await applyComplimentaryBillingEntitlement(userId)) {
      return json(res, 200, {
        sessionId: "complimentary",
        checkoutUrl: successUrl,
        provider: "complimentary",
        complimentary: true,
      });
    }
    // Complimentary accounts do not create paid sessions and remain available
    // even when the operator has paused paid checkout.
    const billingGate = checkBillingKillSwitches({ mode, env: process.env });
    if (!billingGate.ok) {
      return json(res, 503, { error: "Billing checkout is temporarily disabled.", reason: billingGate.reason });
    }
    const session = await createCheckoutSession({
      planId,
      userId,
      successUrl,
      cancelUrl,
      referralCode,
      mode,
      topupSku,
    });
    return json(res, 200, session);
  } catch (error) {
    return json(res, 500, { error: error instanceof Error ? error.message : String(error) });
  }
};

const handleGetEntitlement = async (req, res, userId) => {
  await applyComplimentaryBillingEntitlement(userId);
  const entitlements = await readJson(ENTITLEMENTS_FILE);
  return json(res, 200, {
    userId,
    entitlement: entitlements[userId] || null,
  });
};

const handlePortalSession = async (req, res) => {
  const requestOrigin = String(req.headers.origin || "").trim();
  if (requestOrigin && requestOrigin !== BILLING_ORIGIN) return json(res, 403, { error: "Request origin is not allowed." });
  const userId = await getAuthenticatedViewtubeUserId(req);
  if (!userId) return json(res, 401, { error: "Authentication required for billing." });
  const payload = await parseJsonBody(req, res);
  if (!payload) return;
  try {
    if (new URL(payload.returnUrl).origin !== new URL(BILLING_ORIGIN).origin) return json(res, 400, { error: "Portal return URL is not allowed." });
    if (await applyComplimentaryBillingEntitlement(userId)) {
      return json(res, 200, { portalUrl: payload.returnUrl, complimentary: true });
    }
    return json(res, 200, await createBillingPortalSession({ userId, returnUrl: payload.returnUrl }));
  } catch (error) {
    return json(res, 400, { error: error instanceof Error ? error.message : String(error) });
  }
};

const server = http.createServer(async (req, res) => {
  const method = req.method;
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname.replace(/\/$/, "") || "/";
  
  console.log(`[billing] INCOMING: ${method} ${pathname}`);

  try {
    if (method === "OPTIONS") {
      console.log(`[billing] Matched: OPTIONS`);
      res.writeHead(204, {
        "Access-Control-Allow-Origin": BILLING_ORIGIN,
        "Access-Control-Allow-Headers": "Content-Type, Stripe-Signature",
        "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
        "Access-Control-Allow-Credentials": "true",
      });
      return res.end();
    }

    if (await handleAccountRoute({ req, res, method, pathname, parsedUrl, json, readBody })) {
      return;
    }

    if (await routeSimpleAuth({ req, res, method, pathname, parsedUrl })) {
      console.log(`[billing] Matched: ${method} ${pathname}`);
      return;
    }

    if (pathname === "/public-channel/resolve") {
      let statusCode = 200;
      const publicChannelResponse = {
        status(code) { statusCode = code; return this; },
        json(payload) { return json(res, statusCode, payload); },
        setHeader(name, value) { res.setHeader(name, value); },
      };
      await publicChannelHandler({
        method,
        url: req.url,
        query: { handle: parsedUrl.searchParams.get("handle") || "" },
      }, publicChannelResponse);
      return;
    }

    if (method === "GET" && pathname === "/api/release") {
      return json(res, 200, getReleaseMetadata());
    }

    if (method === "GET" && pathname === "/api/projects") {
      const userId = await getAuthenticatedViewtubeUserId(req);
      if (!userId) return json(res, 401, { error: "Authentication required." });
      return await handleListProjects(req, res, userId);
    }

    if (method === "POST" && pathname === "/api/projects") {
      const userId = await getAuthenticatedViewtubeUserId(req);
      if (!userId) return json(res, 401, { error: "Authentication required." });
      return await handleCreateProject(req, res, userId);
    }

    if (method === "POST" && pathname === "/api/media/compress-analysis") {
      if (parsedUrl.searchParams.get("vaultOperation") === "1") {
        const userId = await getAuthenticatedViewtubeUserId(req);
        if (!userId) return json(res, 401, { error: "Authentication required for Vault media processing." });
      }
      return await handleCompressAnalysisRoute(req, res);
    }

    if (pathname === "/api/vault/operations" || pathname.startsWith("/api/vault/operations/")) {
      const userId = await getAuthenticatedViewtubeUserId(req);
      if (!userId) return json(res, 401, { error: "Authentication required for Vault operations." });
      if (["GET", "POST", "PATCH"].includes(method)) {
        return await handleVaultOperationStore({ req, res, method, pathname, parsedUrl, userId });
      }
      return json(res, 405, { error: "Method not allowed." });
    }

    if (method === "POST" && pathname === "/api/vault/media-binaries") {
      const userId = await getAuthenticatedViewtubeUserId(req);
      if (!userId) return json(res, 401, { error: "Authentication required for Vault media storage." });
      return await handleVaultMediaBinaryUploadRoute(req, res, userId);
    }

    if (method === "GET" && pathname.startsWith("/api/vault/media-binaries/")) {
      const userId = await getAuthenticatedViewtubeUserId(req);
      if (!userId) return json(res, 401, { error: "Authentication required for Vault media storage." });
      const mediaId = decodeURIComponent(pathname.slice("/api/vault/media-binaries/".length));
      return await handleVaultMediaBinaryGetRoute(req, res, mediaId, userId);
    }

    if (pathname === "/api/video-director" || pathname.startsWith("/api/video-director/")) {
      await routeVideoDirector(req, res);
      return;
    }

    if (pathname === "/api/vault/capabilities" || pathname === "/api/vault/transcribe" || pathname === "/api/vault/suggest-tags") {
      const userId = await getAuthenticatedViewtubeUserId(req);
      if (!userId) return json(res, 401, { error: "Authentication required for Vault intelligence." });
      if (method === "GET" && pathname === "/api/vault/capabilities") return await handleVaultCapabilitiesRoute(req, res);
      if (method === "POST" && pathname === "/api/vault/transcribe") return await handleVaultTranscribeRoute(req, res);
      if (method === "POST" && pathname === "/api/vault/suggest-tags") return await handleVaultSuggestTagsRoute(req, res);
      return json(res, 405, { error: "Method not allowed." });
    }

    if (method === "POST" && pathname === "/api/youtube/acquire") {
      return await handleYouTubeAcquireRoute(req, res);
    }

    if (pathname.startsWith("/api/projects/")) {
      const parts = pathname.split("/").filter(Boolean);
      const projectId = parts[2];
      const suffix = parts[3] || "";
      const userId = await getAuthenticatedViewtubeUserId(req);
      if (!userId) return json(res, 401, { error: "Authentication required." });

      if (!projectId) return json(res, 400, { error: "PROJECT_ID_REQUIRED" });

      if (method === "GET" && !suffix) return await handleGetProject(req, res, projectId, userId);
      if (method === "PUT" && !suffix) return await handleUpdateProject(req, res, projectId, userId);
      if (method === "POST" && suffix === "duplicate") return await handleDuplicateProject(req, res, projectId, userId);
    }

    if (method === "POST" && pathname === "/billing/checkout-session") {
      console.log(`[billing] Matched: POST /billing/checkout-session`);
      return await handleCheckout(req, res);
    }

    if (method === "POST" && pathname === "/billing/webhook") {
      console.log(`[billing] Matched: POST /billing/webhook`);
      return await handleWebhook(req, res);
    }

    if (method === "POST" && pathname === "/billing/portal-session") {
      return await handlePortalSession(req, res);
    }

    if (method === "GET" && pathname === "/billing/entitlement") {
      const userId = await getAuthenticatedViewtubeUserId(req);
      if (!userId) return json(res, 401, { error: "Authentication required for billing." });
      return await handleGetEntitlement(req, res, userId);
    }

    if (ALLOW_LEGACY_BILLING_IDENTITY && method === "GET" && pathname.startsWith("/billing/entitlement/")) {
      const userId = normalizeOwnerId(decodeURIComponent(pathname.split("/").pop() || ""));
      if (!userId) return json(res, 400, { error: "User id is required." });
      return await handleGetEntitlement(req, res, userId);
    }

    if (method === "GET" && pathname === "/") {
      console.log(`[billing] Matched: GET /`);
      return json(res, 200, {
        ok: true,
        service: "viewtubeX-billing-server",
        hint: "Use /billing/checkout-session, /billing/webhook, or /billing/entitlement/:userId",
      });
    }

    console.log(`[billing] NO MATCH FOUND for ${method} ${pathname}`);
    return json(res, 404, { error: `Not found: ${method} ${pathname}` });
  } catch (error) {
    console.error(`[billing] INTERNAL ERROR:`, error);
    return json(res, 500, { error: error instanceof Error ? error.message : String(error) });
  }
});

server.listen(PORT, async () => {
  await initAccountStore();
  await ensureDataFiles();
  await startVideoDirectorWorkerLoop({
    workerId: process.env.VIDEO_DIRECTOR_WORKER_ID || `billing-video-director-worker-${process.pid}`,
  });
  const sweepExpiredReservations = async () => {
    try {
      const result = await expireStaleAiCreditReservations({ limit: 500 });
      if (result.expiredCount > 0) {
        console.info(`[billing] released ${result.expiredCount} expired AI credit reservations`);
      }
    } catch (error) {
      console.error("[billing] AI credit reservation expiry sweep failed", error);
    }
  };
  await sweepExpiredReservations();
  const expirySweepTimer = setInterval(sweepExpiredReservations, 60_000);
  expirySweepTimer.unref?.();
  console.log(`[billing] listening on http://localhost:${PORT}`);
});
