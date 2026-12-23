// Task 14 drill: kill switches, spend limits, and the incident alert set.
//
// The drill is the acceptance evidence. Each block below simulates an incident
// the way it actually presents — a flag flipped mid-incident, one account
// hammering the endpoint, a settlement that cannot post, a webhook that lands
// late, a ledger that disagrees with the balance — and asserts the outcome.

import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_SPEND_LIMITS,
  checkKillSwitches,
  createSpendGuard,
  evaluateAccountAlerts,
  ledgerVarianceAlert,
  readKillSwitches,
  settlementFailureAlert,
  spendAnomalyAlert,
  webhookLagAlert,
} from "./ai-spend-guard.mjs";

const guardWith = (options = {}) => {
  const alerts = [];
  const guard = createSpendGuard({ alerts: (alert) => alerts.push(alert), ...options });
  return { guard, alerts };
};

// --- Kill switches -------------------------------------------------------------

test("no kill switch set means generation is allowed", () => {
  assert.deepEqual(checkKillSwitches({ modality: "text", env: {} }), { ok: true, reason: "allowed" });
  assert.equal(readKillSwitches({}).tripped, false);
});

test("VT_KILL_AI_HOSTED stops every hosted modality at once", () => {
  const env = { VT_KILL_AI_HOSTED: "1" };
  for (const modality of ["text", "structured", "image", "video", "tts", "transcription"]) {
    assert.equal(checkKillSwitches({ modality, env }).ok, false, `${modality} should be stopped`);
  }
  assert.deepEqual(readKillSwitches(env).names, ["hosted_ai"]);
});

test("a modality switch stops only that modality", () => {
  const env = { VT_KILL_AI_IMAGE: "true" };
  assert.equal(checkKillSwitches({ modality: "image", env }).ok, false);
  assert.equal(checkKillSwitches({ modality: "text", env }).ok, true);
  assert.equal(checkKillSwitches({ modality: "video", env }).ok, true);
});

test("the alias VT_KILL_AI is honoured and junk values are not", () => {
  assert.equal(checkKillSwitches({ modality: "text", env: { VT_KILL_AI: "on" } }).ok, false);
  assert.equal(checkKillSwitches({ modality: "text", env: { VT_KILL_AI_HOSTED: "0" } }).ok, true);
  assert.equal(checkKillSwitches({ modality: "text", env: { VT_KILL_AI_HOSTED: "maybe" } }).ok, true);
});

test("flipping a switch mid-flight takes effect without a restart", () => {
  const env = {};
  const { guard } = guardWith({ env });
  assert.equal(guard.check({ accountId: "a1", ip: "1.1.1.1", credits: 5, epoch: 0 }).ok, true);
  env.VT_KILL_AI_HOSTED = "1";
  const after = guard.check({ accountId: "a1", ip: "1.1.1.1", credits: 5, epoch: 1000 });
  assert.equal(after.ok, false);
  assert.equal(after.reason, "kill_switch_hosted_ai");
});

test("a tripped switch raises an alert through the guard", () => {
  const { guard, alerts } = guardWith({ env: { VT_KILL_AI_VIDEO: "1" } });
  guard.check({ accountId: "a1", modality: "video", credits: 1, epoch: 0 });
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].type, "kill_switch_tripped");
});

// --- Spend limits --------------------------------------------------------------

test("an account is stopped at its per-minute ceiling and told when to retry", () => {
  const { guard } = guardWith({ env: {}, limits: { accountPerMinuteCredits: 100 } });
  assert.equal(guard.check({ accountId: "a1", ip: "1.1.1.1", credits: 60, epoch: 0 }).ok, true);
  guard.begin({ accountId: "a1", ip: "1.1.1.1", credits: 60, epoch: 0 });
  guard.finish();
  const second = guard.check({ accountId: "a1", ip: "1.1.1.1", credits: 60, epoch: 1000 });
  assert.equal(second.ok, false);
  assert.equal(second.reason, "account_rate_limit");
  assert.equal(second.retryAfterSeconds, 60);
});

