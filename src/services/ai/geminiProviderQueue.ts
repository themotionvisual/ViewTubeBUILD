import { geminiQueue, type RequestQueue } from "../../utils/RequestQueue"

/**
 * The single provider-request admission point for Gemini generation.
 * Callers may inject a queue in tests; production uses the shared model queue.
 */
export const runGeminiProviderRequest = <T>(
  task: () => Promise<T>,
  queue: RequestQueue = geminiQueue,
): Promise<T> => queue.add(task)
