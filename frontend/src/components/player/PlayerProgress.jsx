"use client";

import { useAudioPlayer, useAudioPlayback } from "@/hooks/AudioPlayerContext";

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function PlayerProgress() {
  const { duration, seek } = useAudioPlayer();
  const { currentTime } = useAudioPlayback();

  return (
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
        disabled={!duration}
      />

      <span>{formatTime(duration)}</span>
    </div>
  );
}
