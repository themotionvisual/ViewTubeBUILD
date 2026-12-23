# Partnerships & Strategic Resources — Consolidation & Implementation Plan

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09  
**Class:** PLAN  
**Status:** ACTIVE — initial plan; task IDs and execution state must be reconciled through Task Authority  
**Concern:** lossless consolidation and staged implementation of DOC-DOMAIN-PARTNERSHIPS-STRATEGIC-RESOURCES  
**Owner:** Partnerships & Strategic Resources  
**Registry ID:** DOC-PLAN-PARTNERSHIPS-STRATEGIC-RESOURCES  
**Related Authorities:** docs/domains/PARTNERSHIPS_AND_STRATEGIC_RESOURCES.md; docs/domains/partnerships-and-strategic-resources/SOURCE_INVENTORY.md; docs/governance/TASK_AUTHORITY.md; docs/governance/VERIFICATION.md; docs/architecture/PRODUCT_ARCHITECTURE.md; docs/programs/INTEGRATED_APPLICATION.md; docs/domains/BETA_BRANCH_COLLECTION.md

## Mission

Consolidate all known partner, business-plan, pitch, grant, funding, AI-credit, cloud-resource, sponsorship, commercial and related system material into one governed domain. Preserve source provenance and unique content. Route implementation to existing canonical owners. Build only the smallest operational systems justified by verified workflows.

## Phase 0 — Source preservation and authority setup (P0)

- [x] Confirm authoritative repository: `ViewtubeConor/Viewtube`.
- [x] Pin inspected working baseline SHA and create an isolated documentation branch.
- [x] Inspect current documentation governance and machine registry.
- [x] Inspect Beta Branch Collection and its partner/billing provenance.
- [x] Recover historical partner playbook, priority pitch pack, strategy dossier and 75-proposal resource from immutable commits.
- [x] Separate current active files from historical donor sources.
- [ ] Validate new documents and registry links.
- [ ] Open PR for review; do not merge to the default branch automatically.

**Exit:** domain authority, source map and plan are registered; provenance is durable; no old donor is mislabeled as current.

## Phase 1 — Lossless source reconciliation (P0)

1. Reconcile all 12 partner profiles and the 300 activation ideas from the master playbook.
2. Reconcile the four-recipient pitch pack (ERA, Forum Ventures, Google Cloud, Betaworks), preserving recipient-specific asks, evidence packets and send-readiness gates.
3. Reconcile the product strategy/competitive/technical dossier, including its source/claim ledger, partner fit, technical provider candidates and historical program-benefit claims.
4. Route the 75 proposals into:
   - Product Architecture / capability owners for feature concepts.
   - Ideas Library for uncommitted ideas.
   - Task Authority for approved work.
   - This domain only for partner, provider, funding, grants, sponsorship and commercial relationships.
5. Reconcile Beta readiness initiatives #33 (external research and partner/provider integrations), #34 (creator revenue/business reporting) and #35 (Gemini/model gateway, prompt governance and BYOK) with the current code and owning authorities.
6. Reconcile Beta Branch Collection's six partner/research commits and 35 account/billing/AI-credit commits without confusing document provenance with code integration.
7. Inspect any remaining Library source documents and conversation handoffs before declaring the inventory complete.
8. Record each source disposition and preserve unique contributions.

**Exit:** every discovered source has a canonical destination or an explicit historical/unsupported disposition.

## Phase 2 — Funding, grants and resource intelligence (P1)

- Define opportunity records for grant, accelerator, startup program, cloud/AI credit, award, investment, sponsorship and commercial partnership.
- Define a repeatable official-source verification checklist.
- Add eligibility dimensions: geography, entity type, founder/team stage, company age, sector, technical maturity, referral, matching funds, deadlines and restrictions.
- Add application stages, submission receipts, decisions, award terms, reporting obligations and renewal dates.
- Separate grant cash, equity, loans, prizes, in-kind services, provider credits and discounts.
- Do not build a crawler or automated application submitter until sources, legal terms, data quality and human-approval boundaries are established.

**Exit:** an evidence-backed, deduplicated opportunity register can distinguish a prospect, an open program, an eligible application, a submitted application and a confirmed award.

## Phase 3 — External credit and resource award register (P1)

- Define external-award record and evidence requirements.
- Track provider, program, beneficiary account/entity, award notice, approved services, region, currency/value basis, activation, expiry, restrictions, utilization and remaining amount.
- Track credit usage from provider statements or official account telemetry where available.
- Add alerts for activation, expiry, threshold and reporting deadlines.
- Distinguish promotional estimates from confirmed balances.
- Keep customer credits, subscription entitlements, top-ups, referrals and AI usage debit/reservations in Account/Billing.
- Reconcile server-side credit reservation/settlement and provider usage with the Account/Billing and Brain owners; do not alter their contracts in this domain.

**Exit:** external credits awarded to ViewTube can be tracked without contaminating customer balances or double-counting provider usage.

## Phase 4 — Partner pipeline and pitch operations (P1/P2)

