
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Pause,
  Play,
  Maximize2,
  Minimize2,
} from "lucide-react";

import { useAudioPlayer } from "@/hooks/AudioPlayerContext";

// Temporary animation demo.
// Replace with licensed, word-timed lyrics later.
const demoLyrics = [
  { word: "FEEL", start: 0.5, end: 1.0 },
  { word: "THE", start: 1.0, end: 1.35 },
  { word: "MUSIC", start: 1.35, end: 2.0 },
  { word: "IN", start: 2.0, end: 2.3 },
  { word: "EVERY", start: 2.3, end: 2.9 },
  { word: "MOMENT", start: 2.9, end: 3.8 },
  { word: "LET", start: 4.0, end: 4.4 },
  { word: "IT", start: 4.4, end: 4.7 },
  { word: "TAKE", start: 4.7, end: 5.2 },
  { word: "YOU", start: 5.2, end: 6.0 },
];

const CYCLE_DURATION = 6.4;

export default function LyricsExperience() {
  const {
    currentTrack,
    currentTime,
    isPlaying,
    togglePlay,
  } = useAudioPlayer();

  const [coverColor, setCoverColor] = useState("150, 140, 125");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const artwork = currentTrack?.image;

  // Extract the dominant colour from the current album cover.
  useEffect(() => {
    if (!artwork) return;

    const image = new Image();
    image.src = artwork;

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        canvas.width = 32;
        canvas.height = 32;

        context.drawImage(image, 0, 0, 32, 32);

        const pixels = context.getImageData(
          0, 0, 32, 32
        ).data;

        let red = 0;
        let green = 0;
        let blue = 0;
        let count = 0;

        for (let i = 0; i < pixels.length; i += 20) {
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];

          // Ignore almost-black pixels so the glow
          // follows the artwork's visible colours.
          if (r + g + b < 75) continue;

          red += r;
          green += g;
          blue += b;
          count++;
        }

        if (count) {
          setCoverColor(
            `${Math.round(red / count)}, ${Math.round(green / count)}, ${Math.round(blue / count)}`
          );
        }
      } catch (error) {
        console.warn("Artwork colour extraction failed:", error);
      }
    };
  }, [artwork]);

  const activeIndex = useMemo(() => {
    const time = currentTime % CYCLE_DURATION;

    return demoLyrics.findIndex(
      (item) => time >= item.start && time < item.end
    );
  }, [currentTime]);

  const activeWord =
    activeIndex >= 0 ? demoLyrics[activeIndex].word : "";

  const previousWord =
    activeIndex > 0
      ? demoLyrics[activeIndex - 1].word
      : "";

  const nextWord =
    activeIndex >= 0 && activeIndex < demoLyrics.length - 1
      ? demoLyrics[activeIndex + 1].word
      : "";

  const toggleFullscreen = async () => {
    const screen = document.querySelector(".cinematic-lyrics");
    if (!screen) return;

    try {
      if (!document.fullscreenElement) {
        await screen.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  useEffect(() => {
    const updateFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", updateFullscreen);

    return () => {
      document.removeEventListener("fullscreenchange", updateFullscreen);
    };
  }, []);

  if (!currentTrack) {
    return (
      <main className="lyrics-empty">
        <p>Choose a song to start your cinematic experience.</p>
        <Link href="/">Back to Library</Link>
      </main>
    );
  }

  return (
    <main
      className="cinematic-lyrics"
      style={{ "--cover-rgb": coverColor }}
    >
      {/* Full-screen artwork atmosphere */}
      <div
        className="lyrics-background"
        style={{ backgroundImage: `url("${artwork}")` }}
      />

      <div className="lyrics-background-tint" />
      <div className="lyrics-vignette" />

      {/* Header */}
      <header className="lyrics-topbar">
        <Link
          href="/"
          className="lyrics-back-button"
          aria-label="Back to dashboard"
          title="Back to dashboard"
        >
          <ArrowLeft size={20} />
        </Link>

        <div className="lyrics-track-info">
          <span>NOW EXPERIENCING</span>
          <strong>{currentTrack.title}</strong>
          <small>{currentTrack.artist}</small>
        </div>

        <button
          className="lyrics-fullscreen-button"
          onClick={toggleFullscreen}
          aria-label="Toggle fullscreen"
          title="Toggle fullscreen"
        >
          {isFullscreen ? (
            <Minimize2 size={19} />
          ) : (
            <Maximize2 size={19} />
          )}
        </button>
      </header>

      {/* Main visual composition */}
      <section className="lyrics-composition">

        {/* Portrait artwork display */}
        <aside className="lyrics-artwork-panel">
          <div className="lyrics-artwork-frame">
            <img
              src={artwork}
              alt={`${currentTrack.title} album artwork`}
              className="lyrics-artwork-image"
            />

            <div className="lyrics-artwork-shards">
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="lyrics-artwork-glow" />
            <div className="lyrics-artwork-ribbon" />
          </div>
        </aside>

        {/* Wide lyric display */}
        <div className="lyrics-display-panel">
          <div
            className="lyrics-display-art"
            style={{ backgroundImage: `url("${artwork}")` }}
          />

          <div className="lyrics-display-shade" />

          <div className="lyrics-display-fractures">
            <span />
            <span />
            <span />
            <span />
          </div>

          <div className="lyrics-words">
            <span className="lyrics-side-word lyrics-side-left">
              {previousWord}
            </span>

            <span
              className="lyrics-main-word"
              key={`${activeWord}-${Math.floor(currentTime / CYCLE_DURATION)}`}
            >
              {activeWord}
            </span>

            <span className="lyrics-side-word lyrics-side-right">
              {nextWord}
            </span>
          </div>

          <div className="lyrics-flow-ribbon">
            <span />
          </div>

          <div className="lyrics-display-caption">
            {currentTrack.artist} · {currentTrack.title}
          </div>
        </div>
      </section>

      {/* Playback controls */}
      <footer className="lyrics-bottom-controls">
        <button
          className="lyrics-play-button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause music" : "Play music"}
        >
          {isPlaying ? (
            <Pause size={20} fill="currentColor" />
          ) : (
            <Play size={20} fill="currentColor" />
          )}
        </button>

        <div className="lyrics-bottom-track">
          <strong>{currentTrack.title}</strong>
          <span>{currentTrack.artist}</span>
        </div>

        <span className="lyrics-time">
          {Math.floor(currentTime / 60)}:
          {String(Math.floor(currentTime % 60)).padStart(2, "0")}
        </span>
      </footer>
    </main>
  );
}
