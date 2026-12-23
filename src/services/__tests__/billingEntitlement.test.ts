import { beforeEach, describe, expect, it, vi } from "vitest"

import { readDiagnostics } from "../diagnostics"
import {
 applyPlanToEntitlement,
 createBillingPortalSession,
 canAffordAiTokensFromState,
 consumeEntitlementTokens,
 createDefaultEntitlement,
 getCurrentEntitlement,
 registerReferralConversion,
 syncEntitlementIfDrifted,
 syncReferralCodeToChannelHandle,
 reconcileEntitlementWindow,
 setCustomReferralCodeOnce,
 writeStoredEntitlement,
 tierAtLeast,
 TOPUP_DEFINITIONS,
} from "../billingEntitlement"

const createLocalStorageMock = () => {
 const store = new Map<string, string>()
 return {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => {
   store.set(key, value)
  },
  removeItem: (key: string) => {
   store.delete(key)
  },
  clear: () => {
   store.clear()
  },
 }
}

describe("billing entitlement runtime", () => {
 beforeEach(() => {
  vi.unstubAllGlobals()
  const localStorageMock = createLocalStorageMock()
  Object.defineProperty(globalThis, "localStorage", {
   configurable: true,
   writable: true,
   value: localStorageMock,
  })
  vi.restoreAllMocks()
 })

 it("exposes only the fixed governed AI credit packs", () => {
  expect(TOPUP_DEFINITIONS).toEqual([
   { sku: "pack_10", priceUsd: 10, creditAmount: 1_000 },
   { sku: "pack_25", priceUsd: 25, creditAmount: 2_750 },
   { sku: "pack_50", priceUsd: 50, creditAmount: 5_500 },
   { sku: "pack_100", priceUsd: 100, creditAmount: 12_500 },
  ])
 })

 it("maps tier ordering correctly", () => {
  expect(tierAtLeast("large", "medium")).toBe(true)
  expect(tierAtLeast("medium", "free")).toBe(true)
  expect(tierAtLeast("free", "medium")).toBe(false)
 })

 it("resets medium token pool on period rollover", () => {
  const jan2 = new Date("2026-01-02T10:00:00.000Z")
  const state = applyPlanToEntitlement(createDefaultEntitlement(jan2), "creator_plus", jan2)

  const consumed = consumeEntitlementTokens(state, 1_500, new Date("2026-01-03T10:00:00.000Z"))
  expect(consumed.allowed).toBe(true)
  expect(consumed.next.tokenBalance).toBe(500)

  const feb2 = reconcileEntitlementWindow(consumed.next, new Date("2026-02-02T10:00:00.000Z"))
  expect(feb2.tokenBalance).toBe(2_500)
  expect(feb2.tokenMonthlyLimit).toBe(2_000)
 })

 it("preserves credits until the monthly refill without daily accrual", () => {
  const start = new Date("2026-03-01T08:00:00.000Z")
  const state = applyPlanToEntitlement(createDefaultEntitlement(start), "creator_pro", start)
  const drained = consumeEntitlementTokens(state, 3_900, new Date("2026-03-01T09:00:00.000Z"))

  expect(drained.next.tokenBalance).toBe(100)

  const afterTwoDays = reconcileEntitlementWindow(
   drained.next,
   new Date("2026-03-03T10:00:00.000Z"),
  )
  expect(afterTwoDays.tokenBalance).toBe(100)

  const afterMonthLater = reconcileEntitlementWindow(
   afterTwoDays,
   new Date("2026-04-01T10:00:00.000Z"),
  )
  expect(afterMonthLater.tokenBalance).toBe(4_100)
 })

 it("allows unlimited usage on large tier", () => {
  const state = applyPlanToEntitlement(
   createDefaultEntitlement(new Date("2026-03-10T00:00:00.000Z")),
   "executive",
   new Date("2026-03-10T00:00:00.000Z"),
  )

  const result = consumeEntitlementTokens(state, 500_000, new Date("2026-03-11T00:00:00.000Z"))
  expect(result.allowed).toBe(true)
  expect(result.next.tokenBalance).toBe(Number.POSITIVE_INFINITY)
 })

 it("records referral conversion as one earned free month", () => {
  const medium = applyPlanToEntitlement(
   createDefaultEntitlement(new Date("2026-03-10T00:00:00.000Z")),
   "creator_plus",
   new Date("2026-03-10T00:00:00.000Z"),
  )

  const rewarded = registerReferralConversion(medium, new Date("2026-03-12T00:00:00.000Z"))
  expect(rewarded.referralsConverted).toBe(medium.referralsConverted + 1)
  expect(rewarded.freeMonthsEarned).toBe(medium.freeMonthsEarned + 1)
 })

 it("getCurrentEntitlement performs side-effect-free reads", () => {
  const setItemSpy = vi.spyOn(localStorage, "setItem")

  const entitlement = getCurrentEntitlement()

  expect(entitlement).toBeTruthy()
  expect(setItemSpy).not.toHaveBeenCalled()
 })

 it("syncEntitlementIfDrifted writes only when reconciliation changes persisted state", () => {
  const now = new Date("2026-03-10T00:00:00.000Z")
  const plan = applyPlanToEntitlement(createDefaultEntitlement(now), "creator_plus", now)
  const stale = {
   ...plan,
   creditBalance: 100,
   currentPeriodEndIso: "2026-03-09T00:00:00.000Z",
  }
  writeStoredEntitlement(stale)

  const setItemSpy = vi.spyOn(localStorage, "setItem")
  syncEntitlementIfDrifted(new Date("2026-03-10T12:00:00.000Z"))
  expect(setItemSpy).toHaveBeenCalledTimes(1)

  syncEntitlementIfDrifted(new Date("2026-03-10T12:00:00.000Z"))
  expect(setItemSpy).toHaveBeenCalledTimes(1)
 })

 it("canAffordAiTokensFromState uses the provided state only", () => {
  const medium = applyPlanToEntitlement(
   createDefaultEntitlement(new Date("2026-03-10T00:00:00.000Z")),
   "creator_plus",
   new Date("2026-03-10T00:00:00.000Z"),
  )
  expect(canAffordAiTokensFromState(medium, 10)).toBe(true)
  const exhausted = {
   ...medium,
   creditBalance: 0,
   tokenDailyAccrual: 0,
   currentPeriodEndIso: "2099-01-01T00:00:00.000Z",
   tokenLastAccrualIso: new Date().toISOString(),
  }
  expect(canAffordAiTokensFromState(exhausted, 1)).toBe(false)
 })

 it("syncs the default referral code from the connected channel handle", () => {
  const now = new Date("2026-03-10T00:00:00.000Z")
  writeStoredEntitlement(createDefaultEntitlement(now))

  const next = syncReferralCodeToChannelHandle("@TheMotionVisual", now)

  expect(next.referralCode).toBe("THEMOTIONVISUAL")
  expect(next.referralCodeLocked).toBe(false)
  expect(getCurrentEntitlement().referralCode).toBe("THEMOTIONVISUAL")
 })

 it("does not overwrite a locked custom referral code from the channel handle", () => {
  const now = new Date("2026-03-10T00:00:00.000Z")
  writeStoredEntitlement(createDefaultEntitlement(now))
  const custom = setCustomReferralCodeOnce("CUSTOM77", now)
  expect(custom.ok).toBe(true)

  const next = syncReferralCodeToChannelHandle("@TheMotionVisual", now)

  expect(next.referralCode).toBe("CUSTOM77")
  expect(next.referralCodeLocked).toBe(true)
 })
 it("reports billing portal failures with safe entitlement diagnostics", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "Billing portal unavailable" }), {
   status: 503,
   headers: { "Content-Type": "application/json" },
  })))

  await expect(createBillingPortalSession("https://viewtube.example/settings?panel=billing"))
   .rejects.toThrow("Billing portal unavailable")

  const entry = readDiagnostics().filter((item) => item.tag === "account-billing:billing_portal_failed").at(-1)
  expect(entry?.details).toMatchObject({
   source: "billing-entitlement",
   subsystem: "account",
   kind: "billing_portal",
   status: "failed",
   expected: "Billing portal session is created",
   actual: "Billing portal request failed (HTTP 503)",
   recommendedActions: [
    "Confirm the account session is valid",
    "Check billing API availability and configuration",
    "Review the provider response status without logging payment data",
   ],
  })
  expect(JSON.stringify(entry?.details)).not.toContain("Billing portal unavailable")
 })


 it("reports checkout-session failures without recording provider error text or redirect URLs", async () => {
  vi.stubGlobal("window", { location: { origin: "https://billing.example" } })
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "private provider detail" }), {
   status: 503,
   headers: { "Content-Type": "application/json" },
  })))

  const { createCheckoutSession } = await import("../billingEntitlement")
  await expect(createCheckoutSession({
   planId: "creator_plus",
   successUrl: "https://viewtube.example/success?private=1",
   cancelUrl: "https://viewtube.example/cancel?private=1",
  })).rejects.toThrow(/Billing server unavailable/)

  const entry = readDiagnostics().filter((item) => item.tag === "account-billing:checkout_session_failed").at(-1)
  expect(entry?.details).toMatchObject({
   source: "billing-entitlement",
   subsystem: "account",
   kind: "checkout_session",
   status: "failed",
   expected: "Billing checkout session is created",
   actual: "Checkout request failed (HTTP 503)",
  })
  const details = JSON.stringify(entry?.details)
  expect(details).not.toContain("private provider detail")
  expect(details).not.toContain("private=1")
 })

 it("reports entitlement fetch failures with a safe HTTP status", async () => {
  vi.stubGlobal("window", { location: { origin: "https://billing.example" } })
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "private account detail" }), {
   status: 502,
   headers: { "Content-Type": "application/json" },
  })))

  const { fetchEntitlementFromServer } = await import("../billingEntitlement")
  await expect(fetchEntitlementFromServer()).rejects.toThrow("Failed to fetch entitlement (502)")

  const entry = readDiagnostics().filter((item) => item.tag === "account-billing:entitlement_fetch_failed").at(-1)
  expect(entry?.details).toMatchObject({
   source: "billing-entitlement",
   subsystem: "account",
   kind: "entitlement_fetch",
   status: "failed",
   actual: "Entitlement request failed (HTTP 502)",
  })
  expect(JSON.stringify(entry?.details)).not.toContain("private account detail")
 })

})
