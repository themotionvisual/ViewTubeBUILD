// BYOK is a special, owner-granted permission. This policy boundary
// intentionally ignores all client-supplied permission flags.
const denied = () => Object.assign(new Error("BYOK access is not enabled for this account."), { code: "byok_permission_required", status: 403 });

export const createByokPermissionGuard = ({ findGrant, audit } = {}) => {
  if (typeof findGrant !== "function") throw new TypeError("BYOK permission guard requires findGrant.");
  if (typeof audit !== "function") throw new TypeError("BYOK permission guard requires audit.");
  return Object.freeze({
    async authorize({ userId, verifiedGoogleEmail, emailVerified, now = Date.now() } = {}) {
      const accountId = String(userId || "").trim();
      const email = String(verifiedGoogleEmail || "").trim().toLowerCase();
      if (!accountId || !email || emailVerified !== true) throw denied();
      const grant = await findGrant({ userId: accountId, verifiedGoogleEmail: email });
      const active = Boolean(grant &&
        grant.userId === accountId &&
        String(grant.email || "").trim().toLowerCase() === email &&
        grant.permission === "byok" &&
        grant.grantedAt &&
        grant.revokedAt == null &&
        (!grant.expiresAt || new Date(grant.expiresAt).getTime() > now));
      if (!active) {
        await audit({ userId: accountId, permission: "byok", outcome: "denied", reason: "no_active_grant" });
        throw denied();
      }
      await audit({
        userId: accountId,
        permission: "byok",
        outcome: "allowed",
        source: grant.source || "owner_allowlist",
        grantedBy: grant.grantedBy || "unknown",
      });
      return Object.freeze({
        allowed: true,
        permission: "byok",
        source: grant.source || "owner_allowlist",
        grantedBy: grant.grantedBy || "unknown",
        grantedAt: grant.grantedAt,
        expiresAt: grant.expiresAt || null,
      });
    },
  });
};
