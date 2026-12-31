import { describe, expect, it } from "vitest"
import { unifiedAccountChannelIdentity } from "./unifiedAccountChannelBridge"
import { ANONYMOUS_ACCOUNT_SNAPSHOT } from "./accountContracts"
import type { UnifiedAccountSnapshot } from "./accountContracts"

const connectedSnapshot: UnifiedAccountSnapshot = {
 ...ANONYMOUS_ACCOUNT_SNAPSHOT,
 authentication: { status: "authenticated", accountExists: true },
 google: {
  ...ANONYMOUS_ACCOUNT_SNAPSHOT.google,
  status: "connected",
  youtubeScopesGranted: true,
  channelId: "UCnWQhc0LxuJPtFhLBZYfgFw",
  channelTitle: "The Motion Visual History",
  channelHandle: "@themotionvisual",
  channelThumbnail: "https://example.com/channel.jpg",
 },
}

describe("unifiedAccountChannelIdentity", () => {
 it("projects the authenticated Google channel identity into the legacy Brain connection shape", () => {
  expect(unifiedAccountChannelIdentity(connectedSnapshot)).toEqual({
   channelId: "UCnWQhc0LxuJPtFhLBZYfgFw",
   name: "The Motion Visual History",
   handle: "themotionvisual",
   avatarUrl: "https://example.com/channel.jpg",
   isVerified: true,
   isPartial: false,
  })
 })

 it("does not invent a connected channel when Google is disconnected", () => {
  const disconnected = {
   ...connectedSnapshot,
   google: {
    ...connectedSnapshot.google,
    status: "disconnected" as const,
    youtubeScopesGranted: false,
    channelId: null,
    channelTitle: null,
    channelHandle: null,
    channelThumbnail: null,
   },
  }
  expect(unifiedAccountChannelIdentity(disconnected)).toBeNull()
 })

 it("does not project a channel for an anonymous account", () => {
  expect(unifiedAccountChannelIdentity({
   ...connectedSnapshot,
   authentication: { status: "anonymous", accountExists: false },
  })).toBeNull()
 })
})
