import { describe, expect, it } from "vitest"
import { serializeVaultScratchpadExport } from "../vaultScratchpadExport"

describe("Vault scratchpad export", () => {
 it("exports notes and checklist items in a versioned, portable JSON document", () => {
  const exported = JSON.parse(serializeVaultScratchpadExport({
   scratchpads: [{
    id: "note-1",
    title: "Thumbnail research",
    content: "Compare three concepts",
    createdAt: 100,
    updatedAt: 200,
   }],
   checklistItems: [{
    id: "task-1",
    text: "Review thumbnail",
    done: true,
    createdAt: 110,
    updatedAt: 210,
   }],
   exportedAt: 300,
  }))

  expect(exported).toEqual({
   format: "viewtube-vault-notes",
   version: 1,
   exportedAt: 300,
   scratchpads: [{
    id: "note-1",
    title: "Thumbnail research",
    content: "Compare three concepts",
    createdAt: 100,
    updatedAt: 200,
   }],
   checklistItems: [{
    id: "task-1",
    text: "Review thumbnail",
    done: true,
    createdAt: 110,
    updatedAt: 210,
   }],
  })
 })

 it("exports an empty but valid archive when no notes or checklist items exist", () => {
  const exported = JSON.parse(serializeVaultScratchpadExport({
   scratchpads: [],
   checklistItems: [],
   exportedAt: 400,
  }))

  expect(exported.scratchpads).toEqual([])
  expect(exported.checklistItems).toEqual([])
  expect(exported.version).toBe(1)
 })
})
