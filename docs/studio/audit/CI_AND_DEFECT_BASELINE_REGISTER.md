# Studio Controls CI and Defect Baseline Register

**Status:** Baseline CI failures confirmed from GitHub Actions logs; catalog, CSS, and Studio-specific typecheck fixes committed on the audit branch and pending verification  
**Baseline commit:** `375f18cb8c7efb56c7082359e071070d9aa2c286`  
**Baseline workflow:** ViewTube release gates, run #790 (`48907713738`)  
**Audit PR:** #81 — draft  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`

## 1. CI summary

The baseline workflow on commit `375f18cb8c7efb56c7082359e071070d9aa2c286` completed with an overall failure.

| Job | Result | Relevance |
|---|---|---|
| Production build | Pass | App build completed |
| Local smoke | Pass | Smoke checks completed |
| Studio primitive registry | Pass | 4 tests passed |
| Component grid CSS | Pass | 2 tests passed |
| Source governance | Fail | Confirmed catalog coverage audit failed |
| Focused contracts | Fail | Split foundation field-shell contract failed |
| Static quality | Fail | TypeScript errors, including Studio Controls |
| Full suite | Fail | Server AI-credit/provider-usage test failures |
| Gemini governance | Pass | Not a Studio Controls failure |
| Calendar contracts | Pass | Not a Studio Controls failure |
| Conversation handoff | Pass | Not a Studio Controls failure |
| Brain quality loop | Pass | Not a Studio Controls failure |

The production build passing does not mean typecheck, source governance, or focused tests pass.

## 2. Confirmed catalog coverage failure

**Severity:** P1  
**Status:** Confirmed baseline failure; implementation pending

The `audit:confirmed-catalog` job failed the check:

`every public export is catalogued or explicitly excluded`

The exact missing exports reported by CI were:

- `StudioLabeledDoubleSideToggle`
- `StudioBarToggleTooltip`
- `StudioTagEditorBox`

The source inspection found:
- All three are public exports.
- All three have real component implementations.
- All three have specimen implementations in `StudioConfirmedNewDesignSpecimens.tsx`.
- That specimen component is not imported or rendered by `StudioHubConfirmedPrimitiveCatalog.tsx` or `ToolboxUIReferenceLibrary.tsx`.
- The audit script and Vitest coverage test omit this specimen file from their specimen-source lists.

Additional current-source context:
- `StudioBarToggleTooltip` is also nested in the rendered Bar Toggle implementation, but its independent populated/empty-track states are not represented by a dedicated active specimen.
- `StudioTagEditorBox` is now used as the outer building block of `StudioTagInputEditor`. The Tag Input Editor has its own wrapper marker in the catalog, but its standalone box design still has no independent specimen in the active confirmed catalog.
- `StudioLabeledDoubleSideToggle` has its own specimen in the disconnected module and is not represented by the active confirmed catalog.

This is not merely a missing taxonomy label. The specimen code exists but its module is disconnected from the active library render path.

**Branch change:** The audit branch now imports and renders `ConfirmedNewDesignSpecimens` inside the Direct Representatives module, adds the three exports to `CONFIRMED_CATALOG_REQUIRED_EXPORTS`, and updates both coverage audits and their tests to include the specimen source and require catalog reachability. This preserves the actual component specimens rather than hiding them in non-specimen exceptions.

**Verification state:** The integration is committed but has not yet been run through CI. It must pass both `audit:confirmed-catalog` and the public-export/catalog matrix before closure. Do not add the exports to the non-specimen exception list merely to silence the failure.

## 3. Split-field root background contract failure

**Severity:** P1  
**Status:** Minimal fix committed; pending CI verification

The focused-contracts job failed:

`scripts/audit/studio-split-foundation.test.mjs`  
Test: `split buttons have one perimeter owner and editable split fields keep transparent shells`

The assertion requires the field stylesheet to contain a transparent background rule for both outer shell selectors:

- `.vt-studio-split-text-input`
- `.vt-studio-side-text-counter`

The stylesheet had transparent inner field-slot rules and a filled input surface, but lacked the explicit transparent outer-shell rule required by the existing contract.

