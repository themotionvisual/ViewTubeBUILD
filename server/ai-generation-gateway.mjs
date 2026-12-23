// Server-owned generation lifecycle. This module deliberately has no HTTP or
// provider SDK dependency; the server route supplies authenticated identity,
// a server-configured provider, and the account-store ledger adapters.

const fail = (code, message) => Object.assign(new Error(message), { code });

const positiveSafeInteger = (value) => Number.isSafeInteger(value) && value > 0;

export const createTrustedGeminiGenerationGateway = ({
  authorizeModel,
  estimateCredits,
  reserveCredits,
  executeProvider,
  normalizeUsage,
  priceUsage,
  settleCredits,
  releaseCredits,
} = {}) => {
  for (const [name, dependency] of Object.entries({
    authorizeModel, estimateCredits, reserveCredits, executeProvider,
    normalizeUsage, priceUsage, settleCredits, releaseCredits,
  })) {
    if (typeof dependency !== "function") throw new TypeError(`Trusted generation gateway requires ${name}.`);
  }

  return Object.freeze({
    async generate(input = {}) {
      const userId = String(input.userId || "").trim();
      const operationId = String(input.operationId || "").trim();
      const modelId = String(input.modelId || "").trim();
      if (!userId || !operationId || !modelId) {
        throw fail("invalid_identity", "Authenticated user, operation ID and model are required.");
      }
      if (input.inputTokens !== undefined || input.outputTokens !== undefined || input.usage !== undefined) {
        throw fail("client_usage_forbidden", "Provider usage and token estimates cannot be supplied by the caller.");
      }
      if (input.maxOutputTokens !== undefined &&
        (!Number.isSafeInteger(input.maxOutputTokens) || input.maxOutputTokens < 1 || input.maxOutputTokens > 8192)) {
        throw fail("invalid_output_limit", "Generation output limit must be between 1 and 8192 tokens.");
      }
      if (input.contents === undefined || input.contents === null || input.contents === "") {
        throw fail("empty_contents", "Generation contents are required.");
      }
      const serializedContents = typeof input.contents === "string" ? input.contents : JSON.stringify(input.contents);
      if (!serializedContents || serializedContents.length > 100_000) {
        throw fail("contents_too_large", "Generation contents exceed the server request limit.");
      }

      const authorization = await authorizeModel({ userId, modelId, capability: "text" });
      if (!authorization?.ok) {
        throw fail(authorization?.reason || "model_unavailable", "This model is not authorized for hosted generation.");
      }
      const servedModel = String(authorization.modelId || modelId);
      const estimate = await estimateCredits({
        modelId: servedModel,
        contents: input.contents,
        maxOutputTokens: input.maxOutputTokens,
      });
      if (!estimate?.ok || !positiveSafeInteger(estimate.credits)) {
        throw fail(estimate?.reason || "reservation_estimate_unavailable", "A safe credit reservation could not be calculated.");
      }

      const reservation = await reserveCredits({
        userId,
        credits: estimate.credits,
        idempotencyKey: `generation:${operationId}`,
        metadata: { operationId, modelId: servedModel, capability: "text", source: "trusted_generation_gateway" },
      });
      if (!reservation?.allowed || !reservation.reservationId) {
        throw fail("insufficient_credits", "There are not enough available AI credits for this generation.");
      }
      if (reservation.duplicate || reservation.status !== "reserved") {
        throw fail("operation_already_started", "This generation operation has already been reserved or completed.");
      }

      let providerResponse;
      let usage;
      let pricing;
      let settled = false;
      try {
        providerResponse = await executeProvider({
          modelId: servedModel,
          contents: input.contents,
          config: input.config,
          maxOutputTokens: input.maxOutputTokens,
        });
        usage = normalizeUsage(providerResponse);
        pricing = await priceUsage({ modelId: servedModel, usage });
        if (!pricing?.ok || !positiveSafeInteger(pricing.charge?.credits)) {
          throw fail(pricing?.reason || "usage_pricing_failed", "Provider usage could not be priced safely.");
        }
        const actualCredits = Math.min(pricing.charge.credits, estimate.credits);
        const settlement = await settleCredits({
          userId,
          reservationId: reservation.reservationId,
          actualCredits,
          idempotencyKey: `generation:${operationId}:settle`,
          metadata: {
            operationId,
            modelId: servedModel,
            usageSource: "provider_reported",
            usageVersion: usage.usageVersion || "provider-usage-v1",
            absorbedCredits: Math.max(0, pricing.charge.credits - actualCredits),
          },
        });
        if (!settlement?.settled) {
          throw fail(settlement?.reason || "settlement_failed", "The AI credit reservation could not be settled.");
        }
        settled = true;
      } catch (error) {
        if (!settled) {
          try {
            await releaseCredits({
              userId,
              reservationId: reservation.reservationId,
              idempotencyKey: `generation:${operationId}:release`,
              reason: "generation_failed",
            });
          } catch {
            // Expiry reaper is the final recovery path if the release adapter is unavailable.
          }
        }
        throw error;
      }

      return {
        response: providerResponse,
        receipt: Object.freeze({
          operationId,
          requestedModel: modelId,
          servedModel,
          capability: "text",
          usageSource: "provider_reported",
          usage,
          chargedCredits: Math.min(pricing.charge.credits, estimate.credits),
          absorbedCredits: Math.max(0, pricing.charge.credits - estimate.credits),
          reservationId: reservation.reservationId,
        }),
      };
    },
  });
};
