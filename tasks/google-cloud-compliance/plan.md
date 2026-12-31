# Google Cloud & API Compliance — Implementation and Verification Plan

**Production Date:** 2026-12-23  
**Last Edited:** 2026-12-23  
**Class:** PLAN  
**Status:** PROPOSED — production audit and Google resubmission preparation  
**Authority:** docs/domains/GOOGLE_CLOUD_AND_API_COMPLIANCE.md  
**Owner:** Google Cloud & API Compliance  
**Task IDs:** Allocate through Task Authority; do not invent local IDs. This plan is a sequencing document, not a parallel Task Index.

## Outcome

Prepare ViewTube for successful Google OAuth data-access verification and compliant public operation of its Google/YouTube integrations. Preserve the already-verified branding. Resolve the prior data-access rejection using Google's actual reviewer feedback, minimize requested scopes based on real code and API use, demonstrate every retained scope, and verify the application's Google-data lifecycle and production configuration.

The plan must end with evidence-backed outcomes, not merely completed documentation or a successful sign-in.

## Confirmed inputs and unresolved facts

### User-reported production state

- https://viewtube.live is deployed and accessible.
- Google account sign-in and Google authorization work in the deployed application.
- Google Auth Platform branding status is verified.
- Data access status is not verified; a previous submission was not approved.
- The Data Access page requests a justification (maximum 1,000 characters) and a YouTube demonstration video.
- The supplied console snapshot lists seven sensitive rows and no restricted rows.
- The supplied console snapshot lists five non-sensitive rows. The exact yt-analytics.readonly URI appears in both the non-sensitive and sensitive lists. Resolve this discrepancy from the live console and actual request code before final scope selection.
- Production logs show two Gemini gemini-3.1-flash-lite:generateContent HTTP 403 responses and a YouTube videos request pending beyond three seconds. These are launch blockers to triage, but Gemini remediation belongs to AI Platform & Monetization.

### Missing evidence that blocks resubmission

- Exact reason(s) and reviewer feedback for the previous rejection.
- Exact Google Cloud project ID and current OAuth publishing status.
- All OAuth client IDs assigned to the project and their production/staging use (IDs may be recorded; secrets must never be recorded).
- Actual full scope URIs requested by every frontend and backend authorization flow.
- Actual API endpoint-to-scope mapping from the source code.
- Confirmation that every feature described in the justification and video exists and is reachable.
- Current public homepage, privacy policy, terms, support and deletion URLs and their content.
- Current Google API enablement, credentials, restrictions, quota and billing state.
- Actual deployed commit SHA and staging/test environment arrangement.

## Scope inventory supplied by the user

Treat this as a starting snapshot, not final classification evidence.

### Reported non-sensitive

- openid
- https://www.googleapis.com/auth/userinfo.email
- https://www.googleapis.com/auth/userinfo.profile
- https://www.googleapis.com/auth/youtube.download
- https://www.googleapis.com/auth/yt-analytics.readonly

### Reported sensitive

- https://www.googleapis.com/auth/youtube.readonly
- https://www.googleapis.com/auth/youtube
- https://www.googleapis.com/auth/youtube.force-ssl
- https://www.googleapis.com/auth/youtubepartner
- https://www.googleapis.com/auth/youtube.upload
- https://www.googleapis.com/auth/yt-analytics-monetary.readonly
- https://www.googleapis.com/auth/yt-analytics.readonly

**Explicit reconciliation:** yt-analytics.readonly is duplicated across the two reported classification groups. Do not silently choose one classification. Capture the current Google console and the exact scope URI list from code/configuration. The final inventory must record the live Google classification for each unique exact URI.

## Workstream boundaries

| Workstream | Owner | This plan does |
|---|---|---|
| Google OAuth and YouTube API compliance | This domain | Owns scope review, policy mapping, submission evidence and approval tracking. |
| Account identity/session | Account domain | Requires correct account binding, disconnect and session behavior; does not create a second auth system. |
| Brain runtime | Brain domain | Uses canonical Brain tools and evidence; no duplicate orchestration. |
| Gemini API 403/model access | AI Platform & Monetization | Cross-domain blocker with its own diagnosis and implementation. |
| YouTube creator workflows | YouTube and owning feature domains | Supplies real user-facing feature paths and tests; no duplicate product implementation. |
| Security and privacy controls | Security domain | Implements general controls; this plan defines Google-specific acceptance evidence. |
| Hosting/deployment | Deployment/Release | Supplies the production/staging topology and deployment evidence. |

