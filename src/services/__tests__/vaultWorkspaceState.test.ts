// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest"
import {
 DEFAULT_VAULT_WORKSPACE_STATE,
 RETIRED_VAULT_MODULES,
 readVaultWorkspaceState,
 writeVaultWorkspaceState,
} from "../vaultWorkspaceState"

describe("Vault workspace memory", () => {
 beforeEach(() => localStorage.clear())

 it("falls back safely when no workspace state exists", () => {
  expect(readVaultWorkspaceState()).toEqual(DEFAULT_VAULT_WORKSPACE_STATE)
 })

 it("persists creator workspace preferences without storing asset data", () => {
  writeVaultWorkspaceState({
   ...DEFAULT_VAULT_WORKSPACE_STATE,
   query: "Austerlitz",
   selectedTag: "Map",
   filterKind: "image",
   viewMode: "list",
  })

  expect(readVaultWorkspaceState()).toMatchObject({
   query: "Austerlitz",
   selectedTag: "Map",
   filterKind: "image",
   viewMode: "list",
  })
 })

 it("drops group selections whose manual group no longer exists", () => {
  localStorage.setItem("vt_creator_vault_workspace_v1", JSON.stringify({
   selectedGroupIds: ["deleted-group", "ungrouped"],
  }))
  expect(readVaultWorkspaceState().selectedGroupIds).toEqual(["ungrouped"])
 })

})

 it("migrates legacy full-page navigation and operations modules out of the compact workspace", () => {
  localStorage.setItem("vt_creator_vault_workspace_v1", JSON.stringify({
   ...DEFAULT_VAULT_WORKSPACE_STATE,
   query: "Napoleon",
   viewMode: "masonry",
   density: "compact",
   visibleModules: [
    "navigator",
    "explorer",
    "asset-operations",
    "import-tags",
    "text-editor",
    "asset-library",
    "task-center",
    "inspector",
   ],
   moduleOrder: [
    "navigator",
    "explorer",
    "asset-operations",
    "asset-library",
    "import-tags",
    "text-editor",
    "task-center",
    "inspector",
   ],
  }))

  const migrated = readVaultWorkspaceState()

  expect(migrated.query).toBe("Napoleon")
  expect(migrated.viewMode).toBe("masonry")
  expect(migrated.density).toBe("compact")
  expect(migrated.visibleModules).not.toContain("navigator")
  expect(migrated.visibleModules).not.toContain("explorer")
  expect(migrated.visibleModules).not.toContain("asset-operations")
  expect(migrated.moduleOrder).not.toContain("navigator")
  expect(migrated.moduleOrder).not.toContain("explorer")
  expect(migrated.moduleOrder).not.toContain("asset-operations")
  expect(migrated.visibleModules).toEqual(expect.arrayContaining([
   "text-editor",
   "asset-library",
   "task-center",
  ]))
  expect(migrated.visibleModules).not.toContain("import-tags")
  expect(migrated.moduleOrder).not.toContain("import-tags")
  expect(migrated.visibleModules).not.toContain("inspector")
 })

describe("Vault workspace filter migration", () => {
 beforeEach(() => localStorage.clear())

 it("migrates a legacy selectedTag into normalized multi-tag state", () => {
  localStorage.setItem("vt_creator_vault_manual_collections_v1", JSON.stringify([{ id: "group-1", name: "Group 1", role: "standard", assetIds: [], createdAt: 1, updatedAt: 1 }]))
  localStorage.setItem("vt_creator_vault_workspace_v1", JSON.stringify({
   selectedTag: "Brand",
   selectedTags: ["brand", " Logo ", ""],
   selectedGroupIds: ["group-1"],
   tagMatch: "any",
  }))

  const state = readVaultWorkspaceState()
  expect(state.selectedTags).toEqual(["Brand", "Logo"])
  expect(state.selectedGroupIds).toEqual(["group-1"])
  expect(state.tagMatch).toBe("any")
 })

 it("defaults to an unfiltered group and tag library", () => {
  const state = readVaultWorkspaceState()
  expect(state.selectedTags).toEqual([])
  expect(state.selectedGroupIds).toEqual([])
  expect(state.tagMatch).toBe("any")
 })
})


describe("Integrated Vault import tray", () => {
 beforeEach(() => localStorage.clear())

 it("retires Import & Tags as a workspace module while preserving the library surface", () => {
  expect(RETIRED_VAULT_MODULES).toContain("import-tags")
  expect(DEFAULT_VAULT_WORKSPACE_STATE.moduleOrder).not.toContain("import-tags")
  expect(DEFAULT_VAULT_WORKSPACE_STATE.visibleModules).not.toContain("import-tags")
 })

 it("removes the retired Import module from saved workspace layouts", () => {
  localStorage.setItem("vt_creator_vault_workspace_v1", JSON.stringify({
   ...DEFAULT_VAULT_WORKSPACE_STATE,
   visibleModules: ["asset-library", "import-tags", "text-editor"],
   moduleOrder: ["asset-library", "import-tags", "text-editor"],
  }))
  const migrated = readVaultWorkspaceState()
  expect(migrated.visibleModules).not.toContain("import-tags")
  expect(migrated.moduleOrder).not.toContain("import-tags")
 })
})
