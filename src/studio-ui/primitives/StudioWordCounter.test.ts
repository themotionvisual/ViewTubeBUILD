import { describe, expect, it } from "vitest";
import {
  STUDIO_WORD_COUNTER_OPTIONS,
  normalizeStudioWordCounterIndex,
  resolveStudioWordCounterOptions,
} from "./StudioWordCounter";

describe("shared Studio word-counter domain", () => {
  it("uses the canonical four-word sequence", () => {
    expect(STUDIO_WORD_COUNTER_OPTIONS).toEqual(["ONE", "TWO", "THREE", "FOUR"]);
  });

  it("wraps values in both directions for the configured option count", () => {
    expect(normalizeStudioWordCounterIndex(0, 4)).toBe(4);
    expect(normalizeStudioWordCounterIndex(5, 4)).toBe(1);
    expect(normalizeStudioWordCounterIndex(2, 4)).toBe(2);
  });

  it("rounds finite values and normalizes non-finite values to the first option", () => {
    expect(normalizeStudioWordCounterIndex(2.6, 4)).toBe(3);
    expect(normalizeStudioWordCounterIndex(Number.NaN, 4)).toBe(1);
    expect(normalizeStudioWordCounterIndex(Number.POSITIVE_INFINITY, 4)).toBe(1);
  });

  it("falls back to the canonical sequence when options are empty or absent", () => {
    expect(resolveStudioWordCounterOptions([])).toBe(STUDIO_WORD_COUNTER_OPTIONS);
    expect(resolveStudioWordCounterOptions(undefined)).toBe(STUDIO_WORD_COUNTER_OPTIONS);
    expect(resolveStudioWordCounterOptions(["LOW", "HIGH"])).toEqual(["LOW", "HIGH"]);
  });

  it("accepts a runtime option count rather than only the canonical four", () => {
    const optionCount: number = 3;
    expect(normalizeStudioWordCounterIndex(4, optionCount)).toBe(1);
  });

  it("keeps a one-option domain stable", () => {
    expect(normalizeStudioWordCounterIndex(99, 1)).toBe(1);
  });
});
