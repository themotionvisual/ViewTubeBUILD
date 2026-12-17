# ViewTube Master System Rebuild Resource Index

**Purpose:** Single navigation index for master resources used to reconstruct and continue ViewTube.

**Operational front door:** [Master Operating Document](VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md)  
**AI agent prompt:** [SOVEREIGN_AI_AGENT_PROMPT.md](SOVEREIGN_AI_AGENT_PROMPT.md)  
**Update plan:** [VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md](VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md)  
**Requirements plan:** [VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md](VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md)  
**Registry-generated directory:** [Resource Directory](../generated/RESOURCE_DIRECTORY.md) — category-level authority and supporting-document pointers generated from `docs/registry.json`.

## Sovereign operating set (current)

| Resource | Path | Role | Status |
|---|---|---|---|
| Master operating document | `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md` | Front door, journal, grids | ACTIVE foundation |
| AI agent prompt | `docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md` | Copy-ready agent instructions | ACTIVE |
| Update implementation plan | `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md` | Phases A–F + design-wish checklist | ACTIVE |
| Requirements / architecture plan | `docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md` | Reference pointer to viewtube-dev source plan; Task Index VNext Section 9C is approval-gated design input | REFERENCE / CREATOR DECISION PENDING |
| Task Index operating guide | `docs/governance/TASK_INDEX_OPERATING_GUIDE.md` | Index process + skill summary | ACTIVE |
| Task Index ↔ Authority bind | `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md` | Display-state mapping and Task Authority receipt gate; no uncertified dual-write | ACTIVE interim |
| Task Authority | `docs/governance/TASK_AUTHORITY.md` | Sole governed lifecycle/identity mutation contract; repo-native writer/storage not yet certified | ACTIVE / IMPLEMENTATION GAP
| Task Index provenance | `docs/recovery/task-index/PROVENANCE.md` | Current branch HTML corpus: 1,577 ROADMAP tasks / 36 modules; donor lineage and status limits | ACTIVE
| Docs index | `docs/Index.md` | Navigation | ACTIVE |

## Registered domain authorities

The scalable domain directory is `docs/registry.json` (filter entries where `class` is `DOMAIN_AUTHORITY`). The Master document links only the domains relevant to the current mission; it does not duplicate the full registry.

| Domain | Canonical authority | Boundary |
|---|---|---|
| Studio Controls | `docs/domains/STUDIO_CONTROLS.md` | Control primitives, tokens, control CSS, catalog, and visual certification |
| Beta Branch Collection | `docs/domains/BETA_BRANCH_COLLECTION.md` | Beta-related branch provenance, feature preservation, and selective integration |

These are independent sibling domains under the Master System. They inherit shared governance directly. Do not create a pairwise integration framework unless a concrete dependency requires one.


## Other master systems

| System | Canonical resource | Status |
|---|---|---|
| Conversation OS | `docs/governance/CONVERSATION_OS.md` | Session discovery, worklogs and handoffs; optional agentSession schema added | ACTIVE
| Documentation Governance | `docs/governance/DOCUMENTATION.md` | ACTIVE |
| Crown | `docs/governance/CROWN.md` | ACTIVE (read-only task status) |
| Verification | `docs/governance/VERIFICATION.md` | ACTIVE |
| Vault / Asset Workbench | `docs/vault/…` | PLANNED if missing |
| Quick Wins 100 | recover before recreate | PLANNED |
| Account System | recover before recreate | PLANNED |

## Shared / donor

- `docs/governance/MASTER_SYSTEM_REBUILD_RESOURCE_PLAN.md` (historical donor)  
- `docs/governance/MASTER_SYSTEM_REBUILD_DEPENDENCY_MAP.md`  
- Current versioned Task Index HTML: `docs/recovery/task-index/ViewTube-Task-Index.html` (1,577 ROADMAP rows / 36 modules; 44 supplemental source overlays are not additive). The prior `artifacts/task-index/` workspace path is not the current repository path.
- Task Index VNext design donor: [Section 9C source plan](https://github.com/viewtube-dev/viewtube/blob/docs/sovereign-system-implementation-plan-2026-12-08/docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md#9c-task-index-vnext-implementation-contract); implementation and cutover await Crown decision `VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12`.

## Generated directory maintenance

Regenerate after registry changes with `npm run generate:resource-directory`. The document-system test checks that the committed projection is current; do not hand-edit `docs/generated/RESOURCE_DIRECTORY.md`.

## Program log

Hosted in Master journal until WS-07 binds storage. Identity fields remain `UNKNOWN` unless explicitly authorized by the user in the current conversation; never infer or duplicate account emails.

## Source classes and branch roles

1. Verified current repository default branch for the active mission (currently `fix/studio-controls-regression-recovery-2026-10-31`).
2. Verified production branch state (`main`) for production-only claims; do not assume it is the default branch.
3. Verified implementation and passing tests.
4. Explicit user/Creator decisions and accepted Crown decisions.
5. Current project documents and registered authorities.
6. Recovery artifacts and donor sources with provenance.
7. Historical branches/PRs and conversation plans.
8. External prior art.

Lower-ranked material must not silently override higher-ranked evidence. Branch role must be verified from repository metadata, not inferred from a branch name.

## Status rule

This index does not claim implementation merely because a filename is listed.
