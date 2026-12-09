
import { normalizeLyrics } from "./normalizeLyrics";
import { validateTimeline } from "./validateTimeline";

export async function alignLyrics({
  audioUrl,
  lines,
  provider,
}) {
  if (!audioUrl) {
    throw new Error("Audio URL is required.");
  }

  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error("Lyrics lines are required.");
  }

  if (typeof provider !== "function") {
    throw new Error("No alignment provider configured.");
  }

  const result = await provider({
    audioUrl,
    lines,
  });

  const lyrics = normalizeLyrics(result);
  const validation = validateTimeline(
    lyrics,
    lyrics.duration
  );

  if (!validation.valid) {
    throw new Error(
      `Alignment validation failed: ${validation.errors.join(" ")}`
    );
  }

  return {
    lyrics,
    validation,
    provider: result.provider ?? "custom",
  };
}
