# Capability Route Loader Repair Checklist

**Scope:** src/app/capabilitiesRoutes.tsx and its focused regression test.  
**Branch:** brain/complete-toolbox-xray-2026-12-23  
**Merged PR:** #287 — merged by the repository owner at 4387baf153be5ff31424c908b0154957b7e80093.

- [x] RED — add a focused test proving every capability slug resolves to the actual lazy module declared by CAPABILITIES[].files.page; verify unknown slugs fail explicitly.
- [x] GREEN — make the route loader resolve the registry's canonical files.page path and return the corresponding Vite glob loader.
- [ ] VERIFY — production build passed at the merged commit. The full suite had not finished at the last captured check; focused contracts/static quality/source governance failed on unrelated Studio Controls reconstruction-library assertions. Browser-check /capabilities plus representative detail routes and confirm the route-specific test result before closing certification.

No capability is promoted from lab/hidden or marked operational by this repair. It only restores the route-to-module connection.
