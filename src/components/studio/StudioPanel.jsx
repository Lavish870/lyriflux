"use client";
import RotaryKnob from "./RotaryKnob";
import EqualizerSwitch from "./EqualizerSwitch";
import {
    Settings2,
    Volume2,
    AudioLines,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

export default function StudioPanel() {
    return (
        <div className="studio-panel">

            {/* Panel Header */}
            <div className="studio-header">
                <div>
                    <span className="studio-eyebrow">LYRIFLUX</span>
                    <h2>Studio Console</h2>
                </div>

                <button
                    className="studio-settings"
                    aria-label="Studio settings"
                >
                    <Settings2 size={18} />
                </button>
            </div>

            {/* VU Meter */}
            <section className="vu-section">
                <div className="vu-meter">
                    <div className="vu-meter-label">
                        <AudioLines size={15} />
                        <span>MASTER OUTPUT</span>
                    </div>

                    <div className="vu-scale">
                        <span>-20</span>
                        <span>-10</span>
                        <span>-5</span>
                        <span>0</span>
                        <span>+3</span>
                    </div>

                    <div className="vu-needle">
                        <div className="needle-arm" />
                        <div className="needle-pivot" />
                    </div>

                    <span className="vu-brand">LYRIFLUX</span>
                </div>
            </section>

            {/* Rotary Controls */}

            <section className="studio-controls">
                <RotaryKnob
                    label="VOLUME"
                    initial={70}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(value) => console.log("Volume:", value)}
                />

                <RotaryKnob
                    label="BALANCE"
                    initial={50}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(value) => console.log("Balance:", value)}
                />
            </section>


            {/* Equalizer */}

            <section className="equalizer-section">
                <EqualizerSwitch label="BASS" defaultOn={true} />
                <EqualizerSwitch label="MID" defaultOn={true} />
                <EqualizerSwitch label="TREBLE" defaultOn={false} />
            </section>


            {/* Lyrics Style Selector */}
            <section className="lyrics-style-section">

                <div className="lyrics-style-heading">
                    <span>LYRICS STYLE</span>
                    <span>01 / 05</span>
                </div>

                <div className="lyrics-style-selector">

                    <button aria-label="Previous lyrics style">
                        <ChevronLeft size={23} />
                    </button>

                    <div className="lyrics-style-preview">
                        <span>CINEMATIC FLOW</span>
                    </div>

                    <button aria-label="Next lyrics style">
                        <ChevronRight size={23} />
                    </button>

                </div>

                <p className="lyrics-style-description">
                    Experience every word in motion.
                </p>

            </section>

            {/* Studio Footer */}
            <div className="studio-footer">
                <span>DESIGNED FOR IMMERSION</span>
                <span>LF · 01</span>
            </div>

        </div>
    );
}