**Change made on the audit branch:** Added a narrowly scoped rule to `src/styles/studio-control-fields.css` so the outer shell stays transparent and the input itself owns the field fill.

**Branch change:** The explicit outer-shell transparency rule is committed in `src/styles/studio-control-fields.css`.

**Verification state:** The existing test failed on the baseline. The fix has been committed to the audit branch but no new CI result has yet verified it.

## 4. Studio-specific TypeScript errors

**Severity:** P1/P2  
**Status:** Confirmed from baseline typecheck log; targeted fixes committed, pending verification

The baseline `npm run typecheck` output includes these Studio-specific errors:

| File | Error | Initial interpretation |
|---|---|---|
| `src/studio-ui/index.ts` lines 146 and 162 | Duplicate identifier `StudioVideoOption` | Two source modules export the same type name through the public barrel; reconcile the type contract and export one canonical symbol or intentionally alias the other |
| `src/studio-ui/primitives/StudioLayoutBuilder.tsx` line 130 | Five-tier control size passed to `StudioTextAreaSize`, which rejects `micro` | Builder size contract is broader than textarea's supported sizes; map/clamp intentionally or broaden textarea only if supported |
| `StudioLayoutBuilder.tsx` lines 140–142 | Missing required `checked` prop for `StudioRadio` and `StudioCheckbox` | Builder specimens do not satisfy controlled choice-control APIs |
| `src/studio-ui/primitives/StudioSquareIconButtonInteraction.test.tsx` lines 264 and 270 | Cannot find names `root` and `host` | Test setup/scope regression; inspect test block and intended DOM references |
| `src/studio-ui/primitives/StudioValueToggles.tsx` line 303 | Number passed where literal type `4` is required | Word-counter option-count parameter has been inferred too narrowly from the default tuple length |
| `src/studio-ui/primitives/StudioWordCounter.test.ts` line 32 | Literal `1` rejected where `4` is required | Same overly narrow option-count signature is exposed by a one-option test |

**Branch changes:** The audit branch now removes the duplicate `StudioVideoOption` type from `StudioDashboardPrimitives` and keeps the richer dropdown type as the single public export; changes `StudioChoiceProps.checked` to optional to match the component's existing uncontrolled-state implementation; maps the Layout Builder's unsupported Micro textarea tier to Mini; widens the word-counter option-count parameter to `number`; and adds local React root/host setup to the square-icon-button group test.

The duplicate type export and word-counter literal inference were consolidation/API defects, not just isolated compiler warnings. All changes are committed but still require typecheck and focused-test verification.

## 5. Non-Studio TypeScript errors

The same baseline typecheck also fails outside the Studio Controls scope, including:

- `src/services/brain/OpportunityEvidenceAdapter.test.ts`: `targetDirection` string values do not satisfy the literal union.
- `src/services/generationStore.test.ts`: unsafe null-to-`CustomEvent` casts.
- `src/views/__tests__/AIBrainCommandInterface.test.tsx`: two imported exports are not exported by the target module.
- `src/views/developmentPathCatalog.ts`: `href` is accessed on union members that do not define it.
- `src/views/settings/ChannelContextSettingsSection.test.tsx`: missing `@testing-library/react` module/type declarations.

These are logged as repository-wide CI blockers, not Studio Controls defects. They should be assigned to their owning domains rather than silently folded into this Studio audit.

## 6. Full-suite test failures outside Studio Controls

The baseline `npm test` job reported 4 failures:

- Three `server/account-credit-reservations.test.mjs` cases fail with `AI credit settlement exceeded the reserved ceiling.`
- One `server/ai-provider-usage.test.mjs` case fails because the thrown message says `non-negative safe integer` while the assertion expects `non-negative safe integers`.

These are outside Studio Controls but block the full repository test suite. Keep them visible in the overall CI baseline and route them to the AI billing/provider-usage workstream.

## 7. Prioritized Studio fix queue

