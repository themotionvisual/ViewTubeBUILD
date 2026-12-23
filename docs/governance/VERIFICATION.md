# ViewTube Verification

**Production Date:** 2026-09-26  
**Last Edited:** 2026-12-08  
**Class:** CONSTITUTION  
**Status:** ACTIVE  
**Concern:** implementation completion, runtime inspection, visual QA, and verification receipts  
**Owner:** Verification  
**Registry ID:** DOC-GOV-VERIFICATION  
**Last Audited Main SHA:** ee02fdbd1af2be30e81de7955dad188999a03ac4  
**Supersedes:** duplicated completion rules scattered through plans and skills after migration  
**Related Authorities:** docs/governance/DOCUMENTATION.md; docs/architecture/PRODUCT_COMPLETION_CONSTITUTION.md

## Constitutional completion rule

Code written is not work finished. Work is finished only after the intended behavior has been demonstrated, inspected, corrected where necessary, reverified, and recorded with evidence appropriate to the change.

Required loop:

IMPLEMENT → VERIFY → INSPECT → CORRECT → REVERIFY → RECEIPT

## Verification profiles

Each task/work order declares applicable gates. Gates may be REQUIRED, OPTIONAL, or NOT_APPLICABLE:
- focused tests;
- integration/contract tests;
- typecheck/static analysis;
- production build;
- git diff/source inspection;
- runtime/browser exercise;
- desktop screenshot and visual analysis;
- mobile portrait screenshot and visual analysis;
- mobile landscape screenshot and visual analysis;
- narrow/resized state;
- interaction/state transition checks;
- loading/empty/error/disconnected/permission states;
- persistence/reload/import/export;
- authenticated external integration;
- API read/write behavior;
- performance/profiling;
- accessibility/keyboard/touch;
- deployment/preview verification;
- rollback/recovery/idempotency;
- adjacent regression checks.

## Screenshot rule

For visible UI work, taking a screenshot is not enough. The agent must analyze it against acceptance criteria and ViewTube design contracts. It must inspect clipping, overflow, alignment, borders, spacing, hierarchy, typography, state visibility, control behavior, mobile composition and unintended regressions. If defects are found, fix and recapture.

## Runtime rule

A passing build cannot prove runtime behavior. An authenticated flow cannot be marked complete without authenticated evidence when that evidence is reasonably obtainable. A render-job JSON does not prove a playable render. A merged PR proves code reached the branch, not that production behavior passed.

## Evidence semantics

Evidence proves only the claim it actually observes. Use types such as CURRENT_MAIN_CODE, TEST, BUILD, RUNTIME, AUTHENTICATED_RUNTIME, SCREENSHOT_ANALYSIS, PR, DEPLOYMENT, USER_DECISION, or ARTIFACT. Mark assessments PROVEN, SUPPORTED, CLAIMED, UNKNOWN, or CONTRADICTED.

## Verification receipt

A meaningful implementation receipt records:
- task/mission IDs;
- commit/SHA and environment;
- files changed;
- tests/build/static checks;
- runtime actions exercised;
- screenshot/device/viewport evidence;
- integration and persistence checks;
- failures discovered and corrections made;
- remaining gates;
- disposition: IN_PROGRESS, VERIFYING, BLOCKED, or READY_FOR_DONE.

Task Authority, not the implementation agent, owns canonical DONE mutation.


## Report-only Governance Stewardship

**Automation:** `.github/workflows/governance-steward.yml`  
**Triggers:** Weekly Friday at 14:00 UTC, manual dispatch, and pushes to governance source paths on the authorized recovery branch.  
**Permissions:** `contents: read`. No repository write token, issue creation, PR creation, task-status mutation, branch changes, deployment, or permission changes.

The workflow reuses existing checks:
- Conversation handoff contract test.
- Document registry contract test and read-only audit.
- AI-systems governance test, Herald projection test and read-only audit.
- Convergence governance test and read-only audit.
- Prompt-registry governance test.
- Crown Exchange orphan-link report.
- Optional Crown/Task Index cross-link report only if the canonical Task Index HTML artifact is present in the tracked tree.

Every check runs even if another check fails. Logs are retained as a workflow artifact and summarized in the Actions run. Findings must be routed through Task Authority, Documentation Governance, Crown and the existing Ideas/Improvement registries; the workflow never auto-fixes or changes canonical status.

### Current coverage boundaries

| Stewardship concern | Existing coverage | Current limitation |
|---|---|---|
| Document registry paths and authority uniqueness | `scripts/audit/document-system.mjs` | Checks registered paths and authority-bearing classes; it does not discover every unregistered Markdown file automatically |
| AI-systems records, source refs, owner conflicts and legacy claims | `scripts/audit/ai-systems-governance.mjs` plus Herald projection | Reads the legacy Herald projection; no current Conversation OS lease runtime is integrated |
| Plan families, workflow links, idea merges and source-item relationships | `scripts/governance/audit-convergence.mjs` | Does not fully enforce stale-plan age, task acceptance criteria or evidence freshness |
| Conversation handoff package shape | `scripts/audit/conversation-handoff-contract.test.mjs` | Does not detect every mission that may need a handoff record |
| Prompt registry contract | `scripts/audit/prompt-registry-governance.test.mjs` | Registry reachability/population is explicitly incomplete |
| Crown Exchange orphan references | `scripts/report-crown-links.mjs` | Reports orphaned records; does not independently prove missing handoffs |
| Task Index rows and cross-links | Crown report can accept a Task Index path | Reconstructed 1,577-ID / 36-module recovery baseline is tracked at docs/recovery/task-index/ViewTube-Task-Index.html; donor ID reconciliation is recorded in PROVENANCE.md. Live browser state and canonical writer remain uncertified |
| Generic Markdown broken links and archive integrity | No dedicated validator found | Remains an explicit stewardship gap |
| Current Conversation OS writer leases | Schema and Crown policy | No runtime lease manager/enforcer is connected to the governance audit |

The workflow is a safe first layer, not a claim that all stewardship categories are automated.
