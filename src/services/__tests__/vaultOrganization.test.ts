import { describe, expect, it } from "vitest"
import { resolveGroupAllowList, countAssetsPerGroup } from "../vaultLibraryFilters"
import { resolveExclusiveGroupIdsFromMemberships } from "../vaultGroups"

describe("exclusive group filters", () => {
  it("filters by asset.groupId", () => {
    const assets = [
      { id: "a", groupId: "g1" },
      { id: "b", groupId: "g2" },
      { id: "c", groupId: null },
    ]
    expect(resolveGroupAllowList([], ["g1"], assets)).toEqual(["a"])
    expect(resolveGroupAllowList([], ["ungrouped"], assets)).toEqual(["c"])
  })

  it("falls back to legacy membership when no groupId set", () => {
    const assets = [{ id: "a" }, { id: "b" }, { id: "c" }]
    const groups = [{ id: "g1", assetIds: ["a", "b"] }]
    expect(resolveGroupAllowList(groups, ["g1"], assets)?.sort()).toEqual(["a", "b"])
  })

  it("picks one exclusive group from multi membership", () => {
    const map = resolveExclusiveGroupIdsFromMemberships([
      { groupId: "g1", assetIds: ["a", "b"] },
      { groupId: "g2", assetIds: ["a"] },
    ])
    expect(map.get("a")).toBe("g1")
    expect(map.get("b")).toBe("g1")
  })

  it("counts exclusive group membership", () => {
    const counts = countAssetsPerGroup(
      [{ id: "g1" }, { id: "g2" }],
      [
        { id: "a", groupId: "g1" },
        { id: "b", groupId: "g1" },
        { id: "c", groupId: null },
      ],
    )
    expect(counts.get("g1")).toBe(2)
    expect(counts.get("ungrouped")).toBe(1)
  })
})
