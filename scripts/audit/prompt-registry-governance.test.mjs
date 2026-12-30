import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const registryPath = path.join(rootDir, "docs/specifications/prompt-registry.json");
const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));

test("prompt registry declares the governed v3 inventory contract", () => {
  assert.equal(registry.version, "viewtube-prompt-registry-v3");
  assert.equal(registry.authority, "docs/specifications/PROMPTS.md");
  assert.equal(registry.governance?.registryRole, "inventory_and_reachability_projection_not_runtime_truth_or_work_ledger");
  assert.equal(registry.governance?.phase, "4_registry_reconciliation_and_ci_enforcement");
});

test("prompt registry requires provenance and reachability fields", () => {
  const required = new Set(registry.governance?.requiredRecordContract || []);
  for (const field of [
    "id",
    "source",
    "kind",
    "owner",
    "productionCallers",
    "promptFamily",
    "promptVersion",
    "constitutionVersion",
    "contextResolverVersion",
    "outputSchemaVersion",
    "requestedModel",
    "servedModel",
    "evaluationBaseline",
    "reachabilityStatus",
  ]) {
    assert.ok(required.has(field), `missing required prompt registry field: ${field}`);
  }

  assert.deepEqual(
    registry.governance?.reachabilityStates,
    ["production_reachable", "test_only", "dead_code_candidate", "unverified", "retired"],
  );
});

test("prompt registry keeps legacy migration gated on caller reachability and quality evidence", () => {
  const gates = new Set(registry.governance?.migrationGates || []);
  for (const gate of [
    "inventory_all_callers",
    "define_context_recipe_and_output_schema",
    "add_representative_fixtures",
    "compare_quality_baseline",
    "verify_runtime_reachability",
    "remove_legacy_only_after_zero_production_reachability",
  ]) {
    assert.ok(gates.has(gate), `missing migration gate: ${gate}`);
  }

  assert.equal(
    registry.governance?.status,
    "phase4_source_symbol_and_strategy_coverage_enforced_with_explicit_unclassified_records",
  );
});

test("Brain task profile inventory has stable IDs and source/status references", () => {
  assert.ok(Array.isArray(registry.brainTaskProfiles));
  assert.ok(registry.brainTaskProfiles.length > 0);
  const ids = registry.brainTaskProfiles.map((profile) => profile.id);
  assert.equal(new Set(ids).size, ids.length, "Brain task profile IDs must be unique");
  for (const profile of registry.brainTaskProfiles) {
    assert.ok(profile.id, "task profile requires a stable id");
    assert.ok(profile.source, `task profile ${profile.id} requires a source reference`);
    assert.ok(profile.status, `task profile ${profile.id} requires an explicit inventory status`);
  }
});


test("prompt registry audit detects missing source files and missing exported symbols", async () => {
  const { validatePromptRegistry } = await import("./prompt-registry-governance.mjs");
  const fixture = {
    sources: ["src/prompts.ts"],
    legacyPromptConstants: [{ id: "MISSING_PROMPT", source: "src/services/prompts.ts", kind: "prompt", aliasOf: null }],
    legacyGeminiExports: [],
    oracleTemplates: [],
    brainTaskProfiles: [],
    governedAssetStrategies: [],
    governance: {},
  };
  const issues = validatePromptRegistry(fixture, process.cwd());
  assert.ok(issues.some((issue) => issue.includes("MISSING_PROMPT") && issue.includes("export")));
  assert.ok(issues.some((issue) => issue.includes("src/prompts.ts") && issue.includes("does not exist")));
});

test("prompt registry audit rejects duplicate IDs, broken aliases and incomplete strategy coverage", async () => {
  const { validatePromptRegistry } = await import("./prompt-registry-governance.mjs");
  const fixture = {
    sources: [],
    legacyPromptConstants: [
      { id: "ONE", source: "src/services/prompts.ts", kind: "prompt", aliasOf: null },
      { id: "ONE", source: "src/services/prompts.ts", kind: "alias", aliasOf: "NO_SUCH_PROMPT" },
    ],
    legacyGeminiExports: [],
    oracleTemplates: [],
    brainTaskProfiles: [],
    governedAssetStrategies: [],
    governance: {},
  };
  const issues = validatePromptRegistry(fixture, process.cwd());
  assert.ok(issues.some((issue) => issue.includes("duplicate registry id")));
  assert.ok(issues.some((issue) => issue.includes("alias target")));
  assert.ok(issues.some((issue) => issue.includes("strategy coverage")));
});

test("the checked-in prompt registry passes source, symbol, alias and strategy coverage audit", async () => {
  const { auditPromptRegistry } = await import("./prompt-registry-governance.mjs");
  const result = auditPromptRegistry(process.cwd());
  assert.deepEqual(result.issues, []);
  assert.equal(result.summary.legacyPromptConstantCount, 49);
  assert.equal(result.summary.geminiExportCount, 74);
  assert.equal(result.summary.assetStrategyFileCount, 8);
  assert.ok(registry.governedAssetStrategies.some((entry) => entry.id === "publisher-metadata-field-v1"));
});
