
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

const styles = [
  {
    name: "CINEMATIC FLOW",
    description: "The primary LYRIFLUX experience.",
  },
  {
    name: "STYLE 02",
    description: "Additional animation style.",
  },
  {
    name: "STYLE 03",
    description: "Additional animation style.",
  },
  {
    name: "STYLE 04",
    description: "Additional animation style.",
  },
  {
    name: "STYLE 05",
    description: "Additional animation style.",
  },
];

export default function LyricsStyleSelector({ onChange }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const changeStyle = (direction) => {
    const nextIndex =
      (activeIndex + direction + styles.length) % styles.length;

    setActiveIndex(nextIndex);
    onChange?.(styles[nextIndex], nextIndex);
  };

  const activeStyle = styles[activeIndex];

  return (
    <section className="lyrics-style-section">
      <div className="lyrics-style-heading">
        <span>LYRICS STYLE</span>
        <span>
          {String(activeIndex + 1).padStart(2, "0")} / 05
        </span>
      </div>

      <div className="lyrics-style-selector">
        <button
          type="button"
          onClick={() => changeStyle(-1)}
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
          aria-label="Next lyrics style"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      <p className="lyrics-style-description">
        {activeStyle.description}
      </p>

      <div className="lyrics-style-dots">
        {styles.map((style, index) => (
          <button
            key={style.name}
            type="button"
            className={index === activeIndex ? "active" : ""}
            onClick={() => {
              setActiveIndex(index);
              onChange?.(styles[index], index);
            }}
            aria-label={`Select ${style.name}`}
            aria-pressed={index === activeIndex}
          />
        ))}
      </div>
    </section>
  );
}
