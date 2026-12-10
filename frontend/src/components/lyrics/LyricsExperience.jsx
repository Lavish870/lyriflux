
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
import { useLyricsStyle } from "@/context/LyricsStyleContext";
import { getSongLyrics } from "@/lib/api";
import LyricsStyleOutput2 from "./LyricsStyleOutput2";
import LyricsStyleOutput3 from "./LyricsStyleOutput3";

export default function LyricsExperience() {
  const {
    currentTrack,
    currentTime,
    isPlaying,
    togglePlay,
  } = useAudioPlayer();

  const { lyricsStyleIndex } = useLyricsStyle();

  const [coverColor, setCoverColor] = useState("150, 140, 125");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [lyrics, setLyrics] = useState([]);
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);
  const [lyricsError, setLyricsError] = useState("");

  const artwork = currentTrack?.image;
  const songId = currentTrack?.songId || currentTrack?.id;

  useEffect(() => {
    let isCurrentRequest = true;

    async function loadLyrics() {
      if (!songId) {
        setLyrics([]);
        setLyricsError("");
        setIsLoadingLyrics(false);
        return;
      }

      try {
        setIsLoadingLyrics(true);
        setLyricsError("");
        setLyrics([]);

        const data = await getSongLyrics(songId);

        if (!isCurrentRequest) return;

        if (!Array.isArray(data.words)) {
          throw new Error("Invalid lyrics data received.");
        }

        setLyrics(data.words);
      } catch (error) {
        if (isCurrentRequest) {
          setLyrics([]);
          setLyricsError(error.message || "Unable to load lyrics.");
        }
      } finally {
        if (isCurrentRequest) {
          setIsLoadingLyrics(false);
        }
      }
    }

    loadLyrics();

    return () => {
      isCurrentRequest = false;
    };
  }, [songId]);

  // EXTRACT DOMINANT COLOUR FROM ARTWORK
  useEffect(() => {
    if (!artwork) return;

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = artwork;

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) return;

        canvas.width = 32;
        canvas.height = 32;

        context.drawImage(image, 0, 0, 32, 32);

        const pixels = context.getImageData(0, 0, 32, 32).data;

        let red = 0;
        let green = 0;
        let blue = 0;
        let count = 0;

        for (let i = 0; i < pixels.length; i += 20) {
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];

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

  // SHARED WORD TIMING FOR ALL STYLES
  const activeIndex = useMemo(() => {
    return lyrics.findIndex((item) => {
      const start = Number(item.start);
      const end = Number(item.end);

      return (
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        currentTime >= start &&
        currentTime < end
      );
    });
  }, [lyrics, currentTime]);

  const activeWord =
    activeIndex >= 0 ? lyrics[activeIndex].text : "";

  const previousWord =
    activeIndex > 0 ? lyrics[activeIndex - 1].text : "";

  const nextWord =
    activeIndex >= 0 && activeIndex < lyrics.length - 1
      ? lyrics[activeIndex + 1].text
      : "";

  // FULLSCREEN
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

  const styleClass =
    lyricsStyleIndex === 1
      ? "cinematic-lyrics-output-two"
      : lyricsStyleIndex === 2
        ? "cinematic-lyrics-output-three"
        : "";

  return (
    <main
      className={`cinematic-lyrics ${styleClass}`}
      style={{ "--cover-rgb": coverColor }}
    >
      {/* SHARED ATMOSPHERIC BACKGROUND */}
      <div
        className="lyrics-background"
        style={{ backgroundImage: `url("${artwork}")` }}
      />

      <div className="lyrics-background-tint" />
      <div className="lyrics-vignette" />

      {/* HEADER */}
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

        <div className="lyrics-active-style-label">
          <span className="lyrics-active-style-dot" />
          {lyricsStyleIndex === 1
            ? "CINEMATIC FOCUS"
            : lyricsStyleIndex === 2
              ? "LYRIC CONSTELLATION"
              : "CINEMATIC FLOW"}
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

      {/* ANIMATION STAGE */}
      <div className="lyrics-animation-stage" key={lyricsStyleIndex}>
        {lyricsStyleIndex === 0 ? (
          /* STYLE 01 — ORIGINAL CINEMATIC FLOW */
          <section className="lyrics-composition">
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
                {isLoadingLyrics ? (
                  <span className="lyrics-main-word">
                    Loading lyrics...
                  </span>
                ) : lyricsError ? (
                  <span className="lyrics-main-word">
                    Lyrics could not be loaded
                  </span>
                ) : lyrics.length === 0 ? (
                  <span className="lyrics-main-word">
                    No lyrics available
                  </span>
                ) : (
                  <>
                    <span className="lyrics-side-word lyrics-side-left">
                      {previousWord}
                    </span>

                    <span
                      className="lyrics-main-word"
                      key={`${activeIndex}-${activeIndex >= 0 ? lyrics[activeIndex].start : "empty"}`}
                    >
                      {activeWord}
                    </span>

                    <span className="lyrics-side-word lyrics-side-right">
                      {nextWord}
                    </span>
                  </>
                )}
              </div>

              <div className="lyrics-flow-ribbon">
                <span />
              </div>

              <div className="lyrics-display-caption">
                {currentTrack.artist} · {currentTrack.title}
              </div>
            </div>
          </section>
        ) : lyricsStyleIndex === 1 ? (
          /* STYLE 02 — CINEMATIC FOCUS */
          <LyricsStyleOutput2
            currentTrack={currentTrack}
            currentTime={currentTime}
            lyrics={lyrics}
            activeIndex={activeIndex}
            isLoadingLyrics={isLoadingLyrics}
            lyricsError={lyricsError}
          />
        ) : lyricsStyleIndex === 2 ? (
          /* STYLE 03 — LYRIC CONSTELLATION */
          <LyricsStyleOutput3
            currentTrack={currentTrack}
            lyrics={lyrics}
            activeIndex={activeIndex}
            isLoadingLyrics={isLoadingLyrics}
            lyricsError={lyricsError}
          />
        ) : null}
      </div>

      {/* SHARED PLAYBACK CONTROLS */}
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
