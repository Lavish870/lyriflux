
"use client";

import { ChevronLeft, ChevronRight, Sparkles, Lock } from "lucide-react";
import { useLyricsStyle } from "@/context/LyricsStyleContext";

const styles = [
  {
    name: "CINEMATIC FLOW",
    description: "The original LYRIFLUX cinematic experience.",
    available: true,
  },
  {
    name: "CINEMATIC FOCUS",
    description: "Bold typography with atmospheric blur and focus transitions.",
    available: true,
  },
  {
    name: "LYRIC CONSTELLATION",
    description: "A living constellation of lyrics orbiting the album artwork.",
    available: true,
  },
  {
    name: "STYLE 04",
    description: "Animation style coming soon.",
    available: false,
  },
  {
    name: "STYLE 05",
    description: "Animation style coming soon.",
    available: false,
  },
];

export default function LyricsStyleSelector() {
  const { lyricsStyleIndex, setLyricsStyleIndex } = useLyricsStyle();
  const activeStyle = styles[lyricsStyleIndex];

  const changeStyle = (direction) => {
    let nextIndex = lyricsStyleIndex + direction;

    while (nextIndex >= 0 && nextIndex < styles.length) {
      if (styles[nextIndex].available) {
        setLyricsStyleIndex(nextIndex);
        return;
      }
      nextIndex += direction;
    }
  };

  const selectStyle = (index) => {
    if (!styles[index]?.available) return;
    setLyricsStyleIndex(index);
  };

  const previousAvailable = styles
    .slice(0, lyricsStyleIndex)
    .some((style) => style.available);

  const nextAvailable = styles
    .slice(lyricsStyleIndex + 1)
    .some((style) => style.available);

  return (
    <section className="lyrics-style-section">
      <div className="lyrics-style-heading">
        <span>LYRICS STYLE</span>
        <span>{String(lyricsStyleIndex + 1).padStart(2, "0")} / 05</span>
      </div>

      <div className="lyrics-style-selector">
        <button
          type="button"
          onClick={() => changeStyle(-1)}
          disabled={!previousAvailable}
          aria-label="Previous lyrics style"
        >
          <ChevronLeft size={22} />
        </button>

        <div className="lyrics-style-preview">
          <Sparkles size={17} />
          <span>{activeStyle.name}</span>
        </div>

        <button
          type="button"
          onClick={() => changeStyle(1)}
          disabled={!nextAvailable}
          aria-label="Next lyrics style"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      <p className="lyrics-style-description">{activeStyle.description}</p>

      <div className="lyrics-style-dots">
        {styles.map((style, index) => (
          <button
            key={style.name}
            type="button"
            className={[
              index === lyricsStyleIndex ? "active" : "",
              !style.available ? "unavailable" : "",
            ].filter(Boolean).join(" ")}
            onClick={() => selectStyle(index)}
            disabled={!style.available}
            aria-label={
              style.available
                ? `Select ${style.name}`
                : `${style.name}, coming soon`
            }
            aria-pressed={index === lyricsStyleIndex}
            title={style.available ? style.name : "Coming soon"}
          >
            {!style.available && <Lock size={8} />}
          </button>
        ))}
      </div>
    </section>
  );
}
