// @vitest-environment jsdom
import { act, createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const listModels = vi.hoisted(() => vi.fn())
const reportDiagnostic = vi.hoisted(() => vi.fn())

vi.mock("@google/genai", () => ({
 GoogleGenAI: class {
  models = { list: listModels }
 },
}))
vi.mock("../services/diagnostics", () => ({ reportDiagnostic }))

import { GeminiKeyProvider, useGeminiKey } from "./GeminiKeyContext"
import { setVaultKey } from "../services/keyVault"

let exposed: ReturnType<typeof useGeminiKey> | null = null
const Probe = () => {
 exposed = useGeminiKey()
 return null
}

let root: Root | null = null
let container: HTMLDivElement | null = null

const mount = async () => {
 container = document.createElement("div")
 document.body.appendChild(container)
 root = createRoot(container)
 await act(async () => {
  root!.render(createElement(GeminiKeyProvider, { children: createElement(Probe) }))
 })
}

const listSuccess = () => listModels.mockResolvedValue({
 async *[Symbol.asyncIterator]() {
  yield { name: "models/gemini-3.1-flash-lite" }
 },
})

beforeEach(() => {
 localStorage.clear()
 reportDiagnostic.mockReset()
 listModels.mockReset()
 exposed = null
})

afterEach(async () => {
 if (root) await act(async () => root!.unmount())
 root = null
 container?.remove()
 container = null
 vi.unstubAllGlobals()
})

describe("Gemini key status exposed by the provider", () => {
 it("starts empty without a stored key", async () => {
  await mount()
  expect(exposed?.keyStatus).toEqual({ state: "empty", hasStoredKey: false })
 })

 it("starts saved when a key is already stored", async () => {
  setVaultKey("gemini", "stored-test-key")
  await mount()
  expect(exposed?.keyStatus).toEqual({ state: "saved", hasStoredKey: true })
 })

 it("becomes verified after a successful check", async () => {
  listSuccess()
  await mount()
  await act(async () => { await exposed!.validateAndSaveKey("valid-test-key") })
  expect(exposed?.keyStatus).toEqual({ state: "verified", hasStoredKey: true })
 })

 it("becomes invalid and stores nothing when Google rejects the key", async () => {
  listModels.mockRejectedValue(Object.assign(new Error("API_KEY_INVALID"), { status: 400 }))
  await mount()
  await act(async () => { await exposed!.validateAndSaveKey("invalid-test-key") })
  expect(exposed?.keyStatus).toEqual({ state: "invalid", hasStoredKey: false })
 })

 it("becomes degraded and keeps the key when verification is unavailable", async () => {
  listModels.mockRejectedValue(Object.assign(new Error("Service unavailable"), { status: 503 }))
  await mount()
  await act(async () => { await exposed!.validateAndSaveKey("saved-despite-verification-key") })
  expect(exposed?.keyStatus).toEqual({ state: "degraded", hasStoredKey: true })
 })

 it("returns to empty when the key is removed", async () => {
  listSuccess()
  await mount()
  await act(async () => { await exposed!.validateAndSaveKey("valid-test-key") })
  await act(async () => { exposed!.clearApiKey() })
  expect(exposed?.keyStatus).toEqual({ state: "empty", hasStoredKey: false })
 })

 it("reports empty when browser storage blocks the save", async () => {
  listSuccess()
  vi.stubGlobal("localStorage", {
   getItem: () => null,
   setItem: () => { throw new Error("storage disabled") },
   removeItem: () => { throw new Error("storage disabled") },
  })
  await mount()
  await act(async () => { await exposed!.validateAndSaveKey("valid-but-not-persistable") })
  expect(exposed?.keyStatus).toEqual({ state: "empty", hasStoredKey: false })
 })
})
