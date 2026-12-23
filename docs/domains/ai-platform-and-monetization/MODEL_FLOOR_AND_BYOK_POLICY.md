# Model Floor and BYOK Special Permission Policy

**Date:** 2026-12-10
**Status:** OWNER DECISION. Documentation only. Changes no runtime behavior.
**Visibility:** INTERNAL.
**Parent:** `README.md` in this folder and `docs/domains/AI_PLATFORM_AND_MONETIZATION.md`.
**Supersedes:** any statement that allows a Gemini 3.1 model, or that treats BYOK as a general account, plan, or AI-system feature.

## 1. Model floor

Rules:

1. The lowest permitted text, reasoning, and multimodal-understanding models are `gemini-3.5-flash-lite` and `gemini-3.5-flash`. Nothing older may be used for these tasks (no 3.0, 2.x, or 1.5 IDs).
2. No Gemini 3.1 model ID may appear in active use anywhere: default, route, fallback, candidate list, probe sentinel, test fixture, mock, prompt fixture, or user-facing text. This covers `gemini-3.1-flash-lite`, `gemini-3.1-pro-preview` (and `-customtools`), `gemini-3.1-pro`, `gemini-3.1-flash-image` and `-preview`, `gemini-3.1-flash-lite-image`, `gemini-3.1-flash-tts-preview`, and `gemini-3.1-flash-live-preview`.
3. Specialist families (image, speech to text, text to speech, video, embeddings, live) follow their own current model families. The only hard rule there is that no 3.1 ID is used.
4. Models above the floor are allowed where the research supports them: `gemini-3.8-flash` (transitional), `gemini-4-hydrogen`, `gemini-4-neon`, and `gemini-4-carbon` (escalation only, never user-selectable).
5. Documents may mention a 3.1 ID only to say it is retired or banned, or inside a dated audit record that describes past state.

### Replacements

| Banned | Use instead | Condition |
|---|---|---|
| `gemini-3.1-flash-lite` | `gemini-3.5-flash-lite` | Probe and dated rate |
| `gemini-3.1-pro-preview`, `-customtools`, `gemini-3.1-pro` | `gemini-4-hydrogen` (Expert), `gemini-4-neon` (Genius) | Evaluation and dated rate |
| `gemini-3.1-flash-image`, `-preview`, `gemini-3.1-flash-lite-image` | `gemini-nano-banana-2.1` (default), `gemini-nano-banana-3` (pro) | Probe and verified rate. Developer API rates are currently unpriced |
| `gemini-3.1-flash-tts-preview` | `gemini-3.8-flash-lite-tts`, `gemini-3.8-flash-tts` | Preview shuts down 2026-12-18 |
| `gemini-3.1-flash-live-preview` | `gemini-4-live` | Paid rate unverified |

### Open items for this section

- **3.5 Flash availability.** The Model Routing report records `gemini-3.5-flash` as deprecated on the Developer API and auto-routed to `gemini-3.6-flash`. Google Cloud documentation lists it as GA with retirement on 2027-05-19 or later (Vertex). Do not route to it until a probe shows it is served as itself on the target surface. Meter by served model.
- **3.5 Flash price.** Third-party sources list $1.50 input and $9.00 output per 1M tokens. That is above the 3.8 Flash price after 2027-01-01 ($1.50 and $7.50). Decide whether 3.5 Flash earns a place in the tier map.
- **Tier placement.** Basic maps to `gemini-3.5-flash-lite`. Where `gemini-3.5-flash` sits is not decided.
- **`gemini-3-pro-image`.** It is not a 3.1 model, but it is an older family. Keep it out of routes until decided.
- **Free-tier keys.** Neon and Carbon are paid-tier only. Hosted calls must run on a paid Google account.

### Enforcement (to implement under tasks 23 and 24)

- The canonical registry has no 3.1 entries. Unknown or banned IDs are unresolvable and fail closed.
- Stored preferences (`vt_ai_model`) that name a banned model map to the tier default.
- A CI guard fails on `gemini-3.1`, `gemini-3-`, `gemini-2`, and `gemini-1` literals in `src`, `server`, `scripts`, config, tests, and docs, with a small allowlist for retirement notes and dated audits.
- Probe sentinels use floor or higher models only. Fallback never drops below the floor.
- Known violations seen on 2026-12-10, pending a full scan under task 22: `DEFAULT_MODEL_ID` in `src/config/aiConfig.ts`; the `gemini-3.1-flash-lite` default in `GlobalDataContext` and `GlobalDataContextTypes`; the registry and capability policy in `src/services/geminiModelGovernance.ts`; the provider fallback map in `src/services/gemini.ts`; and the model-list mocks in `GeminiKeyContext.runtime.test.tsx` and `GeminiKeyContext.status.runtime.test.tsx`.

