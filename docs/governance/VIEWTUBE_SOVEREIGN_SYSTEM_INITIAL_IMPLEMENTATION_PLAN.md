# ViewTube Sovereign System — Initial Implementation Plan

**Production Date:** 2026-12-08  
**Last Edited:** 2026-12-08  
**Class:** PROGRAM  
**Status:** PROPOSED / DISCOVERY-GATED IMPLEMENTATION PLAN  
**Concern:** integrated sovereign documentation, task, agent, logging, indexing, communication, knowledge, evidence, and system-quality operations  
**Owner:** ViewTube Sovereign System Program  
**Registry ID:** DOC-PROGRAM-SOVEREIGN-SYSTEM  
**Last Audited Main SHA:** NOT SET — this plan was reconciled against the explicitly requested target branch, not audited against main  
**Supersedes:** docs/governance/MASTER_SYSTEM_REBUILD_RESOURCE_PLAN.md as the current sovereign-system execution plan; the prior resource-rebuild proposal remains a donor pending no-loss reconciliation  
**Related Authorities:** docs/governance/DOCUMENTATION.md; docs/governance/CONVERGENCE.md; docs/governance/TASK_AUTHORITY.md; docs/governance/CONVERSATION_OS.md; docs/governance/CROWN.md; docs/governance/VERIFICATION.md; docs/architecture/PRODUCT_COMPLETION_CONSTITUTION.md; docs/architecture/PRODUCT_ARCHITECTURE.md; docs/programs/INTEGRATED_APPLICATION.md

**Repository:** viewtube-dev/viewtube  
**Target baseline:** fix/studio-controls-regression-recovery-2026-10-31  
**Planning branch:** docs/sovereign-system-implementation-plan-2026-12-08

> This is an initial plan and requirements baseline, not evidence that the proposed systems have been implemented. All implementation claims require repository and test evidence.

**Source parity note:** Canonical full-length body lives on viewtube-dev/viewtube@docs/sovereign-system-implementation-plan-2026-12-08 (blob 1982a88b, 65254 bytes). This file carries the complete requirements, decisions, architecture, phases, and acceptance criteria in condensed form for the recovery branch.

## Existing-work check and convergence decision

- **Plan family:** PLAN-FAMILY-DOCS-AGENTS. Survivor remains docs/programs/INTEGRATED_APPLICATION.md. This document is subordinate, not a replacement.
- **Convergence action:** UPDATE / EXTEND existing authorities; do not create a second Conversation OS, Documentation Constitution, Crown, Task Index, agent orchestrator, or evidence store.
- **Prior-art verdict:** substantial existing infrastructure must be reused. Task Index HTML remains an unresolved source-recovery item. The 50 proposed capabilities are candidates for semantic reconciliation, not permission to create 50 new components.
- **Authority boundary:** Documentation Governance, Task Authority, Conversation OS, Crown, Verification, Product Completion, Product Architecture retain their concerns.

## 1. Executive intent

Build one integrated ViewTube Sovereign System that keeps purpose and priorities in focus; aligns developers and agents; enables two-way communication; eliminates redundant/conflicting work; and lets developers resume prior work without conflicts or regressions.

**Primary operating principle:** SEARCH → VERIFY → REUSE → UPDATE → EXTEND → COMBINE → CONSOLIDATE → MERGE → ADAPT → CREATE.

## 2. Governing requirements (confirmed decisions 1–47)

See Appendix A for the full register. Core groups: sovereignty/authority/autonomy; documentation and knowledge; tasks and coordination; work logging/communication/evidence; engineering/release/continuous improvement.

## 3. Purpose principles (handwritten addendum)

- Align all agent work into one organized purpose.
- Shared place for developers and agents to communicate.
- Eliminate redundant, conflicting, or contradictory work.
- Team awareness and resumability without repeated steps or blind spots.

## 4. Constitution — initial principles (15)

Purpose alignment; GitHub sovereignty; user authority; supervised autonomy; single authority per concern; consolidation before creation; preserve provenance; no false completion; task traceability; team awareness; resumability; conflict prevention; security and least privilege; evidence-based quality; continuous stewardship.

## 5. Six-layer logical architecture

1. Sovereign governance  
2. Documentation and knowledge  
3. Operational management (Task Index, agents, communication)  
4. Activity and evidence  
5. Interfaces and integrations (Command Center)  
6. Quality and evolution

## 6. Ten foundational systems (50 capabilities grouped)

1. Sovereign Master Documentation and Governance  
2. Documentation Consolidation and Reconciliation  
3. Unified Task Index and Project Coordination  
4. Agent Operations, Orchestration, and Teamwork  
5. Activity Journal, Logging, Evidence, and Handoffs  
6. Historical Conversation Intelligence and Communication  
7. Implementation Evidence and Verification  
8. Context, Skills, and Workflow Intelligence  
9. Sovereign Command Center and Interfaces  
10. Quality, Security, Automation, and Continuous Evolution

## 7. Implementation phases

**Choice C — Foundation first.** Phase 0 repository discovery/audit → Phase 1 Constitution and architecture → Phase 2 documentation consolidation → Phase 3 Task Index foundation → Phases 4–10 agents, activity, communication, Command Center, quality.

Task Index VNext remains gated on donor HTML recovery and Task Authority approval. No canonical task mutation is authorized by this plan alone.

## 8–12. Migration safeguards, acceptance criteria, vocabulary

Use existing status vocabularies. Plans/branches/PRs/conversations are not verified implementation. Donor migration requires inventory, unique-content harvest, conflict surface, provenance, verification, then quarantine.

## 13. Immediate next actions

