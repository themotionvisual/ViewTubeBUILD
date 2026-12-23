// @vitest-environment jsdom
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it } from "vitest"
import ProjectBuildCommand from "./ProjectBuildCommand"

describe("ProjectBuildCommand packaging readiness", () => {
 beforeEach(() => {
  localStorage.clear()
 })

 it("shows the active project's six package slots and missing final-video state", () => {
  const markup = renderToStaticMarkup(
   <ProjectBuildCommand
    project={{
     id: "project-readiness-test",
     name: "Test Project",
     videoTitle: "A Test Video",
     script: "A complete script",
     status: "production",
    }}
   />,
  )

  expect(markup).toContain('data-project-packaging-readiness="project-readiness-test"')
  expect(markup).toContain("Script")
  expect(markup).toContain("Title")
  expect(markup).toContain("Thumbnail")
  expect(markup).toContain("Description")
  expect(markup).toContain("Tags / SEO")
  expect(markup).toContain("Final Video")
  expect(markup).toContain("Missing final video")
 })
})
