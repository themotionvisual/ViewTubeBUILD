# VT 12 Color-Role Scope Correction — Studio Controls Excluded

**Status:** Supersedes the prior migration proposal. Do not execute the prior Studio Controls no-black migration.

## 1. Corrected governing scope

The no-black rule applies to **dashboard and widget CSS UI components and primitives**. It does **not** apply to the Studio Controls system.

Studio Controls has a separate visual system and must be assessed against its own component-specific contracts, design decisions, and regression history. Black text, borders, strokes, focus treatments, and glyph treatments in Studio Controls are not violations merely because they are black.

## 2. Effect on the prior migration proposal

The previous version of this document incorrectly extended the dashboard/widget no-black rule to Studio Controls. Its proposed migration of shared Studio tokens, `StudioControls.tsx`, Studio field/split CSS, component styles, and Studio-specific tests is therefore **out of scope and withdrawn**.

Do not:
- Replace Studio Controls black border/text/stroke roles with `--pair-a` or `--pair-b` on the basis of the dashboard/widget rule.
- Change Studio token defaults, component defaults, CSS, or tests to satisfy that mis-scoped rule.
- Treat existing black declarations in `studio-control-fields.css`, `studio-control-split.css`, or Studio primitive styles as defects without a separate Studio-specific design finding.
- Remove intentional black treatments or introduce palette-colored outlines merely to make Studio Controls conform to dashboard/widget policy.

## 3. What remains valid

The following audit practices remain valid, independent of the no-black policy:
- Trace token and CSS ownership before changing declarations.
- Preserve ordered stylesheet imports until cascade and browser evidence supports a safe change.
- Distinguish exact duplicate declarations from probable selector overlap and browser-confirmed conflicts.
- Verify contrast, focus visibility, forced-colors behavior, responsive layout, and interaction states against the relevant component's actual contract.
- Require a test-first change and before/after browser evidence for any Studio Controls behavior or visual change.

## 4. Correct policy application

When auditing dashboard/widget CSS UI components and primitives, apply the no-black rule to the actual dashboard/widget-owned surface and its styles.

When auditing Studio Controls, do not apply that rule. Record any proposed color change as a separate Studio Controls design decision and obtain explicit scope/approval before implementation.

## 5. Provenance

This document is retained to preserve the history of the earlier mis-scoped proposal and to prevent its accidental execution. It is not an active migration plan.
