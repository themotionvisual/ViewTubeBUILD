# Brain Frontend Capability Source Map (Phase 0)

**Production Date:** 2026-12-23  
**Last Edited:** 2026-12-23  
**Class:** AUDIT  
**Status:** ACTIVE  
**Concern:** brain-frontend-capability-ui-evidence-prompt-controls-source-map  
**Owner:** BrainRuntime + Brain UI  
**Registry ID:** DOC-AUDIT-BRAIN-FRONTEND-CAPABILITY-SOURCE-MAP  
**Last Audited Main SHA:** a85a8711b83aa24ee41de922f934de562200de4b  
**Supersedes:** (none)  
**Related Authorities:** docs/domains/BRAIN.md; docs/brain/AI_BRAIN_MASTER_RESOURCE.md; docs/brain/AI_BRAIN_TOOLBOX_CHAT_REDESIGN_AND_IMPLEMENTATION_PLAN_2026-10-19.md; docs/brain/AI_BRAIN_HIDDEN_CAPABILITIES_1_TO_4_BUILD_PLAN.md; docs/audits/VIEWTUBE_UI_COVERAGE_AND_LEGACY_SURFACE_AUDIT_2026-10-30.md; docs/governance/DOCUMENTATION.md; docs/governance/VERIFICATION.md

## Purpose

Point-in-time **Phase 0 discovery** for the AI Brain frontend rebuild: map every registered Brain capability to selection path, UI entry, orchestrator behavior, evidence/prompt/controls owners, and A/B/C/D classification. This document is an **AUDIT**, not a Domain Authority. Implementation claims require code/tests/runtime under VERIFICATION.md.

## Method and limits

- **Pinned SHA (source read):** `a85a8711b83aa24ee41de922f934de562200de4b` (`feat(vault): library-integrated import tray UI`, 2026-12-23).
- **Repo:** `ViewtubeConor/Viewtube`.
- **Method:** static source inspection + existing audits. Vitest, typecheck, production build, and browser screenshots were **not** run in the discovery session.
- **Rule:** do not create parallel Brain runtime, capability registry, prompt registry, evidence store, analytics engine, user-controls store, or Studio control system.

## Non-negotiable contracts (from living Brain plans)

- Extend existing owners only.
- Available ≠ used; missing ≠ zero; requested ≠ completed.
- Evidence shown must equal evidence supplied to that turn.
- Studio primitives for controls; review-only handoffs unless an approved-action contract says otherwise.
- Launching a capability-guided prompt does **not** claim the capability executed.

## Capability matrix (canonical registry)

Source: `src/services/brain/BrainCapabilityRegistry.ts` — **14** definitions.

