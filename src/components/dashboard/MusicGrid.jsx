
"use client";

import { ArrowRight } from "lucide-react";
import MusicCard from "./MusicCard";
import { musicLibrary } from "@/lib/mockData";
import { useAudioPlayer } from "@/hooks/AudioPlayerContext";

export default function MusicGrid() {
  const { playTrack } = useAudioPlayer();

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

        <button className="view-all-button">
          View All
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="music-grid">
        {musicLibrary.map((song) => (
          <MusicCard
            key={song.id}
            title={song.title}
            artist={song.artist}
            image={song.image}
            duration={song.duration}
            onPlay={() => handlePlay(song)}
          />
        ))}
      </div>
    </section>
  );
}
