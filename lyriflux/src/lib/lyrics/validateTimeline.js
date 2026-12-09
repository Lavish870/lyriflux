
export function validateTimeline(lyrics, audioDuration = 0) {
  const errors = [];
  const warnings = [];
  const words = lyrics?.words;

  if (!Array.isArray(words)) {
    return {
      valid: false,
      errors: ["Lyrics words must be an array."],
      warnings,
    };
  }

  let previousStart = -1;
  let previousEnd = -1;

  words.forEach((word, index) => {
    if (!word.text?.trim()) {
      errors.push(`Word ${index}: text is missing.`);
    }

    if (
      !Number.isFinite(word.start) ||
      !Number.isFinite(word.end)
    ) {
      errors.push(`Word ${index}: invalid timestamps.`);
      return;
    }

    if (word.start < 0 || word.end <= word.start) {
      errors.push(`Word ${index}: invalid time range.`);
    }

    if (word.start < previousStart) {
      errors.push(`Word ${index}: timeline is not sorted.`);
    }

    if (word.start < previousEnd) {
      warnings.push(
        `Word ${index}: overlaps the previous word.`
      );
    }

    if (audioDuration > 0 && word.end > audioDuration) {
      errors.push(
        `Word ${index}: exceeds audio duration.`
      );
    }

    previousStart = word.start;
    previousEnd = Math.max(previousEnd, word.end);
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
