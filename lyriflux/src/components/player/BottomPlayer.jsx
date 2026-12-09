
"use client";

import { useEffect } from "react";
import {
  Shuffle,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Repeat,
  Maximize2,
  Volume2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAudioPlayer } from "@/hooks/AudioPlayerContext";
import { musicLibrary } from "@/lib/mockData";

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function BottomPlayer() {
  const router = useRouter();
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlay,
    selectTrack,
    seek,
    setVolume,
    isShuffleOn,
    repeatMode,
    toggleShuffle,
    toggleRepeat,
    nextTrack,
    previousTrack,
  } = useAudioPlayer();

  useEffect(() => {
    if (!currentTrack && musicLibrary.length > 0) {
      selectTrack(musicLibrary[0]);
    }
  }, [currentTrack, selectTrack]);

  if (!currentTrack) return null;

  return (
    <div className="bottom-player">
      <div className="player-track">
        <div className="player-artwork">
          <img
            src={currentTrack.image}
            alt={`${currentTrack.title} artwork`}
          />
        </div>

        <div className="player-track-details">
          <strong>{currentTrack.title}</strong>
          <span>{currentTrack.artist}</span>
        </div>
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button
            className={isShuffleOn ? "control-active" : ""}
            onClick={toggleShuffle}
            aria-label="Toggle shuffle"
            title="Shuffle"
          >
            <Shuffle size={17} />
          </button>

          <button
            onClick={previousTrack}
            aria-label="Previous track"
            title="Previous"
          >
            <SkipBack size={19} />
          </button>

          <button
            className="main-play-button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" />
            )}
          </button>

          <button
            onClick={nextTrack}
            aria-label="Next track"
            title="Next"
          >
            <SkipForward size={19} />
          </button>

          <button
            className={repeatMode !== "off" ? "control-active" : ""}
            onClick={toggleRepeat}
            aria-label={`Repeat ${repeatMode}`}
            title={`Repeat: ${repeatMode}`}
          >
            <Repeat size={17} />
            {repeatMode === "one" && (
              <span className="repeat-one-indicator">1</span>
            )}
          </button>
        </div>

        <div className="player-progress">
          <span>{formatTime(currentTime)}</span>

          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Song progress"
          />

          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="player-extra">
        <Volume2 size={18} />

        <input
          className="player-volume-input"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          aria-label="Volume"
        />

        <button
          aria-label="Open full screen lyrics"
          title="Fullscreen lyrics"
          onClick={() => router.push("/lyrics")}
        >
          <Maximize2 size={19} />
        </button>
      </div>
    </div>
  );
}