---

## Phase 0 — Freeze facts and recover the prior review

**Goal:** know exactly what Google rejected and exactly what is deployed before changing anything.

- [ ] Pin the repository default branch, exact HEAD SHA and deployed production commit SHA.
- [ ] Identify the Google Cloud project used by the production deployment.
- [ ] Record OAuth app name, audience, publishing status and verified branding state.
- [ ] Record all OAuth client IDs assigned to the project and map each to web/staging/other clients.
- [ ] Capture the complete Data Access page, exact scope strings and classifications.
- [ ] Resolve the duplicated yt-analytics.readonly classification.
- [x] Retrieve the previous rejection email and all Verification Center reviewer feedback (user supplied multiple notices; disposition recorded in `GOOGLE_REVIEW_FINDING_DISPOSITION.md`).
- [x] Record the historical scope snapshots, reviewer responses and requested remediation; submission dates and prior demo URL remain unavailable.
- [ ] Inventory authorized domains, homepage/privacy/terms URLs, redirect URIs and JavaScript origins.
- [ ] Capture the exact deployed environment and safe staging/test path.
- [ ] Record the observed production Gemini 403 and slow YouTube request as linked operational findings, not as OAuth rejection causes.

**Deliverable:** PHASE_0_PRODUCTION_AND_REVIEW_BASELINE.md with exact references, timestamps, branch/commit evidence and unknowns.

**Exit gate:** no unresolved ambiguity about which project, OAuth clients, scopes or reviewer feedback the resubmission concerns.

## Phase 1 — Source-backed OAuth scope and endpoint audit

**Goal:** establish the minimum permission set required by implemented features.

For every scope:

- [ ] Search all authorization request builders, scope constants, login/connect flows and incremental authorization paths.
- [ ] Identify every source location that adds or requests the scope.
- [ ] Trace each dependent YouTube API client call to its endpoint/method.
- [ ] Map the endpoint to the user-visible feature and exact UI action.
- [ ] Verify the feature is implemented and reachable in the deployed or staging build.
- [ ] Identify read, insert, update, delete, upload, analytics and partner asset operations separately.
- [ ] Confirm whether the scope can be requested only when the user enters the relevant feature.
- [ ] Check whether a narrower supported scope can satisfy the exact endpoint and operation.
- [ ] Identify dead, speculative, duplicate or legacy authorization paths.
- [ ] Check whether youtube.download has a real product feature and endpoint use.
- [ ] Specifically inspect the necessity and overlap of youtube, youtube.force-ssl, youtube.readonly and youtube.upload.
- [ ] Verify whether ViewTube genuinely implements partner/content-owner asset management before retaining youtubepartner.
- [ ] Verify the read-only analytics and monetary analytics endpoints and their separate requirements.
- [ ] Record the final scope disposition: KEEP, NARROW, REMOVE or BLOCKED/UNKNOWN.

**Deliverable:** exact scope-to-feature-to-endpoint matrix, source references, test evidence and a proposed minimum scope set.

**Exit gate:** every retained scope has a real implemented feature, exact API operation, a user action and a documented reason narrower access is insufficient. No scope is removed until all callers and workflows are reconciled.

## Phase 2 — Resolve Google's previous rejection

**Goal:** remediate the actual reasons for non-approval.

- [ ] Read and classify every reviewer finding.
- [ ] Map each finding to a specific code, policy page, scope, recording or configuration change.
- [ ] Distinguish blocking findings from recommendations.
- [ ] Compare the previous submission with the current production/staging behavior.
- [ ] Create a finding-by-finding remediation matrix with owner, evidence and acceptance test.
- [ ] Confirm whether Google expects any additional security assessment; the supplied console currently displays no restricted-scope rows, but the live classification must be rechecked.
- [ ] Draft questions for Google only where reviewer feedback remains ambiguous.

**Deliverable:** reviewer finding disposition and resubmission response matrix.

**Exit gate:** every rejection reason has a verified remediation or a documented clarification request.

## Phase 3 — Google data lifecycle, privacy and user controls

**Goal:** ensure public statements and actual behavior match.

