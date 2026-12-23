import type { Project, ProjectPlan } from "../../types"

export type PackagingOption = { title: string; thumbnailUrl: string }
export type PackagingComparison = { a: PackagingOption; b: PackagingOption; preferred: "a" | "b" | null }

export const projectPackagingPath = (projectId: string) =>
 `/packaging-lab-pro?${new URLSearchParams({ projectId })}`

export function packagingImageUrl(value: string): string {
 try {
  const url = new URL(value.trim())
  return url.protocol === "https:" && !url.username && !url.password ? url.href : ""
 } catch { return "" }
}

const blank = (): PackagingOption => ({ title: "", thumbnailUrl: "" })
const readOption = (value: unknown): PackagingOption => {
 if (!value || typeof value !== "object") return blank()
 const entry = value as Record<string, unknown>
 return {
  title: typeof entry.title === "string" ? entry.title : "",
  thumbnailUrl: typeof entry.thumbnailUrl === "string" ? entry.thumbnailUrl : "",
 }
}

export function readPackagingComparison(project: Project): PackagingComparison {
 const draft = project.plan?.packagingComparison
 if (!draft || draft.version !== 1) return { a: readOption({ title: project.videoTitle, thumbnailUrl: project.thumbnailUrl }), b: blank(), preferred: null }
 return { a: readOption(draft.a), b: readOption(draft.b), preferred: draft.preferred === "a" || draft.preferred === "b" ? draft.preferred : null }
}

export function packagingPlan(project: Project, comparison: PackagingComparison): ProjectPlan {
 return {
  concept: project.concept ?? "",
  niche: project.niche ?? "",
  ...project.plan,
  packagingComparison: { version: 1, ...comparison },
 }
}
