// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest"
import { addVaultAsset, listVaultAssets } from "../vaultAdapter"
import { createVaultCollection, listVaultCollections, setVaultCollectionRole } from "../vaultManualCollections"
import { setVaultAssetGroup } from "../vaultAssetOrganization"
import { createVaultGroup, listVaultGroups, seedGroupsFromManualCollections } from "../vaultGroups"
import { migrateVaultOrganizationExclusiveGroups } from "../vaultOrganizationMigration"

const makeAsset = () => addVaultAsset({
 name: "Brand mark",
 kind: "image",
 source: "imported",
 projectId: null,
 projectName: null,
 projectIds: [],
 groupId: null,
 toolId: "creator-vault-os",
 generationId: null,
 driveFileId: null,
 folderId: null,
 url: null,
 previewUrl: null,
 mimeType: "image/png",
 tags: [],
 metadata: {},
} as never)

describe("Vault organization migration", () => {
 beforeEach(() => localStorage.clear())

 it("removes legacy Brand Kit entries from Group hierarchy and unassigns their assets", () => {
  const standard = createVaultCollection("Campaign")
  const brandKit = createVaultCollection("Brand Kit")
  setVaultCollectionRole(brandKit.id, "brand-kit")
  const child = createVaultGroup("Brand Kit Child", brandKit.id, "brand-kit-child")
  const asset = makeAsset()
  const legacyMember = makeAsset()
  localStorage.setItem("vt_creator_vault_manual_collections_v1", JSON.stringify(
   listVaultCollections().map((collection) => collection.id === standard.id
    ? { ...collection, assetIds: [legacyMember.id] }
    : collection),
  ))
  seedGroupsFromManualCollections([
   { id: standard.id, name: standard.name },
   { id: brandKit.id, name: brandKit.name },
  ])
  setVaultAssetGroup(asset.id, child.id)

  migrateVaultOrganizationExclusiveGroups()

  expect(listVaultGroups().map((group) => group.id)).toContain(standard.id)
  expect(listVaultGroups().map((group) => group.id)).not.toContain(brandKit.id)
  expect(listVaultCollections().map((collection) => collection.id)).toEqual([brandKit.id])
  expect(listVaultGroups().map((group) => group.id)).not.toContain(child.id)
  expect(listVaultAssets().find((item) => item.id === asset.id)?.groupId).toBeNull()
  expect(listVaultAssets().find((item) => item.id === legacyMember.id)?.groupId).toBe(standard.id)
 })

 it("does not create a Group for a Brand Kit collection", () => {
  const brandKit = createVaultCollection("Brand Kit")
  setVaultCollectionRole(brandKit.id, "brand-kit")
  migrateVaultOrganizationExclusiveGroups()
  expect(listVaultGroups().map((group) => group.id)).not.toContain(brandKit.id)
 })
})
