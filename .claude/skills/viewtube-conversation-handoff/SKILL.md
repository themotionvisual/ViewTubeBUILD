---
name: viewtube-conversation-handoff
description: Create or update a durable ViewTube handoff when a conversation becomes long, changes owner/phase, moves to a new chat, or contains unfinished work that must survive context loss. Captures completed, in-progress, planned, blocked, discovered and abandoned work without pretending conversation-local status is canonical.
---

# ViewTube Conversation Handoff

Authority:
- `docs/governance/CONVERSATION_HANDOFFS.md`
- `docs/governance/CONVERSATION_OS.md`

Storage:
- `tasks/conversation-intake/<conversation-id>/handoff.md`
- `tasks/conversation-intake/<conversation-id>/worklog.json`
- `tasks/conversation-intake/<conversation-id>/review.md`

## Living-log update shortcut

When a user provides a handoff/document link and says **“Update the unfinished work log.”**, resolve the linked package and update the existing handoff package in place, including its `handoff.md`, `worklog.json` and `review.md`. Preserve prior history, add individual instruction/work/evidence records, and link every new artifact. Do not create a second living log or duplicate package unless the user is explicitly starting a different conversation.

## Trigger

Use when:
- user asks for a handoff/new conversation;
- the thread is long enough that context loss/repetition is becoming likely;
- a phase/agent/branch owner is changing;
- substantial unfinished work exists at a stopping point;
- a multi-day effort needs a resumable package.

Do not wait until context is already lost.

## Procedure

1. ORIENT
   - inspect current target branch and SHA;
   - identify active branch/PR, Mission/Task IDs and owning authorities;
   - establish the user's current goal.

2. INVENTORY THE ENTIRE CONVERSATION
   Capture completed, in-progress, unfinished, planned, blocked, abandoned and discovered work; decisions; corrections; rejected directions; bugs; failures; ideas; artifacts; branches; PRs; commits; and verification.

3. BUILD THE COMPLETE USER INSTRUCTION REGISTER
   - record every distinct user instruction, request, correction, constraint, preference and prohibition;
   - assign a stable `REQ-###` identifier to each;
   - preserve corrections and supersession links;
   - link requirements to work items, branches, PRs, commits, target branch and evidence;
   - do not create one canonical task per user sentence.

4. RECONCILE BRANCH AND PR HISTORY
   - inspect branch history separately from PR history;
   - capture PR-opening head SHA when recoverable;
   - identify current branch head, post-PR commits and changed paths;
   - record merge commit, target-branch presence, recovery destination and verification;
   - classify unmerged, partial, post-PR, recovered, duplicate, conflicted, missing and unknown states;
   - mark unavailable lineage UNKNOWN rather than guessing.

5. DISTINGUISH CONVERSATION STATE FROM CANONICAL STATE
   Use terms like `COMPLETED_IN_CONVERSATION`, never infer Task Index DONE. Separate local implementation, commit, PR inclusion, merge, target presence, application integration and verification.

6. WRITE `handoff.md`
   Use the template in this skill. Include the readable checkbox instruction register, completed/unfinished work, branch/PR reconciliation, integration gaps, artifacts, blockers and exact next action.

7. WRITE `worklog.json`
   - record the current agent session using the optional `agentSession` schema object (identity, platform/model, integration label, repo/branch/base SHA, task refs, inspected/modified files, decisions, blockers, tests, verification, resulting commit/PR and next action); never store credentials or unnecessary personal identifiers;
   - one record per meaningful unit of work;
   - use the top-level `instructions`, `branchPrReconciliation` and `integrationGaps` collections where applicable;
   - preserve completed and unfinished work;
   - use the existing Task Authority maturity axes and vocabulary.

8. VERIFY
   Check exact paths, branch/PR IDs, post-PR changes, target-branch presence, schema compatibility, evidence references and feature integration claims. Component existence or isolated tests do not prove end-to-end integration.

9. SET NEXT ACTION
   Derive the next action from canonical tasks, Crown missions/work orders, dependencies, blockers and verification receipts. Route improvement proposals through existing Ideas Registry and improvement recommendations. Do not create parallel backlogs or mutate canonical task state.

10. MARK RECONCILIATION
   Normally `UNREVIEWED` until the reconciliation skill runs. Keep the package open while requirements, branch/PR history, integration gaps or work items remain unresolved.
   

## Sovereign handoff defaults

When a handoff includes work in the Sovereign Master System, Task Index, Task Authority, or governance stewardship, include the following compact continuation block in the handoff's **Read first / Agent continuity** section. Keep it verbatim so new agents inherit the current authority and safety boundaries. Do not include account identifiers or secrets.

Source: `docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md` — Copy block.

```text
Sovereign agent: use the Master front door, Task Authority, Task Index bind/guide,
Conversation OS/Handoffs, Crown and Verification. Treat the repository Task Index HTML
as the versioned projection/UI; lifecycle/status changes remain READ / RECONCILE /
PROPOSE until a receipt-backed Task Authority writer is certified. Record every
substantial session in the existing agentSession worklog schema. Never mutate
canonical status directly through the HTML.
Preserve vt-* identity, evidence, provenance and branch safety. No second task DB. Domains remain independent siblings; create cross-domain integration only when a demonstrated dependency requires it.
```

## Emergency mode

If context is critically constrained, capture:
goal + repo state + decisions + completed + unfinished + blockers + changed paths + next action + worklog path.

Expand later.

## Do not

- write a second Task Index;
- silently drop completed work;
- summarize away rejected decisions that prevent repetition;
- claim verification that was not performed;
- treat memory as evidence when repo/PR evidence exists;
- promote every idea directly to a task.

