
export function parseLrc(content) {
  if (typeof content !== "string") {
    throw new Error("LRC content must be a string.");
  }

  const lines = content.split(/\r?\n/);
  const result = [];

  const timestampPattern =
    /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

  for (const rawLine of lines) {
    const timestamps = [...rawLine.matchAll(timestampPattern)];

    if (!timestamps.length) continue;

    const text = rawLine
      .replace(timestampPattern, "")
      .trim();

    if (!text) continue;

    for (const match of timestamps) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fraction = match[3] ?? "0";

      const milliseconds = Number(
        fraction.padEnd(3, "0")
      );

      const time =
        minutes * 60 +
        seconds +
        milliseconds / 1000;

      result.push({
        time,
        text,
        type: "line",
      });
    }
  }

  return result.sort((a, b) => a.time - b.time);
}
