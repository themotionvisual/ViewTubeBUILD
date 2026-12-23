import React from "react"

export interface ToolboxHeaderToggleWordOption {
  value: string
  label: React.ReactNode
  ariaLabel?: string
}

/** Plain text for a header word toggle; never stringify React elements ("[object Object]"). */
const reactNodeText = (node: React.ReactNode): string => {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(reactNodeText).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return reactNodeText(node.props.children)
  return ""
}
export const toolboxHeaderToggleWord = (option?: ToolboxHeaderToggleWordOption): string =>
  reactNodeText(option?.label).replace(/\s+/g, " ").trim() || option?.ariaLabel || option?.value || ""
