import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const source = fs.readFileSync(path.resolve(process.cwd(), "src/views/CreatorVaultOS.tsx"), "utf8")

describe("CreatorVaultOS Vault AI media action bar mount", () => {
  it("mounts VaultAiMediaActionBar for a selected media asset", () => {
    expect(source).toContain('from "../components/vault/VaultAiMediaActionBar"')
    expect(source).toContain("<VaultAiMediaActionBar")
    expect(source).toContain("onAssetChanged={() => setRefreshTick((value) => value + 1)}")
  })

  it("keeps the P2-1 vault handoff receiver and restored Vault declarations", () => {
    expect(source).toContain('<ViewTubeHandoffReceiver targetToolId="vault" />')
    expect(source).toContain("const selectedAsset = useMemo(")
    expect(source).toContain("const saveSelectedAssetGroup = () => {")
    expect(source).toContain("VaultLibraryChrome")
    expect(source).toContain("VaultImportTray")
    expect(source).toContain("VaultGroupBuilder")
  })
})
