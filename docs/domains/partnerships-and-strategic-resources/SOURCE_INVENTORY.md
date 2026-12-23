# Partnerships & Strategic Resources — Source Inventory

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09  
**Class:** REFERENCE  
**Status:** RECONCILED INVENTORY — four historical donor documents recovered verbatim, consolidated, and preserved in the domain's historical folder; external program facts require periodic refresh  
**Concern:** source provenance and disposition for DOC-DOMAIN-PARTNERSHIPS-STRATEGIC-RESOURCES  
**Owner:** Partnerships & Strategic Resources  
**Registry ID:** DOC-REF-PARTNERSHIPS-STRATEGIC-RESOURCES-SOURCE-MAP  
**Related Authorities:** docs/domains/PARTNERSHIPS_AND_STRATEGIC_RESOURCES.md; docs/registry.json; docs/governance/DOCUMENTATION.md; docs/governance/VERIFICATION.md; docs/domains/BETA_BRANCH_COLLECTION.md

## 1. Audit baseline and method

- Repository: `ViewtubeConor/Viewtube`.
- Working base branch at PR creation: `fix/studio-controls-regression-recovery-2026-10-31`.
- Current target-branch SHA at PR #8 creation: `651d88359debb3d4ee3ee941da530d64ba0193da`.
- Earlier baseline SHA `779e9d477841433eac1f3656faae4cbdc88b2b73` is retained as provenance only.
- Four historical donor documents have now been fetched from immutable commits, preserved verbatim under `docs/domains/partnerships-and-strategic-resources/historical/`, and synthesized in `HISTORICAL_RECONCILIATION.md`.
- GitHub code search, recursive tree inspection, targeted file reads and commit-level donor inspection were used.
- Search results are discovery leads, not proof of completeness. Historical branches, Library originals and external official sources require further review.

## 2. Current active repository sources

