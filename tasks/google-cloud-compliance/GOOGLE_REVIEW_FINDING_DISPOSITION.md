# Google OAuth Verification — Reviewer Finding Disposition

**Class:** EXTERNAL REVIEW EVIDENCE / REMEDIATION TRACKER  
**Status:** FINDINGS RECOVERED — remediation not yet implemented  
**Date recorded:** 2026-12-23  
**Google Cloud project number:** `365513395077`  
**Google Cloud project ID:** `gen-lang-client-0764666713`  
**Related PR:** https://github.com/ViewtubeConor/Viewtube/pull/308

## Executive result

The user supplied the full text of multiple Google Third-Party Data Safety Team notices. These messages establish three substantive blockers and one later administrative closure:

1. **Privacy policy data-protection disclosure missing.** Google specifically requested disclosure of data-protection mechanisms for sensitive data.
2. **OAuth scope discrepancy.** Code-requested scopes and the Data Access scopes configured in the Google Cloud project did not match exactly. Google requires exact matching and minimum necessary permissions.
3. **Demo video insufficient.** Google requested a new end-to-end demonstration of all OAuth consent workflows, the complete consent screen in English, and each requested scope being exercised through the actual app functionality.
4. **Previous verification ticket closed.** A later message says the request was rejected/closed because no update was received within 90 days. This is administrative closure; it does not add a new technical finding or indicate a fresh review of remediation.

The verification must be resubmitted through Cloud Console after remediation. The user-provided email explicitly says the old ticket is closed and no longer monitored.

## Finding 1 — Privacy policy must explain data protection

**Google's finding:** the privacy policy does not specify data-protection mechanisms for sensitive data.

**Repository evidence already found:**
- `public/privacy.html` contains conflicting descriptions of browser localStorage token storage and server-side Authorization Code + PKCE / encrypted server credentials.
- The policy does not yet present one consistent, concrete explanation of sensitive Google data safeguards grounded in the production architecture.

**Required remediation:**
- Establish the actual production OAuth/token architecture and remove ambiguity between active and legacy paths.
- Document only verified controls: transport protection; server-side secret/token storage and encryption at rest where implemented; access controls and account isolation; least-privilege access; logging redaction; retention and deletion; token revocation/disconnect; incident/security handling as applicable.
- State what Google user data is accessed, purpose, storage location, retention, sharing, deletion and protection mechanisms in plain language.
- Do not claim encryption, key management, access logging, isolation, deletion SLAs or other controls unless verified in code/configuration and tests.
- Publish the updated policy at the exact public URL used in Cloud Console; verify unauthenticated accessibility and production deployment.

**Acceptance evidence:** policy diff, source/config references for each asserted safeguard, tests or operational evidence, public URL smoke test, and a privacy-policy-to-data-handling matrix.

## Finding 2 — Strict OAuth scope mismatch

Google supplied two historical snapshots.

### Snapshot A — review notice with Analytics read scope

**Scopes Google said it found in app code/manifest:**
- `https://www.googleapis.com/auth/youtube.force-ssl`
- `https://www.googleapis.com/auth/youtube.readonly`
- `https://www.googleapis.com/auth/yt-analytics-monetary.readonly`
- `https://www.googleapis.com/auth/yt-analytics.readonly` (Google labelled this non-sensitive in that notice)

**Scopes Google said were configured in Cloud Console:**
- `https://www.googleapis.com/auth/yt-analytics-monetary.readonly`
- `https://www.googleapis.com/auth/youtube.upload`
- `https://www.googleapis.com/auth/youtube.readonly`
- `https://www.googleapis.com/auth/youtubepartner`
- `https://www.googleapis.com/auth/youtube`
- `https://www.googleapis.com/auth/youtube.force-ssl`
- `https://www.googleapis.com/auth/youtube.third-party-link.creator`
- `https://www.googleapis.com/auth/youtube.channel-memberships.creator`

### Snapshot B — later review notice without Analytics read scope

**Scopes Google said it found in app code/manifest:**
- `https://www.googleapis.com/auth/youtube.force-ssl`
- `https://www.googleapis.com/auth/yt-analytics-monetary.readonly`
- `https://www.googleapis.com/auth/youtube.readonly`

**Scopes Google said were configured in Cloud Console:**
- `https://www.googleapis.com/auth/youtube.force-ssl`
- `https://www.googleapis.com/auth/yt-analytics-monetary.readonly`
- `https://www.googleapis.com/auth/youtube.readonly`
- `https://www.googleapis.com/auth/youtube.upload`
- `https://www.googleapis.com/auth/youtubepartner`
- `https://www.googleapis.com/auth/youtube`

**Interpretation:** the snapshots differ. The first has four code scopes and eight Console scopes; the second has three code scopes and six Console scopes. The later snapshot no longer lists `yt-analytics.readonly` in the code set. Do not collapse these historical snapshots into one assumed current configuration. They demonstrate that the scope set changed or the review inspected different authorization paths/submissions over time.

