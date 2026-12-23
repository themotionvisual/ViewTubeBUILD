import test from "node:test";
import assert from "node:assert/strict";
import { validateAll, validateLedger, validateIdeas, validateReceipt, missingReceipt } from "./studio-work-system.mjs";

test("committed ledger, ideas and receipts are valid", () => {
  assert.deepEqual(validateAll(process.cwd()), []);
});
test("ledger rejects bad ids, statuses and unevidenced done", () => {
  const issues = validateLedger({ schemaVersion: 1, tasks: [
    { id: "X-1", title: "t", status: "open", lane: "code" },
    { id: "STUDIO-01", title: "t", status: "done", lane: "code" },
    { id: "STUDIO-01", title: "t", status: "weird", lane: "nope" },
  ] }, new Set());
  const codes = issues.map((i) => i.code);
  for (const c of ["task_id", "task_done_unevidenced", "task_dup", "task_status", "task_lane"]) assert.ok(codes.includes(c), c);
});
test("closed receipts must be fully filled; open receipts must carry the prompt", () => {
  const ids = new Set(["STUDIO-01"]);
  const closed = "- Receipt: R-1\n- Status: CLOSED\n- Tasks: STUDIO-01\nFiles changed:\n";
  assert.ok(validateReceipt("r.md", closed, ids).some((i) => i.code === "receipt_unfilled"));
  const open = "- Receipt: R-1\n- Status: OPEN\n- Tasks: STUDIO-01\nPrompt (verbatim):\n";
  assert.ok(validateReceipt("r.md", open, ids).some((i) => i.code === "receipt_prompt"));
  assert.ok(validateReceipt("r.md", "- Receipt: R-1\n- Status: OPEN\n- Tasks: STUDIO-99\nPrompt: x\n", ids).some((i) => i.code === "receipt_unknown_task"));
});
test("ideas promotedTo must reference a task", () => {
  const ideas = { lanes: { code: { macro: [{ id: "a", title: "a", micro: ["m"], promotedTo: "STUDIO-77" }] }, workflow: { macro: [{ id: "b", title: "b", micro: ["m"] }] } } };
  assert.ok(validateIdeas(ideas, new Set()).some((i) => i.code === "idea_promoted"));
});
test("receipt gate: studio code needs a receipt in the same diff", () => {
  assert.equal(missingReceipt(["src/styles/studio-control-system.css"]).length, 1);
  assert.equal(missingReceipt(["src/studio-ui/primitives/StudioButton.tsx", "docs/ui/studio-work/receipts/2026-12-06-x.md"]).length, 0);
  assert.equal(missingReceipt(["docs/ui/studio-work/receipts/_TEMPLATE.md", "src/studio-ui/x.tsx"]).length, 1);
  assert.equal(missingReceipt(["src/features/billing/x.tsx"]).length, 0);
});
