
import { Play, ArrowUpRight, Sparkles } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="hero-section">

      <div className="hero-content">
        <div className="hero-eyebrow">
          <Sparkles size={14} />
          <span>YOUR MUSIC, REIMAGINED</span>
        </div>

        <h1>
          Feel the Words
          <br />
          <span>in Motion.</span>
        </h1>

        <p>
          Let every lyric tell a story.
          Experience your favourite music
          through cinematic motion.
        </p>

        <button className="hero-button">
          <Play size={16} fill="currentColor" />
          Enter Experience
          <ArrowUpRight size={16} />
        </button>

        <div className="hero-caption">
          <span className="caption-line" />
          <span>MORE THAN MUSIC. AN EXPERIENCE.</span>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-glow" />

        <div className="vinyl-record">
          <div className="vinyl-grooves">
            <div className="vinyl-label">
              <span>LF</span>
              <small>LYRIFLUX</small>
            </div>
          </div>
        </div>

        <div className="vinyl-reflection" />

        <div className="hero-visual-caption">
          <span>01 / IMMERSIVE AUDIO</span>
          <span>EST. FOR THE SENSES</span>
        </div>
      </div>

      <div className="hero-index">01</div>

    </section>
  );
}
