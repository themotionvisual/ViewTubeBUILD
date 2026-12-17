/**
 * Structured-output repair primitives (item: split gemini.ts).
 *
 * Extracted verbatim in behavior from the former `cleanJsonString` helper in
 * `services/gemini.ts` so the JSON-extraction logic is unit-testable without
 * importing the vendor SDK wrapper. `gemini.ts` re-exports `extractJsonDocument`
 * under its legacy name for existing callers.
 */

export const extractJsonDocument = (text: string, isIntermediate: boolean = false): string => {
  if (!text) return ""
  let cleaned = text.trim()

  // Strip markdown fences if present
  cleaned = cleaned
    .replace(/^```json\s*/, "")
    .replace(/^```\s*/, "")
    .replace(/\s*```$/, "")
    .trim()

  // Try parsing the cleaned string first. If it's valid, return it.
  try {
    JSON.parse(cleaned)
    return cleaned
  } catch {
    // If it fails, we'll try to repair it below
  }

  if (isIntermediate) {
    return cleaned
  }

  // Attempt to repair truncated JSON
  let repaired = cleaned

  // 1. Handle unterminated strings
  // Count unescaped double quotes
  let quoteCount = 0
  for (let i = 0; i < repaired.length; i++) {
    if (repaired[i] === '"' && (i === 0 || repaired[i - 1] !== "\\")) {
      quoteCount++
    }
  }
  if (quoteCount % 2 !== 0) {
    repaired += '"'
  }

  // 2. Close open braces and brackets
  const stack: ("{" | "[")[] = []
  let inString = false

  for (let i = 0; i < repaired.length; i++) {
    const char = repaired[i]
    const prevChar = i > 0 ? repaired[i - 1] : ""

    if (char === '"' && prevChar !== "\\") {
      inString = !inString
      continue
    }

    if (inString) continue

    if (char === "{") {
      stack.push("{")
    } else if (char === "[") {
      stack.push("[")
    } else if (char === "}") {
      if (stack.length > 0 && stack[stack.length - 1] === "{") {
        stack.pop()
      }
    } else if (char === "]") {
      if (stack.length > 0 && stack[stack.length - 1] === "[") {
        stack.pop()
      }
    }
  }

  // Clean up trailing commas or colons before closing
  repaired = repaired.trim()
  while (repaired.endsWith(",") || repaired.endsWith(":")) {
    repaired = repaired.slice(0, -1).trim()
  }

  // Close in reverse order
  while (stack.length > 0) {
    const last = stack.pop()
    if (last === "{") repaired += "}"
    else if (last === "[") repaired += "]"
  }

  // Try parsing the repaired string
  try {
    JSON.parse(repaired)
    return repaired
  } catch {
    // If repair failed, fall back to the original extraction logic
  }

  const firstBrace = cleaned.indexOf("{")
  const firstBracket = cleaned.indexOf("[")

  let isObject = false
  let isArray = false

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    isObject = true
  } else if (firstBracket !== -1) {
    isArray = true
  }

  if (isObject) {
    let lastBrace = cleaned.lastIndexOf("}")
    while (lastBrace !== -1 && lastBrace > firstBrace) {
      const candidate = cleaned.substring(firstBrace, lastBrace + 1)
      try {
        JSON.parse(candidate)
        return candidate
      } catch {
        lastBrace = cleaned.lastIndexOf("}", lastBrace - 1)
      }
    }
  } else if (isArray) {
    let lastBracket = cleaned.lastIndexOf("]")
    while (lastBracket !== -1 && lastBracket > firstBracket) {
      const candidate = cleaned.substring(firstBracket, lastBracket + 1)
      try {
        JSON.parse(candidate)
        return candidate
      } catch {
        lastBracket = cleaned.lastIndexOf("]", lastBracket - 1)
      }
    }
  }

  return cleaned
}

/** Parses repaired model text into a typed JSON document, or null when unrepairable. */
export const parseJsonDocument = <T>(text: string): T | null => {
  const extracted = extractJsonDocument(text)
  if (!extracted) return null
  try {
    return JSON.parse(extracted) as T
  } catch {
    return null
  }
}
