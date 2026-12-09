
export function normalizeLyrics(input) {
  if (!input || !Array.isArray(input.words)) {
    throw new Error("Invalid lyrics: words array is required.");
  }

  const words = input.words.map((word, index) => ({
    id: word.id ?? `word-${index}`,
    text: String(word.text ?? "").trim(),
    start: Number(word.start),
    end: Number(word.end),
    lineId: word.lineId ?? 0,
    confidence:
      word.confidence == null
        ? null
        : Number(word.confidence),
  }));

  return {
    id: input.id ?? null,
    title: input.title ?? "",
    artist: input.artist ?? "",
    language: input.language ?? "unknown",
    duration: Number(input.duration ?? 0),
    words,
  };
}
