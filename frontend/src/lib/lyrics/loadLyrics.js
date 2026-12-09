
import { normalizeLyrics } from "./normalizeLyrics";
import { parseLrc } from "./parseLrc";

export async function loadLyrics(file) {
  if (!file) {
    throw new Error("No lyrics file selected.");
  }

  const extension = file.name
    .split(".")
    .pop()
    .toLowerCase();

  const content = await file.text();

  if (extension === "json") {
    const parsed = JSON.parse(content);
    const lyrics = normalizeLyrics(parsed);

    return {
      type: "word",
      lyrics,
    };
  }

  if (extension === "lrc") {
    const lines = parseLrc(content);

    return {
      type: "line",
      lines,
      metadata: {
        source: "lrc",
        wordAligned: false,
      },
    };
  }

  throw new Error(
    "Unsupported lyrics format. Use JSON or LRC."
  );
}