| Source | What it contains | Disposition |
|---|---|---|
| `docs/registry.json` | Canonical documentation roles, owners and supersession metadata | Update with this domain and its source map/plan |
| `docs/README.md` | Human navigation entrypoint | Add domain and source map |
| `docs/governance/DOCUMENTATION.md` | One-authority rule, document classes, lossless consolidation and archive policy | Governing rule; do not duplicate |
| `docs/architecture/PRODUCT_ARCHITECTURE.md` | Master Tools, including Opportunity Radar and Monetization & Operations Hub; capability boundaries | Cross-reference; remains product authority |
| `docs/programs/INTEGRATED_APPLICATION.md` | Cross-system sequencing and dependencies | Link for execution sequencing |
| `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md` | Beta scope, launch gates, current capability/claim discipline | Link; remains Beta launch plan |
| `docs/references/VIEWTUBE_BETA_LAUNCH_READINESS_MASTER_RESOURCE.md` | 40 beta initiatives; partner/provider integration and creator revenue sections; historic links to partner research | Preserve as supporting reference; repair source routing through this source map where appropriate |
| `docs/domains/BETA_BRANCH_COLLECTION.md` | Branch provenance, feature preservation and donor routing; identifies partner research and billing/AI-credit work | Cross-reference; does not own partnerships or billing |
| `docs/domains/beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md` | 121-commit source inventory; six product-research/partnership commits; 35 account/billing/AI-credit commits | Preserve provenance; route implementation to existing owners |
| `docs/brain/VIEWTUBE_AI_SYSTEMS_MASTER_RESOURCE.md` | Historical AI systems management/agent orientation donor with supersession notice | Reference only; Brain domain remains current AI authority |
| `docs/references/DEEP_RESEARCH_CONSTRUCTION_SOURCE.md` | Master research source with Revenue & Partnership Hub concept: RPM modeling, sponsor tracker, BrandConnect concepts, affiliate/storefront logic and media kit; also provider/resource/economics planning | Preserve as research source; route runtime truth to owning domains |
| `docs/product/VIEWTUBE_STUDIO_HUB_TEN_TOOL_ARCHITECTURE.md` | Studio Hub tool concepts including sponsorship/affiliate/licensing opportunities and sponsor packages/media kits | Historical product specification; header names an older repository, so verify before treating as current |
| `docs/architecture/VIEWTUBE_WIDGET_DASHBOARD_MASTER_RESOURCE.md` | Dashboard/widget planning and creator operations catalog context | Preserve widget donor provenance; widget architecture remains separate |
| `docs/architecture/widget-dashboard-master-resource/artifacts/DASHBOARD_WIDGET_AND_40_SIGNATURE_SYSTEMS_CATALOG.html` | Identifies Sponsorship Pipeline II, Sponsor Fit Calculator and Sponsor Inventory with donor dispositions | Reconcile into one commercial pipeline; catalog presence is not production implementation |
| `docs/plans/CONSOL-BETA-LAUNCH.json` | Structured Beta Launch donor/source disposition, including provider/resource recommendations | Preserve as beta consolidation evidence; not a grant registry |
| `ideas/registry.json`; `ideas/MASTER_IDEAS.md` | Existing governed idea intake, consolidation and generated master ideas | Route uncommitted product/business ideas through existing Ideas Library; do not create a parallel ideas registry |
| `docs/plans/studio-hub-tool-prompts/11-revenue-architect.md` | Revenue opportunity mapping, scenario planning and existing capability reuse instructions | Retain as implementation prompt donor; update stale repository/branch metadata when next edited |
| `docs/plans/VIEWTUBE_PROVIDER_CREDENTIAL_SECURITY_AND_BYOK_PLAN_2026-10-29.md` | BYOK, provider credential boundaries and credit/security approval questions | Historical plan donor; it names an older repo/branch and requires current-baseline review |
| `tasks/VIEWTUBEX_Top_25_Priorities.md` | Billing/credit integrity, server-side metering, Postgres persistence and branch divergence risks | High-priority source for Billing/Account owner reconciliation; do not treat as partnership plan |
| `server/account-store.mjs`; `server/account-schema.sql` | Account subscription persistence and `viewtube_ai_credit_ledger` with user-scoped idempotency index | Internal Account/Billing implementation anchor |
| `src/services/subscriptionPlans.ts` | Subscription plan capability matrix | Internal Account/Billing source |
| `src/services/billingEntitlement.ts` | Customer credit meter, monthly allowances, top-ups, referrals and entitlement state | Internal customer credit source; not external award ledger |
| `server/billing-server.mjs` | Stripe checkout, subscriptions, top-ups and billing routes | Internal Account/Billing implementation; verify persistence and deployment gates before commercial claims |
| `src/services/brain/OpportunityIntelligence.ts`; `OpportunityEvidenceAdapter.ts` | Evidence-backed creator/content opportunity normalization | Existing opportunity capability; not grant/partner discovery |
| `src/views/dashboard/widgets/OpportunityRadarWidget.tsx` | Dashboard view of creator content opportunities | UI surface only; do not relabel as a funding radar without a separate capability decision |
| `docs/architecture/VIEWTUBE_MASTER_PRODUCT_TOOLS_WORKSTATION_ARCHITECTURE.md` | Historical Master Tools topology, including Revenue & Operations, sponsor requirements and monetization | Superseded by Product Architecture; preserve as donor |

## 3. Historical partnership and research donors

The following documents were present in the November 2026 partner/research commit lineage but are not present at the inspected working-branch paths. Their content is preserved through immutable Git commit URLs; do not treat their historical paths as current files.

