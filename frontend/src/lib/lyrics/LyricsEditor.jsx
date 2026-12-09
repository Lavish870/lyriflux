
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  Pause,
  Music2,
  Search,
  Clock3,
  LoaderCircle,
} from "lucide-react";

import { useAudioPlayer } from "@/hooks/AudioPlayerContext";
import { getSongLyrics } from "@/lib/api";

function formatTime(seconds) {
  const safeSeconds = Number(seconds) || 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remaining = Math.floor(safeSeconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export default function LyricsEditor() {
  const {
    songs,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    play,
    pause,
    seek,
    selectTrack,
    playTrack,
  } = useAudioPlayer();

  const [selectedSongId, setSelectedSongId] = useState("");
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const selectedSong = useMemo(
    () => songs.find((song) => song.id === selectedSongId),
    [songs, selectedSongId]
  );

  useEffect(() => {
    if (!selectedSongId && currentTrack?.id) {
      setSelectedSongId(currentTrack.id);
    }
  }, [currentTrack, selectedSongId]);

  useEffect(() => {
    if (!selectedSongId) {
      setWords([]);
      return;
    }

    let cancelled = false;

    async function loadLyrics() {
      try {
        setLoading(true);
        setError("");
        setWords([]);

        const data = await getSongLyrics(selectedSongId);

        if (!cancelled) {
          setWords(
            (data.words || []).map((word) => ({
              ...word,
            }))
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load lyrics.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadLyrics();

    return () => {
      cancelled = true;
    };
  }, [selectedSongId]);

  function handleSongChange(songId) {
    setSelectedSongId(songId);

    const song = songs.find((item) => item.id === songId);

    if (song && currentTrack?.id !== songId) {
      selectTrack(song);
    }
  }

  function handleWordChange(index, value) {
    setWords((previous) =>
      previous.map((word, wordIndex) =>
        wordIndex === index
          ? { ...word, text: value }
          : word
      )
    );
  }

  function handlePlayPause() {
    if (!selectedSong) return;

    if (currentTrack?.id !== selectedSong.id) {
      playTrack(selectedSong);
      return;
    }

    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }

  function handleSeek(event) {
    seek(Number(event.target.value));
  }

  const filteredWords = words
    .map((word, index) => ({ ...word, originalIndex: index }))
    .filter((word) =>
      word.text.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <main className="lyrics-editor">
      <header className="editor-header">
        <Link href="/lyrics" className="editor-back">
          <ArrowLeft size={18} />
          <span>Back to Experience</span>
        </Link>

        <div className="editor-heading">
          <span>LYRIFLUX STUDIO</span>
          <h1>Lyrics Editor</h1>
          <p>Fine-tune every word of your song.</p>
        </div>

        <div className="editor-status">
          <span className="editor-status-dot" />
          Editing Workspace
        </div>
      </header>

      <section className="editor-layout">
        <div className="editor-main">
          <div className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span className="editor-eyebrow">AUDIO SOURCE</span>
                <h2>Select a song</h2>
              </div>
              <Music2 size={22} />
            </div>

            <select
              className="editor-song-select"
              value={selectedSongId}
              onChange={(event) =>
                handleSongChange(event.target.value)
              }
            >
              <option value="">Choose a song...</option>

              {songs.map((song) => (
                <option key={song.id} value={song.id}>
                  {song.title} — {song.artist}
                </option>
              ))}
            </select>

            {selectedSong && (
              <div className="editor-track">
                <img
                  src={selectedSong.image}
                  alt={selectedSong.title}
                />

                <div className="editor-track-info">
                  <strong>{selectedSong.title}</strong>
                  <span>{selectedSong.artist}</span>
                </div>
              </div>
            )}

            <div className="editor-audio-controls">
              <button
                className="editor-play-button"
                onClick={handlePlayPause}
                disabled={!selectedSong}
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying && currentTrack?.id === selectedSongId
                  ? <Pause size={20} />
                  : <Play size={20} />}
              </button>

              <div className="editor-progress">
                <input
                  type="range"
                  min="0"
                  max={duration || 1}
                  step="0.01"
                  value={Math.min(currentTime, duration || 1)}
                  onChange={handleSeek}
                  disabled={!selectedSong || !duration}
                />

                <div className="editor-time">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="editor-card lyrics-list-card">
            <div className="editor-card-heading">
              <div>
                <span className="editor-eyebrow">WORD TRANSCRIPT</span>
                <h2>Lyrics words</h2>
              </div>

              <span className="editor-word-count">
                {words.length} words
              </span>
            </div>

            <div className="editor-search">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search a word..."
              />
            </div>

            {loading ? (
              <div className="editor-message">
                <LoaderCircle className="editor-spinner" size={24} />
                Loading lyrics...
              </div>
            ) : error ? (
              <div className="editor-message editor-error">
                {error}
              </div>
            ) : !selectedSongId ? (
              <div className="editor-message">
                Select a song to load its lyrics.
              </div>
            ) : words.length === 0 ? (
              <div className="editor-message">
                No lyrics found for this song.
              </div>
            ) : filteredWords.length === 0 ? (
              <div className="editor-message">
                No matching words.
              </div>
            ) : (
              <div className="editor-word-list">
                {filteredWords.map((word) => (
                  <div
                    className="editor-word-row"
                    key={`${word.originalIndex}-${word.start}`}
                  >
                    <span className="editor-word-number">
                      {word.originalIndex + 1}
                    </span>

                    <input
                      className="editor-word-input"
                      value={word.text}
                      onChange={(event) =>
                        handleWordChange(
                          word.originalIndex,
                          event.target.value
                        )
                      }
                      aria-label={`Edit word ${word.originalIndex + 1}`}
                    />

                    <span className="editor-word-time">
                      <Clock3 size={13} />
                      {formatTime(word.start)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <p className="editor-note">
              Changes are currently local only. They will not be saved
              to the database until the Save feature is added.
            </p>
          </div>
        </div>

        <aside className="editor-sidebar">
          <div className="editor-card">
            <span className="editor-eyebrow">WORKSPACE INFO</span>
            <h3>Song overview</h3>

            <div className="editor-stat">
              <span>Total words</span>
              <strong>{words.length}</strong>
            </div>

            <div className="editor-stat">
              <span>Current position</span>
              <strong>{formatTime(currentTime)}</strong>
            </div>

            <div className="editor-stat">
              <span>Audio duration</span>
              <strong>{formatTime(duration)}</strong>
            </div>
          </div>

          <div className="editor-tip">
            <Music2 size={21} />
            <h3>Precision matters.</h3>
            <p>
              Correct the transcript first. In the next stage,
              we will add precise word timing controls and
              database saving.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
