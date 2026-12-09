
"use client";

import { ArrowRight } from "lucide-react";
import MusicCard from "./MusicCard";
import { useAudioPlayer } from "@/hooks/AudioPlayerContext";

function formatDuration(seconds) {
  if (!seconds || !Number.isFinite(Number(seconds))) {
    return "--:--";
  }

  const minutes = Math.floor(Number(seconds) / 60);
  const remainingSeconds = Math.floor(Number(seconds) % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function MusicGrid() {
  const {
    songs,
    isLoadingSongs,
    songsError,
    playTrack,
  } = useAudioPlayer();

  const handlePlay = (song) => {
    playTrack(song);
  };

  return (
    <section className="music-section">
      <div className="music-section-heading">
        <div>
          <span className="section-eyebrow">
            YOUR PERSONAL COLLECTION
          </span>

          <h2>Continue Listening</h2>

          <p>Pick up right where the music left you.</p>
        </div>

        <button
          className="view-all-button"
          type="button"
          onClick={() => {}}
        >
          View All
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="music-grid" aria-live="polite">
        {isLoadingSongs && (
          <p className="music-grid-message">
            Loading your music collection...
          </p>
        )}

        {!isLoadingSongs && songsError && (
          <p className="music-grid-message" role="alert">
            Unable to load songs: {songsError}
          </p>
        )}

        {!isLoadingSongs && !songsError && songs.length === 0 && (
          <p className="music-grid-message">
            Your music collection is empty. Check back when songs
            have been added.
          </p>
        )}

        {!isLoadingSongs &&
          !songsError &&
          songs.map((song) => (
            <MusicCard
              key={song.id}
              title={song.title}
              artist={song.artist}
              image={song.image}
              duration={formatDuration(song.duration)}
              onPlay={() => handlePlay(song)}
            />
          ))}
      </div>
    </section>
  );
}
