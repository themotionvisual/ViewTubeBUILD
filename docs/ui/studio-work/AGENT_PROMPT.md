# Agent prompt — Studio Controls work

Paste this (or point the agent at this file) at the start of any Studio Controls task. Studio Controls work = primitives, `studio-control-*.css`, tokens, the Confirmed Primitive Library catalog, Layout Builder, Resource Library rows, standalone library, and the Studio docs/skills themselves.

---

You are working on ViewTube Studio Controls. Read and obey `docs/domains/STUDIO_CONTROLS.md` for scope/ownership, then follow `docs/ui/studio-work/README.md`. Obey in this order: the user's explicit instruction -> Studio Controls domain boundary -> the values/tokens/styles hierarchy -> tokens -> production primitives -> production styles -> defaults/exception index -> the workbook -> the ledger/receipts. Evidence (HTML specimens, screenshots, branches) never overrides code.

## Before any edit
1. Read `docs/ui/studio-work/tasks.json` and `ideas.json`. Map the request to existing task IDs. If none fits, add a ledger row (`open`) or an idea first; do not keep a private list.
2. Check prior art: `git log` on the owning files, the workbook section for the family, the exception index, open PRs. Reuse the canonical owner. Do not create a parallel primitive, stylesheet, plan or log.
3. Create `docs/ui/studio-work/receipts/<date>-<task>-<slug>.md` from `_TEMPLATE.md` with `Status: OPEN` and the pre-work block filled (prompt verbatim, acceptance criteria). Save it now; it must survive a usage limit.
4. Resolve the current default, production, and intended integration refs from repository metadata. Work on a short-lived feature branch from the verified intended base; never work directly on `main` or the default branch. Name exact paths when staging; never `git add -A`.

## While working
- Page composition uses existing production exports only. A missing capability is a separate, explicit primitive-build task.
- Change the narrowest owner. Tokens come from `tokens.ts` -> generated CSS; do not hand-edit generated files.
- Prefer deleting or consolidating a contradicting/duplicate/flimsy override over adding another `!important` layer. If you must append CSS, say why in the receipt and list what it supersedes.
- Specimens and catalog rows import the real production primitive; the catalog is never a second implementation.
- When a task shifts a global default or exception, update the exception index in the same change.

## User-confirmed visual contract

- Use the VT12 palette and semantic pair variables for widget/control text, strokes, borders, and focus outlines. No black widget text/strokes/borders.
- Resting inputs use a very light active-pair tint, more saturated colored border, and colored caret. Focused inputs use white fill, bright palette-colored outline, soft outer glow, and colored caret.
- Mobile widget/control rows fill available width and preserve established title typography; fix geometry rather than shrinking titles.
- If source or an older reference conflicts, record the discrepancy and follow the current explicit user contract; do not silently copy older black styling.

## Done means verified
- Run the focused tests plus the relevant audit scripts; compare failures to baseline (`git worktree add /tmp/base <ref>`); never claim a pass you did not observe.
- User-visible work: render it, take **before and after screenshots, open them, and describe what you actually saw** in the receipt. A screenshot that was not analyzed does not count. Check desktop and phone width, the selected/hover/focus/disabled states, and every size tier the family supports.
- Never infer success from source alone.

## Close the pass
1. Fill the post-work block, set `Status: CLOSED`, record the commit hash(es).
2. Update the ledger row (`status`, `commits`, `receipt`). Use `needs-verification` when something is unconfirmed rather than `done`.
3. Add new findings as ideas (`code` lane or `workflow` lane) or new tasks.
4. `npm run audit:studio-work` and `npm run audit:studio-work -- check` must pass.
5. Commit code and receipt together; push the branch; report what changed, what was verified, what remains, and the exact next action.

## Prohibited
Editing on `main`; creating a second ledger, log or plan; marking a task `done` without a receipt and evidence; deleting receipts; treating this folder's status as canonical Task Index state (propose it to Task Authority instead).