- [ ] Inspect the public homepage and ensure it accurately describes ViewTube.
- [ ] Inspect the public privacy policy and ensure it specifically explains Google user data access, use, storage, sharing, retention and deletion.
- [ ] Inspect terms of service and support contact routes.
- [ ] Verify all URLs are publicly accessible without signing in.
- [ ] Verify authorized-domain and Search Console ownership configuration.
- [ ] Trace Google authorization token storage, refresh, expiry and revocation.
- [ ] Verify tokens/secrets are server-side and absent from frontend bundles, browser storage where prohibited, logs and repository history.
- [ ] Verify account disconnect and Google authorization revocation paths.
- [ ] Verify deletion request intake, identity checks, execution, completion and user confirmation.
- [ ] Map YouTube-derived API data separately from creator-authored assets, AI-generated content, application metadata and credentials.
- [ ] Define data-specific refresh, retention and deletion behavior under current Google and YouTube policies.
- [ ] Test account isolation and ensure one user cannot access another user's Google-derived data.
- [ ] Verify that privacy claims are backed by code and tests.

**Deliverable:** Google data handling matrix, public-page audit and deletion/revocation test evidence.

**Exit gate:** public policy pages are accessible and accurately match implemented controls; data access, revocation and deletion paths pass tests.

## Phase 4 — Google Cloud project and production configuration audit

**Goal:** establish safe, least-privilege production configuration.

- [ ] Inventory enabled Google APIs used by production code.
- [ ] Map each API to the owning feature and project.
- [ ] Inventory OAuth clients, authorized origins, redirect URIs and environments.
- [ ] Inspect API key restrictions and project association without exposing secret values.
- [ ] Verify production secrets are stored in the hosting environment, not client bundles.
- [ ] Review IAM roles and remove unnecessary access only through an approved change.
- [ ] Inspect YouTube API quota allocation and current usage.
- [ ] Identify expensive endpoints and duplicate polling/request patterns.
- [ ] Review billing state and spend controls without enabling billing or incurring charges without explicit approval.
- [ ] Record monitoring, alerting and incident-response coverage.

**Deliverable:** production Google Cloud configuration inventory with findings and approved change proposals.

**Exit gate:** every production Google integration has a known project, API, credential owner, restriction posture, quota and operational monitor.

## Phase 5 — Safe staging and scope verification

**Goal:** exercise retained scopes without disrupting public production traffic.

- [ ] Determine whether a staging environment can use the same OAuth project and clients as required by Google's instructions.
- [ ] If necessary, establish a separate test project without changing production authorization.
- [ ] Create or confirm a dedicated test Google account and YouTube channel.
- [ ] Ensure test data covers channel reading, video operations, uploads and analytics that are actually supported.
- [ ] Confirm the unverified-app warning is expected and visible for the test account.
- [ ] Exercise every retained scope through the real feature path.
- [ ] Confirm every OAuth client assigned to the project is represented in the demo.
- [ ] Test failure, denied consent, revoked permission and expired-token paths.
- [ ] Confirm no new unverified scope is introduced into public production traffic solely for recording.

**Deliverable:** staging test report and repeatable demonstration environment.

**Exit gate:** all retained scopes have a successful, reproducible, user-initiated feature demonstration.

## Phase 6 — Prepare the OAuth justification and demo video

**Goal:** submit a concise, accurate, complete evidence package.

### A. Scope justification

- [ ] Draft a justification within Google's 1,000-character limit.
- [ ] Explain ViewTube's purpose and each retained scope's specific use.
- [ ] Explain why narrower permissions are insufficient for the exact operations.
- [ ] Remove claims for features that are not implemented or not requested.
- [ ] Confirm the text agrees with the source-backed scope matrix and public privacy policy.
- [ ] Have the final text reviewed against the live Data Access page before submission.

### B. Demonstration video

Record a narrated 1080p screen capture and upload it as an unlisted YouTube video, accessible to Google's reviewers.

Recommended sequence:

1. Application identity and homepage.
2. All relevant OAuth clients and Google sign-in/consent flow.
3. OpenID, email and profile identity use.
4. YouTube channel and video read operations.
5. Account/content management operations supported by the actual code.
6. Force-SSL operations actually implemented (do not claim unused comments/captions/deletion features).
7. Video upload initiated by the user.
8. YouTube Analytics reports.
9. Monetary Analytics reports, using a test account with accessible data.
10. Partner asset management only if genuinely implemented and available to the authorized test account.
11. Account disconnect, privacy policy and deletion controls.

