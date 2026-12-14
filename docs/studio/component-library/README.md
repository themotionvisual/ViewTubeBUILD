# Studio component library (standalone HTML)

`library.html` is a self-contained build of the real Studio Hub confirmed catalog
(`StudioHubConfirmedPrimitiveCatalog`): the Representatives section first, then every family.
`entry.tsx` only mounts that component, so added/removed designs follow the source automatically; nothing is redrawn.
`chrome.*` is the page shell (search, jump nav, uniform split-icon fit); `build.mjs` / `tw.mjs` / `assemble.mjs` build it.
Rebuild from this folder: `node build.mjs && node tw.mjs && node build.mjs && node assemble.mjs`
(paths are repo-relative; `@` aliases `src/`). `lucide-stub.jsx` and `phosphor-stub.jsx` are offline icon stand-ins,
so rebuild against the real icon packages for exact glyphs. `out/`, `meta.json` and `tw.css` are build artifacts and are not committed.
Build is a reproduction aid and does not replace the production catalog.

The latest `b53c2bf9` standalone library donor has been consolidated into `library.html` as the
single standalone survivor. The prior standalone source is preserved at
`archive/removed/docs/studio/component-library/library-before-2026-12-05.html`.
This HTML is evidence/specimen material, not production authority; production exports and the
Studio source hierarchy remain canonical.
