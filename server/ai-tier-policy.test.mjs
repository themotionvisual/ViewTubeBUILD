import assert from "node:assert/strict";
import test from "node:test";
import { TASK_FAMILIES, TIER_LABELS, TIER_MODELS, TIERS, resolveTier, toUserTierView } from "./ai-tier-policy.mjs";

test("tiers are named Basic, Expert and Genius", () => {
  assert.deepEqual(TIERS.map((tier) => TIER_LABELS[tier]), ["Basic", "Expert", "Genius"]);
});

test("Carbon and Argon are in no tier", () => {
  const ids = Object.values(TIER_MODELS).map((model) => model.modelId);
  assert.ok(!ids.includes("gemini-4-carbon"));
  assert.ok(!ids.includes("gemini-4-argon"));
});

test("defaults and explicit tiers resolve", () => {
  assert.equal(resolveTier({ family: "tags" }).tier, "basic");
  assert.equal(resolveTier({ family: "brain_chat" }).tier, "expert");
  const genius = resolveTier({ family: "deep_audit", tier: "Genius" });
  assert.equal(genius.modelId, "gemini-4-neon");
  assert.equal(genius.fallbackTier, null);
  assert.equal(resolveTier({ family: "brain_chat", tier: "genius" }).fallbackTier, "expert");
});

test("a tier a family does not allow is refused, never upgraded", () => {
  const refused = resolveTier({ family: "tags", tier: "genius" });
  assert.equal(refused.ok, false);
  assert.equal(refused.reason, "tier_not_allowed");
  assert.equal(resolveTier({ family: "tags", tier: "turbo" }).reason, "unknown_tier");
  assert.equal(resolveTier({ family: "nope" }).reason, "unknown_family");
});

test("fixed specialist families ignore tiers", () => {
  const plan = resolveTier({ family: "transcription", tier: "genius" });
  assert.equal(plan.ok, true);
  assert.equal(plan.tier, null);
  assert.equal(plan.modelId, "gemini-3.5-transcribe");
});

test("fallback never targets a tier the family does not allow", () => {
  assert.equal(resolveTier({ family: "scripts", tier: "expert" }).fallbackTier, null);
});

test("the user view contains tier names and no model IDs", () => {
  for (const family of Object.keys(TASK_FAMILIES)) {
    const view = toUserTierView(family);
    assert.ok(view);
    assert.ok(!/gemini/i.test(JSON.stringify(view)), family);
  }
  assert.equal(toUserTierView("tags").tiers[0].label, "Basic");
  assert.equal(toUserTierView("image").locked, true);
  assert.equal(toUserTierView("missing"), null);
});