## 2. BYOK is a special permission

Rules:

1. BYOK is not part of the general account or AI system. No plan includes it by default and no account has it by default.
2. BYOK is available only as a special permission (the `byok` flag). A signed-in user requests it, and the owner approves it. The server records it on a server-side allow-list matched on the verified Google login email. Executive accounts can request it, but no plan includes it. See `SPECIALTY_ACCOUNTS_REFERRALS_AND_DEMO_SPEC_2026-12-10.md`.
3. Each permission has a record: account, source, granted by, granted at, reason, optional expiry, and revoked at. Grants and revocations are audited. Only the owner can create or revoke a grant.
4. The server enforces the permission. Every BYOK call checks the permission and a verified key. A client-supplied BYOK flag is ignored. An account without permission is rejected with a clear error. It is never silently charged to hosted credits and never silently run on a key.
5. Accounts without the permission see no key entry, no key panel, and no BYOK copy in the Settings AI panel; they see an access request card. Permitted accounts see the key card (empty, saved, validating, verified, degraded, invalid, revoked). The raw model list stays removed for everyone.
6. Billing: BYOK calls charge no ViewTube credits, as before. Usage telemetry is still recorded. The operation envelope records billing mode BYOK and the permission source. A hosted fallback needs the user's consent. Revoking the permission stops BYOK use immediately.
7. Because the permission belongs to an account, BYOK is not available signed out.
8. Key storage stays with the credential decision (task 21). That decision now applies only to accounts with the `byok` flag.
9. Marketing, onboarding, and help text must not describe BYOK as a free option or an alternative to credits.

### Open items for this section

- Whether admin grants expire by default.
- There are no existing accounts, so no stored-key migration is needed. Keys left in browser storage by earlier builds are ignored and cleared.

## 3. What this changes in earlier documents

- The research memo (digest 02) suggested BYOK as a paid-tier feature from a low entry plan and a capped free trial. This policy replaces that.
- The Beta Launch Plan sequences BYOK first. Under this policy hosted credits are the general path, and BYOK is permissioned. The plan needs revising.
- Domain authority section 3B lists credential mode as hosted, BYOK, or unavailable. BYOK there applies only to accounts with the flag.
- Task 16 (BYOK bypass), task 20 (key panel), task 21 (credentials), and task 28 (billing mode) change as shown in `IMPLEMENTATION_PLAN.md`.

### Document status

| Document | Status |
|---|---|
| `README.md`, `IMPLEMENTATION_PLAN.md`, `MODEL_REFERENCE_AND_COST_GRID.md` (this folder) | Updated 2026-12-10 |
| New specs of 2026-12-10 (plans, specialty accounts, UI components, decision log) | Created 2026-12-10 |
| `docs/domains/AI_PLATFORM_AND_MONETIZATION.md` | Pending |
| `docs/Account.md` | Pending |
| `GEMINI_TOKEN_USAGE_AND_CREDIT_SYSTEM_PLAN.md` | Pending |
| `AI_PRIMITIVES_AND_DESIGN_CATALOG.md` | Pending |
| `research/01` to `research/04` digests | Pending (add a superseded note) |
| `docs/specifications/AI_PLATFORM_CONTROL_CENTER_UI_AND_DOMAIN_CONTRACT.md` | Pending |
| `docs/plans/VIEWTUBE_PROVIDER_CREDENTIAL_SECURITY_AND_BYOK_PLAN_2026-10-29.md` | Pending |
| `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md` | Pending |
| `docs/domains/beta-branch-collection/BETA_50_TASK_LIST.md` | Pending |
| `TASKS_20_22_27_FINDINGS_2026-12-10.md` and `REPO_STATUS_2026-12-09.md` | Pending |

### Wording for the pending documents

Model floor: "The lowest permitted text and reasoning models are gemini-3.5-flash-lite and gemini-3.5-flash. No Gemini 3.1 model may be used anywhere. See MODEL_FLOOR_AND_BYOK_POLICY.md."

BYOK: "BYOK is not part of the general account or AI system. It is a special permission, requested by a signed-in user and approved by the owner on a server-side allow-list, and the server enforces it on every call. See MODEL_FLOOR_AND_BYOK_POLICY.md."
