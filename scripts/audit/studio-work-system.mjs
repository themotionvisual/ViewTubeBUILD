import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const WORK_DIR = "docs/ui/studio-work";
export const RECEIPT_DIR = `${WORK_DIR}/receipts`;
const STATUSES = new Set(["open", "in-progress", "needs-verification", "blocked", "done", "superseded"]);
const RECEIPT_STATUSES = new Set(["OPEN", "CLOSED", "BACKFILLED"]);
const STUDIO_CODE = [
  /^src\/styles\/studio-[^/]*\.css$/,
  /^src\/studio-ui\//,
  /^src\/components\/studio-hub\//,
  /^src\/features\/resource-library\//,
];
const isReceipt = (f) => f.startsWith(`${RECEIPT_DIR}/`) && !f.endsWith("_TEMPLATE.md") && f.endsWith(".md");
const issue = (code, message) => ({ code, message });
const field = (text, name) => (text.match(new RegExp(`^- ${name}:\\s*(.+)$`, "m")) || [])[1]?.trim() || "";

export const validateReceipt = (file, text, taskIds) => {
  const out = [];
  const status = field(text, "Status");
  if (!RECEIPT_STATUSES.has(status)) out.push(issue("receipt_status", `${file}: Status must be OPEN, CLOSED or BACKFILLED.`));
  if (!field(text, "Receipt")) out.push(issue("receipt_id", `${file}: missing Receipt id.`));
  const tasks = field(text, "Tasks").split(/[,\s]+/).filter(Boolean);
  if (!tasks.length) out.push(issue("receipt_tasks", `${file}: missing Tasks.`));
  for (const t of tasks) if (!taskIds.has(t)) out.push(issue("receipt_unknown_task", `${file}: unknown task ${t}.`));
  if (status === "CLOSED") {
    for (const label of ["Files changed", "Before/after screenshots", "Tests/build/runtime evidence", "Remaining", "Exact next action"]) {
      const line = (text.match(new RegExp(`^${label}:(.*)$`, "m")) || [])[1]?.trim();
      if (!line) out.push(issue("receipt_unfilled", `${file}: CLOSED receipt needs "${label}:" filled.`));
    }
  }
  if (status === "OPEN" && !/^Prompt[^\n]*:\s*\S+/m.test(text)) out.push(issue("receipt_prompt", `${file}: OPEN receipt must record the prompt before work.`));
  return out;
};

export const validateLedger = (ledger, receiptFiles = new Set()) => {
  const out = [];
  if (ledger?.schemaVersion !== 1 || !Array.isArray(ledger.tasks)) return [issue("ledger_shape", "tasks.json needs schemaVersion 1 and a tasks array.")];
  const seen = new Set();
  for (const t of ledger.tasks) {
    if (!/^STUDIO-\d{2,}$/.test(t.id || "")) out.push(issue("task_id", `Bad task id ${t.id}.`));
    if (seen.has(t.id)) out.push(issue("task_dup", `Duplicate ${t.id}.`));
    seen.add(t.id);
    if (!STATUSES.has(t.status)) out.push(issue("task_status", `${t.id}: bad status ${t.status}.`));
    if (!t.title) out.push(issue("task_title", `${t.id}: missing title.`));
    if (!["code", "workflow"].includes(t.lane)) out.push(issue("task_lane", `${t.id}: lane must be code or workflow.`));
    if (t.status === "done" && !(t.commits?.length || t.receipt)) out.push(issue("task_done_unevidenced", `${t.id}: done needs commits or a receipt.`));
    if (t.receipt && !receiptFiles.has(`${WORK_DIR}/${t.receipt}`)) out.push(issue("task_receipt_missing", `${t.id}: receipt ${t.receipt} not found.`));
  }
  return out;
};

export const validateIdeas = (ideas, taskIds) => {
  const out = [];
  for (const lane of ["code", "workflow"]) {
    const l = ideas?.lanes?.[lane];
    if (!l || !Array.isArray(l.macro) || !l.macro.length) { out.push(issue("idea_lane", `ideas.json lane ${lane} needs macro entries.`)); continue; }
    for (const m of l.macro) {
      if (!m.id || !m.title || !Array.isArray(m.micro) || !m.micro.length) out.push(issue("idea_shape", `${lane}/${m.id}: needs id, title and micro[].`));
      if (m.promotedTo && !taskIds.has(m.promotedTo)) out.push(issue("idea_promoted", `${lane}/${m.id}: promotedTo ${m.promotedTo} is not a task.`));
    }
  }
  return out;
};

/** Studio code changes must travel with a receipt change in the same diff. */
export const missingReceipt = (changedFiles) =>
  changedFiles.some((f) => STUDIO_CODE.some((re) => re.test(f))) && !changedFiles.some(isReceipt)
    ? [issue("receipt_required", "Studio Controls code changed but no file under docs/ui/studio-work/receipts/ changed in the same diff.")]
    : [];

export const validateAll = (root = process.cwd()) => {
  const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
  const ledger = JSON.parse(read(`${WORK_DIR}/tasks.json`));
  const ideas = JSON.parse(read(`${WORK_DIR}/ideas.json`));
  const taskIds = new Set((ledger.tasks || []).map((t) => t.id));
  const dir = path.join(root, RECEIPT_DIR);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".md")) : [];
  const receiptSet = new Set(files.map((f) => `${RECEIPT_DIR}/${f}`));
  const issues = [...validateLedger(ledger, receiptSet), ...validateIdeas(ideas, taskIds)];
  for (const f of files.filter((n) => n !== "_TEMPLATE.md")) issues.push(...validateReceipt(`${RECEIPT_DIR}/${f}`, read(`${RECEIPT_DIR}/${f}`), taskIds));
  return issues;
};

const changedFiles = (base) => {
  const run = (args) => execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);
  const committed = (() => { try { return run(["diff", "--name-only", `${base}...HEAD`]); } catch { return []; } })();
  return [...new Set([...committed, ...run(["diff", "--name-only"]), ...run(["diff", "--name-only", "--cached"]), ...run(["ls-files", "--others", "--exclude-standard"])])];
};

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const check = process.argv.includes("check");
  const bi = process.argv.indexOf("--base");
  const base = bi > -1 ? process.argv[bi + 1] : "origin/main";
  const issues = [...validateAll(), ...(check ? missingReceipt(changedFiles(base)) : [])];
  for (const i of issues) console.error(`${i.code}: ${i.message}`);
  console.log(issues.length ? `studio-work: ${issues.length} issue(s)` : `studio-work: ok${check ? " (receipt gate vs " + base + ")" : ""}`);
  process.exit(issues.length ? 1 : 0);
}
