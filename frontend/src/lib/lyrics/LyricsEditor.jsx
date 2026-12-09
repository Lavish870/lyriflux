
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
  Plus,
  Trash2,
  Eye,
} from "lucide-react";

import { useAudioPlayer } from "@/hooks/AudioPlayerContext";
import { getSongLyrics } from "@/lib/api";

function formatTime(seconds) {
  const value = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(value / 60);
  const remaining = value % 60;

  return `${minutes}:${remaining.toFixed(2).padStart(5, "0")}`;
}

function createWord(text, start, end) {
  return {
    text,
    start,
    end,
    lineId: 1,
    confidence: 1,
  };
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
  const [selectedWordIndex, setSelectedWordIndex] = useState(null);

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
        setSelectedWordIndex(null);

        const data = await getSongLyrics(selectedSongId);

        if (!cancelled) {
          setWords(
            (data.words || []).map((word) => ({ ...word }))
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

  function updateWord(index, field, value) {
    setWords((previous) =>
      previous.map((word, wordIndex) =>
        wordIndex === index
          ? {
              ...word,
              [field]:
                field === "text" ? value : Number(value),
            }
          : word
      )
    );
  }

  function previewWord(index) {
    const word = words[index];

    if (!word || !selectedSong) return;

    if (currentTrack?.id !== selectedSong.id) {
      playTrack(selectedSong);
      seek(word.start);
      return;
    }

    seek(word.start);
    play();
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

  function addWord() {
    const lastWord = words[words.length - 1];

    const start = lastWord
      ? Number(lastWord.end) || 0
      : currentTime;

    const newWord = createWord("New word", start, start + 0.3);

    setWords((previous) => [...previous, newWord]);
    setSelectedWordIndex(words.length);
  }

  function deleteWord(index) {
    setWords((previous) =>
      previous.filter((_, wordIndex) => wordIndex !== index)
    );

    setSelectedWordIndex(null);
  }

  const filteredWords = words
    .map((word, index) => ({
      ...word,
      originalIndex: index,
    }))
    .filter((word) =>
      String(word.text || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  const selectedWord =
    selectedWordIndex !== null
      ? words[selectedWordIndex]
      : null;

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
                aria-label="Play or pause"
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
                  disabled={
                    !selectedSong ||
                    currentTrack?.id !== selectedSongId ||
                    !duration
                  }
                />

                <div className="editor-time">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span className="editor-eyebrow">WORD TRANSCRIPT</span>
                <h2>Lyrics words</h2>
              </div>

              <span className="editor-word-count">
                {words.length} words
              </span>
            </div>

            <div className="editor-toolbar">
              <div className="editor-search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search a word..."
                />
              </div>

              <button
                className="editor-add-button"
                onClick={addWord}
                disabled={!selectedSongId}
              >
                <Plus size={16} />
                Add Word
              </button>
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
                No lyrics found. You can add your first word.
              </div>
            ) : filteredWords.length === 0 ? (
              <div className="editor-message">
                No matching words.
              </div>
            ) : (
              <div className="editor-word-list">
                {filteredWords.map((word) => {
                  const index = word.originalIndex;
                  const active = selectedWordIndex === index;

                  return (
                    <div
                      className={`editor-word-row ${active ? "selected" : ""}`}
                      key={`${index}-${word.start}`}
                      onClick={() => setSelectedWordIndex(index)}
                    >
                      <span className="editor-word-number">
                        {index + 1}
                      </span>

                      <input
                        className="editor-word-input"
                        value={word.text}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) =>
                          updateWord(index, "text", event.target.value)
                        }
                        aria-label={`Edit word ${index + 1}`}
                      />

                      <label className="editor-time-field">
                        <span>START</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={word.start}
                          onClick={(event) => event.stopPropagation()}
                          onChange={(event) =>
                            updateWord(index, "start", event.target.value)
                          }
                        />
                      </label>

                      <label className="editor-time-field">
                        <span>END</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={word.end}
                          onClick={(event) => event.stopPropagation()}
                          onChange={(event) =>
                            updateWord(index, "end", event.target.value)
                          }
                        />
                      </label>

                      <button
                        className="editor-icon-button preview"
                        title="Preview word"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedWordIndex(index);
                          previewWord(index);
                        }}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        className="editor-icon-button delete"
                        title="Delete word"
                        onClick={(event) => {
                          event.stopPropagation();
                          deleteWord(index);
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="editor-note">
              Changes are currently local only. Database saving
              will be added in the next stage.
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

          <div className="editor-card editor-selected-word">
            <span className="editor-eyebrow">SELECTED WORD</span>

            {selectedWord ? (
              <>
                <h3>{selectedWord.text || "Empty word"}</h3>
                <div className="editor-stat">
                  <span>Start</span>
                  <strong>{formatTime(selectedWord.start)}</strong>
                </div>
                <div className="editor-stat">
                  <span>End</span>
                  <strong>{formatTime(selectedWord.end)}</strong>
                </div>
                <button
                  className="editor-preview-large"
                  onClick={() => previewWord(selectedWordIndex)}
                >
                  <Play size={15} />
                  Preview Word
                </button>
              </>
            ) : (
              <p className="editor-note">
                Select a word from the transcript to inspect it.
              </p>
            )}
          </div>

          <div className="editor-tip">
            <Music2 size={21} />
            <h3>Precision matters.</h3>
            <p>
              Edit timestamps in seconds. Use Preview to jump
              to the selected word without jumping during editing.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
