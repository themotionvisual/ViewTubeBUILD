import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL("../../" + path, import.meta.url), "utf8");
const json = (path) => JSON.parse(read(path));

function parseRoadmap(html) {
  const marker = "const ROADMAP=";
  const startAt = html.indexOf(marker);
  assert.notEqual(startAt, -1, "Task Index ROADMAP source is present");
  let start = startAt + marker.length;
  while (/\s/.test(html[start])) start++;
  assert.equal(html[start], "[");
  let depth = 0, inString = false, escaped = false;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') inString = true;
    else if (c === "[") depth++;
    else if (c === "]" && --depth === 0) return JSON.parse(html.slice(start, i + 1));
  }
  throw new Error("Task Index ROADMAP JSON did not terminate");
}

test("Scenario A — new agent discovers authorities, mission, work order and existing task IDs", () => {
  const index = read("docs/Index.md");
  const prompt = read("docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md");
  const authority = read("docs/governance/TASK_AUTHORITY.md");
  const crown = read("docs/governance/CROWN.md");
  const verification = read("docs/governance/VERIFICATION.md");
  const mission = json(".viewtube/exchange/missions/VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12.json");
  const order = json(".viewtube/exchange/work-orders/VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12__emperor.json");
  const modules = parseRoadmap(read("docs/recovery/task-index/ViewTube-Task-Index.html"));
  const taskIds = new Set(modules.flatMap(module => module.tasks.map(task => task.id)));

  assert.match(index, /Sovereign AI Agent Prompt/);
  assert.match(prompt, /Task Authority owns canonical identity\/lifecycle mutation/);
  assert.match(authority, /only governed interface allowed to commit canonical Task Index identity and lifecycle state/);
  assert.match(crown, /work-order routing/);
  assert.match(verification, /Verification/);
  assert.ok(mission.taskIds.length > 0);
  assert.ok(mission.taskIds.every(id => taskIds.has(id)), "all mission task IDs exist in canonical Task Index");
  assert.equal(order.missionId, mission.missionId);
  assert.match(order.baseSha, /^[0-9a-f]{40}$/);
  assert.equal(order.headRef, order.baseRef);
});

test("Scenario B — interrupted agent resumes from the existing handoff and agentSession record", () => {
  const handoff = read("tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/handoff.md");
  const worklog = json("tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/worklog.json");
  const session = worklog.agentSession;

  assert.match(handoff, /VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12/);
  assert.match(handoff, /VT-EXEC-SOVEREIGN-MASTER-FINALIZATION-2026-12-01/);
  assert.ok(session.agentId && session.platform && session.repository && session.branch);
  assert.match(session.startingCommit, /^[0-9a-f]{40}$/);
  assert.ok(session.filesInspected.length > 0);
  assert.ok(session.filesModified.length > 0);
  assert.ok(session.nextAction.length > 0);
  assert.ok(Array.isArray(worklog.items) && worklog.items.length > 0);
});
