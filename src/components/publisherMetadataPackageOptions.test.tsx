// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot } from "react-dom/client"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createContentBuild, resetContentBuildRepositoryForTests } from "../services/asset-engine/ContentBuildRepository"
import { ensureVideoPackageForProject } from "../services/video-package/ProjectVideoPackageBridge"
import { resetVideoPackageRepositoryForTests } from "../services/video-package/VideoPackageRepository"
import { savePublisherMetadataToProject } from "../services/publisherMetadataProjectPersistence"
import PublisherMetadataPackageOptions from "./PublisherMetadataPackageOptions"

const project = {
  id: "project-package-ui",
  contentBuildId: "cb-package-ui",
  name: "Package UI",
  status: "active",
  videoTitle: "Original",
  description: "",
  tags: "",
  plan: {},
} as any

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

describe("Video Package section", () => {
  beforeEach(() => {
    localStorage.clear()
    resetVideoPackageRepositoryForTests()
    resetContentBuildRepositoryForTests()
    createContentBuild({ id: project.contentBuildId, legacyProjectId: project.id, legacyProjectName: project.name })
    ensureVideoPackageForProject(project, { channelId: "channel-ui", sourceToolId: "video-publisher" })
    savePublisherMetadataToProject(project, "channel-ui", {
      title: "Saved title",
      description: "Saved description",
      tags: "saved",
    }, { mode: "current" })
    savePublisherMetadataToProject(project, "channel-ui", {
      title: "Option title",
      description: "Option description",
      tags: "option",
    }, { mode: "option" })
  })

  it("compares a saved option without applying it to working inputs", () => {
    const onApplyOption = vi.fn()
    const onReapplyLastSave = vi.fn()
    const view = mount(
      <PublisherMetadataPackageOptions
        contentBuildId={project.contentBuildId}
        projectId={project.id}
        canSave
        onApplyOption={onApplyOption}
        onReapplyLastSave={onReapplyLastSave}
      />,
    )
    try {
      expect(view.host.textContent).toContain("Video Package")
      expect(view.host.textContent).toContain("SAVE PACKAGE")
      expect(view.host.textContent).toContain("REAPPLY SAVE")
      expect(view.host.querySelector('[aria-label="Reapply Last Save"]')).toBeTruthy()
      view.click("COMPARE")
      expect(view.host.textContent).toContain("METADATA COMPARISON")
      expect(onApplyOption).not.toHaveBeenCalled()
      expect(onReapplyLastSave).not.toHaveBeenCalled()
      view.click("APPLY")
      expect(onApplyOption).toHaveBeenCalledTimes(1)
    } finally {
      view.unmount()
    }
  })
})
