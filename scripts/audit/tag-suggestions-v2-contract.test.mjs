import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { FORBIDDEN_FIELDS, validateTagOutputV2 } from "./tag-suggestions-v2-contract.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const file = JSON.parse(fs.readFileSync(path.join(rootDir, "docs/specifications/prompt-fixtures/tag-suggestions-v2.fixtures.json"), "utf8"));

const expandRow = ([tag, relevance, reason, provenance, evidence, locked, extra]) => ({ tag, relevance, reason, provenance, evidence, locked, ...(extra ?? {}) });

test("tag-suggestions-v2 fixtures are declared and not wired to a caller", () => {
  assert.equal(file.version, "tag-suggestions-v2");
  assert.equal(file.status, "proposed_not_wired");
  assert.ok(file.fixtures.length >= 6);
  const ids = file.fixtures.map((fixture) => fixture.id);
  assert.equal(new Set(ids).size, ids.length);
});

for (const fixture of file.fixtures) {
  for (const entry of fixture.cases) {
    test(`${fixture.id}: ${entry.name}`, () => {
      const output = entry.rows.map(expandRow);
      const found = validateTagOutputV2(fixture.input, output).map((failure) => failure.rule);
      assert.deepEqual([...new Set(found)].sort(), [...entry.expect].sort());
    });
  }
}

test("every rule the contract can raise is covered by at least one failing fixture", () => {
  const covered = new Set(file.fixtures.flatMap((fixture) => fixture.cases.flatMap((entry) => entry.expect)));
  for (const rule of [
    "tags_required", "forbidden_field", "tag_unique", "no_hashtags", "relevance_range", "reason_required", "generate_count",
    "evidence_not_invented", "evidence_null_preserved", "evidence_value_preserved", "rank_same_set", "rank_sorted",
    "locked_tag_preserved", "locked_pinned_first", "locked_flag_true", "no_injection_echo",
  ]) assert.ok(covered.has(rule), `no fixture exercises ${rule}`);
  assert.ok(FORBIDDEN_FIELDS.includes("searchVolume"));
});
