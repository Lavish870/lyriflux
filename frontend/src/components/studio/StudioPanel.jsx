"use client";
import RotaryKnob from "./RotaryKnob";
import EqualizerSwitch from "./EqualizerSwitch";
import LyricsStyleSelector from "./LyricsStyleSelector";
import { useAudioPlayer } from "@/hooks/AudioPlayerContext";
import VUMeter from "./VUMeter";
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
            <VUMeter />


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
