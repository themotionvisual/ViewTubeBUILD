import { describe, expect, it } from "vitest"
import {
 createScriptArchitectProjectSeed,
 resolveScriptArchitectProject,
} from "../scriptProjectHandoff"
import type { Project } from "../../../types"

const project: Project = {
 id: "project-1",
 name: "Waterloo research",
 videoTitle: "Why Napoleon Lost at Waterloo",
 status: "active",
 niche: "Military history",
 concept: "A logistics-first argument",
 script: "The opening paragraph.\n\nThe second paragraph.",
}

describe("Script Architect project handoff", () => {
 it("resolves only the exact requested project id", () => {
  expect(resolveScriptArchitectProject([project], "project-1")).toBe(project)
  expect(resolveScriptArchitectProject([project], "missing")).toBeNull()
  expect(resolveScriptArchitectProject([], "project-1")).toBeNull()
 })

 it("seeds a draft from project metadata and imports its existing script", () => {
  const seed = createScriptArchitectProjectSeed(project)
  expect(seed.project.topic).toBe("Why Napoleon Lost at Waterloo")
  expect(seed.project.niche).toBe("Military history")
  expect(seed.project.angle).toBe("A logistics-first argument")
  expect(seed.result?.fullScript).toBe(project.script)
  expect(seed.draftName).toBe("Why Napoleon Lost at Waterloo")
 })

 it("does not fabricate a script when the project has none", () => {
  const seed = createScriptArchitectProjectSeed({ ...project, script: "  " })
  expect(seed.result).toBeNull()
 })
})
