# User-Facing Brain Toolbox

Status: Initial user-facing workspace shell implemented on `feat/brain-user-toolbox-frontend-2026-12-23`.
Date: 2026-12-23

## Product boundary

The Brain Toolbox is a creator-facing application workspace. It is not the Brain Development Toolbox and must not expose internal registries, trace IDs, implementation status, raw evidence records, provider contracts, or developer diagnostics as its primary navigation.

The existing `/development` page remains the engineering workbench. Its inventory, diagnostics and evidence inspectors are internal tools. The user-facing destination is `/brain/toolbox`.

## Initial information architecture

1. **Start here** — open a Brain conversation and describe the work to accomplish.
2. **Work with your Brain** — conversation, tools/capabilities, research.
3. **Teach & personalize** — knowledge/context, personalization controls, connected services.
4. **Creator workspace** — analytics, projects, research sources.
5. **Your Brain, your choices** — clear explanation of user control and a direct route to settings.

## Implementation rules

- Reuse the existing Brain runtime, conversation, context, prompt, evidence, capability, settings and connected-service owners. Do not create parallel stores or runtime services.
- Route users into existing functional surfaces when the destination already exists. A navigation entry is not a claim that a capability is fully wired.
- Describe features in creator language. Translate internal implementation concepts into understandable outcomes and limitations.
- Keep developer diagnostics in `/development`, not in the user toolbox.
- Use canonical Studio Controls primitives for interactive controls and module hierarchy. Do not introduce a second button, input, dropdown or accordion design system.
- Keep the page full-width and responsive, with a single-column flow on narrow screens.
- Preserve existing safety boundaries: connected access does not imply action approval; publishing and other external mutations remain governed by their existing permission and confirmation flows.

## Initial implementation scope

The first slice establishes the route, workspace navigation, user-facing landing page and regression tests for product language and destination links. It intentionally reuses existing destinations rather than pretending that all Brain capabilities already have dedicated management screens.

## Next implementation waves

1. Replace generic links with dedicated user-facing feature pages where an existing route is too technical or incomplete.
2. Add a user-friendly Knowledge & Memory surface backed by the canonical context and learning owners.
3. Add a capability browser that groups actions by creator outcome and clearly labels availability without exposing registry internals.
4. Add an evidence and research experience that explains sources, confidence, gaps and user choices without presenting raw developer records.
5. Add a prompt and instruction studio only where existing prompt owners support safe editing and persistence.
6. Add a user-facing activity/history experience backed by canonical saved turns and action receipts.
7. Audit every control against the Studio Controls public primitives and verify mobile layout in a browser.

## Explicit non-goals

- Replacing or duplicating the Brain runtime.
- Creating a second evidence store, conversation store, prompt registry, capability registry or settings store.
- Exposing raw traces or internal provider contracts as user-facing features.
- Claiming that a registered, planned or connected capability is necessarily available in every user context.
- Reworking the existing developer toolbox as though it were the product UI.


## Capability discovery wave — 2026-12-23

A dedicated creator-facing capability discovery page is now added at /brain/toolbox/capabilities.

- Capabilities are grouped by creator outcomes: understand your channel, plan your next move, create better content, and keep your Brain in context.
- Labels and descriptions translate internal capability definitions into creator language. Internal IDs, evidence section names, invocation limits and registry status are not shown.
- Search reuses the canonical capability registry and its existing filter helper; no duplicate catalogue is created.
- “Prepare request” carries the existing guided prompt into /ai-brain using the existing draft handoff. It does not execute a capability or bypass Brain permissions/evidence checks.
- The page is reachable from the Brain Toolbox home and the existing Brain workspace navigation.
- Availability is described honestly: the Brain checks access and available information when the user sends a request; this page does not imply that a capability ran or is universally ready.

### Remaining product waves

1. Dedicated Knowledge & Memory workspace over canonical creator context and governed learning owners.
2. User-facing research/evidence pages that explain what supports an answer, what is missing and where information came from, without raw trace or registry views.
3. Prompt and instruction management, but only for prompt owners that support safe editing, versioning and persistence.
4. User-facing activity and conversation history over canonical saved turns and action receipts.
5. Consolidated Brain settings/connected-services navigation with clear access and approval boundaries.
6. Mobile/desktop rendered review and accessibility certification of the complete workspace.

The capability discovery slice adds no runtime, store, registry, evidence engine, tool executor or new permission state.
