# Research 3: AI Cost Model, Credit Architecture, and Billing Audit (digest)

**Date:** 2026-12-09. **Type:** summary of an external research report, not verbatim.

- No real usage logs exist. All volumes are assumptions across five synthetic creator scenarios.
- Exact cost formula covering uncached input, cached input, thinking, modality output, cache storage, and search queries. Pre-call token count plus post-call settlement.
- Pricing catalog schema with effective dates and a fail-closed unpriced state.
- Stripe findings: double grants from two events, no timestamp tolerance, 50,000-credit unknown-SKU fallback, split billing storage. Ten failing tests listed.
- Reserve and settle edge cases: expiry reaper, advisory lock, stream abort, overdraft floor, phase-scoped idempotency.
- Guardrails against retry storms, fallback loops, regeneration, and runaway thinking.
- The original proposed 1 credit = $0.0002 of cost. This folder replaces it with $0.01 retail credits.
- Caveat: margin tables depend on assumed volumes and a third-party-sourced price for some models.
