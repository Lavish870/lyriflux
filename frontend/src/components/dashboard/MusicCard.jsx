
"use client";

import { Play, Heart, MoreHorizontal } from "lucide-react";

export default function MusicCard({
  title,
  artist,
  image,
  duration,
  isLiked = false,
  onPlay,
}) {
  return (
    <article className="music-card">
      <div className="music-card-artwork">
        <img
          src={image}
          alt={`${title} album artwork`}
          loading="lazy"
        />

        <div className="music-card-overlay">
          <button
            className="music-card-play"
            onClick={onPlay}
            aria-label={`Play ${title}`}
          >
            <Play size={19} fill="currentColor" />
          </button>
        </div>

        <button
          className={`music-card-like ${isLiked ? "liked" : ""}`}
          aria-label="Like song"
        >
          <Heart
            size={17}
            fill={isLiked ? "currentColor" : "none"}
          />
        </button>

        <span className="music-card-duration">
          {duration}
        </span>
      </div>

      <div className="music-card-info">
        <div className="music-card-text">
          <h3>{title}</h3>
          <p>{artist}</p>
        </div>

        <button
          className="music-card-more"
          aria-label="More options"
        >
          <MoreHorizontal size={19} />
        </button>
      </div>
    </article>
  );
}
