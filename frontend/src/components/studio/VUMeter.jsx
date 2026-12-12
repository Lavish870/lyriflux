"use client";

import { AudioLines } from "lucide-react";
import { useAudioPlayer, useAudioPlayback } from "@/hooks/AudioPlayerContext";

export default function VUMeter() {
  const { isPlaying } = useAudioPlayer();
  const { audioLevel } = useAudioPlayback();

  return (
    <section className="vu-section">
      <div className="vu-meter">
        <div className="vu-meter-label">
          <AudioLines size={15} />
          <span>MASTER OUTPUT</span>
          <span className="vu-live-value">
            {isPlaying ? `${audioLevel}%` : "IDLE"}
          </span>
        </div>

        <div className="vu-scale">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>

        <div className="vu-level-track">
          <div
            className="vu-level-fill"
            style={{ width: `${audioLevel}%` }}
          />
        </div>

        <div className="vu-level-segments">
          {Array.from({ length: 20 }, (_, index) => (
            <span
              key={index}
              className={audioLevel >= (index + 1) * 5 ? "active" : ""}
            />
          ))}
        </div>

        <span className="vu-brand">LYRIFLUX</span>
      </div>
    </section>
  );
}
