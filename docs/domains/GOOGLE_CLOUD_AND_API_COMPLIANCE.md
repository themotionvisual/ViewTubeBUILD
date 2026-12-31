# ViewTube Google Cloud & API Compliance Domain

**Production Date:** 2026-12-23  
**Last Edited:** 2026-12-23  
**Class:** DOMAIN_AUTHORITY  
**Status:** ACTIVE — domain established; initial production facts recorded; source reconciliation and verification work pending  
**Concern:** Google Cloud project configuration, OAuth consent and data-access verification, YouTube API policy compliance, Google-data lifecycle, and external Google platform approval  
**Owner:** Google Cloud & API Compliance  
**Registry ID:** DOC-DOMAIN-GOOGLE-CLOUD-API-COMPLIANCE  
**Last Audited Main SHA:** Pending exact-head source reconciliation  
**Supersedes:** None  
**Related Authorities:** docs/domains/BRAIN.md; docs/domains/AI_PLATFORM_AND_MONETIZATION.md; docs/Account.md; docs/Security.md; docs/YouTube.md; docs/Deployment.md; docs/governance/TASK_AUTHORITY.md; docs/governance/VERIFICATION.md; tasks/google-cloud-compliance/plan.md

## 1. Purpose

This domain is the single documentation and planning authority for ViewTube's Google Cloud and external Google-platform compliance work. It coordinates the application identity, OAuth permissions, Google verification submissions, YouTube API Services policy obligations, Google-data handling, production project configuration and evidence required to operate ViewTube as a public creator application.

The domain exists to make external approval and compliance work explicit, testable and evidence-backed. A working sign-in flow, verified brand, deployed website or enabled API is not by itself proof that Google has approved sensitive data access or that ViewTube satisfies YouTube API Services policies.

## 2. Confirmed starting state — 2026-12-23

The following are user-reported production-console observations, not independently re-tested by this documentation change:

- ViewTube is deployed and reachable at https://viewtube.live.
- Google account sign-in and Google authorization are connected in the deployed application.
- Google Auth Platform reports branding as verified and shown to users.
- Google Auth Platform reports data access as not verified; a previous verification submission was not approved.
- The Data Access screen asks for a justification of requested scopes and a YouTube demonstration video.
- The supplied Data Access snapshot shows no restricted-scope rows.
- The supplied snapshot lists seven sensitive-scope rows and five non-sensitive-scope rows. The exact scope yt-analytics.readonly appears in both categories in the supplied text; this discrepancy must be checked against the live console and actual authorization requests before resubmission.
- The non-sensitive list includes youtube.download; its actual product use and API call path must be verified rather than assumed.
- Production logs show HTTP 403 responses for Gemini gemini-3.1-flash-lite:generateContent. Gemini authorization/model access is owned by AI Platform & Monetization; this domain records it as a cross-domain launch dependency, not a second implementation owner.
- Production logs also show a YouTube videos request pending beyond three seconds and fetch-volume warnings. These require source-backed diagnostics.

Do not treat these observations as a completed audit. Record the exact project ID, OAuth client IDs (never secrets), production commit, deployment identity, console state and timestamps during Phase 0.

## 3. Scope of ownership

### This domain owns

- Google Cloud project and enabled-API inventory relevant to ViewTube.
- Google Auth Platform application configuration inventory.
- OAuth application audience, publishing status, authorized domains, redirect/origin configuration inventory and verification state.
- Exact OAuth scope inventory, classification evidence, feature mapping, least-privilege review and submission justifications.
- Google OAuth brand/data-access verification preparation, submission evidence and reviewer correspondence tracking.
- YouTube API Services policy mapping, compliance evidence and quota/compliance audit readiness.
- Google API data collection, permitted use, storage, retention, refresh, deletion and user-revocation requirements as they apply to ViewTube.
- Public policy and support-page requirements that are specific to Google verification.
- Demonstration-video storyboard, recording checklist, submitted video URL and review evidence.
- Cross-domain approval gates and production readiness reporting.

### This domain does not own

| Concern | Canonical owner | Boundary |
|---|---|---|
| Account identity, sessions and account settings | Account domain and canonical auth services | This domain specifies Google-facing requirements; it does not create another identity/session system. |
| Brain orchestration, tools and evidence UI | BrainRuntime; docs/domains/BRAIN.md | This domain does not create a second Brain or evidence ledger. |
| Gemini provider adapters, model access, credentials, generation and metering | AI Platform & Monetization | Gemini 403 diagnosis and remediation remain with that domain. |
| YouTube creator product features and workflows | YouTube and owning product domains | This domain governs API compliance and authorization evidence, not duplicate feature implementations. |
| Asset ownership and Creator Vault storage | Vault / Asset Engine | This domain defines handling obligations for Google-derived data; it does not become an asset store. |
| General application security architecture | Security | This domain contributes Google-specific controls and verification evidence. |
| Hosting, deployment and operational infrastructure | Deployment / Release | This domain records required production configuration and approval gates. |
| Canonical task IDs and lifecycle | Task Authority | Allocate all VT task IDs through Task Authority; do not invent local task identities. |

## 4. OAuth scope governance

The exact requested scope string is the unit of review. Display labels, inferred feature names and prior assumptions are not substitutes for the exact scope URI and Google's current classification.

The supplied console snapshot reports these entries:

### Reported non-sensitive entries

- openid
- https://www.googleapis.com/auth/userinfo.email
- https://www.googleapis.com/auth/userinfo.profile
- https://www.googleapis.com/auth/youtube.download
- https://www.googleapis.com/auth/yt-analytics.readonly