**Repository correlation:**
- `server/account-auth.mjs` declares YouTube read, force-SSL, upload, Analytics read and monetary Analytics; partner scope is conditional on `YOUTUBE_CONTENT_OWNER_DISCOVERY_ENABLED`.
- `server/simple-auth.mjs` declares YouTube read, force-SSL, Analytics read and monetary Analytics, but omits upload and partner.
- `src/services/auth/authSession.ts` retains a legacy browser OAuth path with a different scope declaration.
- Typed YouTube routes and older account-scoped API routes coexist.
- Initial audit found route-level scope enforcement is inconsistent; capability metadata is not wired into all typed route handlers.

**Required remediation:**
1. Determine the exact production OAuth client(s), deployed authorization URI(s), and every active consent workflow.
2. Search all runtime authorization builders and feature-triggered/incremental consent flows, not only a manifest or one constant.
3. Decide which implemented production features genuinely require each permission, with exact Google API method and UI action.
4. Consolidate to one canonical scope policy or explicitly document distinct clients/workflows if they truly must remain separate.
5. Ensure every configured scope is actively requested and demonstrated, and every actively requested scope is registered in the corresponding Google Cloud project/client configuration. Remove unused Cloud Console scopes only after verifying no active feature/client depends on them.
6. Resolve `yt-analytics.readonly` classification and exact presence from the live Data Access page; historical email classification is evidence of Google's earlier label, not proof of the current label.
7. Test the exact final authorization URI and token-granted scopes against the exact Cloud Console Data Access list using literal URI string comparison.
8. Deploy the approved code to the production/staging target selected for review and capture the deployed commit SHA before updating Cloud Console and recording the demo.

**Do not infer the final minimum scope list from either historical email.** In particular, do not automatically keep broad `youtube`, `youtubepartner`, `youtube.upload`, or creator scopes simply because they appeared in Console; nor remove them until all production paths and feature needs are proven.

**Acceptance evidence:** canonical scope inventory; client-to-flow map; scope-to-endpoint-to-UI-action matrix; source/test evidence; exact-string comparison report between live authorization requests and Cloud Console; consent screenshots; deployed commit.

## Finding 3 — Updated end-to-end demonstration video

Google requested the updated video to show:

- The complete end-to-end app flow, including the OAuth grant process.
- Every integration point with Google APIs for the scopes requested.
- Every OAuth consent workflow if multiple workflows exist.
- The complete OAuth consent screen.
- Consent-screen language set to **English** using the language control at the bottom-left.
- The exact same scopes as requested in code and submitted/configured for verification.
- Each requested scope being used by its actual corresponding app functionality.
- All six scopes specifically listed in the later video request:
  - `https://www.googleapis.com/auth/youtube.upload`
  - `https://www.googleapis.com/auth/yt-analytics-monetary.readonly`
  - `https://www.googleapis.com/auth/youtube.force-ssl`
  - `https://www.googleapis.com/auth/youtube`
  - `https://www.googleapis.com/auth/youtubepartner`
  - `https://www.googleapis.com/auth/youtube.readonly`

**Important:** these six scopes are what Google requested to see in that historical video instruction. They are not automatically the approved/final scope set. If the least-privilege audit removes a scope, the final Console submission and demo should show only the final retained scopes; do not demonstrate or request unused permissions merely to satisfy an outdated scope list. If a scope remains configured/requested, the video must show its real use. If multiple OAuth workflows remain, show each one.

**Required recording plan:**
1. Start at the public ViewTube homepage and identify the app.
2. Show the complete consent workflow for each active OAuth client/authorization path.
3. Set consent-screen language to English and show the complete consent screen, with requested scopes visible.
4. Grant access using a dedicated test Google account/YouTube channel.
5. Demonstrate channel/video reads.
6. Demonstrate actual force-SSL operations retained after scope minimization (e.g. the exact comments, captions, playlist or video-management actions still shipped).
7. Demonstrate upload only if `youtube.upload` remains required and the feature is production-ready.
8. Demonstrate standard Analytics and monetary Analytics separately if both scopes remain.
9. Demonstrate partner/content-owner features only if implemented, reachable, and retained.
10. Show disconnect/revocation and relevant privacy/data controls.
11. Avoid exposing tokens, secrets, private data or unrelated personal information.

**Acceptance evidence:** unlisted reviewer-accessible video URL; recording checklist; final exact scope list; QA confirmation that every retained scope and every active OAuth flow is visible and demonstrated.

## Finding 4 — Previous request administratively closed

Google later stated the prior request was rejected because no update was received within 90 days, the ticket was closed, and the project must be resubmitted through Cloud Console when ready.