| Historical source | Immutable source | Scope / unique value | Disposition |
|---|---|---|---|
| Master Partner Intelligence & Pitch Planning Playbook (866 lines) | [Commit be4025e](https://github.com/ViewtubeConor/Viewtube/commit/be4025ef360554e5614e154e47b6b29f18d4ae97) · [Original file](https://raw.githubusercontent.com/ViewtubeConor/Viewtube/be4025ef360554e5614e154e47b6b29f18d4ae97/docs/partnerships/VIEWTUBE_MASTER_PARTNER_INTELLIGENCE_AND_PITCH_PLANNING.md) | 12 partner plans, 300 activation ideas, partner positioning, deck/demo/data-room structure, outreach templates, objections, prioritization, tracker fields, 90-day plan and legal safeguards | Primary historical partner execution donor; preserve and consolidate unique material |
| Priority Partner Pitch Pack (594 lines) | [Commit 1f5f513](https://github.com/ViewtubeConor/Viewtube/commit/1f5f513624a56397b152a6c2bd67d2a3a596ae9f) · [Original file](https://raw.githubusercontent.com/ViewtubeConor/Viewtube/1f5f513624a56397b152a6c2bd67d2a3a596ae9f/docs/partnerships/VIEWTUBE_PRIORITY_PARTNER_PITCH_PACK_2026-11.md) | Four recipient-specific briefs and outreach drafts: ERA, Forum Ventures, Google Cloud and Betaworks; evidence packet and send-readiness gates | Preserve as historical draft; do not send without re-verification |
| Product Strategy, Competitive, Partnership & Technical Dossier | [Commit be4025e](https://github.com/ViewtubeConor/Viewtube/commit/be4025ef360554e5614e154e47b6b29f18d4ae97) · [Original file](https://raw.githubusercontent.com/ViewtubeConor/Viewtube/be4025ef360554e5614e154e47b6b29f18d4ae97/docs/research/VIEWTUBE_PRODUCT_STRATEGY_COMPETITIVE_PARTNERSHIP_AND_TECHNICAL_DOSSIER.md) | Product/customer hypotheses, competitive analysis, partner selection, historical program claims, collaboration concepts, API/provider candidates, technical risks, economics, source and claim ledger | Strategic research donor; source/claim verification still required |
| 75 Product, Competitive & Integration Proposals | [Commit db82391](https://github.com/ViewtubeConor/Viewtube/commit/db8239127c06cfbfa6b180408df8845a54a389b8) · [Original file](https://raw.githubusercontent.com/ViewtubeConor/Viewtube/db8239127c06cfbfa6b180408df8845a54a389b8/docs/research/VIEWTUBE_75_PRODUCT_COMPETITIVE_AND_INTEGRATION_PROPOSALS.md) | 10 new capabilities, 20 existing-feature improvements, 30 external providers and 15 YouTube API opportunities | Research donor; map selected items to Product Architecture/Ideas/Task Authority, not all to this domain |
| Master Knowledge Base partner navigation updates | [Commit be4025e](https://github.com/ViewtubeConor/Viewtube/commit/be4025ef360554e5614e154e47b6b29f18d4ae97) | Navigation to dossier and partner playbook; it is an index, not authority | Historical navigation evidence; current docs/README is the active index |
| Docs index and registry changes | [Commit a9b8512](https://github.com/ViewtubeConor/Viewtube/commit/a9b85121d1de31d9a465054c66d54740a378a7c4) · [Commit 23d8a88](https://github.com/ViewtubeConor/Viewtube/commit/23d8a88e57799d28d888b834cb12395051e62042) | Historical docs/README and registry registrations for the partner pack | Provenance only; current registry is updated by this domain PR |

### 3.1 Partner ecosystem identified in the 12-partner playbook

1. Google for Startups / Google Cloud.
2. Microsoft for Startups / Founders Hub.
3. AWS Activate / AWS Startups.
4. NVIDIA Inception.
5. Betaworks.
6. Entrepreneurs Roundtable Accelerator (ERA).
7. Forum Ventures.
8. C10 Labs / NYC AI Nexus / Plug and Play.
9. Antler.
10. Y Combinator.
11. Hugging Face.
12. IBM / IBM for Startups / watsonx ecosystem.

The playbook treats all 12 as prospects/program leads, not accepted relationships. Program names, terms, contacts, eligibility, dates, credit amounts and access routes require fresh official-source checks.

### 3.2 Priority pitch recipients

- ERA — accelerator fit, founder-market learning and customer discovery.
- Forum Ventures — B2B SaaS positioning, buyer definition and go-to-market validation.
- Google Cloud / Google for Startups — bounded AI/media workload and technical review.
- Betaworks — media/consumer product thesis and creator workflow feedback.

All four are draft recipient hypotheses. Founder evidence, recipient fit and official application/contact routes must be verified before sending.

### 3.4 Named provider and credit-program references

The historical partner playbook's program-credit section explicitly names Google Cloud, Microsoft, AWS, Vercel and Pinecone as sources of historical program-benefit figures. Those amounts, eligibility rules, dates, referral routes, expiry and stackability were not freshly verified in that source and must not be reused as current offers. The 12-partner list also includes NVIDIA Inception, Hugging Face and IBM/watsonx as technology ecosystem prospects. These are prospect/program research targets, not awarded credits or confirmed partnerships.

### 3.5 Grant/funding source gap

The inspected current-branch tree and targeted repository searches did not identify a dedicated grant opportunity register, grant application tracker, or named government/foundation grant pipeline. Grants and non-dilutive funding are therefore new research/operational scope in this domain, not an inherited active application system. The source map should be extended only when specific official programs and eligibility evidence are found.

### 3.3 Additional partner segments

Creator agencies and talent managers; publishers and media networks; production/post-production studios; creator educators/coaches; universities/research labs; performance marketing agencies; stock/licensing providers; transcription/localization providers; creator software platforms.

## 4. Research and proposal inventory

The 75-proposal donor has four groups:
- 10 new capability concepts (including Opportunity Intelligence, Channel Intelligence, Research-to-Script, Packaging/Experimentation, Repurposing, Editing, Asset Discovery, Production Pipeline, Performance Learning, Creator Operations/Distribution).
- 20 improvements to existing creator tools (analytics, inspector, keyword research, titles, thumbnails, retention, ideas, comments, comparison, calendar, Shorts, playlists, livestream, captions, audience, revenue, metadata, content health, branding and analytics-to-action).
- 30 external provider candidates (asset/media, AI/model, research/SEO, video/audio, design, social, storage, workflow automation and payments).
- 15 YouTube API opportunities (analytics, retention, Reporting API, metadata, uploads, thumbnails, playlists, search, enrichment, comments, captions, livestream, subscriptions/relationships, localization and OAuth/quota reliability).

Only the commercial/partner/funding aspects are owned by this domain. Product capability proposals go to Product Architecture, existing capability owners, Ideas Library and Task Authority.

## 5. Beta readiness and branch-provenance evidence

- The Beta readiness reference records PR #1262 and #1263 as partner planning/pitch documentation lineage.
- The Beta feature-preservation matrix records six product-research/partnership commits:
  - `be4025ef3605` — master partner intelligence and pitch planning playbook.
  - `1f5f513624a5` — priority partner pitch pack.
  - `340975e469ed` — knowledge-base link to pitch pack.
  - `a9b85121d1de` — docs index link.
  - `23d8a88e5779` — registry entry.
  - `db8239127c06` — 75-proposal research resource.
- The same matrix records 35 account/billing/AI-credit commits, including shared plan metadata and AI-credit reservation/settlement work. Those belong to Account/Billing and Brain provider boundaries, not this domain's external award records.
- Branch/PR ancestry is not proof that the content or code is present on the current target. Confirm current tree and commit ancestry before claiming integration.

## 6. Credit, billing and funding source map

| Class | Current evidence / owner | Required action |
|---|---|---|
| External AI/cloud credits awarded to ViewTube | No complete current external-award register identified in the inspected tree | Create an opportunity/award record only after verified offer or award; official terms required |
| Customer subscription credits | `src/services/subscriptionPlans.ts`, `src/services/billingEntitlement.ts` | Remain in Account/Billing; reconcile client/server source of truth |
| Server AI-credit ledger | `server/account-store.mjs`, `server/account-schema.sql` | Account/Billing owner verifies reservation, settlement, idempotency and persistence |
| Stripe subscription/top-up payments | `server/billing-server.mjs` | Account/Billing owner verifies live config, webhook integrity and deployed API path |
| Referral rewards | Billing entitlement and referral server paths | Keep distinct from partner referrals/affiliate revenue; map terms and attribution |
| BYOK provider use | Gemini/provider credential and usage paths | Distinguish creator-paid provider usage from ViewTube-funded credit |
| Grants / prizes / equity | No active grant-award ledger identified | Track instrument type, restrictions, entity, acceptance and reporting separately |

**Critical distinction:** a provider's startup credits or a grant awarded to ViewTube are not customer AI credits. They cannot be posted to the customer ledger or advertised as customer entitlements without a separate approved product decision.

## 7. Systems and workbench prior art

| Prior art | What it contributes | Disposition |
|---|---|---|
| Product Architecture Master Tools | Opportunity Radar; Monetization & Operations Hub; project/asset workflow | Reuse product surfaces; no parallel app topology |
| Revenue Architect tool prompt | Opportunity mapping, assumptions, costs, risks, experiments and Project handoff | Reconcile into existing capability; prompt alone is not implementation |
| Opportunity Intelligence service | Canonical analytics-evidence-based creator opportunity generation | Reuse for content opportunities; extend only via approved contracts |
| Dashboard Opportunity Radar | Creator-content opportunity view | Do not overload with partner/funding discovery without a distinct use case |
| Billing / Account code | Internal plans, entitlements, ledger, Stripe and referral rewards | Existing authority; external award register remains separate |
| Beta readiness resource | Partner/provider integrations and creator revenue workstream seeds | Preserve and route to the proper owner |

## 8. Known source and verification gaps

1. The four historical partner/research documents are absent at their original paths on the inspected branch; source content remains recoverable at the immutable commit URLs above.
2. The old Master Knowledge Base navigation file is not present at its historical path in the inspected branch; do not recreate it as a second index.
3. Current official program eligibility, credit amounts, application windows, geography, terms, contacts and referral paths have not been freshly verified.
3a. No named grant/foundation application pipeline was located in this initial repository search; a grant-discovery source audit remains open.
4. No applications, meetings, accepted partners, pilots, awards, investments, credits or endorsements are evidenced by these documents.
5. No complete external award/grant ledger or deployed partnership CRM was identified in this scan.
6. The historical 75-proposal resource includes provider and product ideas beyond this domain; all need owner routing and current feasibility checks.
7. The current branch's billing/credit implementation requires separate security and deployment verification; static code presence is not production readiness.
8. Historical pitch claims and old company positioning must be checked against current Product Architecture, product demos, founder evidence and source claims before reuse.

## 9. Disposition vocabulary

- **RETAIN / LINK:** source remains active and useful.
- **MERGE / SUMMARIZE:** unique durable content is incorporated into this domain; immutable source remains linked.
- **ROUTE TO OWNER:** content belongs to Billing, Brain, Analytics, Projects, Product Architecture, Ideas or Task Authority.
- **HISTORICAL DONOR:** retain provenance; do not treat as current truth.
- **VERIFY EXTERNALLY:** current official source or written correspondence required.
- **REJECT / SUPERSEDED:** obsolete, contradicted or unsafe claims are excluded with reason.

This inventory is an initial source map, not a claim that every historical Library artifact, branch, PR, conversation or external program has been exhausted.


## 7. Reconciliation with the current AI Platform & Monetization domain

The current base branch now contains `docs/domains/AI_PLATFORM_AND_MONETIZATION.md` and `tasks/ai-platform-monetization/todo.md`. These are current authorities for provider/model configuration, generation infrastructure, account AI settings, customer-facing AI credits, usage metering, and Stripe billing. They were added after the original partnerships inventory baseline and must be included in subsequent reconciliation.

Boundary:
- Partnerships & Strategic Resources owns **external** provider startup awards, cloud/API credits granted to ViewTube, grant funding, partner terms, applications, and award utilization evidence.
- AI Platform & Monetization with Account/Billing owns **internal** customer credits, entitlements, Stripe purchases, usage metering, provider-key settings, and customer-facing generation economics.
- Brain owns model orchestration and provider invocation boundaries.
- This domain may reference the AI Platform domain for cost, eligibility, and technical-fit evidence; it must not duplicate its implementation plans, ledgers, settings, or provider runtime.

The AI Platform domain is now an explicit related authority and source of truth for the internal-credit distinction. The original baseline SHA remains historical provenance only; this refresh branch is based on the current working base branch.


## 10. Recovered historical snapshots

The four principal donors have been restored as immutable-content snapshots under `docs/domains/partnerships-and-strategic-resources/historical/`. The canonical synthesis is `HISTORICAL_RECONCILIATION.md`.

- `historical/MASTER_PARTNER_INTELLIGENCE_AND_PITCH_PLANNING.md`
- `historical/PRIORITY_PARTNER_PITCH_PACK_2026-11.md`
- `historical/PRODUCT_STRATEGY_COMPETITIVE_PARTNERSHIP_AND_TECHNICAL_DOSSIER.md`
- `historical/75_PRODUCT_COMPETITIVE_AND_INTEGRATION_PROPOSALS.md`

The source inventory now covers both the historical provenance and the actual recovered files in the PR branch. It does not claim every historical Library artifact, branch or conversation has been exhausted.
