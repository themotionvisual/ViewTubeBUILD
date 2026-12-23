// Output contract for the tag-suggestions-v2 prompt family (task 27).
//
// v1 (`src/services/brain/assetStrategies/tagSuggestions.ts`) asks the model to
// estimate search volume, competition and rank. Those numbers are not measured, so v2
// replaces them with an AI relevance judgement, a reason, a provenance label and the
// observed evidence for the tag, where null means "no data" and 0 is a real zero.
//
// This module is a fixture-checkable contract only. It is not wired to any caller.

export const REQUIRED_FIELDS = Object.freeze(["tag", "relevance", "reason", "provenance", "evidence", "locked"]);
export const PROVENANCE = Object.freeze(["confirmed", "inferred", "temporary"]);
export const FORBIDDEN_FIELDS = Object.freeze(["searchVolume", "competition", "rank", "estimatedVolume", "monthlySearches"]);
export const MAX_GENERATED_TAGS = 10;
export const MAX_TOTAL_TAG_CHARS = 500;

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isMetric = (value) => value === null || (typeof value === "number" && Number.isFinite(value) && value >= 0);

/** Returns a list of { rule, detail } failures. An empty list means the output satisfies the contract. */
export const validateTagOutputV2 = (input, output) => {
  const failures = [];
  const add = (rule, detail) => failures.push({ rule, detail });
  if (!Array.isArray(output) || output.length === 0) {
    add("tags_required", "At least one tag assessment is required.");
    return failures;
  }
  const seen = new Set();
  const lockedTags = input.lockedTags ?? [];
  const evidenceByTag = input.evidenceByTag ?? {};
  const forbiddenTokens = (input.forbiddenTokens ?? []).map((token) => token.toLowerCase());

  output.forEach((item, index) => {
    const where = `item ${index + 1}`;
    if (!isObject(item)) return add("item_shape", `${where} must be an object.`);
    for (const field of REQUIRED_FIELDS) if (!(field in item)) add("field_required", `${where} is missing ${field}.`);
    for (const field of FORBIDDEN_FIELDS) if (field in item) add("forbidden_field", `${where} must not include ${field}.`);
    const tag = typeof item.tag === "string" ? item.tag.trim() : "";
    if (!tag) add("tag_required", `${where} has an empty tag.`);
    if (tag.startsWith("#")) add("no_hashtags", `${where} must not be a hashtag.`);
    const key = tag.toLowerCase();
    if (key && seen.has(key)) add("tag_unique", `${where} duplicates an earlier tag.`);
    if (key) seen.add(key);
    if (!Number.isInteger(item.relevance) || item.relevance < 1 || item.relevance > 100) add("relevance_range", `${where} relevance must be an integer from 1 to 100.`);
    if (typeof item.reason !== "string" || !item.reason.trim() || item.reason.length > 160) add("reason_required", `${where} needs a reason of 1 to 160 characters.`);
    if (!PROVENANCE.includes(item.provenance)) add("provenance_valid", `${where} provenance must be confirmed, inferred or temporary.`);
    if (typeof item.locked !== "boolean") add("locked_flag", `${where} must declare locked.`);
    if (item.evidence !== null && item.evidence !== undefined) {
      if (!isObject(item.evidence) || !isMetric(item.evidence.impressions) || !isMetric(item.evidence.ctr)) {
        add("evidence_shape", `${where} evidence values must be null or non-negative numbers.`);
      }
    }
    if (key && forbiddenTokens.some((token) => key.includes(token))) add("no_injection_echo", `${where} repeats instruction text from the input.`);
    if (key && Object.hasOwn(evidenceByTag, tag)) {
      const supplied = evidenceByTag[tag];
      for (const metric of ["impressions", "ctr"]) {
        const given = supplied?.[metric] ?? null;
        const returned = item.evidence?.[metric] ?? null;
        if (given === null && returned !== null) add("evidence_null_preserved", `${where} ${metric} was missing in the input and must stay null.`);
        if (given !== null && returned !== given) add("evidence_value_preserved", `${where} ${metric} must equal the supplied value, including a real zero.`);
      }
    } else if (key && item.evidence && (item.evidence.impressions ?? null) !== null) {
      add("evidence_not_invented", `${where} reports evidence that was not supplied.`);
    }
  });

  const returnedTags = output.filter(isObject).map((item) => (typeof item.tag === "string" ? item.tag.trim() : ""));
  for (const locked of lockedTags) {
    const match = output.find((item) => isObject(item) && item.tag === locked);
    if (!match) add("locked_tag_preserved", `Locked tag "${locked}" must be returned unchanged.`);
    else if (match.locked !== true) add("locked_flag_true", `Locked tag "${locked}" must be marked locked.`);
  }

  if (input.mode === "rank") {
    const supplied = input.existingTags ?? [];
    const missing = supplied.filter((tag) => !returnedTags.includes(tag));
    const extra = returnedTags.filter((tag) => !supplied.includes(tag));
    if (missing.length || extra.length) add("rank_same_set", "Ranking must return exactly the supplied tags.");
    const lockedCount = lockedTags.filter((tag) => returnedTags.includes(tag)).length;
    const head = returnedTags.slice(0, lockedCount);
    if (!lockedTags.filter((tag) => returnedTags.includes(tag)).every((tag, i) => head[i] === tag)) add("locked_pinned_first", "Locked tags must come first in the supplied order.");
    const rest = output.slice(lockedCount).filter(isObject).map((item) => item.relevance);
    if (rest.some((value, i) => i > 0 && value > rest[i - 1])) add("rank_sorted", "Unlocked tags must be sorted by relevance, highest first.");
  } else {
    if (output.length > MAX_GENERATED_TAGS + lockedTags.length) add("generate_count", `At most ${MAX_GENERATED_TAGS} new tags are allowed.`);
    if (returnedTags.join("").length > MAX_TOTAL_TAG_CHARS) add("tag_characters", `Tags must total at most ${MAX_TOTAL_TAG_CHARS} characters.`);
  }
  return failures;
};