**Disposition:** CLOSED — HISTORICAL TICKET. Do not reply to or rely on that thread for review continuation. Submit a new verification request after all remediation and evidence are complete.

## Resubmission gates

The new submission is **not ready** until all are true:

- [ ] Production OAuth client and all active consent flows are identified.
- [ ] Final least-privilege scope set is justified by real shipped features.
- [ ] Live Console Data Access and every active authorization request match exactly.
- [ ] Privacy policy accurately documents verified sensitive-data protection controls.
- [ ] All active OAuth flows and all retained scopes are demonstrated in a new English-language consent video.
- [ ] New deployed commit and public policy URL are recorded.
- [ ] New Cloud Console verification request is submitted and evidence saved.

## Evidence provenance

This disposition is based on the full text of the Google reviewer notices pasted by the user in the conversation on 2026-12-23. No email headers, timestamps, attachments, or Console screenshots were supplied; do not invent them.


## Source-grounded recording shot map — 2026-12-23

This is a preparation checklist, not approval of the final scope set. It reflects the source currently present on default branch head `c06ba8a3a484a56b17422ceec65bbcd9a5d9e3c7`. Record only features enabled in the exact build submitted for review.

### OAuth flow A — Simple Auth public browser flow

Source: `server/simple-auth.mjs` `CORE_SCOPES`; public flat and compatibility routes are owned by Simple Auth after PR #309.

The flow requests identity scopes (`openid`, `profile`, `email`) plus:
- `youtube.readonly`
- `youtube.force-ssl`
- `yt-analytics.readonly`
- `yt-analytics-monetary.readonly`

Record:
1. ViewTube homepage and the account state before connection.
2. Start the Simple Auth sign-in flow.
3. Set Google's consent UI language to English; show the entire consent screen and every requested permission.
4. Grant access and return to ViewTube.
5. Show the connected channel and owned video/playlist inventory (read-only YouTube access).
6. Show comment threads and comments, then one real creator-initiated comment action if safe (reply, moderate or mark spam). Comment read methods also require `youtube.force-ssl`, not merely `youtube.readonly`.
7. Show an actual playlist add/remove or video metadata update only if that operation is enabled in the submitted build; these are force-SSL operations.
8. Show standard Analytics metrics (views/watch time/engagement) separately from monetary/revenue metrics. Revenue calls require both Analytics read and monetary Analytics grants.
9. Show the disconnect/revoke action and the post-disconnect state.

### OAuth flow B — Account-intent connection flow

Source: `server/account-auth.mjs` `GOOGLE_SCOPES`; frontend callers include account-intent start and channel connection. This is distinct from Simple Auth and must not be silently merged in the demo if it remains reachable in production.

The flow requests identity scopes plus:
- `youtube.readonly`
- `youtube.force-ssl`
- `youtube.upload`
- `yt-analytics.readonly`
- `yt-analytics-monetary.readonly`
- `youtubepartner` only when `YOUTUBE_CONTENT_OWNER_DISCOVERY_ENABLED === "true"`

Record the full consent workflow separately using a clean test account or a carefully reset grant state so previously granted permissions do not hide the consent list. Then demonstrate:
1. The account-intent reason (sign-up, log-in, connect or reconnect) and the full English consent screen.
2. Upload Manager only if upload remains requested and is production-ready: select a harmless test video, show metadata and upload completion. This is the feature tied to `youtube.upload`.
3. Partner/content-owner discovery only if the production flag is enabled and the feature is reachable: show the content-owner selection/use flow. Do not record or request `youtubepartner` if the feature is disabled or not part of the final approved build.
4. The same channel/video, comment, Analytics, monetary Analytics and disconnect evidence as relevant to this flow's actual enabled UI.

### Shared recording rules

- Capture the full consent screen, not a cropped permission summary; the language selector must visibly be English.
- Do not expose OAuth codes, access/refresh tokens, secrets, private channel data, or personal information belonging to unrelated users.
- Use a dedicated test Google account and test channel with harmless content; prepare a safe upload file and reversible test edits.
- Show each requested scope being used by the actual feature. Do not show a feature as proof of a scope if the call is not actually executed in the recording.
- If both flows remain active, show both. If the final architecture removes one flow, update this script and the exact-scope evidence before recording.
- The historical six-scope list in Google's prior email is not the final approved set. The demo must reflect the exact final production authorization requests and the matching live Cloud Console Data Access list.

### Preconditions still requiring external evidence

- Confirm which OAuth client ID each flow uses in production and the deployed commit SHA.
- Confirm the production value of `YOUTUBE_CONTENT_OWNER_DISCOVERY_ENABLED`.
- Confirm the exact granted scopes returned by each production OAuth token exchange.
- Confirm the live Data Access scope list and Google classifications for that exact project/client.
- Complete the method-level scope policy tests and route audit before claiming every feature/scope mapping is certified.