test("the per-minute window rolls over", () => {
  const { guard } = guardWith({ env: {}, limits: { accountPerMinuteCredits: 100 } });
  guard.begin({ accountId: "a1", ip: "1.1.1.1", credits: 90, epoch: 0 });
  guard.finish();
  assert.equal(guard.check({ accountId: "a1", ip: "1.1.1.1", credits: 90, epoch: 30_000 }).ok, false);
  assert.equal(guard.check({ accountId: "a1", ip: "1.1.1.1", credits: 90, epoch: 61_000 }).ok, true);
});

test("a shared IP is limited independently of the account", () => {
  const { guard } = guardWith({ env: {}, limits: { ipPerMinuteCredits: 100, accountPerMinuteCredits: 1000 } });
  guard.begin({ accountId: "a1", ip: "9.9.9.9", credits: 80, epoch: 0 });
  guard.finish();
  const other = guard.check({ accountId: "a2", ip: "9.9.9.9", credits: 40, epoch: 100 });
  assert.equal(other.ok, false);
  assert.equal(other.reason, "ip_rate_limit");
});

test("the daily ceiling stops an account and alerts", () => {
  const { guard, alerts } = guardWith({ env: {}, limits: { accountPerDayCredits: 100 } });
  guard.begin({ accountId: "a1", ip: "1.1.1.1", credits: 100, epoch: 0 });
  guard.finish();
  const next = guard.check({ accountId: "a1", ip: "1.1.1.1", credits: 1, epoch: 60_000 });
  assert.equal(next.ok, false);
  assert.equal(next.reason, "account_daily_limit");
  assert.ok(alerts.some((alert) => alert.type === "spend_limit_reached" && alert.scope === "account_day"));
});

test("the global ceiling stops everyone and alerts", () => {
  const { guard, alerts } = guardWith({ env: {}, limits: { globalPerDayCredits: 150, accountPerDayCredits: 10_000 } });
  guard.begin({ accountId: "a1", ip: "1.1.1.1", credits: 100, epoch: 0 });
  guard.finish();
  guard.begin({ accountId: "a2", ip: "2.2.2.2", credits: 100, epoch: 0 });
  guard.finish();
  const next = guard.check({ accountId: "a3", ip: "3.3.3.3", credits: 10, epoch: 1000 });
  assert.equal(next.ok, false);
  assert.equal(next.reason, "global_daily_limit");
  assert.ok(alerts.some((alert) => alert.scope === "global_day"));
});

test("concurrency is capped and released", () => {
  const { guard } = guardWith({ env: {}, limits: { maxConcurrent: 2 } });
  guard.begin({ accountId: "a1", ip: "1.1.1.1", credits: 1, epoch: 0 });
  guard.begin({ accountId: "a2", ip: "2.2.2.2", credits: 1, epoch: 0 });
  const blocked = guard.check({ accountId: "a3", ip: "3.3.3.3", credits: 1, epoch: 0 });
  assert.equal(blocked.reason, "concurrency_limit");
  guard.finish();
  assert.equal(guard.check({ accountId: "a3", ip: "3.3.3.3", credits: 1, epoch: 0 }).ok, true);
  assert.equal(guard.snapshot(0).inFlight, 1);
});

test("a heavy hour warns without blocking the call", () => {
  const { guard, alerts } = guardWith({ env: {}, limits: { anomalyCreditsPerAccountPerHour: 50 } });
  guard.begin({ accountId: "a1", ip: "1.1.1.1", credits: 80, epoch: 0 });
  guard.finish();
  const verdict = guard.check({ accountId: "a1", ip: "1.1.1.1", credits: 1, epoch: 1000 });
  assert.equal(verdict.ok, true, "an anomaly is an alert, not a refusal");
  assert.ok(alerts.some((alert) => alert.type === "spend_anomaly"));
});

test("defaults are the documented ones", () => {
  assert.deepEqual(createSpendGuard({ env: {} }).limits, { ...DEFAULT_SPEND_LIMITS });
});

