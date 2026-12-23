/** Shared word-counter domain rules used by every Studio word-counter presentation. */
export const STUDIO_WORD_COUNTER_OPTIONS = ["ONE", "TWO", "THREE", "FOUR"] as const;
export type StudioWordCounterOption = typeof STUDIO_WORD_COUNTER_OPTIONS[number];

/** Return a safe one-based cyclic index for any finite or invalid input. */
export function normalizeStudioWordCounterIndex(value: number, optionCount: number = STUDIO_WORD_COUNTER_OPTIONS.length): number {
  const count = Number.isFinite(optionCount) ? Math.max(1, Math.floor(optionCount)) : STUDIO_WORD_COUNTER_OPTIONS.length;
  if (!Number.isFinite(value)) return 1;
  return ((Math.round(value) - 1) % count + count) % count + 1;
}

/** Empty option arrays fall back to the canonical four-word sequence. */
export function resolveStudioWordCounterOptions(options?: readonly string[]): readonly string[] {
  return options?.length ? options : STUDIO_WORD_COUNTER_OPTIONS;
}
