import { describe, expect, it } from "vitest"
import {
  classifyAuthFailure,
  describeCredentialState,
  parseImplicitGrantFragment,
  resolveAuthTransport,
  shouldPersistImplicitGrant,
} from "./authPolicy"

describe("auth transport policy", () => {
  it("lets the unified account server win whenever it is configured", () => {
    expect(resolveAuthTransport({ unifiedServerEnabled: true, allowLegacyImplicit: true, production: false }))
      .toBe("server")
    expect(resolveAuthTransport({ unifiedServerEnabled: true, allowLegacyImplicit: false, production: true }))
      .toBe("server")
  })

  it("removes the implicit grant from the default and from every production build", () => {
    expect(resolveAuthTransport({ unifiedServerEnabled: false, allowLegacyImplicit: false, production: false }))
      .toBe("none")
    expect(resolveAuthTransport({ unifiedServerEnabled: false, allowLegacyImplicit: true, production: true }))
      .toBe("none")
  })

  it("only allows the legacy grant as a deliberate non-production opt-in", () => {
    expect(resolveAuthTransport({ unifiedServerEnabled: false, allowLegacyImplicit: true, production: false }))
      .toBe("legacy_implicit")
    expect(shouldPersistImplicitGrant("legacy_implicit")).toBe(true)
    expect(shouldPersistImplicitGrant("server")).toBe(false)
    expect(shouldPersistImplicitGrant("none")).toBe(false)
  })
})

describe("fragment parsing", () => {
  it("extracts a token without deciding to keep it", () => {
    expect(parseImplicitGrantFragment("#access_token=abc&expires_in=3599")).toEqual({
      accessToken: "abc",
      expiresIn: 3599,
      error: null,
    })
  })

  it("falls back to the default lifetime on a nonsense expiry", () => {
    expect(parseImplicitGrantFragment("#access_token=abc&expires_in=nope")?.expiresIn).toBe(3600)
    expect(parseImplicitGrantFragment("#access_token=abc&expires_in=-5")?.expiresIn).toBe(3600)
  })

  it("returns null for fragments that carry no token", () => {
    expect(parseImplicitGrantFragment("")).toBeNull()
    expect(parseImplicitGrantFragment("#section-2")).toBeNull()
  })
})

describe("credential failure classification", () => {
  it("treats a revoked or expired grant as reconnect-required, not as a logout", () => {
    expect(classifyAuthFailure({ status: 401 })).toBe("reconnect_required")
    expect(classifyAuthFailure({ status: 200, code: "invalid_grant" })).toBe("reconnect_required")
    expect(classifyAuthFailure({ code: "ACCOUNT_RECONNECT_REQUIRED" })).toBe("reconnect_required")
    expect(classifyAuthFailure({ status: 403, reconnectRequired: true })).toBe("reconnect_required")
    expect(describeCredentialState("reconnect_required")).toBe("reconnect_required")
  })

  it("keeps transport trouble retryable so a blip does not force a reconnect", () => {
    expect(classifyAuthFailure({ status: 429 })).toBe("retryable")
    expect(classifyAuthFailure({ status: 503 })).toBe("retryable")
    expect(describeCredentialState("retryable")).toBe("disconnected")
  })

  it("calls anything else fatal rather than guessing", () => {
    expect(classifyAuthFailure({ status: 400 })).toBe("fatal")
    expect(classifyAuthFailure({})).toBe("fatal")
  })
})
