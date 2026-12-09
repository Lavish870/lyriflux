
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    Pause,
    Play,
    Maximize2,
    Minimize2,
} from "lucide-react";
import Link from "next/link";
import { useAudioPlayer } from "@/hooks/AudioPlayerContext";

// Temporary visual demo only.
// These are NOT the actual song lyrics.
const demoLyrics = [
    { word: "FEEL", start: 0.5, end: 1.0 },
    { word: "THE", start: 1.0, end: 1.35 },
    { word: "MUSIC", start: 1.35, end: 2.0 },
    { word: "IN", start: 2.0, end: 2.3 },
    { word: "EVERY", start: 2.3, end: 2.9 },
    { word: "MOMENT", start: 2.9, end: 3.8 },
    { word: "LET", start: 4.0, end: 4.4 },
    { word: "IT", start: 4.4, end: 4.7 },
    { word: "TAKE", start: 4.7, end: 5.2 },
    { word: "YOU", start: 5.2, end: 6.0 },
];

const DEMO_CYCLE_DURATION = 6.4;

export default function LyricsExperience() {
    const {
        currentTrack,
        currentTime,
        isPlaying,
        togglePlay,
    } = useAudioPlayer();

    const [coverColor, setCoverColor] = useState("120, 100, 90");
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Extract dominant colour from album artwork.
    useEffect(() => {
        if (!currentTrack?.image) return;

        const image = new Image();
        image.src = currentTrack.image;

        image.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                canvas.width = 24;
                canvas.height = 24;

                context.drawImage(image, 0, 0, 24, 24);

                const pixels = context.getImageData(
                    0, 0, 24, 24
                ).data;

                let red = 0;
                let green = 0;
                let blue = 0;
                let count = 0;

                for (let i = 0; i < pixels.length; i += 16) {
                    red += pixels[i];
                    green += pixels[i + 1];
                    blue += pixels[i + 2];
                    count++;
                }

                if (count > 0) {
                    setCoverColor(
                        `${Math.round(red / count)}, ${Math.round(green / count)}, ${Math.round(blue / count)}`
                    );
                }
            } catch (error) {
                console.warn("Artwork colour extraction failed:", error);
            }
        };
    }, [currentTrack?.image]);

    // Keep the temporary demo words visible throughout playback.
    const activeIndex = useMemo(() => {
        const lyricTime = currentTime % DEMO_CYCLE_DURATION;

        return demoLyrics.findIndex(
            (item) =>
                lyricTime >= item.start &&
                lyricTime < item.end
        );
    }, [currentTime]);

    const activeWord =
        activeIndex >= 0
            ? demoLyrics[activeIndex].word
            : "";

    const previousWord =
        activeIndex > 0
            ? demoLyrics[activeIndex - 1].word
            : "";

    // Detect browser fullscreen changes.
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };

        document.addEventListener(
            "fullscreenchange",
            handleFullscreenChange
        );

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            );
        };
    }, []);

    const toggleFullscreen = async () => {
        const screen = document.querySelector(".cinematic-lyrics");

        if (!screen) return;

        try {
            if (!document.fullscreenElement) {
                await screen.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("Fullscreen error:", error);
            alert("Fullscreen could not open. Check browser permissions.");
        }
    };
    if (!currentTrack) {
        return (
            <main className="lyrics-empty">
                <p>Choose a song to start your cinematic experience.</p>
                <button onClick={() => window.location.assign("/")}>
                    Back to Library
                </button>
            </main>
        );
    }

    return (
        <main
            className="cinematic-lyrics"
            style={{ "--cover-rgb": coverColor }}
        >
            <div
                className="lyrics-background"
                style={{
                    backgroundImage: `url("${currentTrack.image}")`,
                }}
            />

            <div className="lyrics-background-tint" />
            <div className="lyrics-vignette" />

            <header className="lyrics-topbar">
                <Link
                    href="/"
                    className="lyrics-back-button"
                    aria-label="Back to dashboard"
                    title="Back to dashboard"
                >
                    <ArrowLeft size={20} />
                </Link>

                <div className="lyrics-track-info">
                    <span>NOW EXPERIENCING</span>
                    <strong>{currentTrack.title}</strong>
                    <small>{currentTrack.artist}</small>
                </div>

                <button
                    className="lyrics-fullscreen-button"
                    onClick={toggleFullscreen}
                    aria-label="Toggle fullscreen"
                    title="Toggle fullscreen"
                >
                    {isFullscreen ? (
                        <Minimize2 size={19} />
                    ) : (
                        <Maximize2 size={19} />
                    )}
                </button>
            </header>

            <section className="lyrics-stage">
                <div className="lyrics-previous-word" key={previousWord}>
                    {previousWord}
                </div>

                <div
                    className="lyrics-current-word"
                    key={`${activeWord}-${Math.floor(currentTime / DEMO_CYCLE_DURATION)}`}
                >
                    {activeWord || " "}
                </div>

                <div className="lyrics-light-streak" />
            </section>

            <footer className="lyrics-bottom-controls">
                <button
                    className="lyrics-play-button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause music" : "Play music"}
                >
                    {isPlaying ? (
                        <Pause size={21} fill="currentColor" />
                    ) : (
                        <Play size={21} fill="currentColor" />
                    )}
                </button>

                <div className="lyrics-bottom-track">
                    <strong>{currentTrack.title}</strong>
                    <span>{currentTrack.artist}</span>
                </div>

                <span className="lyrics-time">
                    {Math.floor(currentTime / 60)}:
                    {String(Math.floor(currentTime % 60)).padStart(2, "0")}
                </span>
            </footer>
        </main>
    );
}
