// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest"
import { createVaultGroup, listVaultGroups, seedGroupsFromManualCollections } from "../vaultGroups"

describe("Vault Group synchronization", () => {
 beforeEach(() => localStorage.clear())

 it("adds newly created manual Groups without discarding existing hierarchy", () => {
  const parent = createVaultGroup("Parent")
  const child = createVaultGroup("Child", parent.id, "manual-collection-child")

  const synced = seedGroupsFromManualCollections([
   { id: parent.id, name: "Renamed Parent" },
   { id: "legacy-group", name: "Legacy Group" },
  ])

  expect(synced.map((group) => group.id)).toEqual(expect.arrayContaining([parent.id, child.id, "legacy-group"]))
  expect(listVaultGroups().find((group) => group.id === parent.id)?.name).toBe("Renamed Parent")
  expect(listVaultGroups().find((group) => group.id === child.id)?.parentId).toBe(parent.id)
 })

 it("prevents duplicate sibling names while allowing the same name under another parent", () => {
  const first = createVaultGroup("First")
  const second = createVaultGroup("Second")
  createVaultGroup("Media", first.id)
  expect(() => createVaultGroup("media", first.id)).toThrow("A Group with that name already exists under this parent.")
  expect(createVaultGroup("Media", second.id).parentId).toBe(second.id)
 })

 it("does not create duplicate Groups when synchronization repeats", () => {
  const input = [{ id: "group-a", name: "Group A" }]
  seedGroupsFromManualCollections(input)
  seedGroupsFromManualCollections(input)
  expect(listVaultGroups().filter((group) => group.id === "group-a")).toHaveLength(1)
 })
})