1. **P1 — Catalog integration:** verify the new specimen-module integration and resolve the three public-export coverage failures.
2. **P1 — Split field root transparency:** rerun the focused split foundation contract against the branch fix.
3. **P1 — Typecheck:** verify the canonical video-option type, optional choice state, and textarea tier mapping.
4. **P2 — Test integrity:** verify the square-icon-button group test's isolated React root/host fixture.
5. **P2 — Word-counter API:** verify the widened option-count parameter preserves one-option behavior.
6. **P2 — Verify complete CI:** rerun the full suite and separate Studio failures from the non-Studio baseline blockers.

## 8. Verification ledger

| Item | Baseline evidence | Branch change | Verified? |
|---|---|---|---|
| Three public exports missing from confirmed coverage | `audit:confirmed-catalog` failure | Integrated specimen module; required list, audits, and reachability tests updated | Pending |
| Split shell transparent background contract | Focused split test failure | Added root transparent rule in `studio-control-fields.css` | Pending |
| Duplicate `StudioVideoOption` export | Typecheck failure | Removed duplicate; dropdown type remains canonical | Pending |
| Layout Builder prop/type errors | Typecheck failure | Choice checked state made optional; textarea Micro maps to Mini | Pending |
| Square icon interaction test undefined variables | Typecheck failure | Added local root/host fixture to group test | Pending |
| Word-counter literal type mismatch | Typecheck failure | Widened `optionCount` to `number` | Pending |
| Non-Studio type errors | Typecheck failure | None | No |
| AI credit/provider usage failures | Full-suite test failure | None | No |

No item is marked fixed or verified based solely on this static audit. The new branch needs CI evidence before closure.


## 9. Audit-branch CI findings from run #854

**Run:** 48910003922  
**Tested commit:** `6c2dea94a96afccb56b07653d9e786d370c753c2`  
**Important limitation:** This run predates several later audit commits. It is evidence for that tested commit only, not a current-head result.

| Job | Result | Finding |
|---|---|---|
| Production build | Pass | Build completed on the tested commit |
| Local smoke | Pass | Smoke checks completed |
| Calendar contracts | Pass | Not a Studio Controls failure |
| Gemini governance | Pass | Not a Studio Controls failure |
| Brain quality loop | Pass | Passed on the tested commit |
| Conversation handoff | Pass | Not a Studio Controls failure |
| Source governance | Fail | New CSS variable parser had an invalid regular expression; corrected on a later commit |
| Static quality | Fail | Wrong component displayName in the new specimen module; corrected on a later commit. Brain composer consumer contract also failed typecheck; addressed by making the dock action contract layout-aware. Remaining failures are outside Studio Controls |
| Focused contracts | Fail | Split badge family stylesheet still declared a perimeter already owned by StudioSplitShell; duplicate border/radius/overflow rule removed on a later commit |
| Full suite | Fail | Same three AI credit reservation ceiling failures and one provider-usage error-message mismatch recorded in the baseline |

### Later branch corrections (not yet verified by a fresh run)

1. Corrected the PostCSS variable-reference regex from double-escaped backslashes to a valid regex literal.
2. Corrected `ConfirmedNewDesignSpecimens.displayName` to reference the actual exported component name.
3. Removed the duplicate split-badge root perimeter rule from `studio-control-split.css`; the shared `StudioSplitShell` remains the single perimeter owner.
4. Changed `StudioChatComposerDockProps` into a layout-aware contract: `inline-actions` requires the trailing action, while `toolbar-actions` may omit it when the composition owns its action inside the field. Added a focused test for the no-dock-action toolbar case.

The current branch still requires a fresh typecheck, source-governance run, focused-contract run, and browser verification. Do not treat the later commits as verified until those checks run against the latest head.


### Audit-report self-check corrections

During review of the newer report generator, additional issues were caught before a fresh CI run:
- The CSS @import URL and protocol-relative URL regexes had the same double-escaping problem as the var() regex; both are now corrected.
- The Markdown report renderer now defines the declaration, stylesheet, CSS import, collision, and parse-error row sets and has a test that renders the full report.
- Public export coverage now uses the complete reachable catalog module graph, including nested specimen wrappers, rather than only the top-level catalog file.
- Public implementation mapping is restored as structured data and the Markdown report renders the resolved implementation and re-export chain.

These corrections are committed after run #854 and remain unverified by a current-head workflow.
