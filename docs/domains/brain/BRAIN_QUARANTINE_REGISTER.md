# Brain Quarantine Register

**Status:** ACTIVE · no deletions authorized  
**Parent:** [Brain domain authority](../BRAIN.md)  
**Procedure:** [Foundation & Onboarding Consolidation](./FOUNDATION_AND_ONBOARDING_CONSOLIDATION.md)

| Candidate | Current status | Required proof before quarantine | Disposition |
|---|---|---|---|
| `AI_BRAIN_INTAKE_QUESTIONS` / `AiBrainCreatorProfile` | Legacy compatibility in `aiBrainContext.ts` | All imports/callers, saved payloads and migration coverage | Retain as adapter |
| Channel Context Intake API/page/store | Registered capability; API scaffold and save throws | Route registry, navigation, feature flags, imports, tests and user-facing entry points | Retain pending route decision |
| Evidence Quality Validation API/page/store | Scaffold endpoint; canonical `BrainEvidenceQuality` exists | Route/import/caller check and proof replacement UI is available | Retain pending caller check |
| Old onboarding docs/counts | Contradictory historical counts and intake descriptions | References updated; generated docs refreshed | Correct current docs, preserve history |
| Capability evidence map | Older generated inventory | Rebuild script, source coverage and check mode | Regenerate in later verified pass |

## Required record fields

Original path and owner; purpose and classification; reason; replacement and proof; imports/routes/flags/tests/data dependencies; migration implications; focused tests/typecheck/build; recovery instructions and source commit; approval, target release and removal commit.

A candidate is not unused merely because one search has no result. Check static and dynamic imports, route tables, generated manifests, feature flags, tests, docs and runtime entry points. Quarantine is reversible and temporary, not a permanent duplicate source tree.
