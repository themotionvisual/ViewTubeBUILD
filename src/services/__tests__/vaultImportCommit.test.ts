// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest"
import { listVaultAssets } from "../vaultAdapter"
import { createVaultGroup } from "../vaultGroups"
import type { PendingVaultImport } from "../vaultImport"
import { materializePendingVaultImports } from "../vaultImportCommit"

const pendingAsset = (overrides: Partial<PendingVaultImport> = {}): PendingVaultImport => ({
 id: "pending-1",
 name: "frame.png",
 kind: "image",
 mimeType: "image/png",
 size: 1024,
 tags: ["imported", "reference"],
 groupId: null,
 groupIds: [],
 projectIds: [],
 projectId: null,
 projectName: null,
 metadata: {},
 previewUrl: null,
 ...overrides,
})

describe("canonical Vault import materialization", () => {
 beforeEach(() => localStorage.clear())

 it("writes one Group placement, multiple Project links and import provenance", () => {
  const group = createVaultGroup("Reference Frames")
  const pending = pendingAsset({
   groupId: group.id,
   groupIds: [group.id],
   projectIds: ["project-a", "project-b"],
   projectId: "project-a",
   projectName: "Project A",
  })

  const result = materializePendingVaultImports([pending], "staged")
  const asset = result.created[0]

  expect(result.held).toEqual([])
  expect(asset.groupId).toBe(group.id)
  expect(asset.projectIds).toEqual(["project-a", "project-b"])
  expect(asset.projectId).toBe("project-a")
  expect(asset.tags).toEqual(["imported", "reference"])
  expect(asset.source).toBe("imported")
  expect(asset.url).toBeNull()
  expect(asset.metadata.ingestSource).toBe("vault-import-station")
  expect(asset.metadata.importMode).toBe("staged")
  expect(listVaultAssets().map((item) => item.id)).toContain(asset.id)
 })

 it("clears a stale Group assignment rather than persisting an invalid Group ID", () => {
  const pending = pendingAsset({ groupId: "deleted-group", groupIds: ["deleted-group"] })
  const result = materializePendingVaultImports([pending], "staged")
  expect(result.created[0].groupId).toBeNull()
 })

 it("holds duplicates and failed preflight rows instead of materializing them", () => {
  const duplicate = pendingAsset({ id: "duplicate", metadata: { duplicateAssetId: "existing-asset" } })
  const failed = pendingAsset({ id: "failed", metadata: { preflightError: "Unreadable file" } })

  const result = materializePendingVaultImports([duplicate, failed], "staged")

  expect(result.created).toEqual([])
  expect(result.held.map((item) => item.id)).toEqual(["duplicate", "failed"])
  expect(listVaultAssets()).toEqual([])
 })
})