- Adopt the playbook's partner record fields and lifecycle states.
- Reuse approved Projects/tasks and documentation for work state; do not create a private task tracker.
- Establish one canonical partner identity and source record per organization/program.
- Preserve contact provenance and communication history with appropriate privacy controls.
- Maintain one approved company description, pitch narrative, product capability matrix and dated evidence packet.
- Generate recipient-specific pitch variants from approved claims and verified asks.
- Build a secure data-room manifest with recipient-specific access.
- Require explicit approval before sending outreach or submitting an application.

**Exit:** a partner opportunity can be researched, qualified, pitched, followed up and closed with a traceable record.

## Phase 5 — Creator commercial and sponsorship workflow (P2)

- Reconcile Sponsor Pipeline / Sponsor Inventory / Sponsor Fit concepts from the historical widget catalogs and research.
- Define sponsor/brand, campaign, deliverable, placement, contract, approval, payment, attribution and outcome records.
- Connect creator-side sponsorships to Project/ContentBuild and publishing identity.
- Keep reported YouTube revenue separate from manually entered sponsorship income and modeled estimates.
- Preserve media-kit and sponsor-package assets in Asset Engine/Vault.
- Require permission and consent for creator data and brand materials.

**Exit:** creators can track a campaign from lead to contract, production deliverable, publication and attributed outcome without a second project or revenue ledger.

## Phase 6 — Systems and interface decisions (P2)

Evaluate the target portfolio against actual user workflows and current capability owners:
- Partner & Organization Intelligence.
- Strategic Opportunity Radar.
- Grants & Funding Finder.
- AI/Cloud Credits & Resource Awards.
- Partner Pipeline.
- Pitch/Proposal/Application Studio.
- Data-room and Media Kit Builder.
- Sponsorship & Commercial Pipeline.
- Agreements & Deliverables.
- Resource Utilization / Expiry.
- Outcomes & ROI.

Do not create twelve separate products by default. Prefer a focused workbench with modular views, using existing design primitives and canonical backend owners. Do not create cross-domain integration frameworks unless a concrete dependency requires one.

**Exit:** each accepted surface has a capability owner, canonical records, user workflow, dependencies, acceptance criteria and test plan.

## Phase 7 — Verification, reporting and operations (P2/P3)

- Add source freshness and broken-link checks to the documentation workflow where practical.
- Validate JSON schemas and registry references.
- Test opportunity deduplication, expired/withdrawn program states and eligibility uncertainty.
- Test award activation, expiry, restriction and utilization calculations with sample fixtures.
- Test strict separation between external resource awards and customer credit ledger.
- Test application/outreach approval gates and audit trails.
- Test sponsor campaign handoff to Projects/ContentBuild and revenue attribution boundaries.
- Add monitoring for failed provider reads, stale official sources, expiring awards and missed obligations.
- Produce evidence-backed reports; never infer awards or partnerships from planned tasks.

**Exit:** the workflow is auditable and no critical action can silently send, sign, spend, grant credits or disclose protected information.

## Cross-cutting acceptance criteria

- No duplicate primary authority or parallel registry.
- All historical source material is linked with immutable provenance.
- No current program benefit, credit amount, grant eligibility or partner relationship is asserted without current evidence.
- Internal customer credits and external resource awards are distinct.
- Product-reported revenue, sponsorship records and modeled revenue are distinct.
- Each external action has explicit approval and a receipt.
- Work status uses Task Authority and existing Project/Finish Program identities.
- Generated assets use Asset Engine/Vault.
- Current tests and build checks are reported accurately; unrun checks are marked unrun.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Historical program details are stale | Official-source verification with access dates and expiry/recheck dates |
| Partner prospects are presented as existing partners | Explicit relationship states and evidence labels |
| Headline credit values are treated as cash | Separate instrument type, award evidence, restrictions and utilization |
| Customer AI credits are mixed with external provider credits | Two separate ledgers with distinct owners |
| Duplicate CRM, task or idea registry is created | Reuse Projects, Task Authority, Ideas Library and existing account owners |
| Pitch claims exceed product evidence | Dated capability matrix, claim ledger and send-readiness gates |
| Broad product roadmap overwhelms business-development scope | Route product ideas to Product Architecture and Ideas Library |
| External actions happen without approval | Human approval and immutable action receipt |

## Task Authority handoff

This plan does not allocate task IDs. After this PR is reviewed, reconcile its phases against the current Task Index and Task Authority. Reuse existing IDs where they match; create new IDs only through the canonical task process. Record exact source refs, owner, priority, dependencies, acceptance and verification evidence.


## 8. Current-base reconciliation gate

Before implementation begins, reconcile this plan against the current `AI_PLATFORM_AND_MONETIZATION` domain and its task backlog. Keep the boundary explicit: external provider awards and grants are managed here; internal customer credits, Stripe, metering, BYOK and account settings remain with AI Platform + Account/Billing. Do not create a cross-domain framework merely to connect these two bounded authorities; add only the links and handoffs required by a concrete workflow.
