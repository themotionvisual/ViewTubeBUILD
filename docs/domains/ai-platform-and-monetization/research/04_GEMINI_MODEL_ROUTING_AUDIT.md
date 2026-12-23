# Research 4: Gemini Model Landscape, Shortlist, and Routing Audit (digest)

**Date:** 2026-12-09. **Type:** summary of an external research report, not verbatim.

- Two surfaces (Developer API and Vertex) differ on retirements, regional pricing, and caching fees.
- Reported breakages: forced image model shut down, TTS preview ends 2026-12-18, 2.5 aliases reroute silently, `gemini-4-argon` ends 2026-12-15.
- Registry audit: `gemini-3.1-pro` reported not to exist. `costMultiplier` does not reflect real price ratios.
- Tasks that should not need an LLM, per the report: citation checks, CSV normalization, KPI deltas. This folder keeps tags AI-integrated by decision.
- Decision matrix scores: Hydrogen 4.28, 3.5 Flash-Lite 4.20, Neon 3.99, 3.8 Flash 3.89, Carbon 3.62, 3.1 Pro Preview 3.11.
- Three-stage availability probe and a retirement plan with canary and rollback.
- Caveat: the report's own self-critique notes Hydrogen defaults to high thinking, which can raise cost and latency. Evaluate before making it the default. Many prices are marked unverified.
