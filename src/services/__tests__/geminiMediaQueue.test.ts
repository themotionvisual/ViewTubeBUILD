import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const source = fs.readFileSync(path.join(process.cwd(), "src/services/gemini.ts"), "utf8")

const helperBlock = (name: string) => {
  const start = source.indexOf(`export const ${name}`)
  expect(start).toBeGreaterThan(-1)
  const next = source.indexOf("\nexport const ", start + 1)
  return source.slice(start, next === -1 ? undefined : next)
}

describe("Gemini media helpers after central provider queue", () => {
  it("removes the obsolete queueGeminiTask wrapper from gemini.ts", () => {
    expect(source).not.toContain("queueGeminiTask")
  })

  it("lets generateContent media helpers use the canonical SDK queue boundary", () => {
    for (const name of ["generateSpeech", "transcribeAudio", "analyzeImage", "generateImage"]) {
      const block = helperBlock(name)
      expect(block).toContain("ai.models.generateContent")
      expect(block).not.toContain("runGeminiProviderRequest")
    }
  })

  it("admits generateVideos through the shared provider queue", () => {
    const block = helperBlock("generateVideo")
    expect(block).toContain("runGeminiProviderRequest")
    expect(block).toContain("ai.models.generateVideos")
  })
})
