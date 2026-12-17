// Task 12 — architecture guard.
//
// A static scan is the only thing that stops a new feature from importing the
// provider SDK and quietly bypassing metering, provenance and retry policy. The
// scan is intentionally blunt: direct construction of a provider client, or a
// direct call to the generation endpoints, is only allowed in the files listed
// in `DIRECT_PROVIDER_FILES`, each with a written reason.

import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { describe, expect, it } from "vitest"
import {
  DIRECT_PROVIDER_FILES,
  GOVERNED_OPERATIONS,
  buildGenerationEnvelope,
  buildGenerationReceipt,
  readProviderUsage,
} from "../generationBoundary"

const SRC = join(process.cwd(), "src")

const walk = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      if (["node_modules", "__tests__", "__mocks__"].includes(entry)) continue
      walk(full, out)
      continue
    }
    if (/\.(ts|tsx)$/.test(entry) && !/\.(test|spec)\.tsx?$/.test(entry)) out.push(full)
  }
  return out
}

const sources = walk(SRC).map((full) => ({
  path: relative(process.cwd(), full).split(sep).join("/"),
  text: readFileSync(full, "utf8"),
}))

const filesMatching = (pattern: RegExp): string[] =>
  sources.filter((source) => pattern.test(source.text)).map((source) => source.path).sort()

describe("generation boundary", () => {
  it("constructs a provider client in the allowed files only", () => {
    const constructors = filesMatching(/new\s+GoogleGenAI\s*\(|new\s+GenerativeModel\s*\(/)
    expect(constructors).toEqual(Object.keys(DIRECT_PROVIDER_FILES).sort())
  })

  it("calls the generation endpoints from the allowed files only", () => {
    const directCalls = filesMatching(
      /\.models\.(?:generateContent|generateContentStream|generateImages|embedContent)\s*\(|generativelanguage\.googleapis\.com/,
    )
    // The key probe validates with a lighter read call, so this asserts the
    // allowlist is respected rather than that both files must appear.
    expect(directCalls.filter((file) => !(file in DIRECT_PROVIDER_FILES))).toEqual([])
    expect(directCalls).toContain("src/services/gemini.ts")
  })

  it("every allowed file carries a stated reason", () => {
    for (const [file, reason] of Object.entries(DIRECT_PROVIDER_FILES)) {
      expect(reason.length, `${file} needs an explanation`).toBeGreaterThan(30)
    }
  })

  it("every governed operation names an owner module that exists", () => {
    const missing: string[] = []
    for (const [operation, entry] of Object.entries(GOVERNED_OPERATIONS)) {
      if (!sources.some((source) => source.path === entry.ownerModule)) missing.push(`${operation} -> ${entry.ownerModule}`)
    }
    expect(missing).toEqual([])
  })

  it("no two governed operations of the same modality have different owners", () => {
    const byModality = new Map<string, Set<string>>()
    for (const entry of Object.values(GOVERNED_OPERATIONS)) {
      const owners = byModality.get(entry.modality) ?? new Set<string>()
      owners.add(entry.ownerModule)
      byModality.set(entry.modality, owners)
    }
    const conflicts = [...byModality.entries()].filter(([, owners]) => owners.size > 1).map(([modality]) => modality)
    expect(conflicts).toEqual([])
  })
})

describe("generation receipts", () => {
  it("records the served model separately from the requested one", () => {
    const envelope = buildGenerationEnvelope({
      modality: "text",
      requestedModel: "gemini-3.8-flash",
      capability: "text",
      promptId: "brain.starter",
      promptVersion: "v3",
      operationId: "op_fixed",
    })
    const receipt = buildGenerationReceipt({
      envelope,
      servedModel: "gemini-3.1-flash",
      apiSurface: "generate_content",
      usage: readProviderUsage({ promptTokenCount: 120, candidatesTokenCount: 80 }),
    })
    expect(receipt.requestedModel).toBe("gemini-3.8-flash")
    expect(receipt.servedModel).toBe("gemini-3.1-flash")
    expect(receipt.servedModelSource).toBe("fallback")
    expect(receipt.operationId).toBe("op_fixed")
    expect(receipt.promptVersion).toBe("v3")
    expect(receipt.usage).toEqual({ inputTokens: 120, outputTokens: 80, estimated: false })
  })

  it("marks missing usage as an estimate instead of reporting zeroes as truth", () => {
    const envelope = buildGenerationEnvelope({ modality: "image", requestedModel: "gemini-3.1-flash-image-preview", capability: "image" })
    const receipt = buildGenerationReceipt({
      envelope,
      servedModel: "",
      apiSurface: "modality_adapter",
      usage: readProviderUsage(null),
    })
    expect(receipt.usage.estimated).toBe(true)
    expect(receipt.servedModelSource).toBe("requested")
    expect(receipt.servedModel).toBe("gemini-3.1-flash-image-preview")
  })

  it("gives every envelope a unique operation id unless one is supplied", () => {
    const a = buildGenerationEnvelope({ modality: "text", requestedModel: "m", capability: "text" })
    const b = buildGenerationEnvelope({ modality: "text", requestedModel: "m", capability: "text" })
    expect(a.operationId).not.toBe(b.operationId)
    const fixed = buildGenerationEnvelope({ modality: "text", requestedModel: "m", capability: "text", operationId: "op_x" })
    expect(fixed.operationId).toBe("op_x")
  })
})
