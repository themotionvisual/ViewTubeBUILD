import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const source = fs.readFileSync(path.resolve(process.cwd(), "src/views/CreatorVaultOS.tsx"), "utf8")
const actionBarSource = fs.readFileSync(path.resolve(process.cwd(), "src/components/vault/VaultAiMediaActionBar.tsx"), "utf8")
const capabilitySource = fs.readFileSync(path.resolve(process.cwd(), "src/features/vault-workbench/capabilities.ts"), "utf8")

const actionsBlock = (() => {
  const start = source.indexOf("actions={{")
  const end = source.indexOf("}}", start)
  return start >= 0 && end > start ? source.slice(start, end) : ""
})()

describe("CreatorVaultOS capability-to-handler coverage (RH-CAP200–204)", () => {
  it("wires every executable workbench capability to an existing page handler", () => {
    expect(actionsBlock).not.toBe("")
    const wired: Record<string, string> = {
      inspect: "openSelectedInspector",
      "\"metadata-edit\"": "openSelectedInspector",
      organize: "setAssetOperationsMode(\"groups\")",
      lineage: "setViewMode(\"lineage\")",
      "\"send-to\"": "setAssetOperationsMode(\"tools\")",
      archive: "archiveSelection",
      delete: "permanentlyDeleteSelection",
      compare: "compareVersionsRef",
      "\"image-edit\"": "imageWorkbenchRef",
      "\"video-process\"": "videoWorkbenchRef",
    }
    for (const [key, handler] of Object.entries(wired)) {
      const line = actionsBlock.split("\n").find((entry) => entry.trim().startsWith(`${key}:`))
      expect(line, `capability ${key} must be wired`).toBeTruthy()
      expect(line).toContain(handler)
    }
  })

  it("registers every wired capability id in the single capability registry", () => {
    for (const id of ["inspect", "organize", "lineage", "send-to", "archive", "delete", "compare", "metadata-edit", "image-edit", "video-process"]) {
      expect(capabilitySource).toContain(`id: "${id}"`)
    }
  })

  it("keeps audio processing truthful: unwired and with a plain-language reason", () => {
    expect(actionsBlock).not.toContain("\"audio-process\"")
    expect(capabilitySource).toContain("A verified durable audio processor is not connected")
  })

  it("gates destructive lifecycle actions on the canonical mutation policy", () => {
    expect(source).toContain("canMutateVaultAsset(asset, \"archive\")")
    expect(source).toContain("canMutateVaultAsset(asset, \"permanent-delete\")")
    expect(source).toContain("data-vault-protected-reason")
  })

  it("drives processor availability from the server capability probe, not a hardcoded flag", () => {
    expect(source).toContain("fetchVaultServerCapabilities()")
    expect(source).toContain("serverCapabilities.videoProcessor.available")
    expect(source).toContain("serverCapabilities.transcription.available")
  })

  it("exposes RH-C049 suggested tags as a reviewable proposal, not a silent write", () => {
    expect(source).toContain("<VaultAiMediaActionBar")
    expect(actionBarSource).toContain("requestVaultTagSuggestions")
    expect(actionBarSource).toContain("Accept Suggestions")
    expect(actionBarSource).toContain("Dismiss")
    expect(actionBarSource).toContain("acceptVaultMetadataSuggestions")
  })

  it("exposes RH-C050 local transcription and RH-C051 proxy derivatives through durable Task Center tasks", () => {
    expect(source).toContain("runVaultLocalTranscriptTask")
    expect(source).toContain("Transcribe Local File")
    expect(source).toContain("aria-label=\"Proxy derivative\"")
    expect(source).toContain("runVaultProxyDerivativeTask")
    expect(source).toContain("existing.type === \"proxy\"")
  })
})