- [ ] Show the full OAuth consent flow and expected unverified-app warning in the test environment.
- [ ] Show each retained scope being used in the corresponding feature.
- [ ] Show every OAuth client assigned to the project.
- [ ] Do not show API keys, access tokens, refresh tokens or unrelated personal information.
- [ ] Do not fabricate analytics or claim unimplemented features.
- [ ] Verify the unlisted video can be opened by the review team.

**Deliverable:** final scope justification, demo URL, shot list and recording QA evidence.

**Exit gate:** every retained scope is covered by the justification and a real demonstration; all clients are represented.

## Phase 7 — Submit and manage Google review

**Goal:** complete the formal data-access verification process.

- [ ] Confirm branding remains verified and unchanged.
- [ ] Recheck the live scope classifications and exact requested scope set.
- [ ] Recheck public URLs, domains, support and developer contacts.
- [ ] Confirm the previous rejection findings are resolved.
- [ ] Submit the corrected application for data-access verification.
- [ ] Record submission date, project, scope set, client IDs, justification and demo URL.
- [ ] Monitor the Verification Center and developer-contact email.
- [ ] Record all reviewer questions and deadlines.
- [ ] Respond with source-backed evidence and updated demonstrations where requested.
- [ ] Do not claim approval until Google explicitly reports approval.

**Deliverable:** immutable submission record and reviewer correspondence log.

**Exit gate:** Google explicitly approves the applicable requested data access, or the exact remaining reviewer action is clearly recorded and assigned.

## Phase 8 — YouTube API Services compliance and quota readiness

**Goal:** meet the separate YouTube API Services obligations.

- [ ] Inventory every YouTube Data API and Analytics API endpoint in use.
- [ ] Map endpoints to user-facing features and data fields.
- [ ] Document permitted use, display, storage, refresh and deletion.
- [ ] Verify API data is not used outside permitted purposes.
- [ ] Verify users can revoke access and trigger required data handling.
- [ ] Review YouTube API Services Developer Policies against the actual implementation.
- [ ] Calculate quota consumption and identify expensive calls.
- [ ] Add deduplication, caching and request minimization where appropriate.
- [ ] Monitor quota errors and daily usage.
- [ ] Determine whether an additional quota request or compliance audit is actually necessary; do not assume every public application requires one.
- [ ] Prepare a separate YouTube compliance demonstration or audit package if Google/YouTube requests it.

**Deliverable:** YouTube endpoint/policy matrix, quota report and audit-readiness evidence.

**Exit gate:** all implemented API use is mapped to policy requirements and operationally monitored; any required audit or quota request is explicitly tracked.

## Phase 9 — Production reliability and beta release gate

**Goal:** verify that the Google integration is safe and reliable for real creators.

- [ ] Verify Google sign-in and account linking on iPhone Safari and desktop browsers.
- [ ] Verify OAuth callback and session persistence.
- [ ] Verify token refresh and revoked-consent handling.
- [ ] Verify account isolation and authorization on server endpoints.
- [ ] Verify YouTube channel/video requests complete within measured latency targets.
- [ ] Investigate the production /api/youtube/videos request pending beyond three seconds.
- [ ] Verify API failures do not block unrelated application areas.
- [ ] Verify quota and retry behavior.
- [ ] Confirm Gemini 403 remediation with AI Platform & Monetization; do not duplicate that domain's provider implementation here.
- [ ] Verify logs do not expose secrets or private Google data.
- [ ] Complete the beta acceptance suite and capture production commit evidence.

**Deliverable:** production Google integration acceptance report and cross-domain launch blockers.

**Exit gate:** critical auth, data protection and YouTube workflows pass on the exact deployed build; unresolved Gemini or other launch blockers are explicitly dispositioned.

---

## Required evidence artifacts

Create or maintain these artifacts beneath this domain's task folder as work proceeds:

- PHASE_0_PRODUCTION_AND_REVIEW_BASELINE.md
- OAUTH_SCOPE_TO_FEATURE_MATRIX.md
- GOOGLE_REVIEW_FINDING_DISPOSITION.md
- GOOGLE_DATA_HANDLING_MATRIX.md
- GOOGLE_CLOUD_CONFIGURATION_INVENTORY.md
- STAGING_VERIFICATION_REPORT.md
- OAUTH_SCOPE_JUSTIFICATION.md
- OAUTH_DEMO_VIDEO_SHOTLIST.md
- GOOGLE_VERIFICATION_SUBMISSION_RECORD.md
- YOUTUBE_API_POLICY_AND_QUOTA_AUDIT.md
- PRODUCTION_ACCEPTANCE_REPORT.md