### Reported sensitive entries

- https://www.googleapis.com/auth/youtube.readonly
- https://www.googleapis.com/auth/youtube
- https://www.googleapis.com/auth/youtube.force-ssl
- https://www.googleapis.com/auth/youtubepartner
- https://www.googleapis.com/auth/youtube.upload
- https://www.googleapis.com/auth/yt-analytics-monetary.readonly
- https://www.googleapis.com/auth/yt-analytics.readonly

### Required scope controls

For every exact scope, maintain a record containing:

1. Exact URI and live Google classification.
2. Every source-code request site and authorization flow that can request it.
3. Every YouTube API method/endpoint that depends on it.
4. The user-facing ViewTube feature and an observable demonstration path.
5. Data read, created, changed or deleted.
6. Why a narrower scope or different supported API authorization is insufficient.
7. Whether the feature is implemented, production-reachable and tested.
8. Whether the scope is required at sign-in or can be requested just in time.
9. User-facing disclosure and consent timing.
10. Reviewer evidence and final disposition: KEEP, NARROW, REMOVE, or BLOCKED/UNKNOWN.

Never retain a scope because it might be useful later. Never remove a scope based only on its display name. Trace real API calls, feature reachability, tests and user workflows first. In particular, investigate the breadth and overlap of youtube, youtube.force-ssl, youtube.readonly, youtube.upload and youtubepartner. Confirm whether partner asset-management functionality genuinely exists and is available to the authorized test account before retaining youtubepartner.

The yt-analytics.readonly classification appearing in both supplied console categories is an explicit reconciliation blocker. Capture the full live console state and actual scope URIs before drafting the final submission.

## 5. Verification and policy boundaries

Keep these approval tracks distinct:

1. **Brand verification:** currently reported verified. Preserve this status; do not unnecessarily alter verified branding.
2. **OAuth data-access verification:** currently reported not verified after a previous unsuccessful submission. This is the immediate approval target.
3. **YouTube API Services compliance:** separate policy and audit obligations; OAuth approval does not automatically satisfy them.
4. **Google Cloud service and credential configuration:** enabled APIs, project association, key restrictions, OAuth clients, quota and billing state.
5. **Application security and privacy:** security, account isolation, revocation, retention and deletion.
6. **Gemini provider access:** owned by AI Platform & Monetization and tracked as a production dependency.

A zero-row restricted-scope list in the supplied snapshot means no restricted scopes were displayed there at that time. Recheck the live project before making any final claim about assessment requirements.

## 6. Public trust and data lifecycle requirements

The production application must provide publicly reachable, accurate and mutually consistent:

- Application homepage and product description.
- Privacy policy describing Google user data access, use, storage, sharing, retention and deletion.
- Terms of service.
- Support/contact route.
- Data deletion instructions and a working request path.
- Account controls to disconnect Google authorization.
- Clear explanation of requested Google permissions and the user benefit of each.

The implementation and policy text must agree. Do not claim a deletion workflow, retention guarantee, encryption control, partner capability or data-use restriction until it has been verified in code and runtime tests.

Google-derived data must be distinguishable from creator-authored assets, AI-generated content, operational metadata, credentials and tokens. Define and test data-specific refresh, retention, deletion and access rules. Revocation must trigger the required handling of associated Google API data under the current YouTube API Services policies. Keep credentials and tokens out of frontend bundles, browser local storage where prohibited by the security design, source control, screenshots and logs.

## 7. Evidence and status rules

Every material claim must be classified as one of:

- PLANNED — described but not implemented.
- IMPLEMENTED — code exists; runtime behavior not yet proven.
- TESTED — focused automated or manual test passed.
- VERIFIED IN PRODUCTION — exact deployed version and real production path were checked.
- SUBMITTED — evidence was sent to Google.
- APPROVED — Google explicitly confirmed approval.
- REJECTED / ACTION REQUIRED — Google supplied an unresolved finding.
- UNKNOWN — evidence is missing or conflicting.

Keep the original Google reviewer correspondence and submission snapshots. Record the submission date, project, exact scopes, OAuth clients, demonstration video, response, requested changes and resubmission history. Never infer APPROVED from a successful consent flow or a verified brand.

## 8. Change safety

- Do not deploy newly requested unverified scopes to public production traffic merely to record a demonstration.
- Use a staging environment, hidden test route or separate test project as permitted by Google's current instructions.
- Include every OAuth client assigned to the project in the demonstration evidence.
- Do not change the production project, consent configuration, DNS, billing, credentials or OAuth scopes without an explicit approved change plan.
- Never expose secret values in repository documentation or evidence.
- Preserve production users and existing authorization behavior while scope reduction is evaluated.
- Reconcile the exact default branch and deployed commit before implementation.
- Use one canonical owner per concern; link cross-domain dependencies instead of copying their implementation plans.

## 9. Primary work plan

The detailed phased implementation and submission plan is maintained at [tasks/google-cloud-compliance/plan.md](../../tasks/google-cloud-compliance/plan.md). It is the active execution plan beneath this domain authority.

## 10. Official references

- Google Auth Platform verification: https://support.google.com/cloud/answer/13464321
- Google OAuth verification submission: https://support.google.com/cloud/answer/13461325
- Google OAuth production readiness: https://developers.google.com/identity/protocols/oauth2/production-readiness
- YouTube API Services Developer Policies: https://developers.google.com/youtube/terms/developer-policies
- YouTube API Services compliance audits and quota: https://developers.google.com/youtube/terms/developer-policies-guide
- YouTube quota and compliance audits: https://developers.google.com/youtube/v3/determine_quota_cost
