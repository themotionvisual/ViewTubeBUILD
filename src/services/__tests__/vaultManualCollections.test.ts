// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest"
import {
 addAssetsToVaultCollection,
 createVaultBrandKit,
 createVaultCollection,
 listVaultCollections,
 removeAssetFromVaultCollection,
 removeAssetFromVaultCollections,
 removeStandardVaultCollections,
} from "../vaultManualCollections"

describe("Vault legacy manual collections", () => {
 beforeEach(() => localStorage.clear())

 it("does not accept new Group membership in the legacy collection store", () => {
  const legacyGroup = createVaultCollection("Old Group")
  const unchanged = addAssetsToVaultCollection(legacyGroup.id, ["asset-1"])
  expect(unchanged?.assetIds).toEqual([])
  expect(listVaultCollections().find((item) => item.id === legacyGroup.id)?.assetIds).toEqual([])
 })

 it("preserves Brand Kit asset membership without making it a Group", () => {
  const brandKit = createVaultBrandKit(["asset-1"])
  const updated = addAssetsToVaultCollection(brandKit.id, ["asset-2", "asset-1"])
  expect(updated?.role).toBe("brand-kit")
  expect(updated?.assetIds).toEqual(["asset-1", "asset-2"])
 })

 it("removes one Brand Kit asset link without deleting the asset", () => {
  const brandKit = createVaultBrandKit(["asset-1", "asset-2"])
  const updated = removeAssetFromVaultCollection(brandKit.id, "asset-1")
  expect(updated?.assetIds).toEqual(["asset-2"])
 })

 it("cleans deleted asset references from the retained Brand Kit record", () => {
  const brandKit = createVaultBrandKit(["asset-1", "asset-2"])
  removeAssetFromVaultCollections("asset-1")
  expect(listVaultCollections().find((item) => item.id === brandKit.id)?.assetIds).toEqual(["asset-2"])
 })

 it("removes legacy standard collections after Group migration while retaining Brand Kit data", () => {
  const legacyGroup = createVaultCollection("Legacy Group")
  const brandKit = createVaultBrandKit(["asset-1"])
  const remaining = removeStandardVaultCollections()
  expect(remaining.map((item) => item.id)).toEqual([brandKit.id])
  expect(listVaultCollections().map((item) => item.id)).toEqual([brandKit.id])
  expect(listVaultCollections().map((item) => item.id)).not.toContain(legacyGroup.id)
 })
})
