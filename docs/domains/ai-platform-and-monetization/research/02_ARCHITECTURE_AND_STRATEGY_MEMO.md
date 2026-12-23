# Research 2: AI Architecture, Model Control, and Billing Strategy (digest)

**Date:** 2026-12-09. **Type:** summary of an external research report, not verbatim.

- Decision: no raw model or sampling controls for users. Named tiers only after reserve and settle billing ships. Server-side BYOK for the highest plan.
- Seven-state key state machine: empty, saved, validating, provider-verified, degraded, invalid, revoked.
- Credential threat model: browser keys and `VITE_*` keys are critical risks. Rotate any key ever bundled.
- Gateway: 7 server stages, 65 call sites in four migration waves, parity tests before cutover.
- SDK: upgrade to the 3.x line (Node 22, API v1 default). Interactions API has retention and served-model reporting caveats. 3.8.0 not confirmed on npm.
- Observability: OpenTelemetry GenAI conventions, Langfuse.
- Red team: single-vendor churn and custom ledger cost. Alternatives: a multi-provider gateway or coarse action allowances.
- Caveat: several findings rest on forum posts and third-party trackers. Ten open questions for the team are listed in the original.
