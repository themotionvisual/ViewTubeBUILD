import { describe, expect, it } from "vitest"
import {
 buildVaultTagOptions,
 migrateSelectedTags,
 resolveGroupAllowList,
 countAssetsPerGroup,
} from "../vaultLibraryFilters"

describe("Vault library filter helpers", () => {
 it("normalizes tag identity case-insensitively while preserving first-seen display casing", () => {
  const assets = [
   { id: "a", tags: ["Brand", "logo"] },
   { id: "b", tags: ["brand", "Logo"] },
  ] as never[]

  expect(buildVaultTagOptions(assets)).toEqual([
   { value: "brand", label: "Brand", count: 2 },
   { value: "logo", label: "logo", count: 2 },
  ])
 })

 it("migrates a legacy single selected tag into a deduplicated multi-tag selection", () => {
  expect(migrateSelectedTags("Brand", ["brand", " Logo ", ""])).toEqual(["Brand", "Logo"])
 })

 it("resolves multiple selected groups as a union of existing asset IDs", () => {
  const assets = [{ id: "a" }, { id: "b" }, { id: "c" }] as never[]
  const groups = [
   { id: "one", assetIds: ["a", "b", "stale"] },
   { id: "two", assetIds: ["b", "c"] },
  ] as never[]

  expect(resolveGroupAllowList(groups, ["one", "two"], assets)).toEqual(["a", "b", "c"])
 })

 it("returns assets with no group membership for the Ungrouped selection", () => {
  const assets = [{ id: "a" }, { id: "b" }, { id: "c" }] as never[]
  const groups = [
   { id: "one", assetIds: ["a", "stale"] },
   { id: "two", assetIds: ["b"] },
  ] as never[]

  expect(resolveGroupAllowList(groups, ["ungrouped"], assets)).toEqual(["c"])
 })

 it("combines canonical and legacy memberships while preferring one group per asset", () => {
  const assets = [
   { id: "a", groupId: "one" },
   { id: "b" },
   { id: "c", groupId: null },
   { id: "d" },
  ]
  const groups = [
   { id: "one", assetIds: ["b", "d"] },
   { id: "two", assetIds: ["b", "c"] },
  ] as never[]

  expect(resolveGroupAllowList(groups, ["one"], assets)).toEqual(["a", "b", "d"])
  expect(resolveGroupAllowList(groups, ["two"], assets)).toEqual(["c"])
  expect(resolveGroupAllowList(groups, ["ungrouped"], assets)).toEqual([])
 })

 it("counts mixed canonical and legacy Group membership without double-counting assets", () => {
  const groups = [
   { id: "one", assetIds: ["legacy-a", "canonical-b"] },
   { id: "two", assetIds: ["legacy-a", "legacy-c"] },
  ]
  const assets = [
   { id: "canonical-a", groupId: "one" },
   { id: "canonical-b", groupId: "one" },
   { id: "legacy-a" },
   { id: "legacy-c" },
   { id: "free" },
  ]
  const counts = countAssetsPerGroup(groups, assets)
  expect(counts.get("one")).toBe(3)
  expect(counts.get("two")).toBe(1)
  expect(counts.get("ungrouped")).toBe(1)
 })

 it("includes nested child assets and counts in their parent Group", () => {
  const groups = [
   { id: "parent", parentId: null, assetIds: [] },
   { id: "child", parentId: "parent", assetIds: [] },
  ]
  const assets = [
   { id: "root-asset", groupId: "parent" },
   { id: "child-asset", groupId: "child" },
   { id: "free", groupId: null },
  ]

  expect(resolveGroupAllowList(groups, ["parent"], assets)).toEqual(["root-asset", "child-asset"])
  const counts = countAssetsPerGroup(groups, assets)
  expect(counts.get("parent")).toBe(2)
  expect(counts.get("child")).toBe(1)
 })

 it("returns null for no group selection so the library remains unfiltered", () => {
  expect(resolveGroupAllowList([], [], [])).toBeNull()
 })
})
