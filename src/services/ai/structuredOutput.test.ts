import { describe, expect, it } from "vitest"
import { extractJsonDocument, parseJsonDocument } from "./structuredOutput"

describe("extractJsonDocument", () => {
  it("passes valid JSON through unchanged", () => {
    expect(extractJsonDocument('{"a":1}')).toBe('{"a":1}')
  })

  it("strips markdown code fences", () => {
    expect(extractJsonDocument('```json\n{"a":1}\n```')).toBe('{"a":1}')
  })

  it("repairs truncated JSON by closing open braces and brackets", () => {
    expect(JSON.parse(extractJsonDocument('{"a": {"b": [1, 2'))).toEqual({ a: { b: [1, 2] } })
  })

  it("repairs an unterminated string", () => {
    expect(JSON.parse(extractJsonDocument('{"title": "How to'))).toEqual({ title: "How to" })
  })

  it("extracts the JSON object embedded in surrounding prose", () => {
    expect(JSON.parse(extractJsonDocument("Sure! Here is your result: {\"x\":1} hope that helps"))).toEqual({ x: 1 })
  })

  it("returns the cleaned text unchanged when isIntermediate is set", () => {
    expect(extractJsonDocument('{"a":', true)).toBe('{"a":')
  })
})

describe("parseJsonDocument", () => {
  it("returns a typed document or null", () => {
    expect(parseJsonDocument<{ a: number }>('{"a":2}')).toEqual({ a: 2 })
    expect(parseJsonDocument("not json at all")).toBeNull()
  })
})
