import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const index = readFileSync("src/studio-ui/index.ts", "utf8");
const dashboard = readFileSync("src/studio-ui/primitives/StudioDashboardPrimitives.tsx", "utf8");
const videoCatalog = readFileSync("src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx", "utf8");

test("StudioVideoOption has one canonical owner and one public barrel export", () => {
  assert.match(videoCatalog, /export interface StudioVideoOption\s*\{/);
  assert.doesNotMatch(dashboard, /export interface StudioVideoOption\s*\{/);
  assert.equal((index.match(/\bStudioVideoOption\b/g) || []).length, 1);
  assert.match(index, /export type \{ StudioVideoCatalogDropdownProps, StudioVideoOption \} from "\.\/primitives\/StudioVideoCatalogDropdown"/);
});
