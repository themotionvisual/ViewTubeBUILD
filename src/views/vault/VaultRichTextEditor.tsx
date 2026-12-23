/**
 * Vault rich text editor — formatting for scripts, notes, and documents.
 * Uses contentEditable + document.execCommand for a light dependency-free toolbar.
 */
import React, { useCallback, useEffect, useRef } from "react"

const FONTS = [
  { label: "Sans", value: "Arial, system-ui, sans-serif" },
  { label: "Serif", value: "Georgia, 'Times New Roman', serif" },
  { label: "Mono", value: "ui-monospace, Consolas, monospace" },
  { label: "Impact", value: "Impact, Haettenschweiler, sans-serif" },
]

const SIZES = [
  { label: "S", value: "2" },
  { label: "M", value: "3" },
  { label: "L", value: "5" },
  { label: "XL", value: "6" },
]

const COLORS = [
  "#050505",
  "#F72E91",
  "#18C5EF",
  "#BAFF12",
  "#CA27ED",
  "#FFAD52",
  "#4E91EE",
  "#FFFFFF",
]

type Props = {
  valueHtml: string
  onChangeHtml: (html: string) => void
  placeholder?: string
  minHeight?: number
  ariaLabel?: string
}

const run = (command: string, value?: string) => {
  try {
    document.execCommand(command, false, value)
  } catch {
    /* ignore unsupported commands */
  }
}

export const VaultRichTextEditor: React.FC<Props> = ({
  valueHtml,
  onChangeHtml,
  placeholder = "Write your script, notes, or checklist…",
  minHeight = 220,
  ariaLabel = "Vault rich text editor",
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const lastEmitted = useRef(valueHtml)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (valueHtml !== lastEmitted.current && el.innerHTML !== valueHtml) {
      el.innerHTML = valueHtml || ""
    }
  }, [valueHtml])

  const emit = useCallback(() => {
    const html = ref.current?.innerHTML || ""
    lastEmitted.current = html
    onChangeHtml(html)
  }, [onChangeHtml])

  const btn = (
    label: string,
    onClick: () => void,
    title?: string,
  ) => (
    <button
      type="button"
      title={title || label}
      className="border-[2.5px] border-current rounded-md px-2 py-0.5 text-[10px] font-black uppercase bg-white shadow-[2px_2px_0_#050505] active:translate-y-px active:shadow-none"
      onMouseDown={(e) => {
        e.preventDefault()
        onClick()
        ref.current?.focus()
        emit()
      }}
    >
      {label}
    </button>
  )

  return (
    <div data-vault-rich-text-editor className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1" role="toolbar" aria-label="Text formatting">
        {btn("B", () => run("bold"), "Bold")}
        {btn("I", () => run("italic"), "Italic")}
        {btn("U", () => run("underline"), "Underline")}
        {btn("S", () => run("strikeThrough"), "Strikethrough")}
        {btn("• List", () => run("insertUnorderedList"), "Bullet list")}
        {btn("1. List", () => run("insertOrderedList"), "Numbered list")}
        <select
          className="border-[2.5px] border-current rounded-md px-1 text-[10px] font-black uppercase"
          aria-label="Font"
          defaultValue=""
          onChange={(e) => {
            if (!e.target.value) return
            run("fontName", e.target.value)
            emit()
            e.target.value = ""
          }}
        >
          <option value="" disabled>
            Font
          </option>
          {FONTS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
        <select
          className="border-[2.5px] border-current rounded-md px-1 text-[10px] font-black uppercase"
          aria-label="Font size"
          defaultValue=""
          onChange={(e) => {
            if (!e.target.value) return
            run("fontSize", e.target.value)
            emit()
            e.target.value = ""
          }}
        >
          <option value="" disabled>
            Size
          </option>
          {SIZES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1" aria-label="Text color">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              title={c}
              className="h-5 w-5 rounded border-[2px] border-current"
              style={{ background: c }}
              onMouseDown={(e) => {
                e.preventDefault()
                run("foreColor", c)
                ref.current?.focus()
                emit()
              }}
            />
          ))}
        </div>
      </div>

      <div
        ref={ref}
        className="border-[3px] border-current rounded-xl bg-[#E9EAEC] px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-[#18C5EF]"
        style={{ minHeight }}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
      />

      <style>{`
        [data-vault-rich-text-editor] [contenteditable]:empty:before {
          content: attr(data-placeholder);
          opacity: 0.45;
          pointer-events: none;
        }
      `}</style>
    </div>
  )
}

export default VaultRichTextEditor