| ID | Label | Requires | Evidence requirements | Selection path | UI entry | Orchestrator notes | Class |
|----|-------|----------|----------------------|----------------|----------|-------------------|-------|
| `channel-profile` | Channel profile | Channel data; personalization | confirmed_creator_context, channel_knowledge | Intent + controls | Capability browser; Controls inventory | Capability IDs on turn/learning | **C** |
| `signal-anomaly-intelligence` | Signal anomaly intelligence | Channel; analytics | channel_evidence, evidence_quality, shared_evidence_contract, algorithm_channel_opportunity_intelligence | Intent + controls | Same | Metadata; engine gate | **C** |
| `statistics-intelligence` | Statistics intelligence | Channel; analytics | channel_evidence, evidence_quality, shared_evidence_contract, deterministic_statistics_intelligence | Intent + controls | Same | **Deterministic evidence-intelligence path** | **A** (stronger wiring) |
| `algorithm-intelligence` | Algorithm intelligence | Channel; analytics | evidence_quality, shared_evidence_contract, algorithm_channel_opportunity_intelligence | Intent + controls | Same | **Algorithm access + engine controls** | **C** |
| `analytics-diagnosis` | Analytics diagnosis | Channel; analytics | channel_evidence, evidence_quality, deterministic_statistics_*, deterministic_analytics_findings | Intent + controls | Same | Metadata / diagnosis path | **C** |
| `top-performer-mining` | Top performer mining | Channel; analytics | channel_evidence, evidence_quality | Intent + controls | Same | Metadata | **C** |
| `audience-promise` | Audience promise | — | audience_intelligence, channel_knowledge | Intent | Same | Metadata | **C** |
| `seo-opportunity` | SEO opportunity | — | channel_evidence, creator_style, public_niche_knowledge | Intent | Same | Metadata | **C** |
| `goal-coach` | Goal coach | Personalization | confirmed_creator_context | Intent; may be force-added | Same | Metadata | **C** |
| `daily-oracle` | Daily Oracle | Projects (UI) | confirmed_creator_context, active_project_context | Intent | Same; needs project | Metadata | **C** |
| `journal-memory` | Journal and memory | Personalization | confirmed_creator_context, channel_knowledge | Intent | Same | Metadata | **C** |
| `niche-knowledge` | Niche knowledge | Profile not missing | public_niche_knowledge | Intent; may be force-added | Same | Metadata | **C** |
| `current-grounding` | Current grounding | Timely keywords | current_public_research | Intent + timely regex | Same | Metadata | **C** |
| `content-generation` | Content generation | Channel; projects (UI) | creator_style, active_project_context | Intent | Same | Metadata / generation path | **C** |

### Canonical call path

```text
Creator message
  → BrainOrchestrator
  → selectBrainCapabilities({ channelId, userText, snapshot })
  → capabilityIds on turn + learning event
  → special cases: statistics-intelligence, algorithm-intelligence
  → most IDs are selection metadata, not dedicated handlers
```

### Canonical UI path

```text
AIBrainCommandInterface
  → BrainCapabilityBrowser (full registry, search, readiness, SEND TO CHAT / EDIT FIRST)
  → capabilityPromptFor(capability)
BrainControlsPage
  → CapabilityInventory (groups + PREPARE REQUEST IN BRAIN → /ai-brain?draft=…)
```

**Governance lag:** `governance/ai-systems/registry/capabilities.json` still carries a 2026-09-26 audit SHA; active record count is 14 but **not re-certified** against this head (see UI coverage audit F-004).

## Evidence spine

| Stage | Owner / surface |
|-------|-----------------|
| Pack assembly | `BrainContextBroker`, evidence pack builders |
| Prompt render | Orchestrator / system prompt builders; fingerprint subset |
| Integrity | `PromptEvidenceIntegrity.ts` |
| Persistence | Conversation turn metadata / IndexedDB |
| Retry | `BrainRetryContinuity.ts` (`original_input_restored` \| `fresh_evidence_retry` \| `legacy_context_reconstructed`) |
| UI | Evidence drawer, claim evidence, turn ribbon, readiness |
| Controls | `showEvidence`, engine `autoLoadEvidence` |

**Class:** architecture **A/C**; full answer-path UI parity **C** until browser-certified. Lab route `evidence-connected-brain` audited as review-preview / empty pack (**B**, not production Brain).

## Prompt library spine

| Piece | Location |
|-------|----------|
| Card factory | `buildCreatorBrainPromptCards()` in `src/services/aiBrainCommandInterface.ts` |
| UI | `BrainPromptLibrary.tsx` (+ `BrainPromptLibraryItem`) |
| Host | `AIBrainCommandInterface.tsx` (extracted; contract tests) |
| Broader inventory | `docs/brain/VIEWTUBE_COMPLETE_PROMPT_INVENTORY.md` |

**Class:** creator prompt library **C**. Studio Hub / agent prompt inventories remain separate sources — do not merge into one store.

## Settings / autonomy / engines

