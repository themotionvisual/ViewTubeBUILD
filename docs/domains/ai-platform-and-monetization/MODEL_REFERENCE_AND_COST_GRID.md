# Model Reference and Cost Grid

**Date:** 2026-12-09 (updated 2026-12-10)
**Visibility:** INTERNAL.
**Basis:** post-2027-01-01 Developer API prices unless noted. Reference call: 4,000 input and 1,000 output tokens. Credits shown at markup 4.0. Figures come from the research reports, a 2026-12-09 web check, and a 2026-12-10 check of Google's pages for 3.5 Flash-Lite. Verify before use.
**Policy (2026-12-10):** the floor is `gemini-3.5-flash-lite` and `gemini-3.5-flash`. No Gemini 3.1 model is used anywhere. See `MODEL_FLOOR_AND_BYOK_POLICY.md`.

## 1. Text and reasoning models

| Model | Input / Output per 1M | Cost per call | Multiple of 3.5 Flash-Lite | Credits | Status |
|---|---|---|---|---|---|
| 3.5 Flash-Lite | $0.30 / $2.50 | $0.0037 | 1.0x | 2 | Floor. GA 2026-07-21. Price on Google AI Studio docs and the DeepMind model card |
| 3.5 Flash | $1.50 / $9.00 | $0.0150 | 4.1x | 6 | Floor. Third-party price. Reported deprecated and routed to 3.6 Flash on the Developer API. Vertex lists GA with retirement 2027-05-19 or later. Probe before use |
| 3.6 Flash | $1.50 / $7.50 | $0.0135 | 3.6x | 6 | Not targeted. Reported Vertex retirement 2027-01-28 |
| 3.7 Flash | $1.50 / $7.50 | $0.0135 | 3.6x | 6 | Not targeted. Routes to 3.8 on Developer API. Reported Vertex retirement 2027-01-28 |
| 3.8 Flash | $1.50 / $7.50 | $0.0135 | 3.6x | 6 | Transitional. Price doubled from intro on 2027-01-01 |
| 3.9 Flash | none | n/a | n/a | n/a | No official model found |
| 4 Hydrogen | $1.50 / $7.50 (cache read $0.075) | $0.0135 | 3.6x | 6 | Free tier allowed. Minimal thinking unsupported |
| 4 Neon | $3.00 / $15.00 (cache read $0.15) | $0.0270 | 7.3x | 11 | Paid tier only |
| 4 Carbon | $4.00 / $20.00 (cache read $0.20) | $0.0360 | 9.7x | 15 | Paid tier only. Not exposed to users |
| 4 Argon | $4.00 / $20.00 | n/a | n/a | n/a | Deprecated 2026-12-15 and routes to Carbon |

Banned and removed from this grid: every Gemini 3.1 model (`gemini-3.1-flash-lite`, `gemini-3.1-pro-preview`, `gemini-3.1-pro`). Input-price multiples against 3.5 Flash-Lite: 3.5 Flash 5x, 3.6 to 3.8 Flash 5x, Hydrogen 5x, Neon 10x, Carbon 13.3x. Output multiples: 3.6x, 3x, 3x, 6x, 8x.

## 2. Specialist models (credits at 4.0)

| Use | Unit price | Credits | Status |
|---|---|---|---|
| Image, Nano Banana 2.1 and Nano Banana 3 | none verified on the Developer API | UNPRICED | Blocked from hosted credits until priced |
| Image, `gemini-3-pro-image`, 1K-2K / 4K | $0.134 / $0.24 | 54 / 96 | Vertex price. Older family. Not routed until decided |
| Transcription, 3.5 Transcribe | $0.005 per minute | 2 per minute | Reported |
| TTS, 3.8 Flash-Lite | about $0.018 per minute after the January change | 8 per minute | Estimate from reported $12 per 1M audio tokens |
| Search grounding | $0.014 per query after a shared 5,000 per month | 6 per query | Reported |
| Embeddings, decision-1, video generation, live | none verified | UNPRICED | Blocked from hosted credits until priced |

The earlier Vertex rates for the 3.1 image models are removed because those IDs are banned.

## 3. Worked examples (credits at 4.0)

- Tag generation plus ranking on 3.5 Flash-Lite: about 3 credits grouped.
- Deep Audit on Neon, 50k in and 8k out: typical $0.286 or 115 credits. Low $0.127 or 51. High $0.763 or 306.

## 4. Recommended model updates

1. Image route: `gemini-3.1-flash-image-preview` is reported shut down (2026-06-25). Move to `gemini-nano-banana-2.1` (default) or `gemini-nano-banana-3` (pro) after a probe and a verified rate. No 3.1 image IDs.
2. Text and fast text: use `gemini-3.5-flash-lite` as the default and floor.
3. Thinking and analysis: replace the forced `gemini-3.1-pro-preview` default with Hydrogen (Expert) and Neon (Genius) after evaluation.
4. Delete every `gemini-3.1*` ID, including `gemini-3.1-pro`. Keep only verified IDs.
5. Video and audio: replace `gemini-3-flash-preview` with `gemini-3.5-transcribe` for speech, Hydrogen or 3.5 Flash-Lite for media analysis, and `gemini-omni-1.2-flash` for video generation.
6. TTS: `gemini-3.8-flash-lite-tts` or `gemini-3.8-flash-tts`. Never `gemini-3.1-flash-tts-preview`.
7. Do not target 3.6 or 3.7 Flash (reported Vertex retirement 2027-01-28).
8. Pin concrete IDs. Remove 1.5, 2.0, and 2.5 aliases (2.5 reroutes silently since 2026-12-01).
9. Omit temperature, topP, and topK on 3.6+ and Gemini 4. Check `thinkingLevel` values per model (minimal is unsupported on Hydrogen, Neon, and Carbon).
10. `@google/genai` is 1.46.0. Whether the Interactions API needs 3.8.0 is unconfirmed on npm. Verify first. The 3.x line needs Node 22 and defaults to API v1.
11. Before routing to `gemini-3.5-flash`, confirm with a probe that it is served as itself on the target surface, and decide where it sits in the tiers.