Do not create empty placeholder artifacts merely to satisfy the list. Add each when it contains source-backed findings or a useful execution record. Store no secrets, tokens or private user data in these documents.

## First execution slice

Start with Phase 0 and Phase 1. Do not change production scopes, Google Cloud settings, DNS, billing, OAuth clients or credentials during the initial audit.

The first report must answer:

1. What exactly did Google reject previously?
2. Which exact scopes are requested by each OAuth client and code path?
3. Which API endpoints require each scope?
4. Which scopes are redundant, unused or not justified by implemented features?
5. Why does the console show yt-analytics.readonly in both classification groups?
6. Which features can be demonstrated today in staging?
7. What public policy, revocation or deletion gaps exist?
8. What changes are required before a safe resubmission?

Only after that report is reviewed should implementation changes and a new verification submission begin.

## Approval and release criteria

The work is complete only when:

- Branding remains verified.
- The minimum necessary OAuth scope set is explicitly documented.
- All requested sensitive scopes have a feature/API justification and live demonstration.
- Google data-access verification is explicitly approved, or the remaining reviewer action is clearly recorded.
- YouTube API Services policy obligations are satisfied and any required audit is complete.
- Public privacy, terms, support and deletion resources are accurate and reachable.
- Revocation, data deletion, account isolation and token security are tested.
- Production Google Cloud configuration is documented and least-privilege reviewed.
- YouTube quota and operational health are monitored.
- The exact deployed build passes the Google integration acceptance tests.
- Evidence, dates, commits and reviewer decisions are recorded in the repository.

## Official references

- Google OAuth verification requirements: https://support.google.com/cloud/answer/13464321
- Google OAuth verification submission: https://support.google.com/cloud/answer/13461325
- Google OAuth production readiness: https://developers.google.com/identity/protocols/oauth2/production-readiness
- YouTube API Services Developer Policies: https://developers.google.com/youtube/terms/developer-policies
- YouTube API Services policy guide: https://developers.google.com/youtube/terms/developer-policies-guide
- YouTube quota and compliance audits: https://developers.google.com/youtube/v3/determine_quota_cost


---

## Execution update — Phase 0 / Phase 1 source audit (2026-12-23)

**Evidence artifacts added:**
- `PHASE_0_PRODUCTION_AND_REVIEW_BASELINE.md`
- `OAUTH_SCOPE_TO_FEATURE_MATRIX.md`

**Phase 0 status: PARTIAL / EXIT GATE NOT MET.**
- Default-branch source baseline inspected at `08170d714d0b2422107973e90c569669696abff7`.
- PR #308 confirmed open, draft, unmerged; no PR comments or submitted reviews exist.
- Repository search did not surface the external Google Verification Center rejection message or email. The actual rejection reason remains UNKNOWN.
- Google Cloud project ID, client IDs, production deployed SHA, live Data Access classifications, redirect/origin configuration and enabled API/quota state remain unverified.

**Phase 1 status: PARTIAL / EXIT GATE NOT MET.**
- Confirmed distinct `server/account-auth.mjs` and `server/simple-auth.mjs` scope arrays.
- Confirmed legacy browser OAuth code and generic Google proxy references remain in the source tree; production reachability is not yet established.
- Confirmed typed YouTube API routes coexist with older account-scoped YouTube routes.
- Added preliminary source-backed mapping for identity, YouTube read, force-SSL, upload, Analytics read, monetary Analytics and conditional partner discovery.
- User-reported `youtube` and `youtube.download` console entries were not found as exact requested scopes in the initial source search; classify them as REMOVE CANDIDATE / UNKNOWN pending exhaustive search and live-client confirmation, not as safe-to-remove yet.
- The `yt-analytics.readonly` Google Console classification discrepancy remains unresolved.
- Public privacy policy contains statements about localStorage OAuth tokens alongside server-side Authorization Code + PKCE and encrypted credentials. This is a confirmed policy/source reconciliation issue; no public policy edit has been made.

**Safety:** no production scope, Google Cloud setting, OAuth client, credential, DNS, billing or application behavior was changed. No scope reduction is approved by this audit. Do not submit a new verification package until the missing external reviewer evidence and live Console state are obtained.


