import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const registry = JSON.parse(readFileSync("docs/registry.json", "utf8"));
const registeredPaths = new Set(registry.entries.map(entry => entry.path));
const governanceFiles = readdirSync("docs/governance", { withFileTypes: true })
  .filter(entry => entry.isFile() && (entry.name.endsWith(".md") || entry.name.endsWith(".schema.json")))
  .map(entry => "docs/governance/" + entry.name)
  .sort();

test("every top-level governance document and schema is registered", () => {
  const missing = governanceFiles.filter(path => !registeredPaths.has(path));
  assert.deepEqual(missing, []);
});
