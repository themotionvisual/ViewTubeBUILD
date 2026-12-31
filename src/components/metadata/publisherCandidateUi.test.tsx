// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot } from "react-dom/client"
import { describe, expect, it, vi } from "vitest"
import {
  createPublisherMetadataCandidatesFromSeoResult,
  createPublisherMetadataCompleteSetsFromSeoResult,
} from "../../services/publisherMetadataCandidates"
import type { SeoResult } from "../../types"
import { PublisherCompleteSetsPanel } from "./PublisherCompleteSetsPanel"
import { PublisherFieldCandidateDropdown } from "./PublisherFieldCandidateDropdown"

const seoResult = (): SeoResult => ({
  analysis: "Grounded package",
  filenames: { video: "video.mp4", thumbnail: "thumb.png" },
  titleSets: [
    { title: "How to package a video for search", thumbnailPrompt: "studio desk", thumbnailText: "PACKAGE", description: "Search-led description for the first set.", tags: "search, packaging" },
    { title: "The packaging mistake most creators miss?", thumbnailPrompt: "warning card", thumbnailText: "MISTAKE", description: "Curiosity-led description for the second set.", tags: "curiosity, packaging" },
  ],
  description: "A complete publishing description that is long enough to score as a usable draft for the active project.",
  tags: "viewtube, publishing, metadata, titles, description",
  category: "22",
  pinnedComment: ["Pin this"],
  communityPost: ["Post this"],
  shortsScript: "",
  educationMoments: "",
  social: { twitter: "", email: "" },
})

const mount = (node: React.ReactNode) => {
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  act(() => root.render(node))
  return {
    host,
    click: (label: string) => {
      const button = [...host.querySelectorAll("button")].find(item => item.textContent?.trim() === label)
      if (!button) throw new Error(`Missing button ${label}`)
      act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })))
    },
    unmount: () => {
      act(() => root.unmount())
      host.remove()
    },
  }
}

describe("Publisher candidate UI", () => {
  it("applies a field candidate from Preview/Apply without saving", () => {
    const candidates = createPublisherMetadataCandidatesFromSeoResult({
      result: seoResult(),
      field: "title",
      sourceSetId: "set-ui-1",
    })
    const onApply = vi.fn()
    const onSave = vi.fn()
    const view = mount(
      <PublisherFieldCandidateDropdown
        field="title"
        candidates={candidates}
        currentValue="Working title"
        canSave
        onApply={onApply}
        onSave={onSave}
      />,
    )
    try {
      view.click("Preview")
      expect(view.host.textContent).toContain(candidates[0].value)
      view.click("Compare")
      expect(view.host.textContent).toContain("Working title")
      view.click("Apply")
      expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ field: "title", value: candidates[0].value }))
      expect(onSave).not.toHaveBeenCalled()
    } finally {
      view.unmount()
    }
  })

  it("applies all or selected complete-set fields into working inputs only", () => {
    const sets = createPublisherMetadataCompleteSetsFromSeoResult({
      result: seoResult(),
      sourceSetId: "set-ui-2",
    })
    const onApplyAll = vi.fn()
    const onApplySelected = vi.fn()
    const view = mount(
      <PublisherCompleteSetsPanel
        sets={sets}
        current={{ title: "Working title", description: "Working description", tags: "working, tags" }}
        onApplyAll={onApplyAll}
        onApplySelected={onApplySelected}
      />,
    )
    try {
      view.click("Apply All")
      expect(onApplyAll).toHaveBeenCalledWith(sets[0])
      view.click("Select Fields")
      view.click("DESCRIPTION")
      view.click("Apply selected fields")
      expect(onApplySelected).toHaveBeenCalledWith(sets[0], ["title", "tags"])
    } finally {
      view.unmount()
    }
  })
})
