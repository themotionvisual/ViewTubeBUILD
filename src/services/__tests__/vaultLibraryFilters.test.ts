import { describe, expect, it } from "vitest"
import {
 buildVaultTagOptions,
 migrateSelectedTags,
 resolveGroupAllowList,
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

 it("returns null for no group selection so the library remains unfiltered", () => {
  expect(resolveGroupAllowList([], [], [])).toBeNull()
 })
})
