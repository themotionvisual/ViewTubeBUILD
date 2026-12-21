import { buildImportedScript } from "./scriptImport"
import { emptyScriptProject } from "./scriptProjectStore"
import type { Project } from "../../types"

/** Resolve only the explicitly requested project; never substitute the active project. */
export const resolveScriptArchitectProject = (
 projects: Project[],
 projectId: string,
): Project | null => projects.find((project) => project.id === projectId) ?? null

export interface ScriptArchitectProjectSeed {
 project: ReturnType<typeof emptyScriptProject>
 result: ReturnType<typeof buildImportedScript>
 draftName: string
}

/** Seed a new linked draft from project metadata without mutating the source project. */
export const createScriptArchitectProjectSeed = (sourceProject: Project): ScriptArchitectProjectSeed => {
 const title = sourceProject.videoTitle?.trim() || sourceProject.name
 return {
  project: {
   ...emptyScriptProject(),
   topic: title,
   niche: sourceProject.niche || "",
   angle: sourceProject.concept || "",
  },
  result: sourceProject.script?.trim()
   ? buildImportedScript(sourceProject.script, title || "Project script")
   : null,
  draftName: title,
 }
}
