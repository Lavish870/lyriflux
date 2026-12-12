"use client";
import RotaryKnob from "./RotaryKnob";
import EqualizerSwitch from "./EqualizerSwitch";
import LyricsStyleSelector from "./LyricsStyleSelector";
import { useAudioPlayer, useAudioPlayback } from "@/hooks/AudioPlayerContext";
import {
    Settings2,
    Volume2,
    AudioLines,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";


export default function StudioPanel() {
    const {
        volume,
        setVolume,
        isPlaying,
        balance,
        setBalance,
        setEqBand,
    } = useAudioPlayer();
    const { audioLevel } = useAudioPlayback();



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
                                className={
                                    audioLevel >= (index + 1) * 5 ? "active" : ""
                                }
                            />
                        ))}
                    </div>

                    <span className="vu-brand">LYRIFLUX</span>
                </div>
            </section>


            {/* Rotary Controls */}



            <section className="studio-controls">
                <RotaryKnob
                    label="VOLUME"
                    min={0}
                    max={100}
                    value={Math.round(volume * 100)}
                    unit="%"
                    onChange={(value) => setVolume(value / 100)}
                />

                <RotaryKnob
                    label="BALANCE"
                    min={0}
                    max={100}
                    value={balance}
                    unit="%"
                    onChange={setBalance}
                />
            </section>




            {/* Equalizer */}


            <section className="equalizer-section">
                <EqualizerSwitch
                    label="BASS"
                    defaultOn={true}
                    onChange={(enabled) => setEqBand("bass", enabled)}
                />

                <EqualizerSwitch
                    label="MID"
                    defaultOn={true}
                    onChange={(enabled) => setEqBand("mid", enabled)}
                />

                <EqualizerSwitch
                    label="TREBLE"
                    defaultOn={false}
                    onChange={(enabled) => setEqBand("treble", enabled)}
                />
            </section>



            {/* Lyrics Style Selector */}
            <LyricsStyleSelector />

            {/* Studio Footer */}
            <div className="studio-footer">
                <span>DESIGNED FOR IMMERSION</span>
                <span>LF · 01</span>
            </div>

        </div>
    );
}
