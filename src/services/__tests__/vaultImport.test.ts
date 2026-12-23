// @vitest-environment jsdom
import { describe, expect, it } from "vitest"
import {
  createPendingVaultImport,
  inferVaultAssetKind,
  inferVaultAssetKindFromFile,
  updatePendingVaultImport,
  addGroupsToPending,
  addTagsToPending,
  setGroupOnPending,
} from "../vaultImport"

describe("Vault import preparation", () => {
  it("infers the canonical Vault kind from the browser file type", () => {
    expect(inferVaultAssetKind(new File(["x"], "shot.png", { type: "image/png" }))).toBe("image")
    expect(inferVaultAssetKind(new File(["x"], "clip.mp4", { type: "video/mp4" }))).toBe("video")
    expect(inferVaultAssetKind(new File(["x"], "mix.wav", { type: "audio/wav" }))).toBe("audio")
    expect(inferVaultAssetKind(new File(["x"], "notes.md", { type: "text/markdown" }))).toBe("document")
    expect(inferVaultAssetKind(new File(["x"], "archive.zip", { type: "" }))).toBe("document")
    expect(inferVaultAssetKind(new File(["x"], "notes.md", { type: "" }))).toBe("document")
    expect(inferVaultAssetKind(new File(["x"], "typeface.ttf", { type: "" }))).toBe("font")
  })

  it("uses file signatures when MIME and extension do not identify a file", async () => {
    const zip = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04])], "unknown.bin", {
      type: "application/octet-stream",
    })
    expect(await inferVaultAssetKindFromFile(zip)).toBe("document")
  })

  it("prepares a staged import without creating a canonical Vault identity", () => {
    const file = new File(["hello"], "notes.txt", { type: "text/plain" })
    const prepared = createPendingVaultImport(
      file,
      ["research", "imported"],
      "pending-1",
      { width: 1200, height: 800 },
    )

    expect(prepared).toMatchObject({
      id: "pending-1",
      name: "notes.txt",
      kind: "document",
      mimeType: "text/plain",
      size: 5,
      tags: ["research", "imported"],
      groupId: null,
      metadata: { width: 1200, height: 800 },
    })
  })

  it("applies tags to all or selected staged rows without duplicating case variants", () => {
    const first = createPendingVaultImport(new File(["a"], "a.png", { type: "image/png" }), ["Brand"], "a")
    const second = createPendingVaultImport(new File(["b"], "b.png", { type: "image/png" }), [], "b")
    const allTagged = addTagsToPending([first, second], null, ["brand", " Sponsor "])
    expect(allTagged.map((item) => item.tags)).toEqual([
      ["Brand", "Sponsor"],
      ["brand", "Sponsor"],
    ])
    const selected = addTagsToPending([first, second], ["b"], ["logo"])
    expect(selected.map((item) => item.tags)).toEqual([["Brand"], ["logo"]])
  })

  it("applies a single exclusive group (first id when using legacy multi helper)", () => {
    const first = createPendingVaultImport(new File(["a"], "a.png", { type: "image/png" }), [], "a")
    const second = createPendingVaultImport(new File(["b"], "b.png", { type: "image/png" }), [], "b")
    const multi = addGroupsToPending([first, second], ["b"], ["group-1", "group-2", "group-1"])
    expect(multi.map((item) => item.groupId)).toEqual([null, "group-1"])
    expect(multi.map((item) => item.groupIds)).toEqual([[], ["group-1"]])

    const exclusive = setGroupOnPending([first, second], null, "folder-A")
    expect(exclusive.every((item) => item.groupId === "folder-A")).toBe(true)
  })

  it("updates a staged draft without changing its temporary identity", () => {
    const file = new File(["x"], "clip.mp4", { type: "video/mp4" })
    const pending = createPendingVaultImport(file, ["imported"], "pending-9")
    const updated = updatePendingVaultImport(pending, {
      name: "Opening Charge.mp4",
      tags: ["imported", "b-roll"],
      groupId: "g-episode",
    })

    expect(updated).toMatchObject({
      id: "pending-9",
      name: "Opening Charge.mp4",
      kind: "video",
      tags: ["imported", "b-roll"],
      groupId: "g-episode",
    })
  })
})
