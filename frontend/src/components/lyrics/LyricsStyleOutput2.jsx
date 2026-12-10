
"use client";

import "./LyricsStyleOutput2.css";

export default function LyricsStyleOutput2({
  currentTrack,
  currentTime,
  lyrics,
  activeIndex,
  isLoadingLyrics,
  lyricsError,
}) {
  const activeWord =
    activeIndex >= 0 ? lyrics[activeIndex]?.text : "";

  const previousWord =
    activeIndex > 0 ? lyrics[activeIndex - 1]?.text : "";

  const nextWord =
    activeIndex >= 0 && activeIndex < lyrics.length - 1
      ? lyrics[activeIndex + 1]?.text
      : "";

  return (
    <section className="output-two-stage">
      <div
        className="output-two-background"
        style={{
          backgroundImage: `url("${currentTrack?.image || ""}")`,
        }}
      />

      <div className="output-two-color-wash" />
      <div className="output-two-vignette" />

      <div className="output-two-atmosphere">
        <span />
        <span />
        <span />
      </div>

      <div className="output-two-lyrics">
        {isLoadingLyrics ? (
          <div className="output-two-active">Loading lyrics...</div>
        ) : lyricsError ? (
          <div className="output-two-active">
            Lyrics could not be loaded
          </div>
        ) : lyrics.length === 0 ? (
          <div className="output-two-active">No lyrics available</div>
        ) : (
          <>
            <div
              className="output-two-previous"
              key={`prev-${activeIndex}`}
            >
              {previousWord}
            </div>

            <div
              className="output-two-active"
              key={`active-${activeIndex}`}
            >
              {activeWord}
            </div>

            <div
              className="output-two-next"
              key={`next-${activeIndex}`}
            >
              {nextWord}
            </div>
          </>
        )}
      </div>

      <div className="output-two-track-caption">
        <span>{currentTrack?.artist}</span>
        <i>·</i>
        <span>{currentTrack?.title}</span>
      </div>

      <div className="output-two-timestamp">
        {Math.floor(currentTime / 60)}:
        {String(Math.floor(currentTime % 60)).padStart(2, "0")}
      </div>
    </section>
  );
}
