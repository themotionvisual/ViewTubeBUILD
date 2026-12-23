// Permissioned BYOK generation: no ViewTube credit debit, but provider usage
// is recorded with the owner-grant provenance. The caller must pass identity
// from the authenticated server session, never from request JSON.
export const createPermissionedByokGeneration = ({
  authorizePermission,
  authorizeModel,
  executeProvider,
  normalizeUsage,
  recordUsage,
} = {}) => {
  for (const [name, dependency] of Object.entries({
    authorizePermission, authorizeModel, executeProvider, normalizeUsage, recordUsage,
  })) {
    if (typeof dependency !== "function") throw new TypeError(`BYOK generation requires ${name}.`);
  }

  return Object.freeze({
    async generate(input = {}) {
      const userId = String(input.userId || "").trim();
      const operationId = String(input.operationId || "").trim();
      const verifiedGoogleEmail = String(input.verifiedGoogleEmail || "").trim().toLowerCase();
      if (!userId || !operationId || !verifiedGoogleEmail || input.emailVerified !== true) {
        throw Object.assign(new Error("A signed-in account with a verified Google email is required."), {
          code: "authentication_required",
          status: 401,
        });
      }

      // Permission precedes model resolution and any use of the supplied key.
      const permission = await authorizePermission({
        userId,
        verifiedGoogleEmail,
        emailVerified: true,
      });
      if (!permission?.allowed || permission.permission !== "byok") {
        throw Object.assign(new Error("BYOK access is not enabled for this account."), {
          code: "byok_permission_required",
          status: 403,
        });
      }

      const model = String(input.model || "").trim();
      const modelAuthorization = await authorizeModel({ userId, model, capability: "text" });
      if (!modelAuthorization?.ok) {
        throw Object.assign(new Error("This Gemini model is not available for BYOK generation."), {
          code: modelAuthorization?.reason || "model_unavailable",
          status: 400,
        });
      }
      const servedModel = String(modelAuthorization.modelId || model);
      const response = await executeProvider({
        apiKey: input.apiKey,
        model: servedModel,
        contents: input.contents,
        config: input.config,
      });
      const usage = normalizeUsage(response);
      const telemetry = {
        userId,
        operationId,
        requestedModel: model,
        servedModel,
        provider: "google",
        billingMode: "byok",
        creditsCharged: 0,
        permissionSource: permission.source || "owner_allowlist",
        usageSource: "provider_reported",
        usage,
      };
      const recorded = await recordUsage({
        ...telemetry,
        idempotencyKey: `byok:${userId}:${operationId}`,
      });
      if (!recorded?.recorded) {
        throw Object.assign(new Error("Generation completed, but its usage receipt could not be recorded. Retry with the same operation ID."), {
          code: "usage_receipt_failed",
          status: 503,
        });
      }
      return {
        response,
        receipt: Object.freeze({
          operationId,
          requestedModel: model,
          servedModel,
          billingMode: "byok",
          creditsCharged: 0,
          permissionSource: telemetry.permissionSource,
          usageSource: "provider_reported",
          usage,
        }),
      };
    },
  });
};
