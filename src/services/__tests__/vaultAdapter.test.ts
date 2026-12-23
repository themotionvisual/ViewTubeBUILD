// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
 createImportedVaultAssets,
 searchVaultAssets,
} from "../vaultAdapter"

describe("Vault asset adapter", () => {
 beforeEach(() => localStorage.clear())

 it("applies group allow-lists before the 100-result cap", () => {
  const assets = Array.from({ length: 120 }, (_, index) => ({
   id: `asset-${index}`,
   name: `Asset ${index}`,
   kind: "image",
   source: "local",
   tags: [],
   metadata: {},
   updatedAt: index,
  }))
  localStorage.setItem("vt_creator_vault_assets_v1", JSON.stringify(assets))

  const groupIds = assets.slice(105).map((asset) => asset.id)
  const result = searchVaultAssets({ assetIds: groupIds, limit: 100 })

  expect(result).toHaveLength(15)
  expect(result.map((asset) => asset.id)).toEqual(groupIds.slice().reverse())
 })

 it("creates a batch of canonical assets with one storage write", () => {
  const setItem = vi.spyOn(Storage.prototype, "setItem")
  const inputs = [
   { name: "One", kind: "image", source: "imported", tags: [], metadata: {} },
   { name: "Two", kind: "video", source: "imported", tags: [], metadata: {} },
  ] as never[]

  const created = createImportedVaultAssets(inputs)

  expect(created).toHaveLength(2)
  expect(new Set(created.map((asset) => asset.id)).size).toBe(2)
  expect(JSON.parse(localStorage.getItem("vt_creator_vault_assets_v1") || "[]")).toHaveLength(2)
  expect(setItem).toHaveBeenCalledTimes(1)
 })

 it("treats untagged as a virtual tag option and filters unassigned assets before limiting", () => {
  const assets = [
   { id: "tagged", name: "Tagged", kind: "image", source: "local", projectName: null, tags: ["Brand"], metadata: {}, updatedAt: 4 },
   { id: "untagged", name: "Untagged", kind: "image", source: "local", projectName: null, tags: [], metadata: {}, updatedAt: 3 },
   { id: "assigned", name: "Assigned", kind: "image", source: "local", projectName: "Campaign", tags: ["sponsor"], metadata: {}, updatedAt: 2 },
  ]
  localStorage.setItem("vt_creator_vault_assets_v1", JSON.stringify(assets))

  expect(searchVaultAssets({ tags: ["brand"], untagged: true }).map((asset) => asset.id))
   .toEqual(["tagged", "untagged"])
  expect(searchVaultAssets({ unassigned: true }).map((asset) => asset.id))
   .toEqual(["tagged", "untagged"])
 })

 it("filters the four Asset Health checks through the canonical library search", () => {
  localStorage.setItem("vt_creator_vault_assets_v1", JSON.stringify([
   { id: "unassigned", name: "No project", kind: "image", source: "local", tags: ["Brand"], projectName: "", previewUrl: "/preview-unassigned.png", metadata: {}, updatedAt: 4 },
   { id: "untagged", name: "No tags", kind: "video", source: "local", tags: [], projectName: "Campaign", previewUrl: "/preview-untagged.png", metadata: {}, updatedAt: 3 },
   { id: "project-id-only", name: "Project ID only", kind: "image", source: "local", tags: ["Project"], projectId: "project-1", projectName: "", previewUrl: "/preview-project.png", metadata: {}, updatedAt: 2.5 },
   { id: "flagged", name: "Needs review", kind: "audio", source: "local", tags: ["Music"], projectName: "Campaign", previewUrl: "/preview-flagged.png", metadata: { needsAttention: true }, updatedAt: 2 },
   { id: "no-preview", name: "No preview", kind: "image", source: "local", tags: ["Thumbnail"], projectName: "Campaign", url: "/source-no-preview.png", previewUrl: "", metadata: {}, updatedAt: 1 },
   { id: "healthy", name: "Ready", kind: "image", source: "local", tags: ["Ready"], projectName: "Campaign", url: "/asset.png", previewUrl: "/preview.png", metadata: {}, updatedAt: 0 },
  ]))

  expect(searchVaultAssets({ healthIssue: "unassigned" }).map((asset) => asset.id)).toEqual(["unassigned"])
  expect(searchVaultAssets({ healthIssue: "untagged" }).map((asset) => asset.id)).toEqual(["untagged"])
  expect(searchVaultAssets({ healthIssue: "flagged" }).map((asset) => asset.id)).toEqual(["flagged"])
  expect(searchVaultAssets({ healthIssue: "missing-preview" }).map((asset) => asset.id)).toEqual(["no-preview"])
 })

 it("matches multiple tags using the selected ANY or ALL rule", () => {
  localStorage.setItem("vt_creator_vault_assets_v1", JSON.stringify([
   { id: "both", name: "Both", kind: "image", source: "local", tags: ["Brand", "Logo"], metadata: {}, updatedAt: 3 },
   { id: "brand", name: "Brand", kind: "image", source: "local", tags: ["brand"], metadata: {}, updatedAt: 2 },
   { id: "logo", name: "Logo", kind: "image", source: "local", tags: ["logo"], metadata: {}, updatedAt: 1 },
  ]))
  expect(searchVaultAssets({ tags: ["brand", "logo"], tagMode: "any" }).map((asset) => asset.id))
   .toEqual(["both", "brand", "logo"])
  expect(searchVaultAssets({ tags: ["brand", "logo"], tagMode: "all" }).map((asset) => asset.id))
   .toEqual(["both"])
 })

 it("supports title, date, type, size, last-edited and tag sorting", () => {
  localStorage.setItem("vt_creator_vault_assets_v1", JSON.stringify([
   { id: "older", name: "Zulu", kind: "video", source: "local", tags: ["Z"], metadata: { byteSize: 20 }, createdAt: 1, updatedAt: 1 },
   { id: "newer", name: "Alpha", kind: "image", source: "local", tags: ["A"], metadata: { byteSize: 10 }, createdAt: 3, updatedAt: 3 },
  ]))
  expect(searchVaultAssets({ sort: "name-asc" }).map((asset) => asset.id)).toEqual(["newer", "older"])
  expect(searchVaultAssets({ sort: "created-desc" }).map((asset) => asset.id)).toEqual(["newer", "older"])
  expect(searchVaultAssets({ sort: "kind-asc" }).map((asset) => asset.id)).toEqual(["newer", "older"])
  expect(searchVaultAssets({ sort: "size-desc" }).map((asset) => asset.id)).toEqual(["older", "newer"])
  expect(searchVaultAssets({ sort: "updated-asc" }).map((asset) => asset.id)).toEqual(["older", "newer"])
  expect(searchVaultAssets({ sort: "tags-asc" }).map((asset) => asset.id)).toEqual(["newer", "older"])
 })

})
