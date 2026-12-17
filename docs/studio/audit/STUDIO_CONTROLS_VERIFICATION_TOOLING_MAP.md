# Studio Controls Audit — Existing Verification and Tooling Map

**Status:** Static inspection of package scripts and audit/test source; commands have not been executed in this environment.

## Existing audit commands

| Command | Current purpose / evidence | Audit implication |
|---|---|---|
| `npm run audit:confirmed-catalog` | Runs `scripts/audit/confirmed-catalog-coverage.mjs`; checks required exports, specimens, module inventory, rendered titles, family titles, and duplicate representative rows. | Reuse as the baseline catalog gate; extend only for gaps it does not cover. |
| `npm run audit:studio-primitive-registry` | Runs a TypeScript compiler-API source analyzer. | Strong foundation for export/import/consumer mapping and unresolved local import detection. |
| `npm run test:studio-primitive-registry` | Tests registry analyzer behavior. | Keep parser-based inventory deterministic and regression-tested. |
| `npm run test:studio-public-export-catalog` | Runs public export/catalog matrix tests and matrix generation. | Compare against registry analyzer; consolidate overlapping logic where appropriate. |
| `npm run test:confirmed-library-layout` | Runs layout and export/catalog matrix tests. | Existing library layout contract should remain a separate test layer. |
| `npm run test:studio-control-css-ownership` | Checks active CSS imports, retired duplicate stylesheet absence, cascade order, duplicate rule ownership, and token ownership. | Useful baseline for CSS architecture and override audit. |
| `npm run test:studio-controls-system-audit` | Runs `studio-controls-system-audit.test.mjs`. | Despite the name, this is a focused contract test, not a whole-repository audit engine. |
| `npm run test:studio-controls` | Chains token generation/diff check, Node contract tests, Vitest component tests, and several focused style/layout tests. | Use as the main Studio Controls regression gate after focused tests. |

## Important test-scope observation

The existing `studio-controls-system-audit.test.mjs` reads selected token, control, catalog, and stylesheet files. Its visible assertions cover five size tiers, generated CSS variables, shared field styling, focus text treatment, full-row width, and selected component/CSS contracts. This is valuable regression coverage, but it does not itself enumerate all public exports, discover all components, detect all CSS overrides, trace all consumers, or validate every catalog specimen.

The name should therefore be treated as a focused contract suite, not evidence that the comprehensive system audit has already been completed.

## Existing static-analysis capabilities

### Confirmed catalog coverage script

The current coverage script checks:
- The taxonomy declares a sufficiently large required export list.
- Every required export has a specimen marker.
- Every inventory title has a rendered title.
- Catalog family titles map to declared families or inventory titles.
- Representative rows are unique per state.
- A superseded duplicate catalog remains archived.

This is a useful invariant set. The audit should additionally test uniqueness of required export names, family metadata/order alignment, marker-to-public-export ownership, nested component identities, and explicit variant/state/composition classification.

### Studio primitive registry

The registry analyzer uses the TypeScript compiler API to collect:
- Local imports and named exports.
- JSX tags and library specimen markers.
- Public Studio barrel exports.
- Public export → catalog representation status.
- Catalog-only unexported symbols.
- Production and test consumers.
- Unresolved local imports and TypeScript parse diagnostics.

This is the best existing foundation for the master source inventory. Prefer extending it over building another regex-only registry.

### Public export/catalog matrix

The matrix script uses source-text export parsing and a JSX representative check. It is useful as a lightweight independent guard, but it duplicates part of the registry's responsibility. Compare both tools' results on the same checkout before deciding whether to consolidate, wrap, or retain the matrix as an independent smoke check.

## Recommended test execution order

1. `npm run audit:confirmed-catalog`
2. `npm run audit:studio-primitive-registry`
3. `npm run test:studio-primitive-registry`
4. `npm run test:studio-public-export-catalog`
5. `npm run test:confirmed-library-layout`
6. `npm run test:studio-control-css-ownership`
7. `npm run test:studio-controls-system-audit`
8. Focused component tests for tooltip, tag editor, grid, layout builder, toggles, dropdowns, counters, sliders, and split fields.
9. `npm run test:studio-controls`
10. Production build and browser verification at `/development`.
11. CPL parity probe at desktop and mobile, against the confirmed track.

## Execution limitation

GitHub source access is available, but this session does not have a checked-out working tree or a running Vite/browser session for the repository. Therefore no npm scripts, unit tests, build, browser screenshots, or CPL probe are claimed as run. Those require the repository's local/CI runtime. The exact commands and evidence needed are recorded here so results can be attached without inventing pass/fail status.
