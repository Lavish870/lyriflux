
"use client";

import { useState } from "react";
import {
  Heart,
  Shuffle,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Repeat,
  Maximize2,
  Volume2,
} from "lucide-react";

export default function BottomPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isRepeated, setIsRepeated] = useState(false);
  const [progress, setProgress] = useState(35);

  return (
    <div className="bottom-player">
      {/* TRACK INFORMATION */}
      <div className="player-track">
        <div className="player-artwork">
          <img
            src="/images/midnight.jpg"
            alt="Midnight Dreams artwork"
          />
        </div>

        <div className="player-track-details">
          <strong>Midnight Dreams</strong>
          <span>Luna Waves</span>
        </div>

        <button
          className={`player-like ${isLiked ? "liked" : ""}`}
          onClick={() => setIsLiked(!isLiked)}
          aria-label="Like song"
          aria-pressed={isLiked}
        >
          <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
        </button>
      </div>

      {/* PLAYBACK CONTROLS */}
      <div className="player-center">
        <div className="player-controls">
          <button
            className={isShuffled ? "control-active" : ""}
            onClick={() => setIsShuffled(!isShuffled)}
            aria-label="Shuffle"
            aria-pressed={isShuffled}
          >
            <Shuffle size={17} />
          </button>

          <button aria-label="Previous track">
            <SkipBack size={19} />
          </button>

          <button
            className="main-play-button"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" />
            )}
          </button>

          <button aria-label="Next track">
            <SkipForward size={19} />
          </button>

          <button
            className={isRepeated ? "control-active" : ""}
            onClick={() => setIsRepeated(!isRepeated)}
            aria-label="Repeat"
            aria-pressed={isRepeated}
          >
            <Repeat size={17} />
          </button>
        </div>

        <div className="player-progress">
          <span>1:18</span>

          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={(event) => setProgress(Number(event.target.value))}
            aria-label="Song progress"
          />

          <span>3:42</span>
        </div>
      </div>

      {/* RIGHT CONTROLS */}
      <div className="player-extra">
        <Volume2 size={18} />

        <div className="player-volume-track">
          <div />
        </div>

        <button aria-label="Open full screen lyrics">
          <Maximize2 size={19} />
        </button>
      </div>
    </div>
  );
}
