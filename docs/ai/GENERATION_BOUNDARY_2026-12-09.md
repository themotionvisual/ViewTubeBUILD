# The generation boundary (task 12)

Status: implemented 2026-12-09. Owner: `src/services/brain/generationBoundary.ts`.

## What was true before

Every AI feature in the app reaches Google through `src/services/gemini.ts`. A
static scan (`npm run audit:ai-generation-callers`) finds exactly two files that
import the SDK:

| File | Direct SDK use | Why it is allowed |
| --- | --- | --- |
| `src/services/gemini.ts` | generation (`generateContent`, streaming, media) | the single generation module |
| `src/context/GeminiKeyContext.tsx` | one client construction to validate a pasted key | the key probe must not spend credits on a generation path |

That was already a good funnel. What was missing was a shared contract: each
caller built its own request object, and nothing recorded which model actually
served a call once the fallback chain had run.

## What the boundary defines

`generationBoundary.ts` exports pure data shapes, not a second runtime. The
gateway (`brain/runtime/BrainModelGateway.ts`) remains the way callers reach the
provider.

- `GenerationEnvelope` — the per-action request identity: `operationId`,
  `modality`, `requestedModel`, `capability`, optional prompt id and version,
  and passthrough `metadata`.
- `ProviderUsage` — input and output tokens, optional `mediaUnits` for
  priced-by-unit modalities, and an `estimated` flag that stays true whenever the
  numbers did not come from the provider.
- `GenerationReceipt` — `requestedModel` alongside `servedModel`, the API surface
  used, the usage report, and an `estimated` marker. The distinction is the
  point: the model you asked for and the model that answered are separate facts.
- `GOVERNED_OPERATIONS` — the registry naming one owner module per modality
  (`text.generate`, `structured.generate`, `image.generate`, `video.generate`,
  `tts.synthesize`, `audio.transcribe`).
- `DIRECT_PROVIDER_FILES` — the two-file allowlist above, each with a reason.

`gemini.ts` records a receipt for every text generation via
`recordGenerationReceipt`, and `recentGenerationReceipts()` / `findGenerationReceipt()`
expose them to the Brain surface and to support. The store is an in-memory ring
capped at 50 entries. It is deliberately not persisted: durable provenance
belongs with the operation record in the account store, not in local storage.

## What is enforced

`src/services/brain/__tests__/generationBoundaryGuard.test.ts` walks `src/` and
fails when:

- a file outside `DIRECT_PROVIDER_FILES` constructs a provider client,
- a file outside the allowlist calls a generation or embedding endpoint,
- an allowlist entry has no stated reason,
- an owner module in `GOVERNED_OPERATIONS` does not exist, or
- two modules claim the same modality.

The guard is intentionally static and dependency-free so it cannot be silenced
by a runtime flag.

## Known gaps

- Image, video, TTS and transcription callers still pass their own request
  objects to the SDK; they are registered as governed operations but do not yet
  emit receipts. Text generation is the only path that records provenance today.
- The receipt ring is per tab. Cross-session provenance requires writing the
  receipt into the operation record, which is task 18's ingestion work.
