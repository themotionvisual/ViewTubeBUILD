import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import BrainKnowledgeMemoryWorkspace from "./BrainKnowledgeMemoryWorkspace"

describe("BrainKnowledgeMemoryWorkspace", () => {
  it("presents knowledge and memory as creator-owned context, not internal learning infrastructure", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter><BrainKnowledgeMemoryWorkspace /></MemoryRouter>,
    )
    expect(html).toContain("What should Brain know about your work?")
    expect(html).toContain("WHAT BRAIN REMEMBERS")
    expect(html).toContain("LEARNING TO REVIEW")
    expect(html).not.toContain("IndexedDB")
    expect(html).not.toContain("BrainMemoryClaim")
    expect(html).not.toContain("reflectionTrace")
  })

  it("explains that suggestions are not automatically permanent memory", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter><BrainKnowledgeMemoryWorkspace /></MemoryRouter>,
    )
    expect(html).toContain("Suggestions stay separate until you choose to teach or approve them.")
    expect(html).toContain("Nothing is saved until you choose Teach Brain.")
  })

  it("does not imply that a channel-scoped view is available before a channel is selected", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter><BrainKnowledgeMemoryWorkspace /></MemoryRouter>,
    )
    expect(html).toContain("Select a channel to review its Brain knowledge and memory.")
  })
})
