// @vitest-environment jsdom
import React, { act, useState } from "react"
import { createRoot } from "react-dom/client"
import { MemoryRouter } from "react-router-dom"
import { expect, it, vi } from "vitest"
import { fallbackContext, GlobalDataContext } from "../../context/GlobalDataContextTypes"
import { packagingImageUrl, projectPackagingPath, readPackagingComparison } from "../../features/projects/projectPackaging"
import type { Project } from "../../types"
import { PackagingLabProRoute } from "../../views/PackagingLabPro"

const project: Project = { id: "garden & kitchen", name: "Garden", status: "active", videoTitle: "Current title", plan: { concept: "Composting", niche: "Garden", publishingPackage: { visibility: "private" } } }

it("uses only HTTPS URLs without credentials for previews", () => {
 expect(packagingImageUrl("https://example.com/thumb.jpg")).toBe("https://example.com/thumb.jpg")
 for (const url of ["http://example.com/thumb.jpg", "data:image/png,x", "https://user:pass@example.com/thumb.jpg", "not a URL"]) expect(packagingImageUrl(url)).toBe("")
})

it("edits and saves alternatives to the linked project without changing the publishing package", () => {
 const update = vi.fn()
 const host = document.body.appendChild(document.createElement("div"))
 const root = createRoot(host)
 vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
 function Workspace() {
  const [item, setItem] = useState(project)
  return <MemoryRouter initialEntries={[projectPackagingPath(project.id)]}>
   <GlobalDataContext.Provider value={{ ...fallbackContext, brain: { ...fallbackContext.brain, activeProjectId: "another", projects: [item] }, updateProject: (id, changes) => {
    update(id, changes)
    setItem(current => ({ ...current, ...changes }))
   } }}><PackagingLabProRoute /></GlobalDataContext.Provider>
  </MemoryRouter>
 }
 const enter = (label: string, value: string) => act(() => {
  const field = host.querySelector<HTMLInputElement>(\`input[aria-label="\${label}"]\`)!
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, value)
  field.dispatchEvent(new Event("input", { bubbles: true }))
 })
 try {
  act(() => root.render(<Workspace />))
  expect(host.querySelector<HTMLInputElement>('[aria-label="Option A title"]')?.value).toBe("Current title")
  const save = [...host.querySelectorAll("button")].find(button => button.textContent?.trim() === "Save both options")!
  enter("Option B title", "Compost in a bucket")
  enter("Option B thumbnail URL", "not a URL")
  expect(save.disabled).toBe(true)
  enter("Option B thumbnail URL", "https://example.com/bucket.jpg")
  act(() => host.querySelectorAll<HTMLInputElement>('input[type="radio"]')[1].click())
  act(() => save.click())
  expect(update).toHaveBeenCalledTimes(1)
  const [id, changes] = update.mock.calls[0]
  expect(id).toBe(project.id)
  expect(changes).not.toHaveProperty("videoTitle")
  expect(changes).not.toHaveProperty("thumbnailUrl")
  expect(changes.plan.publishingPackage).toEqual({ visibility: "private" })
  expect(readPackagingComparison({ ...project, ...changes })).toMatchObject({ preferred: "b", b: { title: "Compost in a bucket", thumbnailUrl: "https://example.com/bucket.jpg" } })
  expect(host.textContent).toContain("Both options saved to this project")
 } finally { act(() => root.unmount()); host.remove(); vi.unstubAllGlobals() }
})
