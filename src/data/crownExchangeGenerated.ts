// Generated from .viewtube/exchange/**. Do not edit by hand.
export const CROWN_EXCHANGE_SOURCE = ".viewtube/exchange/**" as const
export const CROWN_EXCHANGE_READ_ONLY = true as const
export const CROWN_EXCHANGE_RECORDS = [
  {
    "path": ".viewtube/exchange/artifacts/VT-ARTIFACT-crown-control-room-executive-brief-2026-10-29.json",
    "record": {
      "schemaVersion": "viewtube.artifact-record.v1",
      "artifactId": "VT-ARTIFACT-crown-control-room-executive-brief-2026-10-29",
      "missionId": "VT-MISSION-CROWN-control-room-exchange-runtime",
      "taskIds": [],
      "title": "Crown Executive Brief — Mission Priorities and Verification",
      "type": "executive-brief",
      "status": "DRAFT",
      "source": "docs/architecture/VIEWTUBE_CROWN_EXECUTIVE_BRIEF.md",
      "canonicalTarget": "docs/architecture/VIEWTUBE_CROWN_EXECUTIVE_BRIEF.md",
      "producedBy": "Crown Control Room execution",
      "verified": false,
      "notes": [
        "Derived from Royal Exchange mission/work-order/receipt/conflict records and PR #1167 CI evidence.",
        "Prioritization does not mutate mission or Task Authority state.",
        "Must be refreshed when Exchange records or CI evidence change."
      ]
    }
  },
  {
    "path": ".viewtube/exchange/artifacts/VT-ARTIFACT-crown-control-room.json",
    "record": {
      "schemaVersion": "viewtube.artifact-record.v1",
      "artifactId": "VT-ARTIFACT-crown-control-room",
      "missionId": "VT-MISSION-EXAMPLE-dashboard-canonical",
      "taskIds": [],
      "title": "ViewTube Crown Control Room",
      "type": "prototype",
      "status": "PROTOTYPE",
      "source": "docs/demos/ViewTube_Crown_Control_Room.html",
      "canonicalTarget": null,
      "producedBy": "viewtube-crown",
      "verified": false,
      "notes": [
        "Standalone offline governance demo only.",
        "Does not prove runtime integration with Task Index, Brain, analytics or deployment."
      ]
    }
  },
  {
    "path": ".viewtube/exchange/artifacts/VT-ARTIFACT-current-main-backlog-reconciliation-plan.json",
    "record": {
      "schemaVersion": "viewtube.artifact-record.v1",
      "artifactId": "VT-ARTIFACT-current-main-backlog-reconciliation-plan",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "taskIds": [],
      "title": "Current-main backlog reconciliation plan",
      "type": "plan",
      "status": "CANONICAL",
      "source": "docs/programs/INTEGRATED_APPLICATION.md#current-main-backlog-reconciliation-plan",
      "canonicalTarget": "docs/programs/INTEGRATED_APPLICATION.md",
      "producedBy": "viewtube-document-system",
      "verified": false,
      "notes": [
        "Reconciled against main 76519e3d81f33df4a3084f49a369f5edbb1ee937.",
        "The program section is canonical for cross-system sequencing; exact work status remains Task Authority.",
        "Dated audits and conversation summaries remain donor/evidence sources until item-by-item reconciliation completes."
      ]
    }
  },
  {
    "path": ".viewtube/exchange/conflicts/VT-MISSION-EXAMPLE-dashboard-canonical__data-authority.json",
    "record": {
      "schemaVersion": "viewtube.conflict.v1",
      "conflictId": "VT-CONFLICT-EXAMPLE-dashboard-data-authority",
      "missionId": "VT-MISSION-EXAMPLE-dashboard-canonical",
      "level": "L2",
      "topic": "analytics data authority",
      "kingdomPosition": "The dashboard mission needs simple access to consistent analytics evidence.",
      "republicConstraint": "Current repository ownership assigns raw analytics to VT-SYNC and consumer parity to analytics-canon.",
      "resolution": "Reuse the existing canonical owners. Crown coordinates the mission and evidence trail but does not create another runtime data owner.",
      "resolvedBy": [
        "viewtube-king",
        "viewtube-emperor"
      ],
      "state": "resolved"
    }
  },
  {
    "path": ".viewtube/exchange/conflicts/VT-MISSION-OBSERVATORY-dashboard-evidence__main-drift.json",
    "record": {
      "schemaVersion": "viewtube.conflict.v1",
      "conflictId": "VT-CONFLICT-OBSERVATORY-main-drift",
      "missionId": "VT-MISSION-OBSERVATORY-dashboard-evidence",
      "level": "L2",
      "parties": [
        "viewtube-prince-observatory",
        "EMPEROR"
      ],
      "question": "Should dashboard execution proceed while the Crown branch is behind current main by four commits?",
      "desiredState": "Use current canonical dashboard owners and guardrails for all Observatory work.",
      "executableConstraint": "Main advanced to ece51db after PR #95, adding dashboard baseline guardrails, lazy widget extraction and a computed-style snapshot harness. The Crown branch still has merge-base 4a103111.",
      "recommendedResolution": "Do not execute dashboard runtime changes from the stale base. Refresh the branch from current main first, then re-resolve owners and tests before any Observatory implementation.",
      "state": "open"
    }
  },
  {
    "path": ".viewtube/exchange/decisions/VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12.json",
    "record": {
      "schemaVersion": "viewtube.decision.v1",
      "decisionId": "VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12",
      "missionId": "VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12",
      "question": "Approve the recovered Task Index VNext Section 9C design as the basis for a repo-native Task Authority structured writer/storage implementation and a later no-loss migration from the current HTML corpus?",
      "state": "needs-creator-decision",
      "options": [
        {
          "id": "approve-design-phase",
          "label": "Approve implementation design work only; require a separate approval before canonical cutover or destructive donor migration."
        },
        {
          "id": "approve-design-and-implementation",
          "label": "Approve schema/writer/importer implementation on the default branch, but retain a separate approval gate for canonical cutover."
        },
        {
          "id": "defer",
          "label": "Defer Task Index VNext implementation; continue READ / RECONCILE / PROPOSE and preserve the current HTML corpus."
        }
      ],
      "recommendation": "Approve design/specification and isolated, reversible implementation work first; require a separate explicit approval for canonical cutover and any destructive donor migration.",
      "requiredApprover": "Creator / repository owner",
      "evidence": [
        {
          "source": "docs/governance/TASK_AUTHORITY.md",
          "claim": "Task Authority owns canonical task identity and lifecycle; no certified repo-native writer/storage is present."
        },
        {
          "source": "docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md",
          "claim": "Section 9C preserves the proposed Task Index VNext storage, writer, history, import/export, backup/restore and verification contract."
        },
        {
          "source": "https://github.com/viewtube-dev/viewtube/blob/docs/sovereign-system-implementation-plan-2026-12-08/docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md",
          "claim": "The full source plan is the donor authority for the 9C design; prototype shard/alias counts are unverified."
        },
        {
          "source": "docs/recovery/task-index/ViewTube-Task-Index.html",
          "claim": "Current versioned HTML corpus contains 1,577 unique ROADMAP task IDs across 36 modules; it is not a certified Task Authority writer."
        }
      ],
      "taskIds": [
        "vt-2943",
        "vt-2944",
        "vt-2945",
        "vt-2957",
        "vt-2958",
        "vt-2959",
        "vt-2964",
        "vt-2974"
      ],
      "constraints": [
        "No task status or ID changes before Task Authority writer and accepted proposal receipt exist.",
        "No canonical cutover before no-loss parity, idempotent import/export, history atomicity, backup/restore, concurrency, UI and independent verification gates pass.",
        "Preserve the existing HTML and donor lineage; no deletion or destructive migration without separate explicit approval."
      ]
    }
  },
  {
    "path": ".viewtube/exchange/decisions/VT-MISSION-EXAMPLE-dashboard-canonical__owner-decision.json",
    "record": {
      "schemaVersion": "viewtube.decision.v1",
      "decisionId": "VT-DECISION-EXAMPLE-dashboard-owner",
      "missionId": "VT-MISSION-EXAMPLE-dashboard-canonical",
      "question": "Should the Crown introduce a new analytics store to simplify the dashboard mission?",
      "evidence": [
        "Current ViewTube ownership assigns raw analytics to VT-SYNC.",
        "Current consumer parity is owned by analytics-canon.",
        "The dashboard skill requires reuse of canonical widget and data paths before new abstractions."
      ],
      "recommendation": "Do not add a new analytics store. Route the mission through VT-SYNC and analytics-canon and keep Crown as coordination/provenance only.",
      "alternatives": [
        "Create a Crown-specific cache, rejected because it would duplicate data authority.",
        "Copy values into mission records, rejected because mission files are not runtime data stores."
      ],
      "state": "accepted"
    }
  },
  {
    "path": ".viewtube/exchange/handoffs/VT-MISSION-EXAMPLE-dashboard-canonical__king-to-emperor.json",
    "record": {
      "schemaVersion": "viewtube.handoff.v1",
      "handoffId": "VT-HANDOFF-EXAMPLE-dashboard-king-emperor",
      "missionId": "VT-MISSION-EXAMPLE-dashboard-canonical",
      "from": "viewtube-king",
      "to": "viewtube-emperor",
      "scope": "Translate the approved product intent into a bounded execution plan while preserving current analytics ownership.",
      "inputs": [
        ".viewtube/exchange/missions/VT-MISSION-EXAMPLE-dashboard-canonical.json",
        ".viewtube/exchange/decisions/VT-MISSION-EXAMPLE-dashboard-canonical__owner-decision.json"
      ],
      "requiredOutputs": [
        "Work order tied to the real checkout and base SHA",
        "Non-overlapping writer ownership",
        "Verification requirements and rollback"
      ],
      "state": "accepted"
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-BRAIN-evidence-tool-connection.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-BRAIN-evidence-tool-connection",
      "taskIds": [],
      "objective": "Connect one Brain recommendation flow to bounded creator context, explicit evidence and an inspectable tool proposal without claiming execution before user approval.",
      "why": "Prove the Crown contract across Brain capability routing, evidence, memory, tool adapters and user control.",
      "nonGoals": [
        "Do not create a parallel memory store.",
        "Do not infer unsupported creator facts.",
        "Do not execute external writes from a recommendation record."
      ],
      "domains": [
        "brain",
        "ai",
        "evidence",
        "tool-connection"
      ],
      "canonicalOwners": {
        "brainCapabilities": "src/services/brain/BrainCapabilityRegistry.ts",
        "userControls": "src/components/brain/BrainUserControlPanel.tsx",
        "analyticsEvidence": "VT-SYNC/analytics-canon",
        "toolExecution": "current bounded tool adapters"
      },
      "acceptance": [
        "Every surfaced recommendation can expose supporting evidence and material limitations.",
        "Unknown or unavailable data remains unknown rather than substituted.",
        "Tool proposals remain separate from actual execution and carry authorization requirements.",
        "Memory or learned preference updates remain revisable and source-linked."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false
      },
      "risk": "medium",
      "rollback": "Revert only mission-scoped Brain/tool wiring while preserving current capability, evidence and user-control owners.",
      "state": "draft"
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-CITADEL-auth-sync-recovery.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-CITADEL-auth-sync-recovery",
      "taskIds": [],
      "objective": "Recover sign-in, channel ownership, reconnect and analytics hydration as one explicit Citadel mission without introducing parallel auth state or bypass paths.",
      "why": "Prove the Crown contract across server-authoritative identity, YouTube capability, sync and cached analytics boundaries.",
      "nonGoals": [
        "Do not broaden OAuth scopes.",
        "Do not add client-only authorization.",
        "Do not replace valid canonical analytics during reconnect."
      ],
      "domains": [
        "auth",
        "account",
        "sync",
        "youtube-api"
      ],
      "canonicalOwners": {
        "identity": "server auth/account owners",
        "youtubeTransport": "canonical YouTube transports",
        "analytics": "VT-SYNC",
        "accountUI": "current account surfaces"
      },
      "acceptance": [
        "Fresh login, return session, logout, expired session and reconnect have distinct observable states.",
        "One selected channel and one sync writer exist per authorized account scope.",
        "Valid cached analytics hydrate before refresh and are not overwritten by empty bootstrap data.",
        "Denied, revoked and insufficient-scope states remain recoverable and explicit."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false
      },
      "risk": "high",
      "rollback": "Revert mission-scoped auth/sync edits and preserve the last verified server-session and VT-SYNC ownership paths.",
      "state": "draft"
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-COMPASS-task-artifact-consolidation.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-COMPASS-task-artifact-consolidation",
      "taskIds": [],
      "objective": "Consolidate one scattered ViewTube initiative into a source-linked mission dossier, artifact set and read-only Task Index relationship without changing canonical task status automatically.",
      "why": "Prove the Crown contract across mission, roadmap, philosophy, historical artifacts and task/document governance.",
      "nonGoals": [
        "Do not delete superseded artifacts automatically.",
        "Do not promote task status without verification receipts.",
        "Do not overwrite canonical implementation with a prototype."
      ],
      "domains": [
        "mission",
        "planning",
        "artifacts",
        "task-index",
        "documentation"
      ],
      "canonicalOwners": {
        "taskAuthority": "ViewTube Task Index",
        "artifactPortal": "MASTER_INDEX/docs authority",
        "missionSynthesis": "Grand Artifact Compiler",
        "productMeaning": "KING/Compass"
      },
      "acceptance": [
        "All included artifacts carry provenance and classification.",
        "Canonical, recovery, prototype, reference and superseded material remain distinguishable.",
        "Task relationships are readable without automatic status mutation.",
        "The resulting dossier identifies implementation gaps, verification gaps and next executable work."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false
      },
      "risk": "low",
      "rollback": "Remove only the generated Crown records/dossier; leave source artifacts and canonical Task Index unchanged.",
      "state": "draft"
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-CROWN-control-room-exchange-runtime.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-CROWN-control-room-exchange-runtime",
      "taskIds": [],
      "objective": "Make the Crown Control Room a read-only projection of Royal Exchange records, with no live reads from Task Index, GitHub, Brain, account, services or release APIs.",
      "why": "The Control Room must report creator intent and execution evidence without becoming a second authority or silently substituting live state from other owners.",
      "nonGoals": [
        "Do not mutate Task Index or mission/task lifecycle from the UI.",
        "Do not query external services, Brain context, GitHub, deployment metadata or release APIs at runtime.",
        "Do not infer production completion from a plan, work order, commit or partial receipt.",
        "Do not add write controls, deployment controls, OAuth scope changes, billing changes or publishing actions."
      ],
      "domains": [
        "crown",
        "governance",
        "runtime",
        "evidence",
        "read-only"
      ],
      "canonicalOwners": {
        "controlRoom": "src/views/CrownControlRoom.tsx",
        "exchangeProjection": "scripts/generate-crown-control-room.mjs",
        "exchangeAuthority": ".viewtube/exchange/**",
        "verification": "GitHub Actions release gates"
      },
      "acceptance": [
        "Every displayed mission, task reference, artifact, decision, work order, receipt, conflict and handoff is derived from JSON records under .viewtube/exchange/**.",
        "Today, Code, Services, Brain and Release panels do not query non-Exchange runtime sources.",
        "Missing evidence is presented as unknown or missing and never synthesized as success.",
        "A mission is not displayed as complete without a complete receipt.",
        "The generator rejects malformed JSON and an Exchange without mission records.",
        "The generator contract tests and production build pass."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false,
        "publishing": false
      },
      "risk": "medium",
      "rollback": "Revert the Crown Control Room feature branch; preserve all pre-existing Royal Exchange records and canonical authorities.",
      "state": "executing"
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-current-main-backlog-reconciliation.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "taskIds": [],
      "objective": "Losslessly reconcile conversation-derived plans, dated unfinished-work audits, Finish Program sources, domain plans/handoffs and current main into the canonical ViewTube documentation/task/mission system, eliminating work already completed or superseded before proposing surviving tasks.",
      "why": "The backlog spans multiple generations of plans and conversation memory. Current main has already absorbed substantial work, so blindly copying old lists would recreate completed systems and establish competing status ledgers.",
      "nonGoals": [
        "Do not mutate canonical Task Index state until the active Task Index VNext writer is positively resolved.",
        "Do not delete or archive donor sources before no-loss harvesting and inbound-reference checks.",
        "Do not reopen completed greenfield programs merely because dated audits still list them.",
        "Do not redesign product architecture while performing status reconciliation."
      ],
      "domains": [
        "documentation",
        "task-index",
        "projects",
        "publishing",
        "brain",
        "analytics",
        "toolbox-ui",
        "widgets",
        "vault",
        "asset-engine",
        "editor",
        "auth",
        "resource-library"
      ],
      "canonicalOwners": {
        "program": "docs/programs/INTEGRATED_APPLICATION.md",
        "documentation": "docs/governance/DOCUMENTATION.md",
        "taskState": "docs/governance/TASK_AUTHORITY.md",
        "product": "docs/architecture/PRODUCT_ARCHITECTURE.md",
        "verification": "docs/governance/VERIFICATION.md"
      },
      "acceptance": [
        "Every candidate source is inventoried and classified without creating a second work ledger.",
        "Completed/superseded work is removed from active implementation intake using current-main evidence.",
        "Every surviving item is routed to one canonical owner and either a Task Authority proposal, domain/program update, decision, evidence/receipt, reference/donor or idea catalog.",
        "Superseded sources are archived only after no-loss consolidation manifests prove unique material was harvested.",
        "Implementation-complete but verification-incomplete work remains explicitly distinguishable."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false
      },
      "risk": "low",
      "rollback": "Revert only this mission's documentation/Royal Exchange records; do not alter source donor artifacts or canonical Task Index state.",
      "state": "in_progress",
      "sourceRefs": [
        "tasks/conversation-intake/VT-CONV-SETTINGS-BACKLOG-GOVERNANCE-2026-09-27/handoff.md",
        "tasks/conversation-intake/VT-CONV-SETTINGS-BACKLOG-GOVERNANCE-2026-09-27/worklog.json",
        "tasks/conversation-intake/VT-CONV-SETTINGS-BACKLOG-GOVERNANCE-2026-09-27/review.md"
      ]
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-EXAMPLE-dashboard-canonical.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-EXAMPLE-dashboard-canonical",
      "taskIds": [],
      "objective": "Consolidate a dashboard widget onto canonical VT-SYNC/analytics-canon evidence without changing metric meaning or persisted widget identity.",
      "why": "Demonstrate a complete Crown handoff using current ViewTube dashboard and analytics ownership rules.",
      "nonGoals": [
        "Do not create a second analytics cache.",
        "Do not rename public widget IDs.",
        "Do not change OAuth scopes or billing rules."
      ],
      "domains": [
        "dashboard",
        "analytics",
        "ui"
      ],
      "canonicalOwners": {
        "rawAnalytics": "VT-SYNC",
        "analyticsConsumer": "analytics-canon",
        "dashboard": "src/views/dashboard"
      },
      "artifacts": [],
      "filesExpected": [
        "src/views/dashboard/WidgetRegistry.ts",
        "src/views/dashboard/WidgetRenderer.tsx"
      ],
      "acceptance": [
        "The widget reads the same canonical values and provenance as equivalent tables and Brain evidence.",
        "Persisted widget identity remains stable.",
        "Loading, empty, blocked, stale and error states remain representable.",
        "Relevant dashboard contract tests and production build pass."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false
      },
      "risk": "medium",
      "rollback": "Revert only the mission-scoped feature branch commit(s); preserve prior dashboard layout schema and canonical data adapters.",
      "state": "draft"
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-FORGE-video-package-editor.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-FORGE-video-package-editor",
      "taskIds": [],
      "objective": "Carry a creator project from bounded content package into the current editor/render pipeline while preserving project identity, asset provenance and preview/export parity.",
      "why": "Prove the Crown contract across projects, editor, assets, rendering and publishing boundaries.",
      "nonGoals": [
        "Do not replace the current video-package contract.",
        "Do not claim unsupported preview/render parity.",
        "Do not publish without explicit destination and payload approval."
      ],
      "domains": [
        "creator-tools",
        "video-editor",
        "assets",
        "render",
        "publishing"
      ],
      "canonicalOwners": {
        "videoPackage": "current canonical video-package contract",
        "editor": "current VT_E1/editor owners",
        "render": "current render pipeline",
        "publishing": "current publisher owners"
      },
      "acceptance": [
        "A project retains stable identity across package, editor and render stages.",
        "Previewed supported features match exported output within documented limits.",
        "Assets retain source/provenance references and missing assets fail explicitly.",
        "Publishing remains a separate authorized step with destination/payload preview."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false
      },
      "risk": "medium",
      "rollback": "Revert mission-scoped integration edits; preserve existing project, package and render owners and generated artifacts.",
      "state": "draft"
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-OBSERVATORY-dashboard-evidence.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-OBSERVATORY-dashboard-evidence",
      "taskIds": [],
      "objective": "Standardize one analytics dashboard workflow so widgets, tables, Brain evidence and exports resolve the same canonical VT-SYNC/analytics-canon values and provenance.",
      "why": "Use a real Observatory-shaped mission to prove the Crown contract across dashboard, analytics and UI boundaries.",
      "nonGoals": [
        "Do not create a new analytics store.",
        "Do not rename public widget IDs.",
        "Do not change metric definitions or scopes."
      ],
      "domains": [
        "dashboard",
        "analytics",
        "visualization",
        "ui"
      ],
      "canonicalOwners": {
        "rawAnalytics": "VT-SYNC",
        "analyticsConsumer": "analytics-canon",
        "dashboard": "src/views/dashboard",
        "brainEvidence": "src/services/brain"
      },
      "acceptance": [
        "Equivalent views resolve identical metric values, time windows, grain and provenance.",
        "Persisted widget identity and layout migration behavior remain stable.",
        "Loading, empty, partial, stale, blocked and error states remain explicit.",
        "Dashboard contract tests and production build pass."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false
      },
      "risk": "medium",
      "rollback": "Revert only mission-scoped branch commits; preserve current registry IDs, layout schema and canonical adapters.",
      "state": "draft"
    }
  },
  {
    "path": ".viewtube/exchange/missions/VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12.json",
    "record": {
      "schemaVersion": "viewtube.mission.v2",
      "missionId": "VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12",
      "taskIds": [
        "vt-2940",
        "vt-2942",
        "vt-2943",
        "vt-2944",
        "vt-2945",
        "vt-2946",
        "vt-2947",
        "vt-2948",
        "vt-2949",
        "vt-2950",
        "vt-2951",
        "vt-2952",
        "vt-2953",
        "vt-2954",
        "vt-2955",
        "vt-2956",
        "vt-2957",
        "vt-2958",
        "vt-2959",
        "vt-2961",
        "vt-2968",
        "vt-2969",
        "vt-2970",
        "vt-2971",
        "vt-2973",
        "vt-2974"
      ],
      "objective": "Finalize and operationalize the existing ViewTube Sovereign Master System by reconciling Task Index and Task Authority, agent continuity, documentation registry, stewardship automation, coordination and evidence-backed certification.",
      "why": "Use existing Task Authority, Task Index, Conversation OS, Crown, documentation registry and stewardship workflows; do not create parallel authorities.",
      "nonGoals": [
        "No second task ledger, governance hierarchy, registry or cross-domain integration framework.",
        "No canonical Task Index lifecycle/status mutation without Task Authority acceptance and receipt.",
        "No production main changes, deployment, unrelated PR merge or permission/secret change.",
        "No donor archive/delete before no-loss harvesting and inbound-reference verification.",
        "Do not implement the Task Index VNext canonical writer/storage or perform donor cutover before Creator approval of the recovered Section 9C design and migration contract."
      ],
      "domains": [
        "documentation",
        "task-index",
        "agent-continuity",
        "governance-automation",
        "multi-agent-coordination"
      ],
      "canonicalOwners": {
        "program": "docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md",
        "documentation": "docs/governance/DOCUMENTATION.md",
        "taskState": "docs/governance/TASK_AUTHORITY.md",
        "conversation": "docs/governance/CONVERSATION_OS.md",
        "coordination": "docs/governance/CROWN.md",
        "verification": "docs/governance/VERIFICATION.md"
      },
      "acceptance": [
        "Canonical Task Index corpus and provenance reconciled.",
        "Task Authority lifecycle mutation separated from Task Index display projection.",
        "Agent handoff captures identity, model/platform, repository, branch, starting/resulting commit, paths, decisions, blockers, tests and next action without secrets.",
        "Sovereign governance sources registered without competing authority claims.",
        "Stewardship checks are report-only and validate canonical Task Index/Crown exchange.",
        "Three agent continuity/conflict scenarios exercised with evidence or explicit limitations.",
        "Final readiness report records tests, blockers and production safety.",
        "Recover and review the existing Task Index VNext Section 9C design; obtain Creator approval before canonical writer/storage or destructive donor migration."
      ],
      "authorization": {
        "externalWrites": false,
        "deploy": false,
        "billingChange": false,
        "oauthScopeChange": false,
        "productionMainWrite": false,
        "taskLifecycleMutation": false
      },
      "risk": "low",
      "rollback": "Revert only this mission's docs, schema, workflow and Crown records; do not alter task IDs/statuses, donors, production main or unrelated work.",
      "state": "in_progress",
      "sourceRefs": [
        "tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/handoff.md",
        "tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/worklog.json",
        "docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md",
        "docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md",
        "https://github.com/viewtube-dev/viewtube/blob/docs/sovereign-system-implementation-plan-2026-12-08/docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md"
      ],
      "decisionRefs": [
        "VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12"
      ]
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-BRAIN-evidence-tool-connection__schema-check.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-BRAIN-evidence-tool-connection",
      "receiptId": "VT-RECEIPT-BRAIN-schema-check",
      "worker": "viewtube-verification-chancellor",
      "kind": "verification",
      "changedPaths": [],
      "checks": [
        {
          "name": "domain-contract",
          "state": "documented",
          "evidence": "Mission and work-order records represent Brain capability, evidence, memory, user control and tool-proposal boundaries without claiming execution."
        }
      ],
      "artifacts": [],
      "limitations": [
        "No Brain or tool implementation has been executed under this mission yet."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-CITADEL-auth-sync-recovery__schema-check.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-CITADEL-auth-sync-recovery",
      "receiptId": "VT-RECEIPT-CITADEL-schema-check",
      "worker": "viewtube-verification-chancellor",
      "kind": "verification",
      "changedPaths": [],
      "checks": [
        {
          "name": "domain-contract",
          "state": "documented",
          "evidence": "Mission and work-order records represent auth, account, YouTube capability, sync and cache-hydration boundaries without changing runtime authority."
        }
      ],
      "artifacts": [],
      "limitations": [
        "No auth or sync implementation has been executed under this mission yet."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-COMPASS-task-artifact-consolidation__schema-check.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-COMPASS-task-artifact-consolidation",
      "receiptId": "VT-RECEIPT-COMPASS-schema-check",
      "worker": "viewtube-verification-chancellor",
      "kind": "verification",
      "changedPaths": [],
      "checks": [
        {
          "name": "domain-contract",
          "state": "documented",
          "evidence": "Mission and work-order records represent planning, artifacts, Task Index references and dossier synthesis while preserving read-only Task Index authority."
        }
      ],
      "artifacts": [],
      "limitations": [
        "No canonical Task Index status or artifact mutation has been performed under this mission."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-current-main-backlog-reconciliation__recon-01.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "receiptId": "VT-RECEIPT-current-main-backlog-recon-01",
      "worker": "viewtube-document-system",
      "kind": "reconciliation",
      "changedPaths": [
        "docs/programs/INTEGRATED_APPLICATION.md",
        "docs/registry.json",
        ".viewtube/exchange/missions/VT-MISSION-current-main-backlog-reconciliation.json",
        ".viewtube/exchange/work-orders/VT-MISSION-current-main-backlog-reconciliation__archivist.json"
      ],
      "checks": [
        {
          "name": "current-main-baseline",
          "state": "proven",
          "evidence": "Audited main 76519e3d81f33df4a3084f49a369f5edbb1ee937."
        },
        {
          "name": "projects-greenfield-elimination",
          "state": "supported",
          "evidence": "Project Builder/Board/Calendar composition, shared ProjectCreationDialog, Project↔ContentBuild identity and shell-governance tests exist on current main."
        },
        {
          "name": "publishing-foundation-elimination",
          "state": "supported",
          "evidence": "ApprovedPublishSnapshot and PublishTransaction bind frozen snapshot identity/idempotency and persist YouTube identity during transaction steps."
        },
        {
          "name": "resource-settings-remotion-elimination",
          "state": "supported",
          "evidence": "Resource Library route/renderer, Workspace Experience preference controls, and validated 50 static + 50 motion Remotion asset library exist on current main."
        },
        {
          "name": "governance-routing",
          "state": "documented",
          "evidence": "Surviving work is routed through Integrated Application, Domain Authorities, Task Authority, Verification and Removed Archive rules rather than a new status ledger."
        }
      ],
      "artifacts": [
        "docs/programs/INTEGRATED_APPLICATION.md",
        ".viewtube/exchange/missions/VT-MISSION-current-main-backlog-reconciliation.json"
      ],
      "limitations": [
        "This receipt does not claim all historical backlog items are fully reconciled; it establishes the current-main elimination baseline and execution plan.",
        "Canonical Task Index state was not mutated because Task Authority requires the active VNext writer path to be positively resolved first.",
        "User-visible/runtime completion claims still require the verification profile appropriate to each task."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-current-main-backlog-reconciliation__recon-02.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "receiptId": "VT-RECEIPT-current-main-backlog-recon-02",
      "worker": "viewtube-conversation-work-reconciliation",
      "kind": "reconciliation",
      "changedPaths": [
        "tasks/conversation-intake/VT-CONV-SETTINGS-BACKLOG-GOVERNANCE-2026-09-27/handoff.md",
        "tasks/conversation-intake/VT-CONV-SETTINGS-BACKLOG-GOVERNANCE-2026-09-27/worklog.json",
        "tasks/conversation-intake/VT-CONV-SETTINGS-BACKLOG-GOVERNANCE-2026-09-27/review.md",
        "tasks/conversation-intake/INDEX.md",
        "tasks/documentation-backlog-integration/CURRENT-MAIN-RECONCILIATION.md",
        "tasks/documentation-backlog-integration/todo.md",
        "tasks/viewtube-one-goal-status.md",
        ".viewtube/exchange/missions/VT-MISSION-current-main-backlog-reconciliation.json",
        ".viewtube/exchange/work-orders/VT-MISSION-current-main-backlog-reconciliation__conversation-intake-02.json"
      ],
      "checks": [
        {
          "name": "current-main-refresh",
          "state": "proven",
          "evidence": "Reconciliation refreshed from 76519e3d to 3ed2bc91f324338fd110a160d65ddbed93806142; current One-Goal ledger shows VT-001 and VT-023 DONE, and PR #512 further narrows Project package-selection debt."
        },
        {
          "name": "conversation-intake-reconciliation",
          "state": "proven",
          "evidence": "Current conversation captured as handoff/worklog/review package with reviewStatus RECONCILED and 24 grouped work items covering all remembered backlog ranges."
        },
        {
          "name": "anti-duplication-routing",
          "state": "proven",
          "evidence": "Remembered work routes to existing plan families/VT identities/authorities; no 410-task parallel ledger was created."
        },
        {
          "name": "task-writer-safety",
          "state": "proven",
          "evidence": "Task Index VNext canonical writer/storage remains unresolved; no canonical lifecycle mutation or permanent ID allocation was attempted."
        },
        {
          "name": "stale-projection-cleanup",
          "state": "supported",
          "evidence": "Reconciliation audit updated for VT-001/VT-023 completion and malformed VT-003/VT-004 One-Goal evidence text cleaned."
        }
      ],
      "artifacts": [
        "tasks/conversation-intake/VT-CONV-SETTINGS-BACKLOG-GOVERNANCE-2026-09-27/review.md",
        "tasks/documentation-backlog-integration/CURRENT-MAIN-RECONCILIATION.md"
      ],
      "limitations": [
        "This receipt does not claim the full historical donor corpus is consolidated or archived.",
        "Leaf-level Task Authority dedupe remains proposal-only until Task Index VNext writer/storage lands.",
        "Implementation-complete UI/external workflows still require their task-specific runtime/visual/authenticated verification before DONE."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-current-main-backlog-reconciliation__recon-03.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "receiptId": "VT-RECEIPT-current-main-backlog-recon-03",
      "worker": "viewtube-document-consolidation",
      "kind": "consolidation",
      "changedPaths": [
        "ideas/lists/product/current-main-audit-expansion-opportunities.md",
        "ideas/registry.json",
        "ideas/MASTER_IDEAS.md",
        "tasks/documentation-backlog-integration/CONSOLIDATION-MANIFEST-BACKLOG-FINISH-PROGRAMS.json",
        "tasks/documentation-backlog-integration/BACKLOG-DONOR-INBOUND-REFERENCES.md",
        "tasks/documentation-backlog-integration/todo.md",
        "governance/convergence/plan-merges.json",
        "governance/convergence/plan-families.json",
        "agent/registry/references.md",
        "tasks/viewtube-finish-program/todo.md",
        ".viewtube/exchange/work-orders/VT-MISSION-current-main-backlog-reconciliation__donor-consolidation-03.json"
      ],
      "checks": [
        {
          "name": "idea-bank-preservation",
          "state": "proven",
          "evidence": "All 55 expansion ideas from the 100-item audit are preserved in IDEA-LIST-AUDIT-EXPANSION-001 and normalized in ideas/registry.json; 52 remain UNREVIEWED and the three already-shipped Resource Library entries are PROMOTED."
        },
        {
          "name": "ideas-convergence-schema",
          "state": "proven",
          "evidence": "105 total ideas validated against convergence idea enums/required fields with zero duplicate IDs, invalid target types or invalid statuses; all 55 imported titles appear in generated MASTER_IDEAS.md."
        },
        {
          "name": "no-loss-backlog-family-accounting",
          "state": "proven",
          "evidence": "CONSOL-BACKLOG-FINISH-PROGRAMS accounts for four donor sources across task, decision, reference, idea and conflict classes. Manifest schema check returned zero errors and allUniqueMaterialAccounted=true."
        },
        {
          "name": "inbound-reference-gate",
          "state": "proven",
          "evidence": "Inbound references to the September 11 unfinished master, September 25 100-item audit and dated Finish Program were discovered/classified. Archive remains blocked while live references require rewiring."
        },
        {
          "name": "plan-family-lineage",
          "state": "proven",
          "evidence": "PLAN-MERGE-0005 records multi-target donor harvest and all active plan families now identify the broad donor sources while reconciliation is in progress."
        },
        {
          "name": "stale-authority-rewire",
          "state": "proven",
          "evidence": "agent/registry/references.md no longer calls the external historical HTML Task Index sole authority and no longer presents dated Crown/Brain contracts as current; Finish Program todo now points to Integrated Application + Task Authority."
        }
      ],
      "artifacts": [
        "tasks/documentation-backlog-integration/CONSOLIDATION-MANIFEST-BACKLOG-FINISH-PROGRAMS.json",
        "tasks/documentation-backlog-integration/BACKLOG-DONOR-INBOUND-REFERENCES.md",
        "ideas/lists/product/current-main-audit-expansion-opportunities.md"
      ],
      "limitations": [
        "No donor source was moved or deleted in this wave because live inbound references remain.",
        "The current reconciliation audit still points to live donor paths and will be rewired only once final archive destinations exist.",
        "Task Index VNext remains unresolved; donor tasks are routed to plan families/current projections rather than canonical lifecycle mutations."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-current-main-backlog-reconciliation__recon-04.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "receiptId": "VT-RECEIPT-current-main-backlog-recon-04",
      "worker": "viewtube-document-consolidation",
      "kind": "archive-migration",
      "changedPaths": [
        "archive/removed/tasks/viewtube-finish-program-2026-09-24.md",
        "tasks/viewtube-finish-program-2026-09-24.md",
        "archive/removed/INDEX.md",
        "tasks/documentation-backlog-integration/CONSOLIDATION-MANIFEST-BACKLOG-FINISH-PROGRAMS.json",
        "governance/convergence/plan-merges.json",
        "governance/convergence/plan-families.json",
        "tasks/documentation-backlog-integration/todo.md"
      ],
      "checks": [
        {
          "name": "byte-preservation",
          "state": "proven",
          "evidence": "Original and archive Git blob are both af68dad94cc926c962d027d7b03a27ac13899e4b."
        },
        {
          "name": "active-source-removal",
          "state": "proven",
          "evidence": "Original active task path is absent after archive move."
        },
        {
          "name": "archive-presence",
          "state": "proven",
          "evidence": "Archive blob: af68dad94cc926c962d027d7b03a27ac13899e4b"
        },
        {
          "name": "lineage-update",
          "state": "proven",
          "evidence": "Consolidation manifest archivedPath, PLAN-MERGE-0005/plan-family memberships and Removed Archive index now resolve to the archived donor."
        }
      ],
      "artifacts": [
        "archive/removed/tasks/viewtube-finish-program-2026-09-24.md",
        "tasks/documentation-backlog-integration/CONSOLIDATION-MANIFEST-BACKLOG-FINISH-PROGRAMS.json"
      ],
      "limitations": [
        "Only one of the four principal donor sources is archive-safe in this wave.",
        "The three large documentation donors remain active until all inbound references are migrated.",
        "allSourcesArchived remains false for CONSOL-BACKLOG-FINISH-PROGRAMS."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-EXAMPLE-dashboard-canonical__verification.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-EXAMPLE-dashboard-canonical",
      "receiptId": "VT-RECEIPT-EXAMPLE-dashboard-canonical-verification",
      "worker": "viewtube-verification-chancellor",
      "kind": "verification",
      "changed": [],
      "checks": [
        {
          "name": "mission-contract-example",
          "state": "documented",
          "evidence": "Example-only receipt. No production implementation is claimed."
        }
      ],
      "observed": [
        "The mission and work order demonstrate separate desired-state and executable-state records."
      ],
      "artifacts": [
        ".viewtube/exchange/missions/VT-MISSION-EXAMPLE-dashboard-canonical.json",
        ".viewtube/exchange/work-orders/VT-MISSION-EXAMPLE-dashboard-canonical__emperor.json"
      ],
      "limitations": [
        "This is a protocol fixture, not evidence that a dashboard change was executed.",
        "No live preview or production receipt is attached."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-FORGE-video-package-editor__schema-check.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-FORGE-video-package-editor",
      "receiptId": "VT-RECEIPT-FORGE-schema-check",
      "worker": "viewtube-verification-chancellor",
      "kind": "verification",
      "changedPaths": [],
      "checks": [
        {
          "name": "domain-contract",
          "state": "documented",
          "evidence": "Mission and work-order records represent package, editor, render and publishing boundaries while keeping publishing separately authorized."
        }
      ],
      "artifacts": [],
      "limitations": [
        "No editor, render or publishing implementation has been executed under this mission yet."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-OBSERVATORY-dashboard-evidence__schema-check.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "missionId": "VT-MISSION-OBSERVATORY-dashboard-evidence",
      "receiptId": "VT-RECEIPT-OBSERVATORY-schema-check",
      "worker": "viewtube-verification-chancellor",
      "kind": "verification",
      "changedPaths": [],
      "checks": [
        {
          "name": "domain-contract",
          "state": "documented",
          "evidence": "Mission and work-order records represent dashboard, analytics, UI and provenance boundaries without adding runtime code."
        }
      ],
      "artifacts": [],
      "limitations": [
        "No dashboard implementation has been executed under this mission yet."
      ],
      "status": "partial"
    }
  },
  {
    "path": ".viewtube/exchange/receipts/VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12__partial-01.json",
    "record": {
      "schemaVersion": "viewtube.receipt.v1",
      "receiptId": "VT-RECEIPT-SOVEREIGN-MASTER-FINALIZATION-2026-12-01",
      "missionId": "VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12",
      "worker": "ChatGPT GPT-6 via connected GitHub integration",
      "createdAt": "2026-12-09",
      "status": "partial",
      "summary": "Verified and reconciled the canonical Task Index corpus, aligned lifecycle projection guidance, registered sovereign governance sources, added resumable agent-session schema support, and corrected the read-only steward workflow to audit the canonical Task Index path. Full runtime and agent-simulation certification remains open.",
      "checks": [
        {
          "name": "Default branch and write access",
          "result": "PASS",
          "evidence": [
            "Repository default branch verified as fix/studio-controls-regression-recovery-2026-10-31",
            "GitHub permission response includes push:true"
          ]
        },
        {
          "name": "Task Index corpus integrity",
          "result": "PASS",
          "evidence": [
            "Embedded ROADMAP parsed: 36 modules, 1,577 rows, 1,577 unique valid VT IDs, zero duplicates",
            "44 SOURCE_TASK_ADDITIONS rows overlap existing ROADMAP IDs and are not additive"
          ]
        },
        {
          "name": "Documentation registry",
          "result": "PASS",
          "evidence": [
            "Seven sovereign source entries added",
            "npm run audit:documents completed successfully: 80 documents, 13 capabilities, 0 issues"
          ]
        },
        {
          "name": "Governance tests",
          "result": "PASS",
          "evidence": [
            "Document-system tests: 5 passed",
            "Handoff contract tests: 7 passed",
            "AI systems governance tests: 12 passed",
            "Herald projection tests: 8 passed",
            "Convergence tests: 11 passed",
            "Convergence audit: zero issues"
          ]
        },
        {
          "name": "Crown exchange",
          "result": "PARTIAL",
          "evidence": [
            "Eight missions, 36 records, zero orphan records",
            "Task Index link report found canonical HTML and 1,584 distinct VT ID strings",
            "No taskRefs populated in pre-existing mission dossiers"
          ]
        },
        {
          "name": "Task Authority writer",
          "result": "NOT_VERIFIED",
          "evidence": [
            "Task Authority mutation protocol is documented; receipt-backed HTML projection writer not proven"
          ]
        },
        {
          "name": "Browser runtime and mobile",
          "result": "NOT_VERIFIED",
          "evidence": [
            "No interactive browser session or screenshot verification performed"
          ]
        },
        {
          "name": "Release gates",
          "result": "FAIL_BASELINE",
          "evidence": [
            "Run 48242435870 completed with FAILURE.",
            "Production build, local smoke, Brain quality, calendar contracts and handoff contract passed.",
            "Typecheck, Gemini governance, confirmed-catalog audit, Studio counter/dropdown regression contract and full suite failed.",
            "Full-suite, confirmed-catalog and Studio tooltip failures reproduce on starting baseline 00570; the Studio tooltip assertion is identical.",
            "No deployment occurred."
          ]
        }
      ],
      "limitations": [
        "Historical 1,598-task donor remains unrecovered; current canonical branch corpus is 1,577.",
        "Current browser localStorage state is not observable from repository source.",
        "Pre-existing mission dossiers currently have zero taskRefs.",
        "Full agent onboarding, interrupted-work and writer-conflict simulations remain pending.",
        "No canonical task lifecycle or ID mutations were performed.",
        "Release-gates run 48242435870 completed with failure; same full-suite, confirmed-catalog and Studio tooltip issues are present on baseline 00570.",
        "Creator decision VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12 is pending before Task Index VNext writer/storage implementation and donor cutover."
      ],
      "relatedTaskIds": [
        "vt-2940",
        "vt-2942",
        "vt-2943",
        "vt-2944",
        "vt-2945",
        "vt-2946",
        "vt-2947",
        "vt-2948",
        "vt-2949",
        "vt-2950",
        "vt-2951",
        "vt-2952",
        "vt-2953",
        "vt-2954",
        "vt-2955",
        "vt-2956",
        "vt-2957",
        "vt-2958",
        "vt-2959",
        "vt-2961",
        "vt-2968",
        "vt-2969",
        "vt-2970",
        "vt-2971",
        "vt-2973",
        "vt-2974"
      ],
      "evidenceRefs": [
        "018b6344626638f764ceff9b457841226d4bae8e",
        "5819d3d1dcbb8e0af5e69a1bab00a4368414e44d",
        "2c11a121a637d96dc47ce83d7a63d28c18d5386d",
        "https://github.com/ViewtubeConor/Viewtube/actions/runs/48240195246",
        "https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/.viewtube/exchange/decisions/VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12.json"
      ]
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-BRAIN-evidence-tool-connection__emperor.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-BRAIN-evidence-tool-connection",
      "executionId": "VT-EXEC-BRAIN-evidence-tool-connection-01",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "4a103111b67ea8a5f4614925cbb391c662b31084",
      "headRef": "codex/feat/crown-integration-system",
      "writers": [
        {
          "role": "brain-tool-specialist",
          "paths": [
            "src/services/brain/**",
            "src/components/brain/**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-prince-brain",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Trace capability selection and context assembly.",
        "Map source evidence into recommendations.",
        "Separate proposals from actions.",
        "Verify user controls and missing-data behavior.",
        "Record a receipt."
      ],
      "testsRequired": [
        "Brain capability tests",
        "Brain evidence tests",
        "production build"
      ],
      "releaseRequired": false,
      "status": "planned"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-CITADEL-auth-sync-recovery__emperor.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-CITADEL-auth-sync-recovery",
      "executionId": "VT-EXEC-CITADEL-auth-sync-recovery-01",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "4a103111b67ea8a5f4614925cbb391c662b31084",
      "headRef": "codex/feat/crown-integration-system",
      "writers": [
        {
          "role": "citadel-auth-sync-specialist",
          "paths": [
            "src/auth/**",
            "server/**",
            "api/auth/**",
            "src/features/vt-sync-local/**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-prince-citadel",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Trace server session, selected channel, OAuth capability and sync ownership.",
        "Separate login recovery from analytics hydration.",
        "Identify duplicate writers, fallback paths and stale client authority.",
        "Exercise fresh login, return session, expiry, reconnect and proxy/scope failure paths.",
        "Record auth/sync receipts without changing OAuth scope."
      ],
      "testsRequired": [
        "account/auth contract tests",
        "VT-SYNC focused tests",
        "production build"
      ],
      "releaseRequired": false,
      "status": "planned"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-COMPASS-task-artifact-consolidation__emperor.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-COMPASS-task-artifact-consolidation",
      "executionId": "VT-EXEC-COMPASS-task-artifact-consolidation-01",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "4a103111b67ea8a5f4614925cbb391c662b31084",
      "headRef": "codex/feat/crown-integration-system",
      "writers": [
        {
          "role": "viewtube-task-artifact-bridge",
          "paths": [
            ".viewtube/exchange/**",
            "docs/architecture/**",
            "scripts/report-crown-links.mjs"
          ]
        }
      ],
      "reviewers": [
        "viewtube-prince-compass",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Collect source-linked plans, artifacts and task references.",
        "Classify canonical, recovery, prototype, reference and superseded material.",
        "Generate a read-only mission dossier and link report.",
        "Do not mutate Task Index status or source artifacts.",
        "Record consolidation gaps and verification needs."
      ],
      "testsRequired": [
        "Crown exchange validation",
        "read-only link report"
      ],
      "releaseRequired": false,
      "status": "planned"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-CROWN-control-room-exchange-runtime__emperor.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-CROWN-control-room-exchange-runtime",
      "executionId": "EXEC-CROWN-control-room-exchange-runtime-01",
      "checkout": "GitHub branch feat/crown-exchange-readonly-runtime",
      "baseRef": "master/consolidated-feature-integration",
      "baseSha": "a338f0f8a31e10ccf85a4592cbd00b84f7a4192e",
      "headRef": "feat/crown-exchange-readonly-runtime",
      "headSha": "4350eff7e998b7dab9cf8f8f42ed03b25e5b7faf",
      "orderedSteps": [
        "Generate a deterministic runtime projection from JSON files under .viewtube/exchange/** only.",
        "Remove live API, Brain, account, service, GitHub and release readers from CrownControlRoom.",
        "Render all governance panels from Exchange records and preserve unknown/missing evidence.",
        "Run generator contract tests, repository typecheck and production build.",
        "Review the PR diff and keep the change unmerged until verification evidence is available."
      ],
      "writers": [
        {
          "role": "EMPEROR",
          "paths": [
            "scripts/generate-crown-control-room.mjs",
            "scripts/generate-crown-control-room.test.mjs",
            "src/data/crownExchangeGenerated.ts",
            "src/views/CrownControlRoom.tsx",
            "vite.config.ts",
            "package.json",
            ".viewtube/exchange/missions/VT-MISSION-CROWN-control-room-exchange-runtime.json",
            ".viewtube/exchange/work-orders/VT-MISSION-CROWN-control-room-exchange-runtime__emperor.json"
          ]
        }
      ],
      "testsRequired": [
        "node --test scripts/generate-crown-control-room.test.mjs",
        "npm test",
        "npm run typecheck",
        "npm run build",
        "Review that the Crown page imports only the generated Exchange projection and has no live service/API readers."
      ],
      "reviewers": [
        "viewtube-verification-chancellor"
      ],
      "deploymentRequired": false,
      "rollback": "Revert the Crown Control Room feature branch; preserve all pre-existing Royal Exchange records and canonical authorities."
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-current-main-backlog-reconciliation__archive-safe-donor-04.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "executionId": "VT-EXEC-current-main-backlog-reconciliation-04",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "d026e7a4c0b99314e205188139a0336a2b3df3ac",
      "headRef": "docs/backlog-archive-safe-donor-wave1-2026-09-27",
      "writers": [
        {
          "role": "viewtube-document-consolidation",
          "paths": [
            "archive/removed/**",
            "tasks/documentation-backlog-integration/**"
          ]
        },
        {
          "role": "viewtube-convergence-governance",
          "paths": [
            "governance/convergence/plan-merges.json",
            "governance/convergence/plan-families.json"
          ]
        }
      ],
      "reviewers": [
        "viewtube-archivist",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Select only donor sources with no unresolved active inbound references.",
        "Copy source bytes unchanged to a mirrored Removed Archive path.",
        "Verify archive blob identity before deleting active source.",
        "Update consolidation manifest, plan-merge/plan-family lineage and archive index.",
        "Delete active source only after references resolve to archive/current survivor.",
        "Run governance and broken-reference checks."
      ],
      "testsRequired": [
        "source/archive blob identity",
        "source path absent after move",
        "archive path present",
        "consolidation manifest schema",
        "source-governance and convergence checks"
      ],
      "releaseRequired": false,
      "status": "in_progress"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-current-main-backlog-reconciliation__archivist.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "executionId": "VT-EXEC-current-main-backlog-reconciliation-01",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "76519e3d81f33df4a3084f49a369f5edbb1ee937",
      "headRef": "docs/backlog-reconciliation-plan-v1",
      "writers": [
        {
          "role": "viewtube-document-system",
          "paths": [
            "docs/programs/INTEGRATED_APPLICATION.md",
            "docs/registry.json",
            "docs/**",
            "archive/removed/**"
          ]
        },
        {
          "role": "viewtube-task-authority",
          "paths": [
            "canonical Task Index writer once positively resolved"
          ]
        },
        {
          "role": "viewtube-crown",
          "paths": [
            ".viewtube/exchange/**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-archivist",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Inventory conversation backlog, unfinished-work master, 100-item audit, Finish Program sources, domain plans/handoffs, active missions/PRs and donor branches.",
        "Re-audit every candidate against current main and focused executable evidence.",
        "Eliminate completed, superseded and duplicate implementation claims from active intake while preserving provenance.",
        "Route surviving cross-system work to Integrated Application and bounded work to its Domain Authority/Specification.",
        "Resolve canonical Task Index VNext writer, then submit deduplicated Task Authority mutation proposals with acceptance/evidence.",
        "Create no-loss consolidation manifests and move superseded sources to Removed Archive only after donor harvest.",
        "Run documentation/link/schema verification and task-specific runtime/visual verification for implementation claims."
      ],
      "testsRequired": [
        "documentation registry/schema validation",
        "Crown exchange validation",
        "supersession/link audit",
        "current-main evidence spot checks"
      ],
      "releaseRequired": false,
      "status": "planned"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-current-main-backlog-reconciliation__conversation-intake-02.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "executionId": "VT-EXEC-current-main-backlog-reconciliation-02",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "3ed2bc91f324338fd110a160d65ddbed93806142",
      "headRef": "docs/current-conversation-backlog-reconciliation-2026-09-27",
      "writers": [
        {
          "role": "viewtube-conversation-work-reconciliation",
          "paths": [
            "tasks/conversation-intake/VT-CONV-SETTINGS-BACKLOG-GOVERNANCE-2026-09-27/**"
          ]
        },
        {
          "role": "viewtube-document-system",
          "paths": [
            "tasks/documentation-backlog-integration/**",
            "docs/programs/INTEGRATED_APPLICATION.md"
          ]
        },
        {
          "role": "viewtube-crown",
          "paths": [
            ".viewtube/exchange/**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-archivist",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Register and reconcile the current conversation package without creating a second task ledger.",
        "Refresh current-main reconciliation from the old 76519e3d baseline to 4c18a8de.",
        "Remove newly completed items such as VT-001 and VT-023 from active unfinished interpretation while preserving identity/history.",
        "Correct stale projection text where current evidence is already authoritative.",
        "Continue proposal-only task dedupe until Task Index VNext writer/storage is positively resolved.",
        "Harvest donor/audit sources by plan family before Removed Archive moves."
      ],
      "testsRequired": [
        "conversation work-log schema validation",
        "conversation intake link/index inspection",
        "exchange JSON parse/schema sanity",
        "current-main evidence spot checks"
      ],
      "releaseRequired": false,
      "status": "in_progress"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-current-main-backlog-reconciliation__donor-consolidation-03.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-current-main-backlog-reconciliation",
      "executionId": "VT-EXEC-current-main-backlog-reconciliation-03",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "ab303861b3eb1c0c2f5b977b918a35a32d4b58b3",
      "headRef": "docs/backlog-donor-consolidation-wave1-2026-09-27",
      "writers": [
        {
          "role": "viewtube-document-consolidation",
          "paths": [
            "tasks/documentation-backlog-integration/**",
            "archive/removed/**",
            "docs/registry.json"
          ]
        },
        {
          "role": "viewtube-ideas-curator",
          "paths": [
            "ideas/**"
          ]
        },
        {
          "role": "viewtube-convergence-governance",
          "paths": [
            "governance/convergence/**"
          ]
        },
        {
          "role": "viewtube-document-system",
          "paths": [
            "agent/registry/references.md",
            "tasks/viewtube-finish-program/**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-archivist",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Preserve the 100-item audit expansion idea banks in the governed Ideas system before donor retirement.",
        "Create no-loss accounting across the September 11 unfinished master, September 25 100-item audit and dated Finish Program sources.",
        "Discover/classify inbound references and rewire active authority links.",
        "Register plan-merge and plan-family donor lineage.",
        "Do not move donors until active/historical references are resolvable through archive paths/manifests.",
        "Validate ideas/convergence/consolidation records and leave a reconciliation receipt."
      ],
      "testsRequired": [
        "ideas registry convergence-schema check",
        "generated Master Ideas parity check",
        "consolidation manifest schema check",
        "convergence governance audit",
        "documentation/source governance"
      ],
      "releaseRequired": false,
      "status": "in_progress"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-EXAMPLE-dashboard-canonical__emperor.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-EXAMPLE-dashboard-canonical",
      "executionId": "VT-EXEC-EXAMPLE-dashboard-canonical-01",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "4a103111b67ea8a5f4614925cbb391c662b31084",
      "headRef": "codex/feat/crown-integration-system",
      "writers": [
        {
          "role": "viewtube-widget-dashboard",
          "paths": [
            "src/views/dashboard/**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-prince-observatory",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Inspect current widget registry, renderer, shell, primitives and canonical analytics consumer.",
        "Identify whether the requested behavior can be achieved by reuse or consolidation before adding code.",
        "Make the smallest bounded change on a feature branch.",
        "Run dashboard contract tests and production build.",
        "Record a VT_RECEIPT with changed paths, test evidence, limitations and rollback."
      ],
      "testsRequired": [
        "npx vitest run src/views/dashboard/__tests__ src/views/dashboard/useDashboardData.vtSync.test.ts",
        "npm run build"
      ],
      "releaseRequired": false,
      "status": "planned"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-FORGE-video-package-editor__emperor.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-FORGE-video-package-editor",
      "executionId": "VT-EXEC-FORGE-video-package-editor-01",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "4a103111b67ea8a5f4614925cbb391c662b31084",
      "headRef": "codex/feat/crown-integration-system",
      "writers": [
        {
          "role": "forge-editor-specialist",
          "paths": [
            "src/**/editor/**",
            "src/**/video-package/**",
            "src/server/**render**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-prince-forge",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Trace the current project and video-package identity contract.",
        "Map package fields into editor/timeline ownership without duplicate state.",
        "Verify supported preview/render parity and explicit unsupported cases.",
        "Keep publish as a separate authorized stage.",
        "Record output artifact and limitation receipts."
      ],
      "testsRequired": [
        "video-package contract tests",
        "editor/render parity checks",
        "production build"
      ],
      "releaseRequired": false,
      "status": "planned"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-OBSERVATORY-dashboard-evidence__emperor.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-OBSERVATORY-dashboard-evidence",
      "executionId": "VT-EXEC-OBSERVATORY-dashboard-evidence-01",
      "checkout": "themotionvisual/ViewTubeBUILD",
      "baseRef": "main",
      "baseSha": "4a103111b67ea8a5f4614925cbb391c662b31084",
      "headRef": "codex/feat/crown-integration-system",
      "writers": [
        {
          "role": "viewtube-widget-dashboard",
          "paths": [
            "src/views/dashboard/**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-prince-observatory",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Inspect current dashboard and analytics consumers.",
        "Compare metric, window, grain and provenance contracts.",
        "Prefer reuse or consolidation over a new adapter.",
        "Run the existing dashboard contract suite and production build.",
        "Record a verification receipt."
      ],
      "testsRequired": [
        "dashboard contract suite",
        "production build"
      ],
      "releaseRequired": false,
      "status": "planned"
    }
  },
  {
    "path": ".viewtube/exchange/work-orders/VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12__emperor.json",
    "record": {
      "schemaVersion": "viewtube.work-order.v1",
      "missionId": "VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12",
      "executionId": "VT-EXEC-SOVEREIGN-MASTER-FINALIZATION-2026-12-01",
      "checkout": "ViewtubeConor/Viewtube",
      "baseRef": "fix/studio-controls-regression-recovery-2026-10-31",
      "baseSha": "00570fcb5689ba9323de5d8ee8055fbb1753e170",
      "headRef": "fix/studio-controls-regression-recovery-2026-10-31",
      "writers": [
        {
          "role": "sovereign-documentation-steward",
          "paths": [
            "docs/governance/TASK_INDEX_OPERATING_GUIDE.md",
            "docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md",
            "docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md",
            "docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md",
            "docs/governance/conversation-work-log.schema.json",
            "docs/governance/CONVERSATION_HANDOFFS.md",
            "docs/registry.json",
            "tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/**"
          ]
        },
        {
          "role": "sovereign-stewardship-automation",
          "paths": [
            ".github/workflows/governance-steward.yml"
          ]
        },
        {
          "role": "crown-coordination",
          "paths": [
            ".viewtube/exchange/**"
          ]
        }
      ],
      "reviewers": [
        "viewtube-archivist",
        "viewtube-verification-chancellor"
      ],
      "orderedSteps": [
        "Resolve Crown decision VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12; do not implement canonical Task Index VNext writer/storage or cut over legacy HTML until Creator approval is recorded.",
        "Reconcile Task Index artifact, task ID corpus, status baseline and provenance against Task Authority.",
        "Clarify Task Index projection versus Task Authority lifecycle mutation; preserve all IDs and history.",
        "Standardize agent session metadata and handoff/resumption fields.",
        "Register sovereign governance/program sources without duplicate authority claims.",
        "Run report-only document, Task Index, Crown, convergence and agent-governance checks.",
        "Exercise onboarding, interrupted-work resumption and overlapping-writer conflict scenarios.",
        "Publish evidence-backed readiness report and update Master journal and plan."
      ],
      "testsRequired": [
        "npm run test:conversation-handoff-contract",
        "npm run test:document-system",
        "npm run audit:documents",
        "node scripts/validate-crown-exchange.mjs",
        "node scripts/report-crown-links.mjs --task-index=docs/recovery/task-index/ViewTube-Task-Index.html",
        "npm run test:ai-systems-governance",
        "npm run test:ai-systems-herald",
        "npm run audit:ai-systems",
        "npm run test:convergence-governance",
        "npm run audit:convergence"
      ],
      "releaseRequired": false,
      "status": "in_progress"
    }
  }
] as const
