// Task 14 — server-side spend limits and kill switches.
//
// The rate card says what a call costs; this module says whether the call may
// happen at all. Both checks live on the server because a limit the browser
// enforces is a suggestion.
//
// Two mechanisms:
//
//   * Kill switches are environment flags, read on every check so flipping one
//     during an incident takes effect on the next request rather than the next
//     deploy. They stop spend outright.
//   * Limits are rolling windows in memory — per account per minute, per account
//     per day, per IP per minute, plus a global daily ceiling and a concurrency
//     cap. Exceeding any of them is a refusal with a retry hint.
//
// Anything that trips also emits an alert. Alert delivery is injectable so tests
// can assert the drill instead of reading logs.

const SWITCHES = Object.freeze({
  hosted_ai: ["VT_KILL_AI_HOSTED", "VT_KILL_AI"],
  image: ["VT_KILL_AI_IMAGE"],
  video: ["VT_KILL_AI_VIDEO"],
  tts: ["VT_KILL_AI_TTS"],
  transcription: ["VT_KILL_AI_TRANSCRIPTION"],
  embedding: ["VT_KILL_AI_EMBEDDING"],
  topup: ["VT_KILL_AI_TOPUP"],
  live_billing: ["VT_KILL_LIVE_BILLING"],
});

const truthy = (value) => {
  const text = String(value ?? "").trim().toLowerCase();
  return text === "1" || text === "true" || text === "yes" || text === "on";
};

/** Which kill switches are currently on, with the env var that turned them on. */
export const readKillSwitches = (env = process.env) => {
  const active = [];
  for (const [name, vars] of Object.entries(SWITCHES)) {
    for (const key of vars) {
      if (truthy(env[key])) {
        active.push({ switch: name, env: key });
        break;
      }
    }
  }
  return { active, tripped: active.length > 0, names: active.map((item) => item.switch) };
};

const MODALITY_SWITCH = {
  text: "hosted_ai",
  structured: "hosted_ai",
  live: "hosted_ai",
  image: "image",
  video: "video",
  tts: "tts",
  transcription: "transcription",
  embedding: "embedding",
};

/**
 * Whether a generation may start. Kill switches are checked before limits so an
 * incident response is not blocked by a rate-limit queue.
 */
export const checkKillSwitches = ({ modality = "text", env = process.env } = {}) => {
  const switches = readKillSwitches(env);
  const wanted = MODALITY_SWITCH[String(modality).toLowerCase()] ?? "hosted_ai";
  if (switches.names.includes("hosted_ai")) return { ok: false, reason: "kill_switch_hosted_ai" };
  if (switches.names.includes(wanted)) return { ok: false, reason: `kill_switch_${wanted}` };
  return { ok: true, reason: "allowed" };
};

export const DEFAULT_SPEND_LIMITS = Object.freeze({
  accountPerMinuteCredits: 400,
  accountPerDayCredits: 5000,
  ipPerMinuteCredits: 1200,
  globalPerDayCredits: 200000,
  maxConcurrent: 8,
  anomalyCreditsPerAccountPerHour: 3000,
});

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const prune = (events, now, windowMs) => events.filter((event) => now - event.at < windowMs);

const sumSince = (events, now, windowMs) =>
  prune(events, now, windowMs).reduce((total, event) => total + event.credits, 0);

