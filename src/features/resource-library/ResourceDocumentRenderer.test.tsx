import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ResourceDocumentRenderer } from "./ResourceDocumentRenderer"
import { RESOURCE_LIBRARY_ENTRIES } from "./resourceLibraryRegistry"
import type { ResourceLibraryEntry } from "./resourceLibraryRegistry"

describe("ResourceDocumentRenderer checklist blocks", () => {
  it("renders each Markdown checklist block as one Studio Resource Checklist module", () => {
    const resource = {
      id: "publishing-preflight-test",
      title: "Publishing Preflight",
      shortTitle: "Publishing Preflight",
      category: "Publishing",
      format: "markdown",
      status: "published",
      description: "A pre-publication checklist.",
      readTime: "8 min",
      difficulty: "Beginner",
      updatedAt: "2026-12-18",
      tags: ["publishing"],
      secondaryCategories: [],
      sourcePath: "src/features/resource-library/resources/publishing-preflight-test.md",
      accentPaletteIndex: 0,
      markdown: `---
title: Publishing Preflight
---

# Publishing Preflight

## Before Release

- [ ] Confirm the final export.
- [x] Check visibility and schedule.
`,
    } as ResourceLibraryEntry

    const html = renderToStaticMarkup(<ResourceDocumentRenderer resource={resource} />)
    expect(html).toContain('data-vt-studio-resource-checklist="true"')
    expect(html).toContain("Confirm the final export.")
    expect(html).toContain("Check visibility and schedule.")
    expect(html).not.toContain("vt-studio-checkbox-card")
    expect(html).not.toContain("ADD A TASK")
  })
})
