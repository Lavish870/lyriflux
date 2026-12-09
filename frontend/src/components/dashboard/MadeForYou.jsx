
import { Play, ArrowRight, Sparkles } from "lucide-react";

const mixes = [
  {
    id: 1,
    title: "Midnight Mood",
    description: "For your late night thoughts",
    image: "/images/midnight.jpg",
    songs: "24 TRACKS",
    accent: "#8f647e",
  },
  {
    id: 2,
    title: "Golden Memories",
    description: "Songs that feel like sunshine",
    image: "/images/golden.jpg",
    songs: "18 TRACKS",
    accent: "#c18b50",
  },
  {
    id: 3,
    title: "Deep Emotions",
    description: "Feel every word, every moment",
    image: "/images/lost.jpg",
    songs: "21 TRACKS",
    accent: "#627b85",
  },
  {
    id: 4,
    title: "Dreamscape",
    description: "Escape into another world",
    image: "/images/afterglow.jpg",
    songs: "16 TRACKS",
    accent: "#987b9e",
  },
];

export default function MadeForYou() {
  return (
    <section className="made-for-you">

      <div className="mix-section-heading">
        <div>
          <span className="section-eyebrow">
            CURATED FOR YOUR MOOD
          </span>

          <h2>
            <Sparkles size={19} />
            Made For You
          </h2>

          <p>Personalized sounds for every version of you.</p>
        </div>

        <button className="view-all-button">
          Explore All
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="mix-grid">
        {mixes.map((mix) => (
          <article className="mix-card" key={mix.id}>

            <div
              className="mix-artwork"
              style={{ "--mix-accent": mix.accent }}
            >
              <img
                src={mix.image}
                alt={`${mix.title} artwork`}
                loading="lazy"
              />

              <div className="mix-artwork-overlay" />

              <span className="mix-song-count">
                {mix.songs}
              </span>

              <button
                className="mix-play-button"
                aria-label={`Play ${mix.title}`}
              >
                <Play size={17} fill="currentColor" />
              </button>
            </div>

            <div className="mix-info">
              <h3>{mix.title}</h3>
              <p>{mix.description}</p>
            </div>

          </article>
        ))}
      </div>

    </section>
  );
}
