# ViewTube Agent Contracts — Current Source Map

This file is a navigation index for the active agent contracts and their historical donors. It does not define a competing authority.

## Current canonical authorities and contracts

| Concern | Canonical source | Role |
|---|---|---|
| Conversation continuity, prior-art reconciliation and improvement routing | `docs/governance/CONVERSATION_OS.md` | Normative Conversation & Improvement OS |
| Host-neutral Conversation OS runtime contract | `agent/contracts/conversation-os.md` | Shared agent behavior contract |
| Conversation envelope, opportunities, risks, task mutation proposals and writer leases | `agent/contracts/conversation-os.schema.json` | Machine schema |
| Long-conversation handoff and work reconciliation | `docs/governance/CONVERSATION_HANDOFFS.md` | Normative handoff specification |
| Handoff metadata | `docs/governance/conversation-handoff.schema.json` | Machine schema |
| Conversation work log | `docs/governance/conversation-work-log.schema.json` | Canonical worklog schema |
| Handoff execution sequence | `agent/contracts/conversation-handoff-workflow.md` | Host-neutral workflow |
| Task identity, lifecycle and evidence-gated mutation | `docs/governance/TASK_AUTHORITY.md` | Sole governed task-state mutation authority |
| Task Index display-state mapping | `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md` | UI projection ↔ Task Authority mapping |
| Status and evidence vocabulary | `agent/contracts/status-vocabulary.md` | Concise cross-authority vocabulary reference |
| Completion evidence and verification | `docs/governance/VERIFICATION.md` | Verification authority |
| Documentation creation, lineage and registry | `docs/governance/DOCUMENTATION.md` + `docs/registry.json` | Documentation authority |
| Capability-centered convergence | `docs/governance/CONVERGENCE.md` | Anti-splintering and plan/idea routing |
| Document editing workflow | `agent/contracts/document-system-workflow.md` | Documentation workflow |
| Universal work packet | `agent/contracts/convergence-work-packet.md` | Transport envelope, not a task ledger |

## Agent skill distribution

- **Claude canonical skill implementations:** `.claude/skills/viewtube-conversation-os/`, `.claude/skills/viewtube-conversation-handoff/`, and `.claude/skills/viewtube-conversation-work-reconciliation/`.
- **Codex host entrypoints:** the matching `.codex/skills/*/SKILL.md` files intentionally point to the Claude canonical skill and shared authority documents. They are concise entrypoints, not incomplete duplicate implementations.
- Shared handoff templates live under `.claude/skills/viewtube-conversation-handoff/templates/`.
- Distribution is currently manual. No active `scripts/herald-sync.mjs` distributor exists; do not instruct agents to run it or assume generated mirrors are synchronized.

## Historical Herald donors — preserve, do not treat as current authority

- `herald-in.md`
- `herald-out.md`
- `herald-workflow.md`

These files retain useful prior-art and migration history. Their migration notices supersede internal historical statements that identify Herald as canonical or require its response tiers/blocks. The current Conversation OS, Crown, Task Authority and Verification documents own those concerns. Do not delete or rewrite donor content as part of routine work; archive only through the lossless Documentation Governance process.

## Agent registries

The files under `agent/registry/` are inventory/provenance resources. Their historical Herald-era counts and descriptions are not a live capability inventory unless re-audited against the current tree. Update or replace them only through a scoped Documentation Governance reconciliation; do not treat stale inventory text as permission to recreate a superseded system.

## Editing rules

1. Edit the current canonical authority/contract listed above, not the historical Herald donor.
2. Keep Task Authority as the sole canonical task identity/lifecycle mutation owner; Task Index is its human-facing UI/projection and continuity cache.
3. Keep Conversation OS, Crown, Task Authority, Verification and Documentation Governance within their separate ownership boundaries.
4. Update related schemas, templates, registry entries and skill pointers in the same bounded change when their contracts materially change.
5. Preserve provenance and unknowns; do not infer implementation or runtime completion from a plan or document.
