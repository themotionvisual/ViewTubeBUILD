# Studio Controls work system

**Last Edited:** 2026-12-12  
**Domain Authority:** `docs/domains/STUDIO_CONTROLS.md`  

Single operating system for all Studio Controls work (primitives, studio CSS, tokens, catalog, Layout Builder, standalone library, skills, docs). It is a **projection of, and subordinate to,** the existing authorities. It creates no new design authority. The bounded owner and scope are defined by [Studio Controls Domain Authority](../../domains/STUDIO_CONTROLS.md); this work system owns only its task workbook, idea lanes, and pass receipts.


## Active comprehensive audit

The current system-wide audit is tracked as workbook task **STUDIO-55**, with evidence in `receipts/2026-12-12-STUDIO-55-comprehensive-system-audit.md` and implementation/documentation on PR #81. It is intentionally still `in-progress`; current-head CI, generated CSS report inspection, and browser verification are required before closure.

## Sovereign order (highest wins; same-level conflicts go to the human)

1. **The user's explicit current instruction** for the exact concern (screenshots, notebook photos and typed requests count; record them verbatim in the receipt).
2. `docs/ui/STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md` — ownership, precedence, change control.
3. Canonical tokens: `src/studio-ui/tokens.ts` -> generated `studio-control-vars.generated.css` (never hand-edit generated output).
4. Production primitives: `src/studio-ui/primitives/` and the public exports in `src/studio-ui/index.ts`.
5. Production styles: `src/styles/studio-control-*.css` (source of the layered cascade).
6. `docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md` — defaults and registered exceptions.
7. The **workbook** `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md` — contracts by family and the narrative of decisions.
8. This system: the task ledger, idea lanes and receipts (state and evidence, not design rules).
9. Evidence only, never authority: `docs/studio/component-library/library.html`, archived donors, screenshots, branches, transcripts.

Outside Studio: the global ViewTube authorities in `CLAUDE.md` (Constitution, Product Architecture, Task Authority, Verification) still govern. Workbook task IDs are **not** canonical Task Index IDs; Task Authority alone commits canonical task state.

## Files

| File | Role | Edit rule |
|---|---|---|
| `AGENT_PROMPT.md` | The prompt/protocol every agent follows for Studio Controls work | Change only with a receipt |
| `tasks.json` | Machine-readable task ledger (STUDIO-NN, status, commits, receipt) | Update status only with evidence |
| `ideas.json` | Two separate idea lanes: `code` and `workflow`, each macro -> micro | Append; promote to a task by adding a ledger row |
| `receipts/` | One file per work pass: pre-work (OPEN) then post-work (CLOSED) | Create **before** touching code; never delete |
| `receipts/_TEMPLATE.md` | Receipt skeleton | — |
| `scripts/audit/studio-work-system.mjs` | Validator + receipt gate (`npm run audit:studio-work`) | — |

## Lifecycle of one pass

1. Pick or add a ledger task (`tasks.json`). New user requests become tasks or ideas first.
2. Copy `receipts/_TEMPLATE.md` to `receipts/YYYY-MM-DD-<task>-<slug>.md` with `Status: OPEN`; fill the pre-work block (prompt verbatim, target, branch/HEAD, authorities read, prior art checked, files likely touched, acceptance criteria). Save it before any code edit so a session that dies mid-task leaves a recoverable record.
3. Do the work on a feature branch; touch the narrowest canonical owner.
4. Verify (tests, build, runtime, **before/after screenshots that you open and analyze**).
5. Close the receipt (`Status: CLOSED`, commit hash, files, verification, screenshots, remaining, next action), update the ledger row, commit docs together with code.
6. Run `npm run audit:studio-work` (validates ledger/receipts and, with `-- check`, that studio code changes carry a receipt).
