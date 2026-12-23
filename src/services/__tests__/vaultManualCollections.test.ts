// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
 addAssetsToVaultCollection,
 addAssetsToVaultCollections,
 assignVaultAssetsToGroups,
 createVaultCollection,
 listVaultCollections,
 removeAssetFromVaultCollection,
 removeAssetFromVaultCollections,
} from "../vaultManualCollections"

describe("Vault manual collections", () => {
 beforeEach(() => localStorage.clear())

 it("creates a named collection and adds canonical asset IDs without copies", () => {
  const collection = createVaultCollection("Campaign A")
  const updated = addAssetsToVaultCollection(collection.id, ["asset-1", "asset-2", "asset-1"])

  expect(updated?.assetIds).toEqual(["asset-1", "asset-2"])
  expect(listVaultCollections()[0].name).toBe("Campaign A")
 })

 it("removes one asset from a collection without deleting the asset", () => {
  const collection = createVaultCollection("Refs")
  addAssetsToVaultCollection(collection.id, ["a", "b"])
  const updated = removeAssetFromVaultCollection(collection.id, "a")

  expect(updated?.assetIds).toEqual(["b"])
 })

 it("adds assets to several groups in one consistent membership operation", () => {
  const first = createVaultCollection("First")
  const second = createVaultCollection("Second")
  const updated = addAssetsToVaultCollections([first.id, second.id], ["asset-1", "asset-2", "asset-1"])
  expect(updated.map((group) => group.assetIds)).toEqual([["asset-1", "asset-2"], ["asset-1", "asset-2"]])
 })

 it("assigns different imported asset batches to multiple groups with one write", () => {
  const first = createVaultCollection("First")
  const second = createVaultCollection("Second")
  const setItem = vi.spyOn(Storage.prototype, "setItem")

  assignVaultAssetsToGroups([
   { groupId: first.id, assetIds: ["asset-a", "asset-b"] },
   { groupId: second.id, assetIds: ["asset-b", "asset-c"] },
  ])

  expect(listVaultCollections().find((group) => group.id === first.id)?.assetIds).toEqual(["asset-a", "asset-b"])
  expect(listVaultCollections().find((group) => group.id === second.id)?.assetIds).toEqual(["asset-b", "asset-c"])
  expect(setItem).toHaveBeenCalledTimes(1)
 })

 it("removes deleted asset IDs from every group", () => {
  const first = createVaultCollection("First")
  const second = createVaultCollection("Second")
  addAssetsToVaultCollections([first.id, second.id], ["asset-1", "asset-2"])
  removeAssetFromVaultCollections("asset-1")
  expect(listVaultCollections().map((group) => group.assetIds)).toEqual([["asset-2"], ["asset-2"]])
 })
})