| Control set | Storage | UI | Writer in source |
|-------------|---------|-----|------------------|
| `BrainUserControls` | localStorage channel-scoped + global fallback | `BrainControlsPage` | `read/writeBrainUserControls`, clear override |
| `BrainEngineControls` | Channel-scoped engine module | Same page | read/write/reset |
| Creator intake | `aiBrainContext` channel-scoped | Controls + `/settings?panel=ai` | Local scope yes; eligibility rules in page |

**Class:** controls persistence shape **A**; every toggle → every code path **C** until settings runtime pass.

## Frontend surface map

| Surface | Path | Role | Class |
|---------|------|------|-------|
| Main Brain | `/ai-brain` → `AIBrainCommandInterface.tsx` | Chat, tools, evidence, prompts | **A** primary |
| Capability browser | `components/brain/BrainCapabilityBrowser.tsx` | Full 14-cap launcher | **A** UI / **C** execution depth |
| Prompt library | `BrainPromptLibrary.tsx` | Cards → chat | **C** |
| Context rail / correction | `BrainContextRail`, `BrainContextCorrectionDialog` | Scope + fix | **C** |
| Runtime panel | `BrainRuntimePanel.tsx` | Trace/snapshot | **C** |
| Composer | `BrainComposerDock` / primitives | Input + draft | **C** |
| Brain Controls | `BrainControlsPage.tsx` | Policy, engines, inventory | **A/C** |
| Command center / sidebar | `BrainCommandCenter`, `SidebarChatbot` | Ambient | **C** — share runtime |
| Lab capability routes | `features/capabilities/*` (25 roadmap) | Hidden/lab | Mostly **unverified**; loader filename bugs on inspected pages |
| Evidence-connected lab | `EvidenceConnectedBrainPage` | Preview | **B** |

## A/B/C/D legend

| Class | Meaning |
|-------|---------|
| **A** | Present, reachable, owned, partially or fully wired |
| **B** | Exists but disconnected from advertised behavior |
| **C** | Partial — UI or service exists; end-to-end not certified |
| **D** | Legacy / duplicate; not current authority |

## Reveal-hidden-capabilities findings

**Already revealable without a new product page:**

1. All 14 registry capabilities via Capability Browser and Controls inventory  
2. Evidence requirement strings per capability  
3. Readiness (blocked / needs channel / needs project / ready)  
4. Guided prompt send without claiming execution  

**Under-connected (Phases 1–5; no new registries):**

1. Per-capability execution depth beyond statistics/algorithm special cases  
2. Algorithm family engines vs first-class chat capabilities  
3. Dedicated Development / operator toolbox (closest: Controls inventory + Runtime panel)  
4. Lab 25-cap roadmap — do not promote without per-row evidence matrix  
5. Governance capabilities JSON regenerate against audited SHA  

## Verification status

| Check | Status |
|-------|--------|
| Source read of registry, browser, controls, orchestrator call sites | Done |
| Vitest / typecheck / production build | **Not run** |
| Desktop/mobile screenshots | **Not captured** |
| Live capability turn for each of 14 IDs | **Not run** |

## Phase gate

Phase 0 is sufficient to plan. **Safe Phase 1 start:** turn-bound evidence parity and readiness on analytics answers — not a new capability registry or lab route promotion.

**Recommended follow-ons:**

1. Orchestrator deep read: mark each capability ID as handler vs metadata-only  
2. Development toolbox MVP: registry matrix + readiness + draft-to-chat links  
3. Regenerate `governance/ai-systems/registry/capabilities.json` against the audited SHA  
4. Do not fold all 25 lab capability loaders into the Brain rebuild track unless Task Authority assigns that program  

## Classification action for this artifact

- **Action:** CREATE (AUDIT under brain domain)  
- **Why not UPDATE alone:** no existing single source map for frontend capability reachability at this SHA; toolbox/hidden-caps plans remain execution plans, not this inventory  
- **Does not supersede:** `docs/domains/BRAIN.md` Domain Authority  
