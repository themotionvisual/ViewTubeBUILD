import type { ChannelIdentitySnapshot } from "../../types"
import type { UnifiedAccountSnapshot } from "./accountContracts"

/**
 * Projects the canonical account snapshot into the legacy channel identity
 * shape consumed by Brain, navigation and channel connection state.
 * Only an authenticated account with an explicitly connected YouTube grant
 * and a stable channel ID may establish this identity.
 */
export const unifiedAccountChannelIdentity = (
 snapshot: UnifiedAccountSnapshot,
): Partial<ChannelIdentitySnapshot> | null => {
 if (snapshot.authentication.status !== "authenticated") return null
 if (snapshot.google.status !== "connected" || !snapshot.google.youtubeScopesGranted) return null

 const channelId = String(snapshot.google.channelId || "").trim()
 if (!channelId) return null

 const name = String(snapshot.google.channelTitle || "").trim() || null
 const handle = String(snapshot.google.channelHandle || "").trim().replace(/^@/, "") || null
 const avatarUrl = String(snapshot.google.channelThumbnail || "").trim() || null

 return {
  channelId,
  name,
  handle,
  avatarUrl,
  isVerified: Boolean(name),
  isPartial: !name,
 }
}