---

## Reviewer findings recovered — 2026-12-23

The prior Google review correspondence has now been supplied and recorded in `GOOGLE_REVIEW_FINDING_DISPOSITION.md`.

**Phase 0 update:** reviewer-feedback recovery is complete. The old ticket was closed after 90 days without an update; it must be resubmitted as a new verification request after remediation. Phase 0 remains partial pending live project/client/deployment/configuration evidence.

**Phase 2 — confirmed blockers:**
- Privacy policy lacks specific data-protection mechanism disclosures for sensitive data.
- Code-requested and Cloud Console scopes did not match exactly.
- Two historical reviews show different code scope sets, including one with `yt-analytics.readonly` and one without it.
- Google requested an updated end-to-end demo showing every active OAuth workflow, complete consent screen in English, and each retained scope's actual app functionality.

**Phase 3 — confirmed policy remediation:** reconcile the contradictory localStorage/server-side token-storage statements and document only verified protection controls (encryption at rest where implemented, transport protection, server-side access controls, isolation, log redaction, retention/deletion and revocation). Do not claim controls without source/config/test evidence.

**Phase 6 — demo requirements clarified:** show each active consent flow; complete consent screen with language set to English; exact final scope list; real app use of every retained scope. The six scopes listed in Google's historical demo request are not automatically the final scope set. Least privilege takes precedence; any scope removed from the final submission must no longer be requested or configured for that OAuth client.

**Next execution order:** (1) exhaustive route/client/scope tracing and production flow selection; (2) tests and canonical scope-policy design; (3) verified privacy data-protection audit and policy revision; (4) staging test and new demo; (5) live Console exact-match reconciliation; (6) new verification submission. Do not change production scopes or Console settings until the feature audit and client mapping are complete.


---

## Current-head reconciliation update — 2026-12-23

- PR #308 (compliance domain and evidence package) is merged.
- PR #309 (Simple Auth compatibility alias ownership) is merged. The public compatibility aliases now resolve to Simple Auth in the monolithic server as they already did through Vercel rewrites. The separate account-intent endpoint remains active.
- Current default-branch source inspection at `c06ba8a3a484a56b17422ceec65bbcd9a5d9e3c7` confirms shared scope enforcement in `simple-google-client.mjs` / `google-scope-policy.mjs`, explicit guards in Account Auth, and a separate monetary Analytics scope check. This supersedes the earlier claim that the typed API route family had no application-side scope enforcement.
- The enforcement map is not yet a final certification: the generic YouTube method classifier, direct-fetch Account Auth operations, content-owner context and all endpoint-to-feature links still require exhaustive method-level verification.
- PR #309 release-gates run 51439191569 failed overall on existing Studio Controls / Brain / Vault / TypeScript failures. The `account:test` step was skipped after an earlier focused-contract failure, so the newly added alias test has not been proven by that run. Dedicated account tests and green release gates remain open.
- The server-side token storage implementation provides source evidence for AES-256-GCM ciphertext and production encryption-key requirement, but the privacy policy still describes localStorage token storage. The legacy implicit transport is explicitly opt-in/non-production in source; the actual deployed transport selection still needs environment/deployment evidence.

**Updated status:** Phase 0 and Phase 1 remain PARTIAL. The source-level route and scope enforcement picture is more complete, but live Cloud Console state, production client/transport, exact granted scopes, final privacy policy and recording remain blocked by external evidence/access.

No production scopes, Google Cloud settings, OAuth credentials, public privacy policy, deployment, demo recording or verification submission were changed.


### Privacy-policy correction prepared — 2026-12-23

The draft policy in this branch now corrects two source-confirmed inaccuracies:

- Production builds cannot select the browser implicit-grant transport: `resolveAuthTransport` permits it only when explicitly opted into and `production === false`. Production Google OAuth tokens are therefore server-held, not browser-localStorage tokens.
- Analytics results are cached in browser `localStorage`; the auth logout/disconnect path does not clear `yt_analytics_cache`. The policy now says that disconnect/logout does not delete this cache and discloses that the cache is not separately encrypted by ViewTube.

The policy also explains the server-side AES-256-GCM token ciphertext and production encryption-key requirement, plus existing session and request protections. These statements are grounded in the current source. This is a proposed policy file change only: it has not been published or deployed, and must be checked against the actual production build, environment and public URL before submission.