export const createSpendGuard = (options = {}) => {
  const limits = { ...DEFAULT_SPEND_LIMITS, ...(options.limits || {}) };
  const env = options.env || process.env;
  const alerts = options.alerts || (() => {});
  const now = options.now || (() => Date.now());

  const accounts = new Map();
  const ips = new Map();
  const global = [];
  let inFlight = 0;

  const bucket = (map, key) => {
    if (!map.has(key)) map.set(key, []);
    return map.get(key);
  };

  const record = (accountId, ip, credits, at) => {
    bucket(accounts, accountId).push({ at, credits });
    bucket(ips, ip).push({ at, credits });
    global.push({ at, credits });
  };

  const spendFor = (map, key, at, windowMs) => sumSince(bucket(map, key), at, windowMs);

  return {
    limits,
    /** Ask before spending. Returns `{ ok, reason, retryAfterSeconds }`. */
    check({ accountId, ip = "unknown", credits = 0, modality = "text", epoch } = {}) {
      const at = epoch ?? now();

      const kill = checkKillSwitches({ modality, env });
      if (!kill.ok) {
        alerts({ type: "kill_switch_tripped", switch: kill.reason, modality, accountId, at });
        return { ok: false, reason: kill.reason, retryAfterSeconds: 0 };
      }

      if (inFlight >= limits.maxConcurrent) {
        return { ok: false, reason: "concurrency_limit", retryAfterSeconds: 1 };
      }
      if (spendFor(ips, ip, at, MINUTE) + credits > limits.ipPerMinuteCredits) {
        return { ok: false, reason: "ip_rate_limit", retryAfterSeconds: 60 };
      }
      const accountMinute = spendFor(accounts, accountId, at, MINUTE);
      if (accountMinute + credits > limits.accountPerMinuteCredits) {
        return { ok: false, reason: "account_rate_limit", retryAfterSeconds: 60 };
      }
      const accountDay = spendFor(accounts, accountId, at, DAY);
      if (accountDay + credits > limits.accountPerDayCredits) {
        alerts({ type: "spend_limit_reached", scope: "account_day", accountId, spent: accountDay, at });
        return { ok: false, reason: "account_daily_limit", retryAfterSeconds: 3600 };
      }
      const globalDay = sumSince(global, at, DAY);
      if (globalDay + credits > limits.globalPerDayCredits) {
        alerts({ type: "spend_limit_reached", scope: "global_day", spent: globalDay, at });
        return { ok: false, reason: "global_daily_limit", retryAfterSeconds: 3600 };
      }

      const accountHour = spendFor(accounts, accountId, at, HOUR);
      if (accountHour > limits.anomalyCreditsPerAccountPerHour) {
        alerts({
          type: "spend_anomaly",
          accountId,
          windowCredits: accountHour,
          threshold: limits.anomalyCreditsPerAccountPerHour,
          at,
        });
      }

      return { ok: true, reason: "allowed", retryAfterSeconds: 0 };
    },

    /** Reserve a concurrency slot and record the spend. Pair with `finish`. */
    begin({ accountId, ip = "unknown", credits = 0, epoch } = {}) {
      const at = epoch ?? now();
      inFlight += 1;
      record(accountId, ip, credits, at);
      return { at };
    },

    finish() {
      inFlight = Math.max(0, inFlight - 1);
    },

    /** Reset all windows. Tests and the drill use this; nothing else should. */
    reset() {
      accounts.clear();
      ips.clear();
      global.length = 0;
      inFlight = 0;
    },

    /** Current window totals, for the dashboard and the drill assertions. */
    snapshot(epoch) {
      const at = epoch ?? now();
      return {
        inFlight,
        globalDayCredits: sumSince(global, at, DAY),
        limits,
      };
    },
  };
};

/** Default export: one process-wide guard, so limits are actually shared. */
export const spendGuard = createSpendGuard();

// --- Incident alerts -----------------------------------------------------------
//
// The drill in ai-spend-guard.test.mjs exercises each of these. They are plain
// functions returning the alert object so a caller can log, page, or ignore.

export const spendAnomalyAlert = ({ accountId, hourCredits, threshold }) => ({
  type: "spend_anomaly",
  severity: "warning",
  accountId,
  hourCredits,
  threshold,
  message: `Account ${accountId} spent ${hourCredits} credits in the last hour (threshold ${threshold}).`,
});

export const settlementFailureAlert = ({ reservationId, accountId, reason }) => ({
  type: "settlement_failure",
  severity: "error",
  reservationId,
  accountId,
  reason,
  message: `AI credit settlement failed for reservation ${reservationId}: ${reason}.`,
});

export const webhookLagAlert = ({ event, lagSeconds, thresholdSeconds }) => ({
  type: "webhook_lag",
  severity: lagSeconds >= thresholdSeconds ? "error" : "warning",
  event,
  lagSeconds,
  thresholdSeconds,
  message: `Billing webhook ${event} is ${lagSeconds}s behind (threshold ${thresholdSeconds}s).`,
});

export const ledgerVarianceAlert = ({ accountId, ledgerCredits, balanceCredits }) => ({
  type: "ledger_variance",
  severity: "error",
  accountId,
  delta: ledgerCredits - balanceCredits,
  message: `Ledger and balance disagree for ${accountId} by ${ledgerCredits - balanceCredits} credits.`,
});

/**
 * Drives the alert set for one account from observed state. Returns the alerts
 * that fire, so a cron or a request path can page on a non-empty array.
 */
export const evaluateAccountAlerts = ({
  accountId,
  hourCredits = 0,
  anomalyThreshold = DEFAULT_SPEND_LIMITS.anomalyCreditsPerAccountPerHour,
  failedSettlements = [],
  ledgerCredits = 0,
  balanceCredits = 0,
} = {}) => {
  const fired = [];
  if (hourCredits > anomalyThreshold) {
    fired.push(spendAnomalyAlert({ accountId, hourCredits, threshold: anomalyThreshold }));
  }
  for (const failure of failedSettlements) {
    fired.push(settlementFailureAlert({ accountId, ...failure }));
  }
  if (ledgerCredits !== balanceCredits) fired.push(ledgerVarianceAlert({ accountId, ledgerCredits, balanceCredits }));
  return fired;
};


/**
 * Gate creation of new Stripe checkout sessions. Existing Stripe webhooks and
 * customer-portal access deliberately remain available so paid events can be
 * reconciled and customers can manage/cancel existing subscriptions.
 */
export const checkBillingKillSwitches = ({ mode = "subscription", env = process.env } = {}) => {
  if (truthy(env.VT_KILL_LIVE_BILLING)) {
    return { ok: false, reason: "kill_switch_live_billing" };
  }
  if (String(mode).trim().toLowerCase() === "topup" && truthy(env.VT_KILL_AI_TOPUP)) {
    return { ok: false, reason: "kill_switch_topup" };
  }
  return { ok: true, reason: "allowed" };
};