// --- Incident alerts -----------------------------------------------------------

test("drill: spend anomaly names the account, window and threshold", () => {
  const alerts = evaluateAccountAlerts({ accountId: "acct-9", hourCredits: 4200, anomalyThreshold: 3000 });
  const anomaly = alerts.find((alert) => alert.type === "spend_anomaly");
  assert.equal(anomaly.accountId, "acct-9");
  assert.equal(anomaly.hourCredits, 4200);
  assert.equal(spendAnomalyAlert({ accountId: "x", hourCredits: 1, threshold: 2 }).severity, "warning");
});

test("drill: a settlement that cannot post pages at error severity", () => {
  const alerts = evaluateAccountAlerts({
    accountId: "acct-9",
    failedSettlements: [{ reservationId: "res_1", reason: "AI credit settlement exceeded the reserved ceiling." }],
  });
  const failure = alerts.find((alert) => alert.type === "settlement_failure");
  assert.equal(failure.severity, "error");
  assert.match(failure.message, /res_1/);
  assert.equal(settlementFailureAlert({ reservationId: "r", accountId: "a", reason: "x" }).severity, "error");
});

test("drill: webhook lag escalates past its threshold", () => {
  assert.equal(webhookLagAlert({ event: "checkout.session.completed", lagSeconds: 30, thresholdSeconds: 300 }).severity, "warning");
  const late = webhookLagAlert({ event: "invoice.paid", lagSeconds: 900, thresholdSeconds: 300 });
  assert.equal(late.severity, "error");
  assert.match(late.message, /900s/);
});

test("drill: ledger variance is reported as an error with the delta", () => {
  const alerts = evaluateAccountAlerts({ accountId: "acct-9", ledgerCredits: 120, balanceCredits: 100 });
  const variance = alerts.find((alert) => alert.type === "ledger_variance");
  assert.equal(variance.delta, 20);
  assert.equal(variance.severity, "error");
  assert.deepEqual(ledgerVarianceAlert({ accountId: "a", ledgerCredits: 2, balanceCredits: 2 }), ledgerVarianceAlert({ accountId: "a", ledgerCredits: 2, balanceCredits: 2 }));
});

test("drill: a healthy account produces no alerts", () => {
  assert.deepEqual(evaluateAccountAlerts({ accountId: "acct-1", hourCredits: 10, ledgerCredits: 5, balanceCredits: 5 }), []);
});


// --- Billing checkout kill switches ------------------------------------------

test("live billing kill switch blocks new subscription and top-up checkout", async () => {
  const { checkBillingKillSwitches } = await import("./ai-spend-guard.mjs");
  const env = { VT_KILL_LIVE_BILLING: "1" };
  assert.deepEqual(checkBillingKillSwitches({ mode: "subscription", env }), {
    ok: false, reason: "kill_switch_live_billing",
  });
  assert.deepEqual(checkBillingKillSwitches({ mode: "topup", env }), {
    ok: false, reason: "kill_switch_live_billing",
  });
});

test("top-up kill switch blocks only top-up checkout while subscription checkout remains available", async () => {
  const { checkBillingKillSwitches } = await import("./ai-spend-guard.mjs");
  const env = { VT_KILL_AI_TOPUP: "true" };
  assert.deepEqual(checkBillingKillSwitches({ mode: "topup", env }), {
    ok: false, reason: "kill_switch_topup",
  });
  assert.deepEqual(checkBillingKillSwitches({ mode: "subscription", env }), {
    ok: true, reason: "allowed",
  });
});

test("billing kill switches are read on each checkout attempt", async () => {
  const { checkBillingKillSwitches } = await import("./ai-spend-guard.mjs");
  const env = {};
  assert.equal(checkBillingKillSwitches({ mode: "topup", env }).ok, true);
  env.VT_KILL_AI_TOPUP = "on";
  assert.equal(checkBillingKillSwitches({ mode: "topup", env }).reason, "kill_switch_topup");
});
