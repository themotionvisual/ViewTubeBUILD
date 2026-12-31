import { describe, expect, it } from "vitest"
import {
  assertVaultRequestBodyFits,
  formatVaultMediaRequestError,
  VERCEL_CLIENT_UPLOAD_LIMIT_BYTES,
  VaultMediaRequestError,
  vaultMediaRequestErrorFromResponse,
} from "../vaultMediaRequestErrors"

describe("vaultMediaRequestErrors", () => {
  it("throws a typed oversize error before a platform failure", () => {
    expect(() => assertVaultRequestBodyFits(VERCEL_CLIENT_UPLOAD_LIMIT_BYTES)).not.toThrow()
    try {
      assertVaultRequestBodyFits(VERCEL_CLIENT_UPLOAD_LIMIT_BYTES + 1)
      throw new Error("expected oversize failure")
    } catch (error) {
      expect(error).toBeInstanceOf(VaultMediaRequestError)
      expect(error).toMatchObject({ code: "REQUEST_BODY_TOO_LARGE", status: 413 })
      expect(formatVaultMediaRequestError(error, "fallback")).toMatch(/REQUEST_BODY_TOO_LARGE/)
      expect(formatVaultMediaRequestError(error, "fallback")).toMatch(/compress it locally/)
    }
  })

  it("maps 401 responses to an unauthenticated action", async () => {
    const error = await vaultMediaRequestErrorFromResponse(
      new Response(JSON.stringify({ error: "Authentication required for Vault intelligence." }), { status: 401 }),
      "failed",
    )
    expect(error.code).toBe("UNAUTHENTICATED")
    expect(error.action).toMatch(/Sign in/)
  })

  it("maps OUTPUT_TOO_LARGE separately from a request-body 413", async () => {
    const error = await vaultMediaRequestErrorFromResponse(
      new Response(JSON.stringify({ error: "OUTPUT_TOO_LARGE", message: "Output exceeds the configured processing limit.", maxOutputBytes: 64 * 1024 * 1024 }), { status: 413 }),
      "failed",
    )
    expect(error.code).toBe("OUTPUT_TOO_LARGE")
    expect(error.message).toMatch(/generated derivative/)
    expect(error.action).toMatch(/quality setting/)
  })
})
