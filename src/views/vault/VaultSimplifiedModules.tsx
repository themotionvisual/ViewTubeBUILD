/**
 * Drop-in surfaces for the simplified Vault (Import + Group Builder + rich text).
 * Mount beside the Asset Library without expanding CreatorVaultOS further.
 */
import React, { useState } from "react"
import { VaultGroupBuilder } from "./VaultGroupBuilder"
import { VaultRichTextEditor } from "./VaultRichTextEditor"
import { VaultImportTray } from "./VaultImportTray"
import {
  createVaultTextDocument,
  type VaultTextFormat,
} from "../../services/vaultTextDocuments"

type Props = {
  selectedAssetIds?: string[]
  onLibraryRefresh?: () => void
}

export const VaultSimplifiedModules: React.FC<Props> = ({
  selectedAssetIds = [],
  onLibraryRefresh,
}) => {
  const [title, setTitle] = useState("")
  const [html, setHtml] = useState("")
  const [status, setStatus] = useState<string | null>(null)

  const createDoc = () => {
    const asset = createVaultTextDocument({
      name: title || "Untitled Script",
      text: html,
      format: "html" as VaultTextFormat,
      tags: ["script"],
    })
    setStatus(`Created ${asset.name}`)
    setTitle("")
    setHtml("")
    onLibraryRefresh?.()
  }

  return (
    <div className="flex flex-col gap-4" data-vault-simplified-modules>
      <section className="border-[4px] border-current rounded-2xl bg-white p-3 shadow-[6px_6px_0_#050505]">
        <h2 className="text-lg font-black uppercase tracking-tight">Import</h2>
        <VaultImportTray onImported={() => onLibraryRefresh?.()} />
      </section>

      <section className="border-[4px] border-current rounded-2xl bg-white p-3 shadow-[6px_6px_0_#050505]">
        <h2 className="text-lg font-black uppercase tracking-tight">Group Builder</h2>
        <VaultGroupBuilder selectedAssetIds={selectedAssetIds} onChanged={onLibraryRefresh} />
      </section>

      <section className="border-[4px] border-current rounded-2xl bg-white p-3 shadow-[6px_6px_0_#050505]">
        <h2 className="text-lg font-black uppercase tracking-tight">Text Editor</h2>
        <p className="text-xs font-bold opacity-60 mb-2">
          Bold, italic, underline, strikethrough, colors, fonts, sizes, bullet and numbered lists.
        </p>
        <input
          className="mb-2 w-full border-[2.5px] border-current rounded-lg px-2 py-1.5 text-xs font-black uppercase"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Document title"
          aria-label="Document title"
        />
        <VaultRichTextEditor valueHtml={html} onChangeHtml={setHtml} />
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className="border-[2.5px] border-current rounded-lg px-3 py-1.5 text-xs font-black uppercase bg-[#BAFF12]"
            onClick={createDoc}
          >
            Create document asset
          </button>
          {status && (
            <span className="text-xs font-bold opacity-70" role="status">
              {status}
            </span>
          )}
        </div>
      </section>
    </div>
  )
}

export default VaultSimplifiedModules
