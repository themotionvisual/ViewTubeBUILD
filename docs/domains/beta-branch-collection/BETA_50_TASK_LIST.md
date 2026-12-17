# Beta 50-Task List

**Date:** 2026-12-09
**Source:** repo registers (`docs/Index.md`, `WORK_INCOMPLETE_MASTER_2026-10-23`, `tasks/viewtube-one-goal-status.md`, PR #4 reconciliation) and the 2026-12-09 AI Platform audits. Not every document was opened. File paths marked verify or create are unconfirmed. Task IDs come from the Task Index.
**Rules:** merged does not mean certified. No wholesale branch merges. `main` is production.
**AI platform detail:** tasks 16, 19, 20, 22, 23, 24, 26, 27, 28 are planned in `docs/domains/ai-platform-and-monetization/IMPLEMENTATION_PLAN.md`.

## A. Release gates and hygiene

1. Green current-head CI baseline. Run all gates on the default head and record the SHA.
2. Release-gate tightening and no-new-debt gate (VT-037/038/050).
3. Branch and PR reconciliation (#4, #713, #718, #452). KEEP, PORT, or ARCHIVE each.
4. Root-folder cleanup and quarantine of patches, images, and large files.
5. Dead and duplicate module disposition (VT-043/044/048).
6. Secrets, env, and config hygiene (VT-1851 to 1853). No hosted secret in any `VITE_*` variable.
7. Deployment pipeline and environment parity, with rollback.
8. Dependency, SDK, and supply-chain audit.

## B. Documentation and task system

9. Single documentation authority and registry sync.
10. Task Index VNext canonical storage (1,577 IDs, 36 modules).
11. Conversation handoff and work-log continuity.
12. Agent guidance consolidation (AGENTS, CLAUDE, GEMINI).
13. Beta launch plan and user guide.

## C. Identity, accounts, and billing

14. Google auth and account identity.
15. YouTube OAuth scopes, token custody, and Google verification.
16. Server-authoritative AI credit reserve, settle, release (P0).
17. Stripe webhook safety (P0).
18. Single billing and entitlement persistence authority.
19. Plan contract and credit meter UI (VT-1502, 1520 to 1529).
20. Settings AI panel and key validation.
21. Credential architecture decision (BYOK, proxy, hosted).

## D. Gemini and AI platform

22. Gemini caller inventory and migration.
23. Model registry refresh and availability probes.
24. Gemini retirement-date migration.
25. SDK upgrade and Interactions API slice.
26. Brain model gateway and provider boundary.
27. Prompt registry and quality governance (VT-022).
28. AI usage metering, provenance, and receipts (VT-005, 035).

## E. AI Brain, evidence, and Herald

29. Evidence loop consistency (P0.3).
30. Brain chat certification (P0.2).
31. Capability reachability matrix.
32. Context, permissions, and learning governance.
33. Outcomes and governed learning (VT-006 to 013).
34. Herald cross-app AI conversation system.
35. Brain Project and ContentBuild context (VT-003/004/019/020/021).

## F. YouTube data, analytics, and publishing

36. Analytics sync and master data (CSV-first).
37. Metric comparability integration (VT-024/025).
38. YouTube API quota and rate management.
39. Publisher and ApprovedPublishSnapshot persistence (VT-014 to 018).
40. Publisher and Manager channel-connected controls.
41. Channel profile and onboarding flow.
42. Projects and ContentBuild workflow.

## G. Editor, assets, and UI system

43. Asset Engine and final-render identity (VT-029 to 031).
44. Studio Controls contract and token reconciliation.
45. Confirmed Primitive Library and button grid.
46. SplitAccordion, split family, and Vault migrations.
47. Responsive, accessibility, and mobile certification (VT-047).

## H. Reliability and final certification

48. Correlation IDs and failure taxonomy (VT-035/036).
49. Golden-path and failure-path end-to-end tests (VT-045/046).
50. Beta security, privacy, launch operations, and final one-goal certification (VT-050).

## Suggested order

P0 first: 1, 16, 17, 18, 21, 29, 30. Then identity and YouTube (14, 15, 39), then the Gemini migration (22 to 26), then UI certification and end-to-end tests.
