// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest"
import {
 DEFAULT_VAULT_WORKSPACE_STATE,
 readVaultWorkspaceState,
 revealVaultWorkspaceModule,
 writeVaultWorkspaceState,
 VAULT_WORKSPACE_PICKER_MODULES,
} from "../vaultWorkspaceState"

describe("Vault workspace customization", () => {
 beforeEach(() => localStorage.clear())

 it("persists density, Arrange Mode, module visibility and module order", () => {
  writeVaultWorkspaceState({
   ...DEFAULT_VAULT_WORKSPACE_STATE,
   density: "compact",
   arrangeMode: true,
   visibleModules: ["asset-library", "inspector"],
   moduleOrder: ["asset-library", "inspector"],
  })

  expect(readVaultWorkspaceState()).toMatchObject({
   density: "compact",
   arrangeMode: true,
   visibleModules: ["asset-library", "inspector"],
   moduleOrder: ["asset-library", "inspector"],
  })
 })

 it("keeps all core modules visible by default", () => {
  expect(DEFAULT_VAULT_WORKSPACE_STATE.visibleModules).toContain("asset-library")
  expect(DEFAULT_VAULT_WORKSPACE_STATE.visibleModules).toContain("import-tags")
  expect(DEFAULT_VAULT_WORKSPACE_STATE.visibleModules).toContain("inspector")
 })
})

describe("Vault Library-first module order", () => {
 beforeEach(() => localStorage.clear())

 it("leads the default order with the Asset Library ahead of secondary tools", () => {
  const order = DEFAULT_VAULT_WORKSPACE_STATE.moduleOrder
  expect(order[0]).toBe("asset-library")
  for (const secondary of ["import-tags", "text-editor", "workspace-notes"] as const) {
   expect(order.indexOf(secondary)).toBeGreaterThan(order.indexOf("asset-library"))
  }
 })

 it("upgrades a never-customized previous default order to Library-first", () => {
  localStorage.setItem("vt_creator_vault_workspace_v1", JSON.stringify({
   ...DEFAULT_VAULT_WORKSPACE_STATE,
   moduleOrder: ["workspace-notes", "import-tags", "text-editor", "asset-library", "image-workbench", "video-workbench", "compare-versions", "task-center", "health-center", "relationship-review", "inspector"],
  }))
  expect(readVaultWorkspaceState().moduleOrder[0]).toBe("asset-library")
 })

 it("preserves a creator-arranged order", () => {
  writeVaultWorkspaceState({ ...DEFAULT_VAULT_WORKSPACE_STATE, moduleOrder: ["inspector", "asset-library"] })
  expect(readVaultWorkspaceState().moduleOrder).toEqual(["inspector", "asset-library"])
 })
})



describe("Vault simplified default visibility", () => {
 beforeEach(() => localStorage.clear())

 it("shows only the core creator workflow by default", () => {
  expect(DEFAULT_VAULT_WORKSPACE_STATE.visibleModules).toEqual([
   "asset-library",
   "import-tags",
   "inspector",
  ])
 })

 it("migrates an untouched legacy default workspace to the simplified core", () => {
  localStorage.setItem("vt_creator_vault_workspace_v1", JSON.stringify({
   ...DEFAULT_VAULT_WORKSPACE_STATE,
   visibleModules: [
    "asset-library", "image-workbench", "video-workbench", "compare-versions",
    "import-tags", "text-editor", "workspace-notes", "task-center",
    "health-center", "relationship-review", "inspector",
   ],
   moduleOrder: [
    "asset-library", "image-workbench", "video-workbench", "compare-versions",
    "import-tags", "text-editor", "workspace-notes", "task-center",
    "health-center", "relationship-review", "inspector",
   ],
  }))

  expect(readVaultWorkspaceState().visibleModules).toEqual([
   "asset-library",
   "import-tags",
   "inspector",
  ])
 })

 it("preserves a creator's explicitly customized module visibility", () => {
  writeVaultWorkspaceState({
   ...DEFAULT_VAULT_WORKSPACE_STATE,
   visibleModules: ["asset-library", "video-workbench", "inspector"],
  })

  expect(readVaultWorkspaceState().visibleModules).toEqual([
   "asset-library",
   "video-workbench",
   "inspector",
  ])
 })
})


describe("Vault contextual module access", () => {
 it("reveals a hidden contextual tool without changing the existing workspace order", () => {
  expect(revealVaultWorkspaceModule(["asset-library", "import-tags", "inspector"], "image-workbench"))
   .toEqual(["asset-library", "import-tags", "inspector", "image-workbench"])
 })

 it("does not duplicate a tool that is already visible", () => {
  expect(revealVaultWorkspaceModule(["asset-library", "video-workbench", "inspector"], "video-workbench"))
   .toEqual(["asset-library", "video-workbench", "inspector"])
 })

 it("reveals the text editor from a selected text document without changing core tools", () => {
  expect(revealVaultWorkspaceModule(["asset-library", "import-tags", "inspector"], "text-editor"))
   .toEqual(["asset-library", "import-tags", "inspector", "text-editor"])
 })
})


describe("Vault workspace simplification", () => {
 it("keeps legacy Workspace Notes out of the workspace picker without deleting its module identity", () => {
  expect(VAULT_WORKSPACE_PICKER_MODULES).not.toContain("workspace-notes")
  expect(DEFAULT_VAULT_WORKSPACE_STATE.moduleOrder).toContain("workspace-notes")
 })
})