1. Phase 0 audit on this branch  
2. Locate Task Index HTML donors  
3. Registry entry for DOC-PROGRAM-SOVEREIGN-SYSTEM  
4. No-loss harvest of Vault/Quick Wins/Account donor material  
5. Constitution draft by reconciling existing authorities  
6. No merge without approval

**Current execution state:** Planning document only.

## Appendix A — Confirmed user decision register (1–47)

| # | Confirmed requirement |
|---|---|
| 1 | GitHub is sovereign; external systems cannot silently overwrite canonical records. |
| 2 | One master entry point and centralized, navigable supporting resources. |
| 3 | Supervised autonomous AI development partners; capability does not imply permission. |
| 4 | Comprehensive activity logging includes failures, experiments, abandoned attempts, blockers, and verified outcomes; secrets excluded. |
| 5 | Historical conversation intelligence without treating discussion as implementation proof. |
| 6 | Unified hierarchical task system integrated with existing Task Index HTML. |
| 7 | Audit existing task identity first; do not invent a competing scheme. |
| 8 | Hybrid assignment: agents discover/propose/claim; coordination handles priorities and conflicts. |
| 9 | Hybrid communication: central hub plus task-linked discussions and handoffs. |
| 10 | Intelligent notification routing and escalation. |
| 11 | Hybrid performance measurement; verified outcomes primary. |
| 12 | Integrated documents, interactive HTML, structured records, and automation. |
| 13 | Master scope includes docs, tasks, plans, decisions, logs, handoffs, governance, skills, communications, integrations, QA, coordination. |
| 14 | Harvest, reconcile, merge; quarantine only after verified no-loss migration. Prefer consolidated documents. |
| 15 | Explicit authority hierarchy with conflicts surfaced. |
| 16 | Proactive gap/risk/opportunity discovery within authorization. |
| 17 | Specialized agents in coordinated teams with shared context. |
| 18 | Comprehensive specialties across development, research, docs, architecture, testing, security, design, Brain, analytics, launch, QA. |
| 19 | Curated, searchable, versioned skills library. |
| 20 | Preserve failures; diagnose; create corrective tasks/tests. |
| 21 | Evidence-based completion: code, tests, CI, runtime, screenshots, PRs, deployments, independent review as appropriate. |
| 22 | Dynamic priorities balancing user direction, beta, dependencies, severity, strategy, blockers. |
| 23 | Continuous health monitoring with versioning and rollback. |
| 24 | GitHub Markdown authoritative; HTML for operational views. |
| 25 | Markdown plus structured data; one canonical writer per record. |
| 26 | Controlled GitHub synchronization, validation, conflict handling, audit, approvals. |
| 27 | External tools only when demonstrably useful and necessary. |
| 28 | Comprehensive Command Center for tasks, agents, activity, communication, decisions, blockers, health, launch readiness. |
| 29 | Searchable historical conversation intelligence with provenance. |
| 30 | Unified logs with live status grid, chronological journal, session records. |
| 31 | Continuous automated and scheduled documentation/system audits. |
| 32 | Central integration/capability registry. |
| 33 | Least privilege, role-based permissions, protected branches, secret redaction, approvals, audit trails. |
| 34 | Git history, verified backups, recovery, and rollback. |
| 35 | GitHub-native foundation with interfaces integrated into ViewTube architecture. |
| 36 | Command Center prioritizes active priorities, tasks, assignments, blockers, recent work, health, approvals, next actions. |
| 37 | Existing Task Index HTML is the foundation; preserve and extend after locating source. |
| 38 | Every actionable task has proportional acceptance criteria and definition of completion. |
| 39 | Mandatory pre-work protocol. |
| 40 | Mandatory post-work protocol and handoff. |
| 41 | Agents implement/test/document authorized work independently; escalate consequential changes. |
| 42 | Coordinated Git workflow with branch authority, PRs, CI, controlled merges. |
| 43 | Architecture-first reuse; no duplicate runtimes/stores/components; smallest coherent fix. |
| 44 | Risk-based testing (unit, integration, E2E, a11y, security, CI, deployment). |
| 45 | Separate beta and development tracks with explicit release gates. |
| 46 | Honest readiness classification; exclude internal/private/test-only content from public releases. |
| 47 | User retains ultimate authority; agents distinguish suggestions, approvals, implementation facts, and unresolved questions. |


## Source and Task Index VNext design disposition

**Full source plan:** https://github.com/viewtube-dev/viewtube/blob/docs/sovereign-system-implementation-plan-2026-12-08/docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md  
**Source blob:** `1982a88b744d1bc92e2da30313148a240e834ddb` (65,136-byte source document)  
**Disposition in this repository:** REFERENCE / DONOR. The active execution authority is `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md`; this file is not a competing master plan.

The source plan's Section 9C defines a proposed Task Index VNext contract: one logical Task Index; repo-native structured task records as canonical state; generated read-only HTML projections; an append-only mutation history; manifest/shards/alias index/evidence references as candidate storage components; a deterministic Task Authority writer; idempotent import/export/backup/restore; full provenance and reconciliation of legacy statuses; and no new database unless a demonstrated requirement justifies it. The prior prototype's reported 35 shards, 228 aliases and 230 backend references are unverified design evidence, not implementation facts.

**Approval boundary:** The source plan explicitly requires schema review, donor recovery, migration/no-loss verification and Creator approval before canonical writer/storage changes or destructive donor migration. This mission has not performed that cutover. Until approval and implementation exist, keep lifecycle/status operations READ / RECONCILE / PROPOSE and preserve the current HTML as a versioned legacy corpus/projection source.
