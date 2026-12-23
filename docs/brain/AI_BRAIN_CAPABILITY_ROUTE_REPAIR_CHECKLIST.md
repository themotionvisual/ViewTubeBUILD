# Capability Route Loader Repair Checklist

**Scope:** `src/app/capabilitiesRoutes.tsx` and its focused regression test only.  
**Branch:** `brain/complete-toolbox-xray-2026-12-23`

- [ ] RED — add a focused test proving every capability slug resolves to the actual lazy module declared by `CAPABILITIES[].files.page`; verify unknown slugs fail explicitly.
- [ ] GREEN — make the route loader resolve the registry's canonical `files.page` path and return the corresponding Vite glob loader.
- [ ] VERIFY — run the focused Vitest test, relevant typecheck/build, inspect the PR CI result, and browser-check `/capabilities` plus representative detail routes.

No capability is promoted from lab/hidden or marked operational by this repair. It only restores the route-to-module connection.
