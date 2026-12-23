# Research 1: Governed Prompt Architecture and Evaluation Plan (digest)

**Date:** 2026-12-09. **Type:** summary of an external research report, not verbatim. Original is held by the project owner.

- Proposes a v4 `prompt-registry.json` with owner, constitution version, schema reference, golden fixtures, thresholds, and model settings.
- Proposes a 7-clause Prompt Constitution: evidence-only claims, missing stays missing and zero stays zero, provenance labels, conflict handling, no external side effects, creator-text immutability, untrusted input isolation.
- Proposes four canonical prompts (strategist chat, diagnostic analyst, keyword intelligence, comment copilot) and 24 golden fixtures.
- Evaluation: promptfoo as a fail-closed CI gate, Langfuse for tracing, cross-family judge calibrated on human labels, dual-pass order swapping.
- Gemini 4 implicit caching needs a prefix of at least 4,096 tokens.
- Caveat: the researcher did not see the full registry or prompt bodies. Treat the consolidation as a hypothesis until an inventory is done.
